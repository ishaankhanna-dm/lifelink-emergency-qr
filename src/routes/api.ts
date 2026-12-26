import { canUseSticker, dispatchActivations } from '../distribution.ts';
import {ownerOperationalIdentity,ownerCookie} from '../cms.ts';
import {scannerOtpAction,scannerAllowed,scannerVerifyPath,scannerProfileViewed,scannerCsv} from '../scanner.ts';
import { isAdmin, customerAllowed, markNotifications, csvHeader, importCustomers, logActivity } from '../workspace.ts';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Database } from '../db/database.ts';
import { Security, OTPStore, RateLimiter } from '../utils/crypto.ts';
import { EmergencyService } from '../services/emergency.ts';
import { GeoService } from '../services/geo.ts';
import { QRCodeEncoder } from '../utils/qrcode.ts';
import { randomBytes, randomInt, createHash, createCipheriv, createDecipheriv, timingSafeEqual } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { editCustomer, editStaff, exportCustomers, documentDownload, evidenceDownload, activationPdf, attachment, uploadPendingEvidence } from '../dossier.ts';
import { readableEvidence, createBilling, billingValues } from '../subscriptions.ts';
import { initOperations, canEnroll, qrId, qrAccess, handleOperationsAction, publicBase, requestPasswordReset, completePasswordReset, resetIdentity } from '../operations.ts';


// Demo human verification: visual numeric challenge, encrypted payload, one use and five-minute expiry.
const captchaKey=createHash('sha256').update('lifelink-login-captcha-v1:').update(process.env.LIFELINK_DEMO_PASSWORD||randomBytes(32)).digest();
const digitPixels=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
function captchaPng(code:string){
  const w=208,h=66,px=Buffer.alloc(h*(w*3+1)),stride=w*3+1;
  for(let y=0;y<h;y++){px[y*stride]=0;for(let x=0;x<w;x++){const i=y*stride+1+x*3;px[i]=247;px[i+1]=249;px[i+2]=252;}}
  const dot=(x:number,y:number,r:number,g:number,b:number)=>{if(x>=0&&x<w&&y>=0&&y<h){const i=y*stride+1+x*3;px[i]=r;px[i+1]=g;px[i+2]=b;}};
  for(let n=0;n<340;n++){const x=randomInt(w),y=randomInt(h);dot(x,y,190,201,216);if(n%3===0)dot(x+1,y,205,214,224);}
  for(let n=0;n<4;n++){const glyph=digitPixels[Number(code[n])],ox=21+n*45+randomInt(-3,4),oy=12+randomInt(-3,4),skew=randomInt(-1,2);
    for(let row=0;row<5;row++)for(let col=0;col<3;col++)if(glyph[row*3+col]==='1')for(let dy=0;dy<8;dy++)for(let dx=0;dx<9;dx++)dot(ox+col*10+dx+row*skew,oy+row*9+dy,24,43,71);
  }
  for(let x=5;x<w-5;x++){const y=Math.round(33+7*Math.sin(x/27));dot(x,y,151,163,184);}
  function crc(b:Buffer){let c=0xffffffff;for(const n of b){c^=n;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
  function chunk(t:string,b:Buffer){const name=Buffer.from(t),len=Buffer.alloc(4),sum=Buffer.alloc(4);len.writeUInt32BE(b.length);sum.writeUInt32BE(crc(Buffer.concat([name,b])));return Buffer.concat([len,name,b,sum]);}
  const header=Buffer.alloc(13);header.writeUInt32BE(w,0);header.writeUInt32BE(h,4);header[8]=8;header[9]=2;
  return 'data:image/png;base64,'+Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(px)),chunk('IEND',Buffer.alloc(0))]).toString('base64');
}
function issueCaptcha(){
  const code=String(randomInt(1000,10000)),nonce=randomBytes(16).toString('hex'),expires=Date.now()+5*60*1000,iv=randomBytes(12);
  const cipher=createCipheriv('aes-256-gcm',captchaKey,iv);const encrypted=Buffer.concat([cipher.update(JSON.stringify({code,nonce,expires}),'utf8'),cipher.final()]);
  const token=Buffer.concat([iv,cipher.getAuthTag(),encrypted]).toString('base64url');
  return {token,image:captchaPng(code),expires};
}
export function consumeCaptcha(token:unknown,answer:unknown){
  if(typeof token!=='string'||token.length>512||typeof answer!=='string'||!/^[0-9]{4}$/.test(answer))return false;
  try {
    const buf=Buffer.from(token,'base64url');if(buf.length<40)return false;
    const decipher=createDecipheriv('aes-256-gcm',captchaKey,buf.subarray(0,12));decipher.setAuthTag(buf.subarray(12,28));
    const payload=JSON.parse(Buffer.concat([decipher.update(buf.subarray(28)),decipher.final()]).toString('utf8'));
    if(typeof payload.expires!=='number'||payload.expires<Date.now()||payload.expires>Date.now()+300000||!(/^[a-f0-9]{32}$/.test(payload.nonce))||!(/^[0-9]{4}$/.test(payload.code)))return false;
    const db=Database.get();
    db.exec('CREATE TABLE IF NOT EXISTS consumed_login_captchas(nonce TEXT PRIMARY KEY, expires_at INTEGER NOT NULL)');
    db.prepare('DELETE FROM consumed_login_captchas WHERE expires_at<?').run(Date.now());
    // Mark the challenge consumed even for an incorrect guess. Retry requires a fresh challenge.
    const used=db.prepare('INSERT OR IGNORE INTO consumed_login_captchas(nonce,expires_at) VALUES(?,?)').run(payload.nonce,payload.expires);
    return used.changes===1&&timingSafeEqual(Buffer.from(answer),Buffer.from(payload.code));
  } catch { return false; }
}

// Helper to parse JSON body
export async function parseJsonBody(req: IncomingMessage): Promise<any> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 4e6) { // 2MB for base64 image previews
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

// Helper to send JSON response
export function sendJson(res: ServerResponse, status: number, data: any) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(JSON.stringify(data));
}

