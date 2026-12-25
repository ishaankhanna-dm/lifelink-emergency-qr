import type {IncomingMessage,ServerResponse} from 'node:http';
import {createHash,createHmac,randomBytes,randomInt,timingSafeEqual} from 'node:crypto';
import {Database} from './db/database.ts';
import {qrAccess,esc} from './operations.ts';

const MIN=60000,ttl=5*MIN,accessTTL=15*24*60*MIN,shortAccessTTL=30*MIN,retention=30*24*60*MIN;
const text=(v:any,n:number)=>typeof v==='string'?v.trim().slice(0,n):'';
const phone=(v:any)=>text(v,28).replace(/[\s()-]/g,'').replace(/^\+91(?=\d{10}$)/,'');
const relations=['Family member','Friend / acquaintance','Bystander / unknown','Police / first responder','Medical professional','Other'];
const testNumber='0000000000';
let initialized=false,lastCleanup=0;
export function scannerInit(){
 const db=Database.get();
 if(!initialized){db.exec(`CREATE TABLE IF NOT EXISTS scanner_challenges(id TEXT PRIMARY KEY,qr_token TEXT NOT NULL,name TEXT NOT NULL,mobile TEXT NOT NULL,area TEXT,relation TEXT,notes TEXT,otp_hash TEXT NOT NULL,expires INTEGER NOT NULL,attempts INTEGER DEFAULT 0,consumed INTEGER DEFAULT 0,mode TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS scanner_rate_events(id INTEGER PRIMARY KEY,phone_key TEXT NOT NULL,ip_key TEXT NOT NULL,created INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS idx_scanner_phone ON scanner_rate_events(phone_key,created);
 CREATE INDEX IF NOT EXISTS idx_scanner_ip ON scanner_rate_events(ip_key,created);
 CREATE TABLE IF NOT EXISTS scanner_access(id INTEGER PRIMARY KEY,qr_code_id INTEGER NOT NULL,qr_token TEXT NOT NULL,name TEXT NOT NULL,mobile TEXT NOT NULL,area TEXT,relation TEXT,notes TEXT,mode TEXT NOT NULL,verified_at INTEGER NOT NULL,session_hash TEXT NOT NULL UNIQUE,expires INTEGER NOT NULL,FOREIGN KEY(qr_code_id) REFERENCES qr_codes(id) ON DELETE CASCADE);
 CREATE INDEX IF NOT EXISTS idx_scanner_access_qr ON scanner_access(qr_code_id,verified_at);
 CREATE TABLE IF NOT EXISTS scanner_tracking(id TEXT PRIMARY KEY,qr_token TEXT NOT NULL,name TEXT NOT NULL,mobile TEXT NOT NULL,area TEXT,relation TEXT,notes TEXT,mode TEXT NOT NULL,submitted_at INTEGER NOT NULL,otp_expires INTEGER NOT NULL,state TEXT NOT NULL,attempts INTEGER DEFAULT 0,verified_at INTEGER,access_key TEXT UNIQUE,first_viewed INTEGER,last_viewed INTEGER,view_count INTEGER DEFAULT 0);
 CREATE INDEX IF NOT EXISTS idx_scanner_tracking_date ON scanner_tracking(submitted_at);
 CREATE INDEX IF NOT EXISTS idx_scanner_tracking_qr ON scanner_tracking(qr_token,submitted_at);
 INSERT OR IGNORE INTO scanner_tracking(id,qr_token,name,mobile,area,relation,notes,mode,submitted_at,otp_expires,state,verified_at,access_key) SELECT 'legacy-'||id,qr_token,name,mobile,area,relation,notes,mode,verified_at,verified_at,'verified',verified_at,session_hash FROM scanner_access WHERE NOT EXISTS (SELECT 1 FROM scanner_tracking t WHERE t.access_key=scanner_access.session_hash);`);if(!(db.prepare('PRAGMA table_info(scanner_challenges)').all() as any[]).some(c=>c.name==='remember'))db.exec('ALTER TABLE scanner_challenges ADD COLUMN remember INTEGER NOT NULL DEFAULT 0');initialized=true;}
 const now=Date.now();if(now-lastCleanup>60*MIN){clean(db,now);lastCleanup=now;}return db;
}
function mode(){const url=process.env.LIFELINK_SCANNER_OTP_WEBHOOK_URL||'',secret=process.env.LIFELINK_SCANNER_OTP_WEBHOOK_SECRET||'',key=process.env.LIFELINK_SCANNER_OTP_SECRET||'';
 try{if(url&&secret&&key.length>=32&&new URL(url).protocol==='https:')return 'sms';}catch{}
 return process.env.LIFELINK_DEMO_PASSWORD&&!url?'demo':'unavailable';
}
function key(){return process.env.LIFELINK_SCANNER_OTP_SECRET||process.env.LIFELINK_DEMO_PASSWORD||'';}
function mac(value:string){return createHmac('sha256',key()).update('scanner-v1:'+value).digest('hex');}
function hash(value:string){return createHash('sha256').update(value).digest('hex');}
function validToken(v:any){return typeof v==='string'&&/^[A-Za-z0-9-]{8,100}$/.test(v)&&!qrAccess(v);}
function clean(db:any,now:number){db.prepare('DELETE FROM scanner_challenges WHERE expires<?').run(now);db.prepare('DELETE FROM scanner_rate_events WHERE created<?').run(now-60*MIN);db.prepare('DELETE FROM scanner_access WHERE verified_at<?').run(now-retention);db.prepare('DELETE FROM scanner_tracking WHERE submitted_at<?').run(now-retention);}
export const scannerVerifyPath=(token:string)=>'/scan/verify/'+encodeURIComponent(token);
// One opaque cookie per QR keeps previous verified QR sessions independent.
function scannerCookieName(token:string){return 'lifelink_scan_'+hash(token).slice(0,24);}
function scannerSession(req:IncomingMessage,token:string){
 const cookies=(req.headers.cookie||'').split(';').map(x=>x.trim());
 const named=scannerCookieName(token)+'=',legacy='lifelink_scanner=';
 for(const prefix of [named,legacy]){const cookie=cookies.find(x=>x.startsWith(prefix))?.slice(prefix.length)||'';if(!/^[a-f0-9]{64}$/.test(cookie))continue;const row=scannerInit().prepare('SELECT session_hash,expires,name FROM scanner_access WHERE session_hash=? AND qr_token=? AND expires>? AND mode=?').get(hash(cookie),token,Date.now(),mode()) as {session_hash:string,expires:number,name:string}|undefined;if(row)return {...row,cookieName:prefix.slice(0,-1)};}
 return null;
}
export function scannerAllowed(req:IncomingMessage,token:string){return !!scannerSession(req,token);}
export function scannerVerifiedName(req:IncomingMessage,token:string){return scannerSession(req,token)?.name||'';}
export function scannerProfileViewed(req:IncomingMessage,token:string){const session=scannerSession(req,token);if(!session)return;const now=Date.now();scannerInit().prepare('UPDATE scanner_tracking SET first_viewed=COALESCE(first_viewed,?),last_viewed=?,view_count=view_count+1 WHERE access_key=?').run(now,now,session.session_hash);}
function cookieValue(name:string,value:string,maxAge:number){const secure=process.env.VERCEL||process.env.NODE_ENV==='production'?'; Secure':'';return name+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+maxAge+secure;}
function seal(res:ServerResponse,qrToken:string,session:string,duration:number){res.setHeader('Set-Cookie',cookieValue(scannerCookieName(qrToken),session,Math.floor(duration/1000)));}
export function scannerForget(req:IncomingMessage,res:ServerResponse,token:string){
 const session=scannerSession(req,token),cookies=[cookieValue(scannerCookieName(token),'',0)];
 if(session){const db=scannerInit();db.prepare('UPDATE scanner_access SET expires=? WHERE session_hash=? AND qr_token=?').run(Date.now(),session.session_hash,token);if(session.cookieName==='lifelink_scanner')cookies.push(cookieValue('lifelink_scanner','',0));}
 // Invalidate any legacy cookie for this same QR too, without affecting other QR sessions.
 const old=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('lifelink_scanner='))?.slice(17)||'';
 if(/^[a-f0-9]{64}$/.test(old)){const result=scannerInit().prepare('UPDATE scanner_access SET expires=? WHERE session_hash=? AND qr_token=?').run(Date.now(),hash(old),token);if(result.changes&&!cookies.some(x=>x.startsWith('lifelink_scanner=')))cookies.push(cookieValue('lifelink_scanner','',0));}
 res.setHeader('Set-Cookie',cookies);
}
type Result={status:number,data:any};
const fail=(status:number,error:string):Result=>({status,data:{error}});
export async function scannerOtpAction(req:IncomingMessage,res:ServerResponse,path:string,body:any):Promise<Result>{
 const token=text(body?.publicToken,100);if(!validToken(token))return fail(410,'This QR sticker is not active.');
 const db=scannerInit(),now=Date.now(),m=mode();clean(db,now);
 if(m==='unavailable')return fail(503,'SMS verification is not connected. Emergency call buttons remain available.');
 if(path==='/api/scanner/request'){
   const name=text(body.name,100),mobile=phone(body.mobile),area=text(body.area,100),relation=text(body.relation,30),notes=text(body.notes,250),remember=body.remember===true?1:0;
   if(!name||!/^\d{10}$/.test(mobile)||body.consent!==true||relation&&!relations.includes(relation))return fail(400,'Enter your name, 10-digit mobile and consent to record this scan.');
   if(m==='demo'&&mobile!==testNumber)return fail(400,'Private test mode: use the sample mobile 0000000000. Do not enter real personal details.');
   if(m==='sms'&&!/^[6-9]\d{9}$/.test(mobile))return fail(400,'Enter a valid Indian mobile number.');
   const ip=(req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim()||req.socket?.remoteAddress||'unknown';
   // The demo number is shared by all sample people; restrict per-name test retries without sharing their OTP challenges. Real SMS keeps per-mobile limits.
   const pkey=mac(m==='demo'?'test-scanner:'+ip+':'+name.toLocaleLowerCase():'phone:'+mobile),ikey=mac('ip:'+ip),count=(sql:string,...args:any[])=>Number((db.prepare(sql).get(...args) as any)?.n||0);
   const last=(db.prepare('SELECT MAX(created) last FROM scanner_rate_events WHERE phone_key=?').get(pkey) as any)?.last||0;
   if(now-last<45000||count('SELECT COUNT(*) n FROM scanner_rate_events WHERE phone_key=? AND created>?',pkey,now-60*MIN)>=5||count('SELECT COUNT(*) n FROM scanner_rate_events WHERE ip_key=? AND created>?',ikey,now-60*MIN)>=15)return fail(429,'Please wait before requesting another code.');
   const id=randomBytes(24).toString('hex'),otp=String(randomInt(100000,1000000));
   db.exec('BEGIN IMMEDIATE');try{db.prepare('INSERT INTO scanner_rate_events(phone_key,ip_key,created) VALUES(?,?,?)').run(pkey,ikey,now);const scope=m==='demo'?' AND name=?':'',scopeArgs=m==='demo'?[name]:[];db.prepare("UPDATE scanner_tracking SET state='superseded' WHERE mobile=? AND qr_token=? AND mode=? AND state='pending' AND otp_expires>?"+scope).run(mobile,token,m,now,...scopeArgs);db.prepare('UPDATE scanner_challenges SET consumed=1 WHERE mobile=? AND qr_token=? AND mode=?'+scope).run(mobile,token,m,...scopeArgs);
   db.prepare('INSERT INTO scanner_challenges(id,qr_token,name,mobile,area,relation,notes,otp_hash,expires,mode,remember) VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(id,token,name,mobile,area,relation,notes,mac(id+':'+otp),now+ttl,m,remember);db.prepare("INSERT INTO scanner_tracking(id,qr_token,name,mobile,area,relation,notes,mode,submitted_at,otp_expires,state) VALUES(?,?,?,?,?,?,?,?,?,?,'pending')").run(id,token,name,mobile,area,relation,notes,m,now,now+ttl);db.exec('COMMIT');}catch(err){db.exec('ROLLBACK');throw err;}
   if(m==='sms'){
     try{const r=await fetch(process.env.LIFELINK_SCANNER_OTP_WEBHOOK_URL!,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+process.env.LIFELINK_SCANNER_OTP_WEBHOOK_SECRET},body:JSON.stringify({to:'+91'+mobile,otp,expiresInSeconds:300,purpose:'lifelink-emergency-scan'}),signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error('Delivery rejected');}catch{db.prepare('UPDATE scanner_challenges SET consumed=1 WHERE id=?').run(id);db.prepare("UPDATE scanner_tracking SET state='delivery_failed' WHERE id=?").run(id);return fail(503,'SMS delivery failed. Retry shortly or use the emergency call buttons.');}
   }
   return {status:200,data:{challenge:id,submittedName:name,expiresIn:300,mode:m,...(m==='demo'?{demoCode:otp}: {})}};
 }
 if(path==='/api/scanner/verify'){
   const id=text(body.challenge,48),otp=text(body.otp,6);
   if(!/^[a-f0-9]{48}$/.test(id)||!/^\d{6}$/.test(otp))return fail(400,'Enter the six-digit verification code.');
   const row=db.prepare('SELECT * FROM scanner_challenges WHERE id=? AND qr_token=? AND expires>? AND consumed=0 AND attempts<5 AND mode=?').get(id,token,now,m) as any;
   if(!row)return fail(400,'Code expired or already used. Request a new code.');
   db.prepare('UPDATE scanner_challenges SET attempts=attempts+1 WHERE id=?').run(id);db.prepare("UPDATE scanner_tracking SET attempts=attempts+1,state=CASE WHEN attempts+1>=5 THEN 'locked' ELSE state END WHERE id=?").run(id);
   if(!timingSafeEqual(Buffer.from(mac(id+':'+otp)),Buffer.from(row.otp_hash)))return fail(400,'Incorrect code. Try again or request a new code.');
   const qr=db.prepare('SELECT id FROM qr_codes WHERE public_token=?').get(token) as any;if(!qr)return fail(410,'QR is no longer active.');
   const session=randomBytes(32).toString('hex'),duration=row.remember===1?accessTTL:shortAccessTTL;
   db.exec('BEGIN IMMEDIATE');try{const result=db.prepare('UPDATE scanner_challenges SET consumed=1 WHERE id=? AND consumed=0').run(id);if(result.changes!==1){db.exec('ROLLBACK');return fail(400,'Code already used.');}db.prepare('INSERT INTO scanner_access(qr_code_id,qr_token,name,mobile,area,relation,notes,mode,verified_at,session_hash,expires) VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(qr.id,token,row.name,row.mobile,row.area,row.relation,row.notes,m,now,hash(session),now+duration);db.prepare("UPDATE scanner_tracking SET state='verified',verified_at=?,access_key=? WHERE id=?").run(now,hash(session),id);db.prepare('DELETE FROM scanner_challenges WHERE id=?').run(id);db.exec('COMMIT');}catch(err){db.exec('ROLLBACK');throw err;}
   seal(res,token,session,duration);return {status:200,data:{ok:true,path:'/emergency/'+token}};
 }
 return fail(404,'Not found.');
}
export const scannerStates:Record<string,string>={all:'All statuses',pending:'OTP pending',verified:'OTP verified',opened:'Profile opened',expired:'OTP expired',locked:'Too many attempts',delivery_failed:'Delivery failed',superseded:'Code replaced'};
export const scannerTime=(value:any)=>value?new Date(Number(value)).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}):'';
export function scannerTracking(params:URLSearchParams,limit=50,offset=0){
 const db=scannerInit(),now=Date.now(),q=(params.get('q')||'').slice(0,100).trim(),like='%'+q+'%',requested=params.get('state')||'all',state=Object.hasOwn(scannerStates,requested)?requested:'all';
 const calc="CASE WHEN t.state='verified' AND t.first_viewed IS NOT NULL THEN 'opened' WHEN t.state='pending' AND t.otp_expires<=? THEN 'expired' ELSE t.state END";
 const base="WITH trail AS (SELECT t.rowid record_id,t.*,v.registration_number,c.id customer_db_id,c.full_name customer_name,c.customer_id customer_code,"+calc+" tracking_state FROM scanner_tracking t LEFT JOIN qr_codes qr ON qr.public_token=t.qr_token LEFT JOIN vehicles v ON v.id=qr.vehicle_id LEFT JOIN customers c ON c.id=v.customer_id WHERE t.submitted_at>? AND (t.qr_token LIKE ? OR COALESCE(v.registration_number,'') LIKE ? OR t.name LIKE ? OR t.mobile LIKE ? OR COALESCE(t.relation,'') LIKE ? OR COALESCE(t.area,'') LIKE ? OR COALESCE(c.full_name,'') LIKE ? OR COALESCE(c.customer_id,'') LIKE ?)) ";
 const args=[now,now-retention,like,like,like,like,like,like,like,like],clauses:string[]=state==='all'?[]:['tracking_state=?'],vals:any[]=[...args,...(state==='all'?[]:[state])];
 if(params.get('selection')==='selected'){const selected=[...new Set(params.getAll('selected'))];if(!selected.length||selected.length>50||selected.some(x=>!/^\d{1,15}:\d{13}$/.test(x)))throw Error('Select 1 to 50 valid scanner records.');clauses.push("CAST(record_id AS TEXT)||':'||CAST(submitted_at AS TEXT) IN ("+selected.map(()=>'?').join(',')+')');vals.push(...selected);}
 const where=clauses.length?' WHERE '+clauses.join(' AND '):'';
 const n=Number((db.prepare(base+'SELECT COUNT(*) n FROM trail'+where).get(...vals) as any).n);
 const rows=db.prepare(base+'SELECT record_id,qr_token,registration_number,customer_db_id,customer_name,customer_code,name,mobile,area,relation,notes,mode,submitted_at,tracking_state,attempts,verified_at,first_viewed,last_viewed,view_count FROM trail'+where+' ORDER BY submitted_at DESC,id DESC LIMIT ? OFFSET ?').all(...vals,limit,offset) as any[];
 const counts=db.prepare(base+'SELECT tracking_state,count(*) n FROM trail GROUP BY tracking_state').all(...args) as any[];
 return {rows,n,counts,state,q};
}
export function scannerCsv(params:URLSearchParams){
 const {rows,n}=scannerTracking(params,10001,0);if(n>10000)throw Error('More than 10,000 rows. Filter by status, QR or another search term before exporting.');
 const cell=(v:any)=>{let x=String(v??'');if(/^[\s\u0000-\u001f]*[=+@-]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"';};
 const table=[['Submitted (IST)','QR ID','Vehicle registration','Linked customer name','Customer ID','Person name (from submitted form; self-reported)','Mobile (verification status applies)','Relationship','Area (self-reported)','Notes','Mode','Tracking status','Verification attempts','Verified (IST)','First profile access (IST)','Last profile access (IST)','Profile accesses'],...rows.map(r=>[scannerTime(r.submitted_at),r.qr_token,r.registration_number,r.customer_name,r.customer_code,r.name,r.mobile,r.relation,r.area,r.notes,r.mode==='demo'?'Test OTP':'SMS',scannerStates[r.tracking_state],r.attempts,scannerTime(r.verified_at),scannerTime(r.first_viewed),scannerTime(r.last_viewed),r.view_count])];
 return {count:n,csv:'\ufeff'+table.map(r=>r.map(cell).join(',')).join('\r\n')};
}
export function renderScannerGate(token:string){
 const m=mode();
 return `<div class="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-12">
 <header class="sticky top-0 z-50 bg-red-700 text-white px-4 py-3 shadow"><div class="max-w-xl mx-auto flex items-center gap-3 justify-between"><div><strong class="block">LIFE-LINK</strong><span class="text-xs">Emergency assistance</span></div><div class="flex gap-2"><a href="tel:112" class="bg-white rounded-lg text-red-700 font-extrabold px-3 py-2 text-sm">Call 112</a><a href="tel:108" class="bg-amber-300 rounded-lg text-slate-900 font-extrabold px-3 py-2 text-sm">Call 108</a></div></div></header>
 <div class="max-w-lg mx-auto p-4 space-y-4"><div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl shadow-sm p-5 sm:p-7">
 <div class="inline-flex items-center gap-2 rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-bold">Active safety QR</div>
 <h1 class="text-2xl font-black mt-3 mb-2">Identify yourself</h1><p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">For your safety and the vehicle owner’s privacy, verify your mobile before viewing the emergency profile. You will automatically return to the original QR address. No account or app is required.</p>
 ${m==='demo'?'<p class="rounded-xl bg-amber-50 border border-amber-200 text-amber-900 p-3 mt-4 text-sm"><strong>Private test mode</strong><br>Enter a distinct sample person name and mobile <strong>0000000000</strong>. A generated test code will appear here; no SMS is sent.</p>':m==='unavailable'?'<p class="rounded-xl bg-amber-50 text-amber-900 border border-amber-200 p-3 mt-4 text-sm">SMS verification is not currently connected. Call emergency services directly if help is needed.</p>':''}
 <form id="scanner-form" class="space-y-4 mt-5">
 <div><label for="scanner-name" class="block mb-1 text-sm font-bold">Your full name (person scanning) *</label><p class="text-xs text-slate-500 mb-2">Enter your own name, not the vehicle owner's name. This is the name recorded in the administrator's scan history.</p><input id="scanner-name" required maxlength="100" autocomplete="name" placeholder="Full name" class="w-full p-3 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 rounded-xl text-base"></div>
 <div><label for="scanner-mobile" class="block mb-1 text-sm font-bold">Mobile number *</label><div class="flex gap-2 items-center"><span class="bg-slate-100 dark:bg-slate-800 font-bold rounded-xl p-3">+91</span><input id="scanner-mobile" required inputmode="numeric" pattern="[0-9]{10}" maxlength="10" autocomplete="tel-national" placeholder="${m==='demo'?'0000000000':'10-digit mobile number'}" class="min-w-0 flex-1 p-3 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 rounded-xl text-base"></div></div>
 <div><label for="scanner-relation" class="block mb-1 text-sm font-bold">Relationship <span class="font-normal text-slate-500">(optional)</span></label><select id="scanner-relation" class="w-full p-3 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 rounded-xl"><option value="">Select relation</option>${relations.map(x=>'<option>'+esc(x)+'</option>').join('')}</select></div>
 <div><label for="scanner-area" class="block mb-1 text-sm font-bold">Area / locality <span class="font-normal text-slate-500">(optional)</span></label><input id="scanner-area" maxlength="100" placeholder="City or nearby locality" class="w-full p-3 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 rounded-xl"></div>
 <div><label for="scanner-notes" class="block mb-1 text-sm font-bold">Additional context <span class="font-normal text-slate-500">(optional)</span></label><textarea id="scanner-notes" maxlength="250" rows="2" placeholder="Brief reason for accessing the QR; avoid private information" class="w-full p-3 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 rounded-xl"></textarea></div>
 <label class="flex gap-3 text-sm leading-relaxed items-start"><input type="checkbox" id="scanner-consent" required class="mt-1 w-5 h-5 shrink-0"><span>For safety and accountability, LIFE-LINK records these details when you submit them, including verification status and profile access times. Only authorized administrators and the Owner can review or export them. Details are retained for up to 30 days. I agree.</span></label>
 <label class="flex gap-3 items-start text-sm leading-relaxed"><input type="checkbox" id="scanner-remember" checked class="mt-1 w-5 h-5 shrink-0"><span><strong>Remember this QR for 15 days</strong> on this browser. Only enable on a trusted personal device; uncheck for a short session.</span></label>
 <button id="send-otp" class="w-full rounded-xl bg-red-600 text-white font-bold p-3 disabled:opacity-50" ${m==='unavailable'?'disabled':''}>Submit details &amp; send OTP</button></form>
 <form id="code-form" class="hidden mt-5 space-y-4"><div class="border border-slate-200 rounded-xl p-3 text-sm"><strong>Details saved</strong><p class="font-bold mt-1" id="saved-person"></p><p class="text-xs text-slate-500 mt-1">Your submitted name and details are recorded as OTP pending until you verify.</p><p class="text-slate-500 mt-2" id="code-info">Enter your six-digit code within five minutes.</p></div><label for="scanner-otp" class="text-sm font-bold">6-digit OTP</label><input id="scanner-otp" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" placeholder="000000" class="w-full p-3 border border-slate-300 dark:border-slate-700 dark:bg-slate-800 rounded-xl text-center text-2xl tracking-widest"><button id="verify-otp" class="w-full rounded-xl bg-red-600 text-white font-bold p-3">Verify &amp; view emergency profile</button><button id="edit-details" type="button" class="w-full text-red-600 font-semibold text-sm py-2">Change details or resend OTP</button></form>
 <p id="scanner-status" role="status" class="text-sm text-red-700 dark:text-red-300 mt-3"></p></div>
 <div class="rounded-2xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/60 p-4"><strong class="text-red-700 dark:text-red-300">Need urgent help?</strong><p class="text-sm mt-1">Do not wait for a verification code. Call emergency services directly.</p><div class="grid grid-cols-2 gap-3 mt-3"><a href="tel:112" class="p-3 bg-red-600 text-white font-bold rounded-xl text-center">Emergency 112</a><a href="tel:108" class="p-3 bg-amber-400 text-slate-900 font-bold rounded-xl text-center">Ambulance 108</a></div></div></div></div>
 <script>(${scannerClient.toString()})(${JSON.stringify(token)})</script>`;
}
function scannerClient(publicToken:string){
 const g=(id:string)=>document.getElementById(id) as any;let challenge='';
 const status=(message:string)=>g('scanner-status').textContent=message;
 async function api(path:string,body:any){const r=await fetch('/api/scanner/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({publicToken,...body})});const d=await r.json();if(!r.ok)throw Error(d.error||'Verification unavailable.');return d;}
 g('scanner-form').onsubmit=async(e:any)=>{e.preventDefault();g('send-otp').disabled=true;status('');try{const d=await api('request',{name:g('scanner-name').value,mobile:g('scanner-mobile').value,area:g('scanner-area').value,relation:g('scanner-relation').value,notes:g('scanner-notes').value,consent:g('scanner-consent').checked,remember:g('scanner-remember').checked});challenge=d.challenge;g('saved-person').textContent='Person name: '+d.submittedName;g('scanner-form').classList.add('hidden');g('code-form').classList.remove('hidden');g('code-info').textContent=d.mode==='demo'?'Test OTP: '+d.demoCode+' (no SMS sent). Expires in five minutes.':'SMS sent. Enter the code within five minutes.';g('scanner-otp').focus();}catch(e:any){status(e.message);}finally{g('send-otp').disabled=false;}};
 g('code-form').onsubmit=async(e:any)=>{e.preventDefault();g('verify-otp').disabled=true;status('');try{const d=await api('verify',{challenge,otp:g('scanner-otp').value});location.replace(d.path);}catch(e:any){status(e.message);g('verify-otp').disabled=false;}};
 g('edit-details').onclick=()=>{g('code-form').classList.add('hidden');g('scanner-form').classList.remove('hidden');g('scanner-otp').value='';status('You can request another code after 45 seconds.');};
}
