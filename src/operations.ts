import { randomBytes } from 'node:crypto';
import { Database } from './db/database.ts';
import { migratePlans, latestPlan, planState, termLabel, activatePlan, createBilling, today, readableEvidence, evidenceScript } from './subscriptions.ts';

export type Operator = { id:number; role:string; name:string; phone:string; permissions:string[] };
type Row = Record<string, any>;
let initialized = false;
export const STATUS:Record<string,string> = { pending:'Pending approval', draft:'Draft', published:'Published', trash:'Trash' };
export const esc = (v:any) => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export function canEnroll(u:Operator) { return u.role==='admin'||(u.role==='staff'&&(u.permissions.includes('add_customer')||u.permissions.includes('all'))); }
export function initOperations() {
  if(initialized) return;
  const db=Database.get(); db.exec('BEGIN IMMEDIATE');
  try {
    const cols=(t:string)=>(db.prepare('PRAGMA table_info('+t+')').all() as Row[]).map(c=>c.name);
    if(!cols('customers').includes('workflow_status')) {
      db.exec("ALTER TABLE customers ADD COLUMN workflow_status TEXT NOT NULL DEFAULT 'pending'");
      db.exec("UPDATE customers SET workflow_status='published' WHERE EXISTS(SELECT 1 FROM vehicles v JOIN qr_codes q ON q.vehicle_id=v.id WHERE v.customer_id=customers.id AND q.status='active')");
    }
    migratePlans();
    if(!cols('users').includes('removed_at')) db.exec('ALTER TABLE users ADD COLUMN removed_at TEXT');
    db.exec(`CREATE TABLE IF NOT EXISTS qr_inventory(token TEXT PRIMARY KEY,batch TEXT NOT NULL,created_at TEXT DEFAULT CURRENT_TIMESTAMP,generated_by INTEGER NOT NULL,vehicle_id INTEGER UNIQUE,retired INTEGER NOT NULL DEFAULT 0, FOREIGN KEY(vehicle_id) REFERENCES vehicles(id) ON DELETE SET NULL);
      CREATE INDEX IF NOT EXISTS idx_inventory_batch ON qr_inventory(batch);
      CREATE INDEX IF NOT EXISTS idx_workflow_status ON customers(workflow_status);
      UPDATE qr_codes SET status='deactivated' WHERE status='active' AND vehicle_id IN(SELECT v.id FROM vehicles v JOIN customers c ON c.id=v.customer_id WHERE c.workflow_status!='published');`);
    db.exec("UPDATE service_records SET activated_at=COALESCE(start_date,created_at) WHERE activated_at IS NULL AND start_date IS NOT NULL AND expiry_date IS NOT NULL AND customer_id IN (SELECT id FROM customers WHERE workflow_status='published')");
    db.exec('COMMIT'); initialized=true;
  } catch(e) {db.exec('ROLLBACK');throw e;}
}
export function qrId(input:unknown):string {
  if(typeof input!=='string')return '';
  let t=input.trim();
  if(/^https?:\/\//i.test(t)){try{t=new URL(t).pathname.match(/^\/(?:emergency|scan)\/([A-Za-z0-9-]+)\/?$/)?.[1]||'';}catch{return '';}}
  return /^LL-[A-Z0-9-]{8,70}$/i.test(t)?t.toUpperCase():'';
}
export function publicBase(url:URL){return process.env.VERCEL||process.env.VERCEL_ENV?'https://lifelink-private-demo.vercel.app':url.origin;}
// QR Model 2, version 5-L, single 108-data/26-ECC Reed-Solomon block.
// The original encoder incorrectly used one ECC block for multi-block versions.
export function stickerMatrix(text:string):boolean[][]{
  const data=Buffer.from(text,'utf8');if(data.length>106)throw Error('Scan URL is too long for a print sticker.');
  const bits:number[]=[];const put=(x:number,n:number)=>{for(let i=n-1;i>=0;i--)bits.push((x>>i)&1);};
  put(4,4);put(data.length,8);for(const b of data)put(b,8);
  put(0,Math.min(4,864-bits.length));while(bits.length%8)bits.push(0);for(let x=0;bits.length<864;x++)put(x%2?17:236,8);
  const words:number[]=[];for(let i=0;i<bits.length;i+=8)words.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));
  const mul=(a:number,b:number)=>{let r=0;while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&256)a^=285;}return r;};
  let g=[1],root=1;for(let i=0;i<26;i++){const next=new Array(g.length+1).fill(0);for(let j=0;j<g.length;j++){next[j]^=g[j];next[j+1]^=mul(g[j],root);}g=next;root=mul(root,2);}
  const rem=[...words,...new Array(26).fill(0)];for(let i=0;i<108;i++){const c=rem[i];if(c)for(let j=0;j<g.length;j++)rem[i+j]^=mul(c,g[j]);}
  const stream=[...words,...rem.slice(108)].flatMap(b=>Array.from({length:8},(_,i)=>(b>>(7-i))&1));
  const n=37,m=Array.from({length:n},()=>Array(n).fill(false) as boolean[]),reserved=Array.from({length:n},()=>Array(n).fill(false) as boolean[]);
  const set=(x:number,y:number,value:boolean)=>{if(x>=0&&x<n&&y>=0&&y<n){m[y][x]=value;reserved[y][x]=true;}};
  for(const [cx,cy] of [[3,3],[n-4,3],[3,n-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!==2&&d!==4);}
  for(let i=8;i<n-8;i++){set(i,6,i%2===0);set(6,i,i%2===0);}
  for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(30+dx,30+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);
  const f=0x77c4;for(let i=0;i<=5;i++)set(8,i,Boolean((f>>i)&1));set(8,7,Boolean((f>>6)&1));set(8,8,Boolean((f>>7)&1));set(7,8,Boolean((f>>8)&1));for(let i=9;i<15;i++)set(14-i,8,Boolean((f>>i)&1));
  for(let i=0;i<8;i++)set(n-1-i,8,Boolean((f>>i)&1));for(let i=8;i<15;i++)set(8,n-15+i,Boolean((f>>i)&1));set(8,n-8,true);
  let pos=0,up=true;for(let r=n-1;r>0;r-=2){if(r===6)r--;for(let k=0;k<n;k++){const y=up?n-1-k:k;for(let x=r;x>=r-1;x--)if(!reserved[y][x])m[y][x]=Boolean(stream[pos++]||0)!==((x+y)%2===0);}up=!up;}
  if(pos!==1079)throw Error('Invalid QR matrix');return m;
}
export function stickerSvg(text:string):string{
  const matrix=stickerMatrix(text),size=matrix.length+8;let d='';for(let y=0;y<matrix.length;y++)for(let x=0;x<matrix.length;x++)if(matrix[y][x])d+='M'+(x+4)+' '+(y+4)+'h1v1h-1z';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 '+size+' '+size+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="black" d="'+d+'"/></svg>';
}
export function qrAccess(token:string):{status:'deactivated'|'revoked'|'not_found';message:string}|null {
  const db=Database.get();
  const r=db.prepare('SELECT q.status,c.workflow_status,v.is_active,v.customer_id,v.evidence_required,v.photo_review_status,v.rc_review_status FROM qr_codes q JOIN vehicles v ON v.id=q.vehicle_id JOIN customers c ON c.id=v.customer_id WHERE q.public_token=?').get(token) as Row|undefined;
  if(r?.status==='revoked')return {status:'revoked',message:'This QR sticker has been retired.'};
  if(r&&(r.status!=='active'||r.workflow_status!=='published'||r.is_active!==1))return {status:'deactivated',message:'This sticker is not active. Super Admin approval is required before emergency details can be displayed.'};
  if(r){const p=latestPlan(r.customer_id);if(p?.activated_at&&p.expiry_date&&p.expiry_date<today())return {status:'deactivated',message:'This subscription has expired. Contact LIFE-LINK to renew the QR profile.'};if(r.evidence_required&&(r.photo_review_status!=='approved'||r.rc_review_status!=='approved'))return {status:'deactivated',message:'Vehicle or RC photograph is awaiting readability approval.'};return null;}
  const inv=db.prepare('SELECT retired FROM qr_inventory WHERE token=?').get(token) as Row|undefined;
  return inv?{status:inv.retired?'revoked':'deactivated',message:inv.retired?'This sticker has been retired.':'This pre-printed QR sticker has not yet been activated.'}:{status:'not_found',message:'This QR code is not registered.'};
}
function audit(u:Operator,a:string,type:string,id:string,detail:string){Database.get().prepare('INSERT INTO activity_logs(user_id,action,entity_type,entity_id,details)VALUES(?,?,?,?,?)').run(u.id,a,type,id,detail);}
function tx<T>(fn:()=>T):T{const db=Database.get();db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}}
export function handleOperationsAction(user:Operator|null,path:string,body:any){
  if(!user||user.role!=='admin')return {status:403,data:{error:'Super Admin privilege required.'}};
  const db=Database.get();
  try{
    if(path==='/api/operations/batches'){
      const count=Number(body.count);if(![50,100,200].includes(count))throw Error('Choose 50, 100 or 200 stickers.');
      const batch='B-'+randomBytes(8).toString('hex').toUpperCase();
      tx(()=>{const ins=db.prepare('INSERT INTO qr_inventory(token,batch,generated_by)VALUES(?,?,?)');for(let i=0;i<count;i++)ins.run('LL-'+randomBytes(12).toString('hex').toUpperCase(),batch,user.id);audit(user,'create_qr_batch','qr_batch',batch,count+' inactive QR stickers created');});
      return {status:201,data:{success:true,batch,count}};
    }
    if(path==='/api/operations/staff'){
      const id=Number(body.id);if(!Number.isSafeInteger(id)||id<1||!['pause','resume','remove'].includes(body.action))throw Error('Invalid staff action.');
      tx(()=>{const s=db.prepare("SELECT id,removed_at FROM users WHERE id=? AND role='staff'").get(id) as Row|undefined;if(!s||s.removed_at)throw Error('Staff account not found or already removed.');if(body.action==='remove')db.prepare("UPDATE users SET is_active=0,removed_at=CURRENT_TIMESTAMP WHERE id=? AND role='staff'").run(id);else db.prepare("UPDATE users SET is_active=? WHERE id=? AND role='staff'").run(body.action==='resume'?1:0,id);db.prepare('DELETE FROM auth_sessions WHERE user_id=?').run(id);audit(user,body.action+'_staff','staff',String(id),'Login access changed');});
      return {status:200,data:{success:true}};
    }
    if(path==='/api/operations/evidence'){
      const id=Number(body.vehicleId),action=body.action,kind=body.kind;
      if(!Number.isSafeInteger(id)||!['approve','reject'].includes(action)||!['vehicle','rc'].includes(kind))throw Error('Invalid photo review.');
      const v=db.prepare('SELECT * FROM vehicles WHERE id=?').get(id) as Row|undefined;if(!v)throw Error('Vehicle not found.');
      const key=kind==='vehicle'?'photo_url':'rc_photo_url',col=kind==='vehicle'?'photo_review_status':'rc_review_status';
      if(action==='approve'&&!readableEvidence(v[key]))throw Error('Upload a readable high-resolution photo first.');
      db.prepare('UPDATE vehicles SET '+col+'=? WHERE id=?').run(action==='approve'?'approved':'rejected',id);audit(user,'review_photo','vehicle',String(id),kind+' '+action);return {status:200,data:{success:true}};
    }
    if(path==='/api/operations/billing'){
      const id=Number(body.customerId);const c=db.prepare('SELECT workflow_status FROM customers WHERE id=?').get(id) as Row|undefined;if(!c||c.workflow_status==='trash')throw Error('Customer not found or in trash.');
      tx(()=>{createBilling(id,user.id,body,Boolean(latestPlan(id)?.activated_at));audit(user,'record_billing','customer',String(id),'Package recorded or renewed');});return {status:200,data:{success:true}};
    }
    if(path==='/api/operations/customers'){
      const ids=Array.isArray(body.ids)?Array.from(new Set<number>(body.ids.map(Number))):[];const a=body.action;
      if(!ids.length||ids.length>200||ids.some(id=>!Number.isSafeInteger(id)||id<1))throw Error('Select 1–200 valid customers.');
      if(!['publish','draft','trash','restore','delete'].includes(a))throw Error('Invalid customer action.');
      if(a==='delete'&&body.confirmation!=='DELETE')throw Error('Type DELETE to confirm permanent deletion.');
      tx(()=>{for(const id of ids){const c=db.prepare('SELECT customer_id,workflow_status FROM customers WHERE id=?').get(id) as Row|undefined;if(!c)throw Error('A selected customer does not exist.');
        if(a==='delete'){
          if(c.workflow_status!=='trash')throw Error('Only trashed customers can be permanently deleted.');
          db.prepare('UPDATE qr_inventory SET retired=1 WHERE vehicle_id IN(SELECT id FROM vehicles WHERE customer_id=?)').run(id);
          db.prepare('DELETE FROM abuse_reports WHERE vehicle_id IN(SELECT id FROM vehicles WHERE customer_id=?) OR qr_code_id IN(SELECT q.id FROM qr_codes q JOIN vehicles v ON v.id=q.vehicle_id WHERE v.customer_id=?)').run(id,id);
          db.prepare("DELETE FROM activity_logs WHERE entity_type='customer' AND entity_id=?").run(c.customer_id);
          db.prepare('DELETE FROM customers WHERE id=?').run(id);
        }else{
          if(a==='restore'&&c.workflow_status!=='trash')throw Error('Only trashed customers can be restored.');
          if(c.workflow_status==='trash'&&!['restore','trash'].includes(a))throw Error('Restore trashed customers before publishing.');
          const s=a==='publish'?'published':a==='trash'?'trash':'draft';
          if(s==='published'){
            const missing=db.prepare("SELECT count(*) n FROM vehicles v WHERE v.customer_id=? AND NOT EXISTS(SELECT 1 FROM qr_codes q WHERE q.vehicle_id=v.id AND q.status!='revoked')").get(id) as Row;
            const n=db.prepare('SELECT count(*) n FROM vehicles WHERE customer_id=?').get(id) as Row;
            if(!n.n||missing.n)throw Error('Every vehicle needs a non-revoked QR before publishing.');
            const evidence=db.prepare("SELECT count(*) n FROM vehicles WHERE customer_id=? AND evidence_required=1 AND (photo_review_status!='approved' OR rc_review_status!='approved')").get(id) as Row;if(evidence.n)throw Error('Approve the readable vehicle and RC photographs for every vehicle before publishing.');
            activatePlan(id);
          }
          db.prepare('UPDATE customers SET workflow_status=?,updated_by_user_id=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(s,user.id,id);
          db.prepare("UPDATE qr_codes SET status=? WHERE status!='revoked' AND vehicle_id IN(SELECT id FROM vehicles WHERE customer_id=?)").run(s==='published'?'active':'deactivated',id);
        }
        audit(user,a+'_customer','customer',c.customer_id,'Workflow action: '+a);
      }});
      return {status:200,data:{success:true,count:ids.length}};
    }
    return {status:404,data:{error:'Unknown action.'}};
  }catch(e:any){return {status:400,data:{error:e.message||'Action failed.'}};}
}

const btn='rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-800';
const primary='rounded-xl px-4 py-2 text-sm font-bold bg-red-600 text-white hover:bg-red-700';
const field='rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-sm';
const panel='bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm';
const pill=(s:string)=>'<span class="whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold '+(['published','active','available'].includes(s)?'bg-emerald-100 text-emerald-800':s==='pending'?'bg-amber-100 text-amber-900':['trash','removed','retired'].includes(s)?'bg-red-100 text-red-800':'bg-slate-100 text-slate-700')+'">'+esc(STATUS[s]||s.charAt(0).toUpperCase()+s.slice(1))+'</span>';
function table(head:string[],rows:string[][]){return '<div class="overflow-x-auto"><table class="w-full text-left text-sm"><thead class="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500"><tr>'+head.map(x=>'<th class="px-4 py-3 whitespace-nowrap">'+x+'</th>').join('')+'</tr></thead><tbody class="divide-y divide-slate-200 dark:divide-slate-800">'+(rows.map(row=>'<tr class="hover:bg-slate-50 dark:hover:bg-slate-800/40">'+row.map(x=>'<td class="px-4 py-3 align-middle">'+x+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="'+head.length+'" class="p-8 text-center text-slate-500">No matching records.</td></tr>')+'</tbody></table></div>';}
export function operationsFrame(user:Operator,tab:string,content:string):string{
 const admin=user.role==='admin',root=admin?'/admin':'/staff',tabs=admin?[['customers','Customers'],['inventory','QR inventory'],['staff','Staff & access'],['billing','Billing & renewals'],['vehicles','Vehicles & stickers'],['scans','Scans'],['enquiries','Enquiries'],['audit','Audit log']]:[['customers','My customers'],['vehicles','My vehicles'],['scans','My scans']];
 return '<main class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white p-4 sm:p-7"><div class="max-w-[1440px] mx-auto grid lg:grid-cols-[210px_minmax(0,1fr)] gap-4"><nav class="'+panel+' p-3 h-fit lg:sticky lg:top-24 flex flex-wrap lg:flex-col gap-1" aria-label="Operations navigation">'+tabs.map(([key,label])=>'<a class="rounded-xl px-3 py-3 font-bold text-sm '+(key===tab?'bg-red-600 text-white':'hover:bg-slate-100 dark:hover:bg-slate-800')+'" href="'+root+'?tab='+key+'" '+(key===tab?'aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav><section class="'+panel+' min-w-0">'+content+'</section></div></main>';
}
export function renderOperations(user:Operator,url:URL):string{
  const db=Database.get(), admin=user.role==='admin', root=admin?'/admin':'/staff';
  const tabs=admin?[['customers','Customers'],['inventory','QR inventory'],['staff','Staff & access'],['billing','Billing & renewals'],['vehicles','Vehicles & stickers'],['scans','Scans'],['enquiries','Enquiries'],['audit','Audit log']]:[['customers','My customers'],['vehicles','My vehicles'],['scans','My scans']];
  const tab=tabs.some(t=>t[0]===url.searchParams.get('tab'))?url.searchParams.get('tab')!:'customers';
  const status=url.searchParams.get('status')||'all', q=(url.searchParams.get('q')||'').slice(0,100).trim(), like='%'+q+'%';
  const page=Math.max(1,Math.min(10000,parseInt(url.searchParams.get('page')||'1',10)||1)),limit=50,offset=(page-1)*limit;
  const own=admin?'1=1':"c.created_by_user_id=? AND c.workflow_status!='trash'",args=admin?[]:[user.id];
  const counts=db.prepare('SELECT workflow_status,count(*) n FROM customers c WHERE '+own+' GROUP BY workflow_status').all(...args) as Row[];
  const count=(s:string)=>counts.find(r=>r.workflow_status===s)?.n||0,total=counts.reduce((a,r)=>a+r.n,0);
  function link(p:number){const u=new URLSearchParams(url.searchParams);u.set('tab',tab);u.set('page',String(p));return esc(root+'?'+u);}
  const search=(placeholder:string,extra='')=>'<form class="flex flex-wrap gap-2" method="get" action="'+root+'"><input type="hidden" name="tab" value="'+tab+'"><input class="'+field+' grow min-w-[180px]" type="search" name="q" value="'+esc(q)+'" placeholder="'+esc(placeholder)+'" aria-label="Search records">'+extra+'<button class="'+btn+'">Search</button></form>';
  const paging=(n:number)=>'<div class="flex items-center justify-between gap-4 p-4 text-sm text-slate-500"><span>'+n+' records · Page '+page+' of '+Math.max(1,Math.ceil(n/limit))+'</span><div class="flex gap-2">'+(page>1?'<a class="'+btn+'" href="'+link(page-1)+'">Previous</a>':'')+(page*limit<n?'<a class="'+btn+'" href="'+link(page+1)+'">Next</a>':'')+'</div></div>';
  const section=(title:string,controls:string,headers:string[],rows:string[][],n:number)=>'<div class="p-5 space-y-4"><h2 class="text-xl font-black">'+title+'</h2>'+controls+'</div>'+table(headers,rows)+paging(n);
  const query=(from:string,where:string,vals:any[],columns:string,order:string)=>({n:(db.prepare('SELECT count(*) n '+from+' WHERE '+where).get(...vals) as Row).n,rows:db.prepare('SELECT '+columns+' '+from+' WHERE '+where+' ORDER BY '+order+' LIMIT ? OFFSET ?').all(...vals,limit,offset) as Row[]});
  let content='';
  if(tab==='customers'){
    const st=Object.keys(STATUS).includes(status)?status:'all';
    const staffId=admin?Number(url.searchParams.get('staff')||0):0;
    const staffFilter=admin?'<select name="staff" class="'+field+'" aria-label="Registered by"><option value="">All staff</option>'+ (db.prepare("SELECT id,full_name FROM users WHERE role IN ('admin','staff') ORDER BY full_name").all() as Row[]).map(r=>'<option value="'+r.id+'" '+(staffId===r.id?'selected':'')+'>'+esc(r.full_name)+'</option>').join('')+'</select>':'';
    const {n,rows}=query('FROM customers c LEFT JOIN users u ON u.id=c.created_by_user_id',own+(st==='all'?'':' AND c.workflow_status=?')+(staffId?' AND c.created_by_user_id=?':'')+' AND (c.full_name LIKE ? OR c.customer_id LIKE ? OR c.mobile_number LIKE ? OR c.city LIKE ? OR EXISTS(SELECT 1 FROM vehicles v LEFT JOIN qr_codes q ON q.vehicle_id=v.id WHERE v.customer_id=c.id AND (v.registration_number LIKE ? OR q.public_token LIKE ?)))',[...args,...(st==='all'?[]:[st]),...(staffId?[staffId]:[]),like,like,like,like,like,like],'c.id,c.customer_id,c.full_name,c.mobile_number,c.city,c.workflow_status,u.full_name creator,(SELECT count(*) FROM vehicles WHERE customer_id=c.id) vehicles','c.id DESC');
    const links=['all','pending','published','draft',...(admin?['trash']:[])].map(s=>'<a class="'+(st===s?primary:btn)+'" href="'+esc(root+'?'+new URLSearchParams({tab,status:s,...(staffId?{staff:String(staffId)}:{})}))+'">'+(s==='all'?'All':STATUS[s])+' ('+(s==='all'?total:count(s))+')</a>').join('');
    const bulk=admin?'<div class="flex flex-wrap gap-2 items-center"><select id="bulk-action" class="'+field+'" aria-label="Bulk action"><option value="">Bulk action</option><option value="publish">Approve &amp; publish</option><option value="draft">Move to draft</option><option value="trash">Move to trash</option><option value="restore">Restore to draft</option><option value="delete">Permanently delete (trash only)</option></select><button class="'+primary+'" onclick="bulkCustomers()">Apply to selected</button><button class="'+btn+'" onclick="exportSelected(\'zip\')">Export ZIP</button><button class="'+btn+'" onclick="exportSelected(\'csv\')">Export CSV</button><button class="'+btn+'" onclick="exportSelected(\'pdf\')">Export PDF</button><span id="selected-count" class="text-sm text-slate-500">0 selected</span></div>':'';
    content=section('Customer registry','<div class="flex flex-wrap gap-2">'+links+'</div>'+search('Name, ID, phone, registration or QR ID','<input type="hidden" name="status" value="'+st+'">'+staffFilter)+bulk,[...(admin?['<input type="checkbox" aria-label="Select all on page" onchange="selectAll(this.checked)">']:[]),'Customer','Mobile','City','Vehicles','Status','Registered by',''],rows.map(r=>[...(admin?['<input type="checkbox" class="record-check" value="'+r.id+'" aria-label="Select '+esc(r.customer_id)+'" onchange="selectionChanged()">']:[]),'<strong>'+esc(r.full_name)+'</strong><div class="text-xs text-slate-500">'+esc(r.customer_id)+'</div>',esc(r.mobile_number),esc(r.city),String(r.vehicles),pill(r.workflow_status),esc(r.creator),'<div class="flex gap-2"><a class="'+btn+'" href="/customer/'+r.id+'">View</a>'+(admin?'<a class="'+btn+'" href="/customer/'+r.id+'/edit">Edit</a>':'')+'</div>']),n);
  }else if(tab==='billing'){
    const rows=db.prepare("SELECT p.*,c.id customer_db_id,c.customer_id customer_code,c.full_name,c.mobile_number,c.whatsapp_number,c.workflow_status FROM customers c JOIN service_records p ON p.id=(SELECT max(id) FROM service_records WHERE customer_id=c.id) WHERE c.workflow_status!='trash' AND (c.full_name LIKE ? OR c.customer_id LIKE ? OR c.mobile_number LIKE ?) ORDER BY CASE WHEN p.expiry_date IS NULL THEN 2 WHEN p.expiry_date < date('now') THEN 0 ELSE 1 END,p.expiry_date").all(like,like,like) as Row[];
    const filtered=rows.filter(r=>status==='all'||status===planState(r).state),states=['all','expired','renewal due','active','awaiting activation'];
    const chips=states.map(x=>'<a class="'+(status===x?primary:btn)+'" href="/admin?tab=billing&status='+encodeURIComponent(x)+'">'+esc(x==='all'?'All plans':x)+' ('+rows.filter(r=>x==='all'||planState(r).state===x).length+')</a>').join('');
    content=section('Billing & renewal reminders','<div class="flex flex-wrap gap-2">'+chips+'</div><p class="text-sm text-slate-500">Renewal reminders appear 30 days before expiry and stay visible until renewal. WhatsApp reminders require manual sending.</p>'+search('Customer name, ID or mobile','<input type="hidden" name="status" value="'+esc(status)+'">'),['Customer','Package','Activation','Valid through','Payment','Renewal',''],filtered.slice(offset,offset+limit).map(r=>{const p=planState(r),number=String(r.whatsapp_number||r.mobile_number||'').replace(/\D/g,'');const mobile=number.length===10?'91'+number:number;return [esc(r.full_name),termLabel(r.duration_months),esc(r.start_date||'Pending'),esc(r.expiry_date||'Pending'),esc(r.payment_status)+' · INR '+Number(r.service_amount||0).toFixed(2),pill(p.state)+(p.days!==null?' · '+(p.days<0?Math.abs(p.days)+' days overdue':p.days+' days left'):''),'<div class="flex flex-wrap gap-2"><a class="'+btn+'" href="/customer/'+r.customer_db_id+'#service">View billing</a>'+((p.state==='expired'||p.state==='renewal due')&&/^\d{10,15}$/.test(mobile)?'<a class="'+btn+'" target="_blank" rel="noopener" href="https://wa.me/'+mobile+'?text='+encodeURIComponent('Hello '+r.full_name+', your LIFE-LINK vehicle safety package '+(p.state==='expired'?'expired':'expires')+' on '+r.expiry_date+'. Please contact LIFE-LINK to renew.')+'">WhatsApp reminder</a>':'')+'</div>'] }),filtered.length);
  }else if(tab==='staff'){
    const {n,rows}=query('FROM users',"role='staff' AND (full_name LIKE ? OR mobile_number LIKE ?)",[like,like],'id,full_name,mobile_number,email,is_active,removed_at','id DESC');
    const form='<button class="'+primary+'" onclick="document.getElementById(\'staff-form\').classList.toggle(\'hidden\')">+ Add staff</button><form id="staff-form" class="hidden grid sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800" onsubmit="addStaff(event)"><label class="text-sm">Full name<input required name="fullName" class="'+field+' w-full mt-1"></label><label class="text-sm">Mobile (10 digits)<input required pattern="[0-9]{10}" name="mobileNumber" class="'+field+' w-full mt-1"></label><label class="text-sm">Email (optional)<input type="email" name="email" class="'+field+' w-full mt-1"></label><label class="text-sm">Password (8+ characters)<input type="password" required minlength="8" name="password" autocomplete="new-password" class="'+field+' w-full mt-1"></label><button class="'+primary+' sm:col-span-2">Create staff account</button></form>';
    content=section('Staff & login access',form+search('Search staff name or mobile'),['Staff','Mobile','Email','Login status','Actions'],rows.map(r=>['<a class="text-red-600 font-bold" href="/admin/staff/'+r.id+'">'+esc(r.full_name)+'</a>',esc(r.mobile_number),esc(r.email),pill(r.removed_at?'removed':r.is_active?'active':'paused'),r.removed_at?'—':'<div class="flex gap-2"><button class="'+btn+'" onclick="staffAction('+r.id+',\''+(r.is_active?'pause':'resume')+'\')">'+(r.is_active?'Pause login':'Resume login')+'</button><button class="'+btn+' text-red-600" onclick="staffAction('+r.id+',\'remove\')">Remove</button></div>']),n);
  }else if(tab==='inventory'){
    const batch=url.searchParams.get('batch')||'';
    const batches=db.prepare('SELECT batch,count(*) n FROM qr_inventory GROUP BY batch ORDER BY max(created_at) DESC LIMIT 100').all() as Row[];
    const {n,rows}=query('FROM qr_inventory i LEFT JOIN vehicles v ON v.id=i.vehicle_id LEFT JOIN customers c ON c.id=v.customer_id LEFT JOIN qr_codes q ON q.public_token=i.token','(i.token LIKE ? OR i.batch LIKE ?)'+(batch?' AND i.batch=?':''),[like,like,...(batch?[batch]:[])],'i.*,q.status qr_status,c.workflow_status,v.registration_number','i.created_at DESC,i.token');
    const controls='<p class="text-sm text-slate-500">Generate inactive, uniquely addressed stickers for printing. Enter the printed QR ID when enrolling a customer.</p><form class="flex flex-wrap gap-2 items-center" onsubmit="generateBatch(event)"><label for="batch-count">Batch size</label><select id="batch-count" class="'+field+'"><option>50</option><option>100</option><option>200</option></select><button class="'+primary+'">Generate QR batch</button></form><form class="flex flex-wrap gap-2 items-center" method="get" action="/admin"><input type="hidden" name="tab" value="inventory"><select class="'+field+'" name="batch" aria-label="Choose batch"><option value="">All batches</option>'+batches.map(b=>'<option value="'+esc(b.batch)+'" '+(batch===b.batch?'selected':'')+'>'+esc(b.batch)+' · '+b.n+' stickers</option>').join('')+'</select><input class="'+field+'" name="q" value="'+esc(q)+'" placeholder="Search QR ID"><button class="'+btn+'">Filter</button>'+(batch?'<a class="'+primary+'" href="/admin/print?batch='+encodeURIComponent(batch)+'" target="_blank" rel="noopener">Print entire batch</a>':'')+'</form><p class="text-xs text-amber-800 bg-amber-50 rounded-xl p-3">Demo only: database storage is temporary. Do not distribute production stickers yet.</p>';
    content=section('Pre-printed QR inventory',controls,['QR / Barcode ID','Batch','Status','Vehicle','Scan address'],rows.map(r=>['<strong class="font-mono text-xs">'+esc(r.token)+'</strong>',esc(r.batch),pill(r.retired?'retired':!r.vehicle_id?'available':!qrAccess(r.token)?'active':r.workflow_status==='pending'?'pending':'inactive'),esc(r.registration_number||'Unassigned'),'<a class="text-red-600 font-bold" href="/emergency/'+esc(r.token)+'" target="_blank" rel="noopener">Open scan</a>']),n);
  }else if(tab==='vehicles'){
    const {n,rows}=query('FROM vehicles v JOIN customers c ON c.id=v.customer_id LEFT JOIN qr_codes q ON q.vehicle_id=v.id LEFT JOIN sticker_installations s ON s.vehicle_id=v.id',own+' AND (v.registration_number LIKE ? OR c.full_name LIKE ? OR q.public_token LIKE ?)',[...args,like,like,like],'c.id cid,c.full_name,c.workflow_status,v.registration_number,v.brand,v.model,q.public_token,s.status installation','v.id DESC');
    content=section('Vehicles & sticker pipeline',search('Registration, customer or QR ID'),['Vehicle','Customer','Status','QR ID','Installation',''],rows.map(r=>['<strong>'+esc(r.registration_number)+'</strong><div class="text-xs text-slate-500">'+esc(r.brand)+' '+esc(r.model)+'</div>',esc(r.full_name),pill(r.workflow_status),esc(r.public_token),esc(r.installation),'<a class="'+btn+'" href="/customer/'+r.cid+'">Dossier</a>']),n);
  }else if(tab==='scans'){
    const {n,rows}=query('FROM qr_scan_logs s JOIN vehicles v ON v.id=s.vehicle_id JOIN customers c ON c.id=v.customer_id',own+' AND v.registration_number LIKE ?',[...args,like],'s.scanned_at,s.helper_action,v.registration_number','s.id DESC');
    content=section('Emergency scans',search('Vehicle registration'),['Time','Vehicle','Action'],rows.map(r=>[esc(r.scanned_at),esc(r.registration_number),esc(r.helper_action)]),n);
  }else if(tab==='enquiries'){
    const {n,rows}=query('FROM customer_enquiries','full_name LIKE ? OR mobile_number LIKE ?',[like,like],'full_name,mobile_number,city,vehicle_type,status,created_at','id DESC');
    content=section('Customer enquiries',search('Name or mobile'),['Name','Mobile','City','Vehicle','Status','Received'],rows.map(r=>[esc(r.full_name),esc(r.mobile_number),esc(r.city),esc(r.vehicle_type),esc(r.status),esc(r.created_at)]),n);
  }else{
    const {n,rows}=query('FROM activity_logs a LEFT JOIN users u ON u.id=a.user_id','a.action LIKE ? OR a.entity_id LIKE ?',[like,like],'a.created_at,a.action,a.entity_id,u.full_name operator','a.id DESC');
    content=section('Activity audit log',search('Action or record ID'),['Time','Operator','Action','Record'],rows.map(r=>[esc(r.created_at),esc(r.operator),esc(r.action),esc(r.entity_id)]),n);
  }
  const kpi=(label:string,n:number)=>'<div class="'+panel+' p-4"><p class="text-sm text-slate-500">'+label+'</p><div class="text-3xl font-black mt-1">'+n+'</div></div>';
  return `<main class="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white p-4 sm:p-7"><div class="max-w-[1440px] mx-auto space-y-5"><header class="rounded-2xl bg-slate-900 text-white p-5 sm:p-7 flex flex-wrap justify-between items-center gap-4"><div><div class="text-red-300 text-sm font-bold">${admin?'SUPER ADMIN':'FIELD STAFF'}</div><h1 class="text-2xl sm:text-3xl font-black">${admin?'Operations center':'Staff workspace'}</h1><p class="text-sm text-slate-300 mt-1">Welcome, ${esc(user.name)}</p></div>${canEnroll(user)?'<a class="'+primary+'" href="/customer/new">+ Register customer</a>':''}</header>
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3">${kpi('All records',total)}${kpi('Pending approval',count('pending'))}${kpi('Published',count('published'))}${kpi('Drafts',count('draft'))}</div>
    <div class="grid lg:grid-cols-[210px_minmax(0,1fr)] gap-4"><nav class="${panel} p-3 h-fit flex flex-wrap lg:flex-col gap-1" aria-label="Operations navigation">${tabs.map(([key,label])=>'<a class="rounded-xl px-3 py-3 font-bold text-sm '+(key===tab?'bg-red-600 text-white':'hover:bg-slate-100 dark:hover:bg-slate-800')+'" href="'+root+'?tab='+key+'" '+(key===tab?'aria-current="page"':'')+'>'+label+'</a>').join('')}</nav><section class="${panel} min-w-0">${content}</section></div><p class="text-xs text-slate-500">Protected demonstration · sample data only</p></div></main>
  <script>
  async function requestAction(path,body){const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');return d}
  function selectionChanged(){document.getElementById('selected-count').textContent=document.querySelectorAll('.record-check:checked').length+' selected'}
  function exportSelected(format){const ids=Array.from(document.querySelectorAll('.record-check:checked'),c=>Number(c.value));if(!ids.length){alert('Select customer records first.');return}location.href='/api/admin/export?format='+format+'&ids='+ids.join(',')}
  function selectAll(c){document.querySelectorAll('.record-check').forEach(x=>x.checked=c);selectionChanged()}
  async function bulkCustomers(){const ids=Array.from(document.querySelectorAll('.record-check:checked'),c=>Number(c.value));const action=document.getElementById('bulk-action').value;if(!ids.length||!action){alert('Select records and an action.');return}let confirmation='';if(action==='delete'){confirmation=prompt('Permanently delete '+ids.length+' trashed record(s)? Type DELETE.');if(confirmation!=='DELETE')return}else if(!confirm('Apply '+action+' to '+ids.length+' customer record(s)?'))return;try{await requestAction('/api/operations/customers',{ids,action,confirmation});location.reload()}catch(e){alert(e.message)}}
  async function staffAction(id,action){if(!confirm('Confirm '+action+' for this staff account?'))return;try{await requestAction('/api/operations/staff',{id,action});location.reload()}catch(e){alert(e.message)}}
  async function addStaff(e){e.preventDefault();try{await requestAction('/api/admin/staff',Object.fromEntries(new FormData(e.target)));location.reload()}catch(err){alert(err.message)}}
  async function generateBatch(e){e.preventDefault();try{const d=await requestAction('/api/operations/batches',{count:Number(document.getElementById('batch-count').value)});location.href='/admin?tab=inventory&batch='+encodeURIComponent(d.batch)}catch(err){alert(err.message)}}
  </script>`;
}
export function renderPrintBatch(url:URL):string|null{
  const batch=url.searchParams.get('batch')||'';
  const rows=Database.get().prepare('SELECT token FROM qr_inventory WHERE batch=? AND retired=0 ORDER BY token').all(batch) as Row[];
  if(!rows.length)return null;
  return '<!doctype html><html><head><meta charset="utf-8"><title>Print LIFE-LINK QR batch</title><style>@page{size:A4;margin:10mm}body{font:14px Arial;color:#172033;margin:15px}header{margin-bottom:16px}.labels{display:grid;grid-template-columns:repeat(3,1fr);gap:8mm}.label{border:1px dashed #888;text-align:center;break-inside:avoid;padding:4mm;min-height:63mm}.label svg{width:42mm;height:42mm;display:block;margin:auto}.code{font:10px monospace;overflow-wrap:anywhere}button{padding:10px;background:#dc2626;color:white;border:0;border-radius:8px}@media print{header{display:none}body{margin:0}.labels{gap:4mm}}</style></head><body><header><h1>QR batch '+esc(batch)+' · '+rows.length+' stickers</h1><p>Demo stock only. Print test labels; do not distribute until permanent storage is configured.</p><button onclick="window.print()">Print / Save as PDF</button> <a href="/admin?tab=inventory">Back to inventory</a></header><div class="labels">'+rows.map(r=>'<article class="label"><strong>LIFE-LINK EMERGENCY QR</strong>'+stickerSvg(publicBase(url)+'/emergency/'+r.token)+'<p class="code">'+esc(r.token)+'</p><small>Scan for emergency profile · DEMO</small></article>').join('')+'</div></body></html>';
}
export function prepareRegistration(html:string,user:Operator):string{
  const fieldHtml='<div class="sm:col-span-3"><label class="block text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider mb-1">Pre-printed QR / Barcode ID *</label><input required type="text" name="veh_qr[]" placeholder="Enter printed LL-… ID or scan URL" class="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white"><p class="text-xs text-slate-500 mt-1">Enter the unique ID from the existing decal. Only Super Admin can activate the profile.</p></div>';
  const photoFields=['vehicle','rc'].map(k=>'<label class="block sm:col-span-3 text-sm font-bold">'+(k==='vehicle'?'Vehicle photograph':'RC document photograph')+' *<input type="file" accept="image/*" capture="environment" name="veh_'+k+'_photo[]" onchange="checkEvidence(this)" class="block w-full mt-2 text-sm"><span class="block text-xs text-slate-500" data-photo-status>Upload a sharp, readable photograph.</span><img hidden class="max-w-full max-h-52 rounded-lg mt-2" alt="Evidence preview"></label>').join('');
  const options=[1,6,12,24,60].map(n=>'<option value="'+n+'" '+(n===12?'selected':'')+'>'+termLabel(n)+'</option>').join('');
  const billFields='<div class="sm:col-span-2 grid sm:grid-cols-2 gap-3"><label>Billing name<input id="bill-name" class="w-full border rounded-xl p-2 dark:bg-slate-900"></label><label>Billing email<input type="email" id="bill-email" class="w-full border rounded-xl p-2 dark:bg-slate-900"></label><label>Billing address<textarea id="bill-address" class="w-full border rounded-xl p-2 dark:bg-slate-900"></textarea></label><label>GSTIN (optional)<input id="bill-gstin" class="w-full border rounded-xl p-2 dark:bg-slate-900"></label><p class="sm:col-span-2 text-xs text-slate-500">Activation starts when Super Admin approves. Enter the agreed fee; package prices are not yet configured.</p></div>';
  return html.replaceAll(/(<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">\s*)(?=<div>\s*<label[^>]+>Registration Number)/g,'$1'+fieldHtml+photoFields)
    .replace('const vehicles = [];','const qrIds = Array.from(document.querySelectorAll(\'input[name="veh_qr[]"]\')).map(i => i.value.trim());\n      const vehicles = [];')
    .replace('registrationNumber: vehRegs[i],','registrationNumber: vehRegs[i], qrId: qrIds[i], photoBase64:document.querySelectorAll(\'input[name="veh_vehicle_photo[]"]\')[i]?.dataset.encoded || \'\', rcPhotoBase64:document.querySelectorAll(\'input[name="veh_rc_photo[]"]\')[i]?.dataset.encoded || \'\',')
    .replace('const payload = {','const payload = { workflowStatus: '+(user.role==='admin'?'(document.getElementById("save-as-draft")?.checked ? "draft" : "pending")':'"pending"')+',')
    .replace('if (currentStep === 3) {','if (currentStep === 3) { if(Array.from(document.querySelectorAll(\'input[name="veh_vehicle_photo[]"],input[name="veh_rc_photo[]"]\')).some(i=>!i.dataset.encoded)){alert("Upload readable vehicle and RC photographs for every vehicle first.");return;} if (Array.from(document.querySelectorAll(\'input[name="veh_qr[]"]\')).some(i=>!i.value.trim())) { alert("Enter the printed QR ID for every vehicle."); return; }')
    .replace(/(<select id="pay-plan"[^>]*>)[\s\S]*?<\/select>/,'$1'+options+'</select>'+billFields)
    .replace(/function updatePlanPricing\(\) \{[\s\S]*?\n    \}/,'function updatePlanPricing(){document.getElementById("pay-amount").value="";}')
    .replace('id="pay-amount" value="999"','id="pay-amount" min="0" step="0.01" required value=""')
    .replace('value="paid" selected','value="paid"').replace('value="pending">Pending Payment','value="pending" selected>Pending Payment')
    .replace("planName: document.getElementById('pay-plan').value,","planName: 'LIFE-LINK',durationMonths:Number(document.getElementById('pay-plan').value),billingName:document.getElementById('bill-name').value,billingEmail:document.getElementById('bill-email').value,billingAddress:document.getElementById('bill-address').value,gstin:document.getElementById('bill-gstin').value,")
    .replace("parseFloat(document.getElementById('pay-amount').value || '999')","document.getElementById('pay-amount').value")
    .replace('const uploadedFiles = {};','const uploadedFiles = {};'+evidenceScript)
    .replaceAll('Complete Registration &amp; Generate QR','Submit for Super Admin Approval')
    .replaceAll('Complete Registration & Generate QR','Submit for Super Admin Approval')
    .replace('Creating Records & Generating QRs...','Saving pending customer...')
    .replace('generates emergency QR, and schedules sticker printing','assigns existing QR stickers, and submits the profile for approval')
    .replace('Each vehicle receives its own unique QR code.','Each vehicle must be assigned a unique pre-printed QR ID.')
    .replace('Final Review &amp; QR Sticker Issuance','Final Review &amp; Approval')
    .replace(/(<button[^>]+id="submit-reg-btn")/,(m)=>user.role==='admin'?'<label class="text-sm font-semibold flex gap-2 items-center"><input type="checkbox" id="save-as-draft"> Save as draft</label>'+m:m);
}