// Authenticate session from Authorization header or Cookie
export function getAuthenticatedUser(req: IncomingMessage): { id: number; role: string; name: string; phone: string; permissions: string[]; owner?: boolean } | null {
  const owner=ownerOperationalIdentity(req);if(owner)return owner;
  const db = Database.get();
  let token = '';

  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else if (req.headers.cookie) {
    const cookies = req.headers.cookie.split(';');
    for (const c of cookies) {
      const [k, v] = c.trim().split('=');
      if (k === 'lifelink_session') {
        token = v;
        break;
      }
    }
  }

  if (!token) return null;

  const session = db.prepare(`
    SELECT s.user_id, u.role, s.expires_at, u.full_name, u.mobile_number, u.permissions
    FROM auth_sessions s
    JOIN users u ON s.user_id = u.id
    WHERE s.token = ? AND s.expires_at > ? AND u.is_active = 1 AND u.role IN ('admin','staff','manager') AND u.removed_at IS NULL
  `).get(token, Date.now()) as any;

  if (!session) return null;

  let perms: string[] = [];
  try {
    perms = JSON.parse(session.permissions || '[]');
  } catch (e) {
    perms = [];
  }

  return {
    id: session.user_id,
    role: session.role,
    name: session.full_name,
    phone: session.mobile_number,
    permissions: perms
  };
}

