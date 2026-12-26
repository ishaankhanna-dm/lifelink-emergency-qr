import { Database } from './db/database.ts';
import { randomBytes } from 'node:crypto';
import { isAdmin, logActivity } from './workspace.ts';
type R=Record<string,any>;
export const validSticker=(s:string)=>/^(?:LL-[A-Z0-9-]{8,70}|\d{6}[A-Z0-9]{5})$/.test(s);
const db=()=>Database.get();
export function migrateDistribution(){
 const d=db(),col=(t:string,n:string,s:string)=>{if(!(d.prepare('PRAGMA table_info('+t+')').all() as R[]).some(x=>x.name===n))d.exec('ALTER TABLE '+t+' ADD COLUMN '+n+' '+s)};
 col('qr_inventory','allocated_to','INTEGER');col('qr_inventory','allocated_at','TEXT');col('qr_inventory','downloaded_at','TEXT');
 col('vehicles','qr_enabled','INTEGER NOT NULL DEFAULT 1');col('vehicles','engine_number','TEXT');col('vehicles','extra_photos','TEXT DEFAULT E\'[]\''.replace("E'","'"));
 d.exec("CREATE TABLE IF NOT EXISTS sticker_batches(batch TEXT PRIMARY KEY,quantity INTEGER NOT NULL,requested_by INTEGER NOT NULL,requested_at TEXT DEFAULT CURRENT_TIMESTAMP,approved_by INTEGER,approved_at TEXT,alert TEXT NOT NULL DEFAULT 'EMERGENCY SCAN');CREATE TABLE IF NOT EXISTS activation_outbox(customer_id INTEGER NOT NULL,channel TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'queued',created_at TEXT DEFAULT CURRENT_TIMESTAMP,attempted_at TEXT,PRIMARY KEY(customer_id,channel),FOREIGN KEY(customer_id) REFERENCES customers(id) ON DELETE CASCADE);CREATE TRIGGER IF NOT EXISTS protect_sticker_inventory BEFORE DELETE ON qr_inventory BEGIN SELECT RAISE(ABORT,'Printed sticker IDs cannot be deleted');END;");
 col('sticker_batches','cancelled_at','TEXT');col('sticker_batches','cancelled_by','INTEGER');
 d.exec("UPDATE qr_inventory SET allocated_to=(SELECT created_by_user_id FROM vehicles WHERE id=qr_inventory.vehicle_id) WHERE allocated_to IS NULL AND vehicle_id IS NOT NULL");
}
export function canUseSticker(user:R,token:string){
 const r=db().prepare('SELECT allocated_to,vehicle_id,retired FROM qr_inventory WHERE token=?').get(token) as R|undefined;
 return !!r&&!r.retired&&!r.vehicle_id&&(r.allocated_to===user.id||(isAdmin(user as any)&&r.allocated_to==null));
}
const dateId=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'2-digit',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).filter(x=>x.type!=='literal').reduce((a,x)=>({...a,[x.type]:x.value}),{} as R);
export function distributionAction(user:R,path:string,body:R){
 const d=db(),admin=isAdmin(user as any);
 const tx=(f:()=>any)=>{d.exec('BEGIN IMMEDIATE');try{const r=f();d.exec('COMMIT');return r}catch(e){d.exec('ROLLBACK');throw e}};
 if(path==='/api/operations/batches'){
  const quantity=Number(body.count);if(!Number.isSafeInteger(quantity)||quantity<1||quantity>1000)throw Error('Enter a batch size from 1 to 1,000 stickers.');
  const alert=String(body.alert||'EMERGENCY SCAN').trim().slice(0,60)||'EMERGENCY SCAN';
  const batch=tx(()=>{const p=dateId(),prefix=p.year+p.month+p.day;const n=(d.prepare("SELECT count(*) n FROM sticker_batches WHERE batch LIKE ?").get(prefix+'-%') as R).n+1;const b=prefix+'-'+String(n).padStart(3,'0');d.prepare('INSERT INTO sticker_batches(batch,quantity,requested_by,alert) VALUES(?,?,?,?)').run(b,quantity,user.id,alert);logActivity(user.id,'request_sticker_batch','qr_batch',b,quantity+' stickers requested');return b;});
  return {status:201,data:{success:true,batch,count:quantity,pending:true}};
 }
 if(path==='/api/operations/batch-approve'){
  if(!admin)throw Error('Super Distributor approval required.');
  const batch=String(body.batch);
  const count=tx(()=>{const b=d.prepare('SELECT * FROM sticker_batches WHERE batch=?').get(batch) as R;if(!b||b.approved_at||b.cancelled_at)throw Error('Batch is not awaiting approval.');
    const p=dateId(),prefix=p.year+p.month+p.day;const ins=d.prepare('INSERT INTO qr_inventory(token,batch,generated_by) VALUES(?,?,?)');let i=0;
    while(i<b.quantity){const token=prefix+randomBytes(4).readUInt32BE().toString(36).toUpperCase().padStart(7,'0').slice(-5);if(d.prepare('SELECT token FROM qr_inventory WHERE token=? UNION SELECT public_token FROM qr_codes WHERE public_token=?').get(token,token))continue;ins.run(token,batch,b.requested_by);i++}
    d.prepare('UPDATE sticker_batches SET approved_at=CURRENT_TIMESTAMP,approved_by=? WHERE batch=?').run(user.id,batch);logActivity(user.id,'approve_sticker_batch','qr_batch',batch,i+' permanent QR IDs approved');return i;});
  return {status:200,data:{success:true,batch,count}};
 }
 if(path==='/api/operations/batch-recover'){
  if(user.owner!==true)throw Error('Website Owner access required.');
  const batch=String(body.batch||''),created=String(body.created||''),alert=String(body.alert||'EMERGENCY SCAN').trim().slice(0,60)||'EMERGENCY SCAN';
  if(!/^\d{6}-\d{3,6}$/.test(batch)||!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(created)||!Array.isArray(body.rows)||!body.rows.length||body.rows.length>1000)throw Error('Invalid existing batch backup.');
  const rows=body.rows as R[],seen=new Set<string>();
  const count=tx(()=>{if(d.prepare('SELECT batch FROM sticker_batches WHERE batch=? UNION SELECT batch FROM qr_inventory WHERE batch=?').get(batch,batch))throw Error('This batch already exists; recovery cannot overwrite any existing data.');
    for(const r of rows){const token=String(r.token||'');if(!/^\d{6}[A-Z0-9]{5}$/.test(token)||seen.has(token)||d.prepare('SELECT token FROM qr_inventory WHERE token=? UNION SELECT public_token FROM qr_codes WHERE public_token=?').get(token,token))throw Error('Invalid or already existing QR ID: '+token);seen.add(token);if(r.target&&!d.prepare("SELECT id FROM users WHERE id=? AND role IN ('admin','manager','staff') AND removed_at IS NULL").get(Number(r.target)))throw Error('Missing allocation account '+r.target);}
    d.prepare('INSERT INTO sticker_batches(batch,quantity,requested_by,requested_at,approved_by,approved_at,alert) VALUES(?,?,?,?,?,?,?)').run(batch,rows.length,user.id,created,user.id,created,alert);
    const ins=d.prepare('INSERT INTO qr_inventory(token,batch,created_at,generated_by,allocated_to,allocated_at,downloaded_at) VALUES(?,?,?,?,?,?,?)');const hist=d.prepare('INSERT INTO qr_history_events(token,action,actor) VALUES(?,?,?)');
    for(const r of rows){ins.run(r.token,batch,created,user.id,r.target?Number(r.target):null,r.target?created:null,r.printed===true?created:null);hist.run(r.token,'recovered_sticker_backup',user.id);}
    logActivity(user.id,'recover_sticker_batch','qr_batch',batch,rows.length+' original QR IDs recovered from verified backup');return rows.length;});
  return {status:200,data:{success:true,count}};
 }
 if(path==='/api/operations/batch-reset'){
  if(user.owner!==true)throw Error('Website Owner access required.');
  const batch=String(body.batch||'');
  const count=tx(()=>{const result=d.prepare("UPDATE sticker_batches SET cancelled_at=CURRENT_TIMESTAMP,cancelled_by=? WHERE approved_at IS NULL AND cancelled_at IS NULL AND NOT EXISTS(SELECT 1 FROM qr_inventory i WHERE i.batch=sticker_batches.batch)"+(batch?' AND batch=?':'')).run(user.id,...(batch?[batch]:[]));const n=Number(result.changes);if(n)logActivity(user.id,'cancel_sticker_batch_requests','qr_batch',batch||null,n+' pending requests cancelled; no sticker IDs changed');return n;});
  return {status:200,data:{success:true,count}};
 }
 if(path==='/api/operations/deallocate'||path==='/api/operations/sticker-remove'){
  const remove=path.endsWith('sticker-remove');if(remove?user.owner!==true:!admin)throw Error(remove?'Website Owner access required.':'Super Distributor access required.');
  const batch=String(body.batch||''),tokens=Array.isArray(body.tokens)?[...new Set(body.tokens.map(String))]:[];if((!batch&&!tokens.length)||(batch&&tokens.length)||tokens.length>1000||(!remove&&batch))throw Error('Select valid QR IDs or an eligible batch.');
  const count=tx(()=>{const base="vehicle_id IS NULL AND assigned_at IS NULL AND retired=0 AND NOT EXISTS(SELECT 1 FROM qr_codes q WHERE q.public_token=qr_inventory.token)";
    const rows:R[]=batch?d.prepare('SELECT * FROM qr_inventory WHERE batch=? AND retired=0').all(batch) as R[]:tokens.map(token=>d.prepare('SELECT * FROM qr_inventory WHERE token=?').get(token) as R);
    if(!rows.length||rows.some(r=>!r||r.retired||r.vehicle_id||r.assigned_at||(remove?!!r.allocated_to:!r.allocated_to)||d.prepare('SELECT id FROM qr_codes WHERE public_token=?').get(r.token)))throw Error(remove?'Only unallotted, never customer-assigned IDs can be removed. For a mixed batch, select unallotted IDs individually.':'Only allotted stickers not yet linked to customers can be de-allotted.');
    const stmt=d.prepare('UPDATE qr_inventory SET '+(remove?'retired=1':'allocated_to=NULL,allocated_at=NULL')+' WHERE token=? AND '+base+(remove?' AND allocated_to IS NULL':' AND allocated_to IS NOT NULL'));
    const hist=d.prepare('INSERT INTO qr_history_events(token,action,actor) VALUES(?,?,?)');for(const r of rows){if(!stmt.run(r.token).changes)throw Error('Stock changed; refresh and retry.');hist.run(r.token,remove?'retired_by_owner':'deallotted_from_'+r.allocated_to,user.id);}
    logActivity(user.id,remove?'remove_unallotted_stickers':'deallocate_stickers','qr_batch',batch||null,rows.length+' QR IDs '+(remove?'retired by Owner, never deleted':'returned to unallocated stock')+(remove?'':'; previous account IDs '+[...new Set(rows.map(r=>r.allocated_to))].join(', ')));return rows.length;});
  return {status:200,data:{success:true,count}};
 }
 if(path==='/api/operations/allocate'){
  if(!admin)throw Error('Super Distributor access required.');
  const target=Number(body.target),batch=String(body.batch||'');
  const codes=Array.isArray(body.tokens)?[...new Set(body.tokens.map(String))]:[];
  if(codes.length>200)throw Error('Select up to 200 stickers or use quantity allocation.');
  const byQuantity=body.quantity!==undefined,quantity=Number(body.quantity);
  if(byQuantity&&(!Number.isSafeInteger(quantity)||quantity<1))throw Error('Enter a positive whole-number quantity.');
  const batches=Array.isArray(body.batches)?[...new Set(body.batches.map(String))]:[];
  if(batches.length>500||batches.some(b=>!b||b.length>100))throw Error('Invalid batch selection.');
  if(byQuantity&&(codes.length||batch))throw Error('Choose one allocation method.');
  const available="allocated_to IS NULL AND vehicle_id IS NULL AND assigned_at IS NULL AND retired=0 AND NOT EXISTS(SELECT 1 FROM qr_codes q WHERE q.public_token=qr_inventory.token)";
  const result=tx(()=>{
    const account=d.prepare("SELECT id,role FROM users WHERE id=? AND is_active=1 AND removed_at IS NULL AND role IN ('admin','manager','staff')").get(target);if(!account)throw Error('Choose an active distributor.');
    let rows:R[]=[];
    if(codes.length){rows=codes.map(token=>{const r=d.prepare('SELECT token,batch FROM qr_inventory WHERE token=? AND '+available).get(token) as R;if(!r)throw Error('Sticker already allocated, assigned, retired or unavailable: '+token);return r;});}
    else if(byQuantity){const where=available+(batches.length?' AND batch IN ('+batches.map(()=>'?').join(',')+')':'');const stock=Number((d.prepare('SELECT count(*) n FROM qr_inventory WHERE '+where).get(...batches) as R).n);if(quantity>stock)throw Error('Only '+stock+' unallocated stickers available in the selected batches. No changes made.');rows=d.prepare('SELECT token,batch FROM qr_inventory WHERE '+where+' ORDER BY created_at ASC,batch ASC,token ASC LIMIT ?').all(...batches,quantity) as R[];}
    else if(batch){rows=d.prepare('SELECT token,batch FROM qr_inventory WHERE batch=? AND '+available+' ORDER BY token').all(batch) as R[];}
    if(!rows.length)throw Error('No unallocated stickers selected.');
    const update=d.prepare('UPDATE qr_inventory SET allocated_to=?,allocated_at=CURRENT_TIMESTAMP WHERE token=? AND '+available),history=d.prepare('INSERT INTO qr_history_events(token,action,actor) VALUES(?,?,?)');
    const affected=new Set<string>();for(const r of rows){if(!update.run(target,r.token).changes)throw Error('Sticker stock changed. Refresh and try again.');history.run(r.token,'allotted_to_distributor',user.id);affected.add(r.batch);}
    logActivity(user.id,'allocate_stickers','qr_batch',batch||null,rows.length+' stickers allotted to account '+target+' across batches: '+[...affected].join(', '));
    return {count:rows.length,batches:[...affected]};
  });
  return {status:200,data:{success:true,...result}};
 }
 if(path==='/api/operations/qr-toggle'){
  const id=Number(body.vehicleId),enabled=body.enabled===true?1:body.enabled===false?0:-1;
  const v=d.prepare("SELECT v.id,c.created_by_user_id,c.workflow_status FROM vehicles v JOIN customers c ON c.id=v.customer_id WHERE v.id=?").get(id) as R;
  if(!v||(!admin&&v.created_by_user_id!==user.id)||enabled<0||v.workflow_status!=='published')throw Error('Only authorized operators can change published QR access.');
  tx(()=>{d.prepare('UPDATE vehicles SET qr_enabled=? WHERE id=?').run(enabled,id);d.prepare('INSERT INTO qr_history_events(token,action,actor) SELECT public_token,?,? FROM qr_codes WHERE vehicle_id=?').run(enabled?'scan_enabled':'scan_paused',user.id,id);logActivity(user.id,enabled?'scan_enabled':'scan_paused','vehicle',String(id),'Public scan access '+(enabled?'enabled':'paused'));});
  return {status:200,data:{success:true}};
 }
 return null;
}
export function publicDistributor(token:string){
 return db().prepare("SELECT u.full_name,u.mobile_number FROM users u WHERE u.id=COALESCE((SELECT allocated_to FROM qr_inventory WHERE token=?),(SELECT v.created_by_user_id FROM qr_codes q JOIN vehicles v ON v.id=q.vehicle_id WHERE q.public_token=?),(SELECT generated_by FROM qr_inventory WHERE token=?)) AND u.removed_at IS NULL AND u.is_active=1").get(token,token,token) as R|undefined;
}
export function queueActivation(id:number){
 const c=db().prepare('SELECT email,whatsapp_number,mobile_number FROM customers WHERE id=?').get(id) as R;
 for(const ch of ['email','whatsapp']){if(ch==='email'?!c.email:!(c.whatsapp_number||c.mobile_number))continue;db().prepare('INSERT OR IGNORE INTO activation_outbox(customer_id,channel,status) VALUES(?,?,?)').run(id,ch,process.env.LIFELINK_ACTIVATION_WEBHOOK?'queued':'waiting_provider');}
}
export async function dispatchActivations(){
 const hook=process.env.LIFELINK_ACTIVATION_WEBHOOK,secret=process.env.LIFELINK_ACTIVATION_SECRET;if(!hook||!secret||!hook.startsWith('https://'))return;
 const d=db(),rows=d.prepare("SELECT o.*,c.email,c.whatsapp_number,c.mobile_number,c.full_name FROM activation_outbox o JOIN customers c ON c.id=o.customer_id WHERE o.status IN ('queued','waiting_provider','failed') AND c.workflow_status='published' LIMIT 20").all() as R[];
 for(const r of rows){const q=d.prepare("SELECT q.public_token FROM qr_codes q JOIN vehicles v ON v.id=q.vehicle_id WHERE v.customer_id=? AND v.qr_enabled=1 AND q.status='active'").all(r.customer_id) as R[];if(!q.length)continue;
 const claim=d.prepare("UPDATE activation_outbox SET status='sending',attempted_at=CURRENT_TIMESTAMP WHERE customer_id=? AND channel=? AND status IN ('queued','waiting_provider','failed')").run(r.customer_id,r.channel);if(!claim.changes)continue;
 try{const result=await fetch(hook,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+secret,'Idempotency-Key':'lifelink-activation-'+r.customer_id+'-'+r.channel},body:JSON.stringify({channel:r.channel,to:r.channel==='email'?r.email:r.whatsapp_number||r.mobile_number,message:'Hello '+r.full_name+', your LIFE-LINK vehicle emergency QR is approved and live: '+q.map(x=>'https://lifelink-private-demo.vercel.app/emergency/'+x.public_token).join(' ')}),signal:AbortSignal.timeout(7000)});if(!result.ok)throw Error('Delivery failed');d.prepare("UPDATE activation_outbox SET status='sent' WHERE customer_id=? AND channel=?").run(r.customer_id,r.channel)}catch{d.prepare("UPDATE activation_outbox SET status='failed' WHERE customer_id=? AND channel=?").run(r.customer_id,r.channel)}
 }
}