export async function handleApiRoute(req: IncomingMessage, res: ServerResponse, url: URL): Promise<boolean> {
  const pathname = url.pathname;
  const method = req.method?.toUpperCase() || 'GET';
  const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';

  // Apply rate limiting (180 req/min general, 40 req/min for auth)
  const rateLimitKey = `${clientIp}:${pathname.startsWith('/api/auth') ? 'auth' : 'api'}`;
  const limitMax = pathname.startsWith('/api/auth') ? 40 : 240;
  const rl = RateLimiter.check(rateLimitKey, limitMax, 60 * 1000);
  if (!rl.allowed) {
    sendJson(res, 429, { error: 'Too many requests. Please wait a moment before trying again.' });
    return true;
  }

  const db = Database.get();
  initOperations();

  // Scanner trail exports are restricted to administrators and the Owner.
  if(pathname==='/api/admin/scanner-export'){const user=getAuthenticatedUser(req);if(!isAdmin(user)){sendJson(res,403,{error:'Super Distributor privilege required.'});return true;}if(method!=='GET'){sendJson(res,405,{error:'Method not allowed.'});return true;}try{const report=scannerCsv(url.searchParams);logActivity(user.id,'scanner_export','scanner_tracking','all','Exported '+report.count+' scanner tracking rows (filtered CSV).');res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="lifelink-scanner-tracking.csv"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});res.end(report.csv);}catch(e:any){sendJson(res,400,{error:e.message||'Export unavailable.'});}return true;}

  // Confidential editing and exports: enforce the role at the API boundary.
  const editMatch=pathname.match(/^\/api\/admin\/customer\/(\d+)\/edit$/);
  const staffEdit=pathname.match(/^\/api\/admin\/staff\/(\d+)\/edit$/);
  const evidenceMatch=pathname.match(/^\/api\/admin\/evidence\/(\d+)\/(vehicle|rc)$/);
  const activationMatch=pathname.match(/^\/api\/admin\/activation\/(\d+)$/);
  const docMatch=pathname.match(/^\/api\/admin\/document\/(\d+)\/(front|back)$/);
  if(((editMatch||staffEdit)&&method==='POST')||((pathname==='/api/admin/export'||docMatch||evidenceMatch||activationMatch)&&method==='GET')){
    const user=getAuthenticatedUser(req);
    if(!isAdmin(user)||(staffEdit&&user.role!=='admin')){sendJson(res,403,{error:'Super Distributor privilege required.'});return true;}
    try{
      if(editMatch||staffEdit){const body=await parseJsonBody(req);sendJson(res,200,editMatch?editCustomer(user,Number(editMatch[1]),body):editStaff(user,Number(staffEdit![1]),body));return true;}
      if(activationMatch){const data=activationPdf(Number(activationMatch[1]),publicBase(url));if(!data){sendJson(res,409,{error:'No approved active vehicle QR.'});return true;}res.writeHead(200,{'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="LIFE-LINK-activation.pdf"','Cache-Control':'private, no-store'});res.end(data);return true;}
      if(evidenceMatch){const f=evidenceDownload(Number(evidenceMatch[1]),evidenceMatch[2]);if(!f){sendJson(res,404,{error:'Photo not stored.'});return true;}res.writeHead(200,{'Content-Type':f.mime,'Content-Disposition':'inline','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});res.end(f.bytes);return true;}
      if(docMatch){const f=documentDownload(Number(docMatch[1]),docMatch[2]);if(!f){sendJson(res,404,{error:'Attachment not stored.'});return true;}res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="document-'+docMatch[1]+'-'+docMatch[2]+'.'+f.ext+'"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});res.end(f.bytes);return true;}
      const ids=(url.searchParams.get('ids')||'').split(',').map(Number);
      const format=url.searchParams.get('format')||'zip';if(!['zip','csv','pdf'].includes(format))throw Error('Unknown export format.');
      const bytes=exportCustomers(user,ids,publicBase(url),format);const ext=format==='csv'?'csv':format==='pdf'&&ids.length===1?'pdf':'zip';
      res.writeHead(200,{'Content-Type':ext==='pdf'?'application/pdf':ext==='csv'?'text/csv; charset=utf-8':'application/zip','Content-Disposition':'attachment; filename="lifelink-confidential-customers.'+ext+'"','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});res.end(bytes);return true;
    }catch(e:any){sendJson(res,400,{error:e.message||'Operation failed.'});return true;}
  }

  if(pathname.startsWith('/api/workspace/')){
    const user=getAuthenticatedUser(req);if(!user){sendJson(res,403,{error:'Sign in required.'});return true;}
    try{
      if(pathname==='/api/workspace/notifications/read'&&method==='POST'){markNotifications(user);sendJson(res,200,{success:true});return true;}
      if(pathname==='/api/workspace/upload-photo'&&method==='POST'){const b=await parseJsonBody(req);sendJson(res,200,uploadPendingEvidence(user,Number(b.id),b.kind,b.photo));return true;}
      if(pathname==='/api/workspace/import-template'&&method==='GET'){res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="lifelink-import-template.csv"','Cache-Control':'private,no-store'});res.end(csvHeader+'\r\n');return true;}
      if(pathname==='/api/workspace/import'&&method==='POST'){const b=await parseJsonBody(req);sendJson(res,201,importCustomers(user,b.csv));return true;}
      if(pathname==='/api/workspace/export'&&method==='GET'){const ids=(url.searchParams.get('ids')||'').split(',').map(Number),format=url.searchParams.get('format')||'zip';if(!['zip','csv','pdf'].includes(format))throw Error('Unknown export format.');if(ids.some(id=>!customerAllowed(user,id))){sendJson(res,403,{error:'A selected record is not accessible.'});return true;}const bytes=exportCustomers(user,ids,publicBase(url),format),ext=format==='csv'?'csv':format==='pdf'&&ids.length===1?'pdf':'zip';res.writeHead(200,{'Content-Type':ext==='pdf'?'application/pdf':ext==='csv'?'text/csv; charset=utf-8':'application/zip','Content-Disposition':'attachment; filename="lifelink-customer-export.'+ext+'"','Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff'});res.end(bytes);return true;}
      const a=pathname.match(/^\/api\/workspace\/attachment\/(customer|vehicle|document)\/(\d+)\/(photo|vehicle|rc|front|back|extra-[0-5])$/);if(a&&method==='GET'){const f=attachment(user,a[1],Number(a[2]),a[3]);if(!f){sendJson(res,404,{error:'Attachment unavailable.'});return true;}res.writeHead(200,{'Content-Type':f.mime,'Content-Disposition':(url.searchParams.get('download')==='1'?'attachment':'inline')+'; filename="attachment-'+a[2]+'-'+a[3]+'.'+f.ext+'"','Cache-Control':'private,no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"});res.end(f.bytes);return true;}
      sendJson(res,404,{error:'Unknown workspace action.'});return true;
    }catch(e:any){sendJson(res,400,{error:e.message||'Workspace request failed.'});return true;}
  }

  if (pathname.startsWith('/api/operations/') && method === 'POST') {
    const user = getAuthenticatedUser(req);
    if (!user||(!isAdmin(user)&&!['/api/operations/batches','/api/operations/qr-toggle'].includes(pathname))) { sendJson(res,403,{error:'Super Distributor privilege required.'}); return true; }
    try {
      const out=handleOperationsAction(user,pathname,await parseJsonBody(req));if(pathname==='/api/operations/customers'&&out.status===200)await dispatchActivations();
      sendJson(res,out.status,out.data);
    } catch {sendJson(res,400,{error:'Invalid request.'});}
    return true;
  }

  // ==========================================
  // 1. PUBLIC STICKER ENQUIRY ROUTE
  // ==========================================
  if (pathname === '/api/enquiries' && method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const { fullName, mobileNumber, city, vehicleType, message } = body;
      if (!fullName || !mobileNumber) {
        sendJson(res, 400, { error: 'Full name and mobile number are required.' });
        return true;
      }
      db.prepare(`
        INSERT INTO customer_enquiries (full_name, mobile_number, city, vehicle_type, message, status)
        VALUES (?, ?, ?, ?, ?, 'new')
      `).run(fullName.trim(), mobileNumber.trim(), city || 'Mumbai', vehicleType || 'Car', message || '');
      logActivity(null,'create_enquiry','enquiry',null,'New sticker enquiry received');
      sendJson(res, 201, { success: true, message: 'Thank you! A LIFE-LINK safety representative will contact you shortly.' });
      return true;
    } catch (e: any) {
      sendJson(res, 500, { error: e.message });
      return true;
    }
  }

  // ==========================================
  // 2. AUTHENTICATION (STAFF & ADMIN ONLY)
  // ==========================================
  if (pathname === '/api/auth/forgot-password' && method === 'POST') {
    const limit=RateLimiter.check('forgot:'+clientIp,8,15*60*1000);
    if(!limit.allowed){sendJson(res,429,{error:'Please wait before requesting another reset.'});return true;}
    try{const body=await parseJsonBody(req);sendJson(res,200,requestPasswordReset(body.identifier));}catch{sendJson(res,400,{error:'Unable to record the request. Try again later.'});}return true;
  }
  if(pathname==='/api/auth/reset-identity'&&method==='POST'){try{const body=await parseJsonBody(req),identity=resetIdentity(body.token);sendJson(res,identity?200:400,identity||{error:'This reset link is invalid, expired or used.'});}catch{sendJson(res,400,{error:'Invalid reset link.'});}return true;}
  if (pathname === '/api/auth/reset-password' && method === 'POST') {
    const limit=RateLimiter.check('reset:'+clientIp,10,15*60*1000);
    if(!limit.allowed){sendJson(res,429,{error:'Please wait before attempting another reset.'});return true;}
    try{const body=await parseJsonBody(req);sendJson(res,200,completePasswordReset(body.token,body.password));}catch(e:any){sendJson(res,400,{error:e.message||'Unable to reset password.'});}return true;
  }
  if(pathname==='/api/auth/captcha'&&method==='GET'){sendJson(res,200,issueCaptcha());return true;}
  if (pathname === '/api/auth/login' && method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const { mobileNumber, password, captchaToken, captchaAnswer } = body;
      if(!consumeCaptcha(captchaToken,captchaAnswer)){sendJson(res,400,{error:'Verification code is incorrect, expired or already used. Enter the new code.',code:'CAPTCHA_REQUIRED'});return true;}
      const cleanPhone = (mobileNumber || '').replace(/[^0-9]/g, '').slice(-10);

      const user = db.prepare(`
        SELECT id, full_name, mobile_number, password_hash, role, permissions, is_active
        FROM users WHERE mobile_number = ?
      `).get(cleanPhone) as any;

      if (!user || typeof password !== 'string' || !['admin','staff','manager'].includes(user.role) || !Security.verifyPassword(password, user.password_hash)) {
        sendJson(res, 401, { error: 'Invalid mobile number or password.' });
        return true;
      }

      if (user.is_active !== 1) {
        sendJson(res, 403, { error: 'This distributor account has been deactivated. Contact Super Distributor.' });
        return true;
      }

      logActivity(user.id,'login','account',String(user.id),'Signed in to LIFE-LINK');
      const sessionToken = Security.generateSessionToken();
      const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000;
      db.prepare('INSERT INTO auth_sessions (token, user_id, role, expires_at) VALUES (?, ?, ?, ?)').run(
        sessionToken, user.id, user.role, expiresAt
      );

      const isHttps = req.headers['x-forwarded-proto'] === 'https' || process.env.VERCEL === '1';
      res.setHeader('Set-Cookie', `lifelink_session=${sessionToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${isHttps ? '; Secure' : ''}`);

      sendJson(res, 200, {
        success: true,
        token: sessionToken,
        user: { id: user.id, name: user.full_name, phone: user.mobile_number, role: user.role }
      });
      return true;
    } catch (e: any) {
      sendJson(res, 500, { error: e.message });
      return true;
    }
  }

  if (pathname === '/api/auth/logout' && method === 'POST') {
    let token = '';
    const authHeader = req.headers['authorization'];
    if (authHeader && authHeader.startsWith('Bearer ')) token = authHeader.substring(7).trim();
    if (!token) token = req.headers.cookie?.match(/(?:^|;\s*)lifelink_session=([^;]+)/)?.[1] || '';
    const loggingUser=getAuthenticatedUser(req);if(loggingUser)logActivity(loggingUser.id,'logout','account',String(loggingUser.id),'Signed out of LIFE-LINK');
    if (token) db.prepare('DELETE FROM auth_sessions WHERE token = ?').run(token);
    if(loggingUser?.owner){ownerCookie(res,true);const ownerClear=res.getHeader('Set-Cookie') as string;res.setHeader('Set-Cookie',[ownerClear,'lifelink_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT']);}else res.setHeader('Set-Cookie', 'lifelink_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT');
    sendJson(res, 200, { success: true, message: 'Signed out successfully.' });
    return true;
  }

  if (pathname === '/api/auth/me' && method === 'GET') {
    const user = getAuthenticatedUser(req);
    if (!user) {
      sendJson(res, 401, { error: 'Not authenticated' });
      return true;
    }
    sendJson(res, 200, { user });
    return true;
  }

  // ==========================================
  // 3. 8-STEP CUSTOMER ONBOARDING (STAFF & ADMIN)
  // ==========================================
  if (pathname === '/api/customers' && method === 'POST') {
    const currentUser = getAuthenticatedUser(req);
    if (!currentUser || !canEnroll(currentUser)) {
      sendJson(res, 401, { error: 'Authentication required. Only Staff or Super Distributor can register customers.' });
      return true;
    }

    let transaction=false;
    try {
      const body = await parseJsonBody(req);
      const { personal, documents, vehicles, medical, contacts, privacy, payment } = body;

      if (!personal?.fullName || !personal?.mobileNumber) {
        sendJson(res, 400, { error: 'Customer full name and mobile number are required.' });
        return true;
      }

      if (!Array.isArray(vehicles) || vehicles.length === 0 || vehicles.length > 20) {
        sendJson(res, 400, { error: 'At least one vehicle registration is required.' });
        return true;
      }

      billingValues(payment);
      if(!vehicles.every(v=>readableEvidence(v.photoBase64)&&readableEvidence(v.rcPhotoBase64))){sendJson(res,400,{error:'Readable vehicle and RC images are required for each vehicle (minimum 640 x 480).'});return true;}
      const tokens=vehicles.map(v=>qrId(v.qrId));
      if(tokens.some(t=>!t)||new Set(tokens).size!==tokens.length){sendJson(res,400,{error:'Enter a distinct pre-printed QR ID for each vehicle.'});return true;}
      if(!vehicles.every(v=>[v.registrationNumber,v.brand,v.model,v.colour].every(x=>typeof x==='string'&&x.trim()))){sendJson(res,400,{error:'Enter complete vehicle details.'});return true;}
      db.exec('BEGIN IMMEDIATE');transaction=true;
      for(const token of tokens){
        const available=canUseSticker(currentUser,token);
        if(!available||db.prepare('SELECT id FROM qr_codes WHERE public_token=?').get(token))throw Error('QR ID is unavailable, already assigned, retired, or not generated by Super Distributor: '+token);
      }
      const customerCode = 'LL-CUST-'+randomBytes(8).toString('hex').toUpperCase();
      const workflowStatus=isAdmin(currentUser)&&body.workflowStatus==='draft'?'draft':'pending';

      // 1. Insert Customer Record
      const custRes = db.prepare(`
        INSERT INTO customers (
          customer_id, full_name, photo_url, father_guardian_name, dob, age, gender,
          mobile_number, alt_mobile_number, whatsapp_number, email, residential_address,
          city, state, pincode, created_by_user_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        customerCode,
        personal.fullName.trim(),
        personal.photoBase64 || '',
        personal.guardianName || '',
        personal.dob || '',
        personal.age || null,
        personal.gender || 'Male',
        personal.mobileNumber.trim(),
        personal.altMobileNumber || '',
        personal.whatsappNumber || personal.mobileNumber,
        personal.email || '',
        personal.address || '',
        personal.city || 'Mumbai',
        personal.state || 'Maharashtra',
        personal.pincode || '',
        currentUser.id
      );
      const customerDbId = Number(custRes.lastInsertRowid);
      db.prepare('UPDATE customers SET workflow_status=? WHERE id=?').run(workflowStatus,customerDbId);

      // 2. Insert Documents (Driving Licence & RC)
      if (documents?.dlNumber) {
        db.prepare(`
          INSERT INTO customer_documents (
            customer_id, doc_type, doc_number, expiry_date, verification_status, file_front_url, file_back_url, uploaded_by_user_id
          ) VALUES (?, 'driving_licence', ?, ?, ?, ?, ?, ?)
        `).run(customerDbId, documents.dlNumber, documents.dlExpiry || '', documents.dlStatus || 'verified', documents.dlFrontBase64 || '', documents.dlBackBase64 || '', currentUser.id);
      }

      if (documents?.rcFileBase64 || documents?.rcNumber) {
        db.prepare(`
          INSERT INTO customer_documents (
            customer_id, doc_type, doc_number, verification_status, file_front_url, uploaded_by_user_id
          ) VALUES (?, 'aadhar', ?, ?, ?, ?)
        `).run(customerDbId, String(documents.rcNumber||'').replace(/\D/g,'').slice(-4), documents.rcStatus || 'pending', documents.rcFileBase64 || '', currentUser.id);
      }

      // 3. Insert Vehicles & Associated Emergency Profiles, Contacts, QRs, Sticker Installations
      const vehCols = (db.prepare('PRAGMA table_info(vehicles)').all() as any[]).map(c => c.name);
      const hasLegacyUserId = vehCols.includes('user_id');

      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        const cleanReg = v.registrationNumber.trim().toUpperCase();
        const vehCode = 'LL-VEH-'+randomBytes(8).toString('hex').toUpperCase();

        const vRes = hasLegacyUserId
          ? db.prepare(`
              INSERT INTO vehicles (
                vehicle_id, customer_id, user_id, registration_number, vehicle_type, brand, model, colour,
                manufacturing_year, fuel_type, chassis_number, created_by_user_id
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
              vehCode,
              customerDbId,
              currentUser.id,
              cleanReg,
              v.vehicleType || 'Car',
              v.brand.trim(),
              v.model.trim(),
              v.colour.trim(),
              v.year || 2022,
              v.fuelType || 'Petrol',
              v.chassis || '',
              currentUser.id
            )
          : db.prepare(`
              INSERT INTO vehicles (
                vehicle_id, customer_id, registration_number, vehicle_type, brand, model, colour,
                manufacturing_year, fuel_type, chassis_number, created_by_user_id
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
              vehCode,
              customerDbId,
              cleanReg,
              v.vehicleType || 'Car',
              v.brand.trim(),
              v.model.trim(),
              v.colour.trim(),
              v.year || 2022,
              v.fuelType || 'Petrol',
              v.chassis || '',
              currentUser.id
            );
        const vehicleDbId = Number(vRes.lastInsertRowid);
        db.prepare("UPDATE vehicles SET photo_url=?,rc_photo_url=?,engine_number=?,extra_photos=?,evidence_required=1,photo_review_status='pending',rc_review_status='pending' WHERE id=?").run(v.photoBase64,v.rcPhotoBase64,String(v.engine||'').slice(0,100),JSON.stringify(Array.isArray(v.extraPhotos)?v.extraPhotos.filter(readableEvidence).slice(0,5):[]),vehicleDbId);

        // Emergency Profile for this vehicle
        db.prepare(`
          INSERT INTO emergency_profiles (
            vehicle_id, blood_group, blood_group_status, allergies, conditions, medications, special_instructions
          ) VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
          vehicleDbId,
          medical?.bloodGroup || 'not_provided',
          medical?.bloodGroupStatus || 'self_reported',
          medical?.allergies || '',
          medical?.conditions || '',
          medical?.medications || '',
          medical?.specialInstructions || ''
        );

        // Privacy Settings for this vehicle
        db.prepare(`
          INSERT INTO privacy_settings (
            vehicle_id, show_owner_name, show_photo, show_vehicle_details, show_blood_group,
            show_allergies, show_medications, show_medical_conditions, show_contacts, notify_owner_on_scan
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          vehicleDbId,
          privacy?.showOwnerName ? 1 : 0,
          privacy?.showPhoto ? 1 : 0,
          privacy?.showVehicleDetails ? 1 : 0,
          privacy?.showBloodGroup ? 1 : 0,
          privacy?.showAllergies ? 1 : 0,
          privacy?.showMedications ? 1 : 0,
          privacy?.showMedicalConditions ? 1 : 0,
          privacy?.showContacts ? 1 : 0,
          privacy?.notifyOwnerOnScan ? 1 : 0
        );

        // Contacts for this vehicle
        if (contacts && contacts.length > 0) {
          for (const c of contacts) {
            db.prepare(`
              INSERT INTO emergency_contacts (
                vehicle_id, full_name, relationship, mobile_number, alternate_number, whatsapp_number, priority_order
              ) VALUES (?, ?, ?, ?, ?, ?, ?)
            `).run(
              vehicleDbId,
              c.fullName.trim(),
              c.relationship.trim(),
              c.mobileNumber.trim(),
              c.alternateNumber || null,
              c.whatsappNumber || c.mobileNumber,
              c.priorityOrder || 1
            );
          }
        }

        // Reserve existing printed code; emergency access is not active until approval.
        const qrToken = tokens[i];
        const assigned=db.prepare('UPDATE qr_inventory SET vehicle_id=?,assigned_at=CURRENT_TIMESTAMP,assigned_by=? WHERE token=? AND vehicle_id IS NULL AND retired=0').run(vehicleDbId,currentUser.id,qrToken);
        if(assigned.changes!==1)throw Error('QR ID has already been assigned.');
        const qrRes = db.prepare(`
          INSERT INTO qr_codes (vehicle_id, public_token, status, generated_by_user_id)
          VALUES (?, ?, 'deactivated', ?)
        `).run(vehicleDbId, qrToken, currentUser.id);
        const qrDbId = Number(qrRes.lastInsertRowid);

        // The decal has already been generated for printing.
        db.prepare(`
          INSERT INTO sticker_installations (
            vehicle_id, qr_code_id, status, created_at
          ) VALUES (?, ?, 'printed', CURRENT_TIMESTAMP)
        `).run(vehicleDbId, qrDbId);
      }

      // 4. Billing term begins only on approval.
      createBilling(customerDbId,currentUser.id,payment);

      // 5. Activity Audit Log
      db.prepare(`
        INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details)
        VALUES (?, 'create_customer', 'customer', ?, ?)
      `).run(currentUser.id, customerCode, `Customer ${personal.fullName} enrolled with ${vehicles.length} vehicle(s)`);

      db.exec('COMMIT');transaction=false;
      sendJson(res, 201, {
        success: true,
        customerId: customerDbId,
        customerCode,
        workflowStatus, message: 'Customer saved. QR remains inactive until Super Distributor approval.'
      });
      return true;
    } catch (e: any) {
      if(transaction)db.exec('ROLLBACK');
      sendJson(res, 400, { error: e.message });
      return true;
    }
  }

  // ==========================================
  // 4. STICKER INSTALLATION PIPELINE
  // ==========================================
  const installMatch = pathname.match(/^\/api\/installations\/(\d+)$/);
  if (installMatch && method === 'PUT') {
    const user = getAuthenticatedUser(req);
    if (!user) {
      sendJson(res, 401, { error: 'Authentication required' });
      return true;
    }
    const vehicleId = parseInt(installMatch[1], 10);
    const owner=db.prepare('SELECT c.created_by_user_id,c.workflow_status FROM vehicles v JOIN customers c ON c.id=v.customer_id WHERE v.id=?').get(vehicleId) as any;
    if(!owner || owner.workflow_status==='trash' || (!isAdmin(user)&&(owner.created_by_user_id!==user.id||!user.permissions.includes('mark_installed')))){sendJson(res,403,{error:'Not authorized for this vehicle.'});return true;}
    const body = await parseJsonBody(req);
    const status = body.status || 'installed';

    if (status === 'installed') {
      db.prepare(`
        UPDATE sticker_installations
        SET status = 'installed', installed_by_user_id = ?, installed_at = CURRENT_TIMESTAMP, installation_notes = ?
        WHERE vehicle_id = ?
      `).run(user.id, body.notes || 'Physically installed on vehicle windshield', vehicleId);
    } else if (status === 'printed') {
      db.prepare(`
        UPDATE sticker_installations
        SET status = 'printed', printed_by_user_id = ?, printed_at = CURRENT_TIMESTAMP
        WHERE vehicle_id = ?
      `).run(user.id, vehicleId);
    }

    db.prepare(`
      INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details)
      VALUES (?, 'update_sticker', 'vehicle', ?, ?)
    `).run(user.id, vehicleId.toString(), `Sticker marked as ${status}`);

    sendJson(res, 200, { success: true, status });
    return true;
  }

  // ==========================================
  // 5. STAFF OVERVIEW DATA
  // ==========================================
  if (pathname === '/api/staff/overview' && method === 'GET') {
    const user = getAuthenticatedUser(req);
    if (!user) {
      sendJson(res, 401, { error: 'Staff authentication required' });
      return true;
    }

    const allowed=isAdmin(user)?'1=1':"c.created_by_user_id=? AND c.workflow_status!='trash'";
    const scope=isAdmin(user)?[]:[user.id];
    const totalCustomers = (db.prepare('SELECT count(*) as c FROM customers c WHERE '+allowed).get(...scope) as any).c;
    const totalVehicles = (db.prepare('SELECT count(*) as c FROM vehicles v JOIN customers c ON c.id=v.customer_id WHERE '+allowed).get(...scope) as any).c;
    const installedStickers = (db.prepare("SELECT count(*) as c FROM sticker_installations s JOIN vehicles v ON v.id=s.vehicle_id JOIN customers c ON c.id=v.customer_id WHERE s.status='installed' AND "+allowed).get(...scope) as any).c;
    const pendingStickers = (db.prepare("SELECT count(*) as c FROM sticker_installations s JOIN vehicles v ON v.id=s.vehicle_id JOIN customers c ON c.id=v.customer_id WHERE s.status!='installed' AND "+allowed).get(...scope) as any).c;

    const customers = db.prepare(`
      SELECT c.*,
             (SELECT count(*) FROM vehicles WHERE customer_id = c.id) as vehicle_count,
             (SELECT count(*) FROM customer_documents WHERE customer_id = c.id AND doc_type = 'driving_licence' AND verification_status = 'verified') as dl_verified
      FROM customers c
      WHERE ${allowed}
      ORDER BY c.id DESC LIMIT 50
    `).all(...scope) as any[];

    const installations = db.prepare(`
      SELECT si.*, v.registration_number, v.brand, v.model, c.id as customer_id, c.full_name as owner_name
      FROM sticker_installations si
      JOIN vehicles v ON si.vehicle_id = v.id
      JOIN customers c ON v.customer_id = c.id
      WHERE ${allowed}
      ORDER BY si.id DESC LIMIT 50
    `).all(...scope) as any[];

    const scans = db.prepare(`
      SELECT s.*, v.registration_number
      FROM qr_scan_logs s
      JOIN vehicles v ON s.vehicle_id = v.id
      JOIN customers c ON c.id=v.customer_id
      WHERE ${allowed}
      ORDER BY s.scanned_at DESC LIMIT 20
    `).all(...scope) as any[];

    sendJson(res, 200, {
      stats: { totalCustomers, totalVehicles, installedStickers, pendingStickers },
      customers,
      installations,
      scans
    });
    return true;
  }

  // ==========================================
  // 6. SUPER DISTRIBUTOR MASTER DATA & STAFF CREATION
  // ==========================================
  if (pathname === '/api/admin/master-data' && method === 'GET') {
    const user = getAuthenticatedUser(req);
    if (!user || user.role !== 'admin') {
      sendJson(res, 403, { error: 'Super Distributor privilege required' });
      return true;
    }

    const totalCustomers = (db.prepare('SELECT count(*) as c FROM customers').get() as any).c;
    const totalVehicles = (db.prepare('SELECT count(*) as c FROM vehicles').get() as any).c;
    const activeQRs = (db.prepare("SELECT count(*) as c FROM qr_codes WHERE status = 'active'").get() as any).c;
    const installedStickers = (db.prepare("SELECT count(*) as c FROM sticker_installations WHERE status = 'installed'").get() as any).c;
    const pendingStickers = (db.prepare("SELECT count(*) as c FROM sticker_installations WHERE status != 'installed'").get() as any).c;
    const totalScans = (db.prepare('SELECT count(*) as c FROM qr_scan_logs').get() as any).c;

    const customers = db.prepare(`
      SELECT c.*, u.full_name as creator_name,
             (SELECT count(*) FROM vehicles WHERE customer_id = c.id) as vehicle_count,
             (SELECT count(*) FROM customer_documents WHERE customer_id = c.id AND doc_type = 'driving_licence' AND verification_status = 'verified') as dl_verified
      FROM customers c
      LEFT JOIN users u ON c.created_by_user_id = u.id
      ORDER BY c.id DESC
    `).all() as any[];

    const vehicles = db.prepare(`
      SELECT v.*, c.full_name as customer_name, q.id as qr_id, q.public_token, q.status as qr_status, si.status as installation_status
      FROM vehicles v
      JOIN customers c ON v.customer_id = c.id
      LEFT JOIN qr_codes q ON v.id = q.vehicle_id
      LEFT JOIN sticker_installations si ON v.id = si.vehicle_id
      ORDER BY v.id DESC
    `).all() as any[];

    const installations = db.prepare(`
      SELECT si.*, v.registration_number, v.brand, v.model, c.full_name as owner_name
      FROM sticker_installations si
      JOIN vehicles v ON si.vehicle_id = v.id
      JOIN customers c ON v.customer_id = c.id
      ORDER BY si.id DESC
    `).all() as any[];

    const staff = db.prepare(`
      SELECT id, full_name, mobile_number, email, permissions, is_active, created_at
      FROM users
      WHERE role IN ('staff','manager') AND removed_at IS NULL
      ORDER BY id DESC
    `).all() as any[];

    const scans = db.prepare(`
      SELECT s.*, v.registration_number
      FROM qr_scan_logs s
      LEFT JOIN vehicles v ON s.vehicle_id = v.id
      ORDER BY s.scanned_at DESC LIMIT 50
    `).all() as any[];

    const enquiries = db.prepare(`
      SELECT * FROM customer_enquiries ORDER BY id DESC LIMIT 50
    `).all() as any[];

    const audit = db.prepare(`
      SELECT a.*, u.full_name as user_name
      FROM activity_logs a
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.id DESC LIMIT 50
    `).all() as any[];

    sendJson(res, 200, {
      stats: { totalCustomers, totalVehicles, activeQRs, installedStickers, pendingStickers, totalScans },
      customers,
      vehicles,
      installations,
      staff,
      scans,
      enquiries,
      audit
    });
    return true;
  }

  if (pathname === '/api/admin/staff' && method === 'POST') {
    const user = getAuthenticatedUser(req);
    if (!user || user.role !== 'admin') {
      sendJson(res, 403, { error: 'Super Distributor privilege required' });
      return true;
    }
    const body = await parseJsonBody(req);
    const { fullName, mobileNumber, password, email } = body;const role=body.role==='manager'?'manager':'staff';
    if (typeof fullName!=='string'||!fullName.trim()||fullName.length>100||typeof mobileNumber!=='string'||!/^\d{10}$/.test(mobileNumber)||typeof password!=='string'||password.length<8||password.length>128) {
      sendJson(res, 400, { error: 'Enter a name, 10 digit mobile number and password of at least 8 characters.' });
      return true;
    }
    if(db.prepare('SELECT id FROM users WHERE mobile_number=?').get(mobileNumber)){sendJson(res,409,{error:'This mobile number already belongs to an account.'});return true;}
    const passHash = Security.hashPassword(password);
    const permJson = JSON.stringify(['add_customer', 'view_customer', 'upload_docs', 'mark_installed', 'view_scans']);
    db.prepare(`
      INSERT INTO users (full_name, mobile_number, email, password_hash, role, permissions, is_active, created_by_user_id)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    `).run(fullName.trim(), mobileNumber.trim(), email || null, passHash, role, permJson, user.id);

    logActivity(user.id,'create_staff','staff',mobileNumber,'Created '+(role==='manager'?'administrator':'staff')+' account: '+fullName.trim());
    sendJson(res, 201, { success: true, message: 'Account created successfully.' });
    return true;
  }

  const staffToggleMatch = pathname.match(/^\/api\/admin\/staff\/(\d+)\/toggle$/);
  if (staffToggleMatch && method === 'POST') {
    const user = getAuthenticatedUser(req);
    if (!user || user.role !== 'admin') {
      sendJson(res, 403, { error: 'Super Distributor privilege required' });
      return true;
    }
    const staffId = parseInt(staffToggleMatch[1], 10);
    const current = db.prepare("SELECT is_active FROM users WHERE id = ? AND role='staff' AND removed_at IS NULL").get(staffId) as any;
    if(!current){sendJson(res,404,{error:'Staff member not found.'});return true;}
    const newActive = current?.is_active === 1 ? 0 : 1;
    db.prepare("UPDATE users SET is_active = ? WHERE id = ? AND role='staff'").run(newActive, staffId);
    db.prepare('DELETE FROM auth_sessions WHERE user_id=?').run(staffId);db.prepare('DELETE FROM password_reset_tokens WHERE user_id=?').run(staffId);
    logActivity(user.id,newActive?'resume_staff':'pause_staff','staff',String(staffId),'Login access changed');
    sendJson(res, 200, { success: true, is_active: newActive });
    return true;
  }

  const adminRevokeMatch = pathname.match(/^\/api\/admin\/qr-codes\/(\d+)\/revoke$/);
  if (adminRevokeMatch && method === 'POST') {
    const user = getAuthenticatedUser(req);
    if (!user || user.role !== 'admin') {
      sendJson(res, 403, { error: 'Super Distributor privilege required' });
      return true;
    }
    const qrId = parseInt(adminRevokeMatch[1], 10);
    db.prepare("UPDATE qr_codes SET status = 'revoked', revoked_at = CURRENT_TIMESTAMP WHERE id = ?").run(qrId);
    logActivity(user.id,'revoke_qr','qr',String(qrId),'QR code revoked');
    sendJson(res, 200, { success: true, message: 'QR code revoked.' });
    return true;
  }

  // ==========================================
  // 7. PUBLIC EMERGENCY SCAN ENDPOINTS
  if(['/api/scanner/request','/api/scanner/verify'].includes(pathname)){res.setHeader('Cache-Control','private, no-store');if(method!=='POST'){sendJson(res,405,{error:'Method not allowed.'});return true;}try{const body=await parseJsonBody(req),r=await scannerOtpAction(req,res,pathname,body);sendJson(res,r.status,r.data);}catch{sendJson(res,400,{error:'Unable to process verification. Please retry.'});}return true;}
  // ==========================================
  const scanMatch = pathname.match(/^\/api\/emergency\/scan\/([A-Za-z0-9\-]+)$/);
  if (scanMatch && method === 'GET') {
    const publicToken = scanMatch[1];
    const inactive=qrAccess(publicToken);
    if(inactive){sendJson(res,inactive.status==='not_found'?404:410,inactive);return true;}
    res.setHeader('Cache-Control','private, no-store');if(!scannerAllowed(req,publicToken)){sendJson(res,403,{error:'Mobile verification required.',path:scannerVerifyPath(publicToken)});return true;}
    const userAgent = req.headers['user-agent'] || 'Bystander Smartphone';
    const lat = url.searchParams.get('lat') ? parseFloat(url.searchParams.get('lat')!) : undefined;
    const lng = url.searchParams.get('lng') ? parseFloat(url.searchParams.get('lng')!) : undefined;

    const result = EmergencyService.getPublicEmergencyData(publicToken, {
      ip: clientIp,
      userAgent,
      lat,
      lng,
      action: 'viewed'
    });

    if (result.status === 'not_found') {
      sendJson(res, 404, result);
      return true;
    }
    if (result.status === 'revoked' || result.status === 'deactivated') {
      sendJson(res, 410, result);
      return true;
    }

    scannerProfileViewed(req,publicToken);
    sendJson(res, 200, result);
    return true;
  }

  if (pathname === '/api/emergency/share-location' && method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const { publicToken, lat, lng, contactPhone, action } = body;

      if (!publicToken || ((lat === undefined || lng === undefined) && !action)) {
        sendJson(res, 400, { error: 'Token and GPS coordinates or action are required.' });
        return true;
      }
      const inactive=qrAccess(publicToken);if(inactive){sendJson(res,410,{error:'QR sticker is not active.'});return true;}
      if(!scannerAllowed(req,publicToken)){sendJson(res,403,{error:'Mobile verification required.'});return true;}

      const qr = db.prepare('SELECT id, vehicle_id FROM qr_codes WHERE public_token = ?').get(publicToken) as any;
      if (qr) {
        const ipHash = Security.hashIP(clientIp);
        db.prepare(`
          INSERT INTO qr_scan_logs (qr_code_id, vehicle_id, ip_hash, user_agent, approximate_lat, approximate_lng, helper_action)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(qr.id, qr.vehicle_id, ipHash, req.headers['user-agent'] || 'Smartphone GPS', lat ?? null, lng ?? null, action || 'shared_location');
      }

      if (lat === undefined || lng === undefined) {
        sendJson(res, 200, { success: true, message: 'Helper action recorded.' });
        return true;
      }

      const vehicle = db.prepare('SELECT registration_number FROM vehicles WHERE id = ?').get(qr?.vehicle_id) as any;
      const ep = db.prepare('SELECT e.blood_group FROM emergency_profiles e JOIN privacy_settings p ON p.vehicle_id=e.vehicle_id WHERE e.vehicle_id=? AND p.show_blood_group=1').get(qr?.vehicle_id) as any;

      let waLink = '';
      if (contactPhone) {
        waLink = GeoService.createWhatsAppEmergencyLink(
          contactPhone,
          vehicle?.registration_number || 'Registered Vehicle',
          ep?.blood_group || '',
          lat,
          lng
        );
      }

      sendJson(res, 200, {
        success: true,
        message: 'Accident GPS coordinates recorded.',
        googleMapsLink: `https://www.google.com/maps?q=${lat},${lng}`,
        whatsAppLink: waLink
      });
      return true;
    } catch (e: any) {
      sendJson(res, 500, { error: e.message });
      return true;
    }
  }

  if (pathname === '/api/emergency/nearby-hospitals' && method === 'GET') {
    const lat = url.searchParams.get('lat') ? parseFloat(url.searchParams.get('lat')!) : undefined;
    const lng = url.searchParams.get('lng') ? parseFloat(url.searchParams.get('lng')!) : undefined;
    const hospitals = GeoService.getNearbyHospitals(lat, lng, 8);
    sendJson(res, 200, { hospitals });
    return true;
  }

  if (pathname === '/api/emergency/ambulances' && method === 'GET') {
    const ambulances = GeoService.getAmbulanceServices();
    sendJson(res, 200, { ambulances });
    return true;
  }

  if (pathname === '/api/emergency/report-abuse' && method === 'POST') {
    try {
      const body = await parseJsonBody(req);
      const { publicToken, reason, reporterInfo } = body;
      const qr = db.prepare('SELECT id, vehicle_id FROM qr_codes WHERE public_token = ?').get(publicToken) as any;
      db.prepare(`
        INSERT INTO abuse_reports (qr_code_id, vehicle_id, reporter_info, reason)
        VALUES (?, ?, ?, ?)
      `).run(qr?.id || null, qr?.vehicle_id || null, reporterInfo || clientIp, reason || 'Unspecified concern');

      sendJson(res, 200, { success: true, message: 'Report submitted for review.' });
      return true;
    } catch (e: any) {
      sendJson(res, 500, { error: e.message });
      return true;
    }
  }

  return false;
}

