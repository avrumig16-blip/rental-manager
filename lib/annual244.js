'use strict';
const core=require('./core'),docs=require('./property-documents'),old=require('./indexation-automation153'),C=require('../assets/indexation-cycle100'),R=require('../assets/indexation-rules153'),A=require('../assets/address-model'),M=require('../assets/tenant-flow-model95'),L=require('../assets/lease-notice-model'),bank=require('../assets/bank-identifiers85'),crypto=require('crypto'),letter=require('./landlord244');
const enc=encodeURIComponent,hash=o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex'),version='FL-34-244.1',eq=(a,b)=>String(a)===String(b);
const check=(ok,msg='Review the lease before continuing.')=>{if(!ok)throw new Error(msg)};
const clean=v=>typeof v==='string'&&v.trim()&&!/[\r\n<>]/.test(v)&&v.length<230?v.trim():'';
const email=v=>!!clean(v)&&/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(v)&&!/no.?reply@/i.test(v);
const query=(wid,id)=>'workspace_id=eq.'+enc(wid)+'&tenant_id=eq.'+enc(id);
const path=(r)=>'annual244?'+query(r.workspace_id,r.tenant_id);
const cents=v=>{check(/^\d{1,8}(\.\d{1,2})?$/.test(String(v)),'Check rent and charge amounts.');return Math.round(Number(v)*100)};
const today=C.today;
function cycle(start,now){
 if(!C.day(start))return '';
 const cur=C.current(start,now);
 return cur.slice(0,7)<now.slice(0,7)?R.next(start,now):cur
}
function identity(wid,id,day){
 const x=JSON.parse(process.env.MR244_IDENTITIES||'{}')[wid+'/'+id];
 if(!x||!email(x.from)||!email(x.reply)||!clean(x.proof)||!C.day(x.verified)||x.verified>day||!C.day(x.expires)||x.expires<day||x.monitored!==true||x.providerVerified!==true)return null;
 return {from:x.from,reply:x.reply,proof:x.proof,verified:x.verified,expires:x.expires,ownerName:clean(x.legalName),ownerAddress:clean(x.address)}
}
async function source(c,id,day){
 const x=await old.context(c,id),t=x.tenant,o=x.owner||{},meta=old.leaseMeta(t),lease=L.contract(t,x.contracts),a=await require('./reminder-mail72').bankFor(c.wid,t);
 const start=lease.start_date,due=cycle(start,day),name=clean(o.legal_name||o.company_name||o.name),address=clean(A.format(o)),sender=identity(c.wid,o.id,day);
 const s={id:t.id,owner:o.id,name,address,sender,tenant:clean(t.name),to:t.email,place:clean(x.property),unit:x.units[0]?.unit_number,start,signed:lease.signed_date,region:x.leaseTenant.lease_region,epc:String(meta.epc_label??t.epc_label??'').toUpperCase(),base:t.base_rent,current:old.currentRent(t),costs:M.costItems(t).map(k=>({amount:k.amount,mode:k.mode||'fixed'})),iban:bank.iban(a?.iban),holder:clean(a?.account_holder),account:a?.id,ref:clean(t.rent_reference),due,version};
 const issues=[],test=(v,m)=>{if(!v)issues.push(m)};
 test(t.active!==false&&!t.deleted_at&&!t.archived_at&&!t.ended_at&&(!t.tenancy_end_date||t.tenancy_end_date>=due),'Check the active lease.');
 test(x.units.length===1&&s.place&&o.id,'Verify a single unit and landlord.');
 test(s.name&&s.address&&s.tenant&&email(s.to),'Check names, landlord address and tenant email.');
 test(sender&&sender.ownerName===name&&sender.ownerAddress===address,'Verify the landlord identity, legal address and monitored reply mailbox.');
 test(s.region==='flanders'&&lease.lease_kind!=='commercial'&&t.primary_residence!==false&&['residential','nine_year','short',undefined,null,''].includes(t.lease_kind),'Only verified Flemish principal-residence leases are supported.');
 test(C.day(start)&&C.day(s.signed)&&s.signed>='2019-01-01'&&s.signed<=start&&start<=day&&start.slice(5)!=='02-29','Check signing and start dates. Older or exceptional leases require specialist review.');
 test(t.indexation_enabled!==false&&meta.indexation_enabled!==false,'Indexation is excluded.');
 const reason=old.eligibilityReason167(x.leaseTenant,day,x.contracts,x.plan,due);if(reason)issues.push(reason);
 test(['A+','A','B','C','D','E','F'].includes(s.epc),'Confirm a valid current EPC in lease details.');
 test((t.currency||t.lease_currency||'EUR')==='EUR'&&Number(s.base)>0&&Number(s.current)>0,'Verify original and current net rent in EUR.');
 test(s.costs.every(k=>k.mode==='fixed'&&Number(k.amount)>=0),'Reconcile variable or uncertain charges manually.');
 test(s.iban&&s.holder&&a?.id&&!a.archived_at&&a.verified!==false&&a.is_verified!==false,'Check the landlord account and IBAN.');
 const fingerprint=hash([s,old.fingerprint(t,x.units,x.contracts,o),x.plan.actual_end_date]);
 return {s,fingerprint,issues}
}
function validate(s,c,day,automatic=false){
 check(c.mode!=='off','This lease is switched off.');
 check(c.effective===s.due&&C.day(s.due)&&s.due===C.anniversary(s.start,+s.due.slice(0,4))&&s.due>s.start,'Recheck the effective anniversary.');
 check(c.verified===true&&c.version===version&&C.day(c.checked)&&c.checked<=day&&Date.parse(day)-Date.parse(c.checked)<=45*86400000,'Review the lease and rules again. Verification is missing or stale.');
 check(C.day(c.epcUntil)&&c.epcUntil>=s.due&&c.epcUntil>=day,'Check EPC validity.');
 check(clean(c.channel)&&['email','email-plus','other'].includes(c.channel)&&clean(c.requirements),'Record delivery and evidence requirements.');
 check(['optional','required'].includes(c.evidence),'Choose the evidence requirement.');
 check(c.bankVerified===true&&clean(c.reference)&&(!s.ref||c.reference===s.ref),'Verify account, payment reference and separate charges.');
 check(!c.mismatch,'A calculator mismatch requires fresh verification.');
 if(automatic)check(c.mode==='auto'&&c.authorised===true&&clean(c.authorisation)&&C.day(c.authorisedOn)&&c.authorisedOn<=day&&c.channel==='email'&&c.emailAllowed===true,'Check written landlord authority and delivery requirements.');
}
function compute(s,c,day,feed,paid){
 check(day.slice(0,7)===s.due.slice(0,7)&&day>=s.due,'Notice held outside the verified anniversary window.');
 check(feed.series==='Health index · 2013 = 100'&&feed.source===require('./statbel-health118.json').source&&feed.retrieved&&new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels'}).format(new Date(feed.retrieved))===day,'Refresh the official series.');
 const initialMonth=C.monthBefore(s.start),newMonth=C.monthBefore(day);
 check(newMonth===C.monthBefore(s.due),'Late notice requires a reference-month review.');
 const initial=feed.values[initialMonth],latest=feed.values[newMonth];
 check([initial,latest].every(v=>Number.isFinite(v)&&v>0&&v<1000&&Math.abs(v*100-Math.round(v*100))<1e-6),'Statbel health index not yet published or uncertain. No estimate used.');
 const factor=R.factor({region:s.region,start_date:s.start,epc_label:s.epc,effective_date:s.due});
 const base=cents(s.base),current=cents(s.current),charges=s.costs.reduce((n,k)=>n+cents(k.amount),0);
 const numerator=BigInt(base)*BigInt(Math.round(latest*100))*BigInt(Math.round(factor*1e9)),denominator=BigInt(Math.round(initial*100))*1000000000n;
 const rent=Number((numerator+denominator/2n)/denominator);
 check(rent>current&&Number.isSafeInteger(rent),'No verified increase. Review the calculation.');
 const total=rent+charges;
 check(paid>=0&&paid<=total,'Review credits or excess payments.');
 return {...s,base,current,charges,total,rent,paid,change:rent-current,reference:c.reference,initialMonth,newMonth,initial,latest,factor,day,series:feed.series,source:feed.source,retrieved:feed.retrieved,rules:R.source,refNo:'RI-'+s.due+'-'+s.id}
}
function matches(m,e){
 return e&&e.region===m.region&&e.start===m.start&&e.signed===m.signed&&e.date===m.day&&e.effective===m.due&&e.epc===m.epc&&e.initialMonth===m.initialMonth&&e.newMonth===m.newMonth&&e.series===m.series&&+e.initial===m.initial&&+e.latest===m.latest&&+e.factor===m.factor&&cents(e.base)===m.base&&cents(e.rent)===m.rent
}
async function payments(r,s,c){
 const q=query(r.workspace_id,s.id),wid=r.workspace_id;
 const [ps,idx,runs]=await Promise.all([docs.rows(wid,'payments','&tenant_id=eq.'+s.id+'&month=eq.'+Number(s.due.slice(5,7))+'&year=eq.'+s.due.slice(0,4)),docs.rows(wid,'tenant_indexations','&tenant_id=eq.'+s.id),core.supa('indexation_runs153?'+q+'&cycle_date=eq.'+s.due)]);
 check(!idx.some(i=>C.snapshot(i).effective_date===s.due&&(C.applied(i)||i.sent_at))&&!runs.length,'Check existing or attempted indexation for this anniversary.');
 check(ps.length===1,'Verify the first monthly account before delivery.');
 const p=ps[0];check(!p.deleted_at&&!p.ignored&&(!p.currency||p.currency==='EUR')&&(!p.payment_reference||p.payment_reference===c.reference),'Check the first rent account and payment reference.');
 const entries=await docs.rows(wid,'payment_entries','&payment_id=eq.'+enc(p.id)),adjs=await docs.rows(wid,'tenant_adjustments','&payment_id=eq.'+enc(p.id));
 check(!adjs.some(x=>x.status!=='rejected')&&entries.every(e=>require('./receipt240').posted(e)&&C.day(e.payment_date)&&e.payment_date<=today()&&(!e.currency||e.currency==='EUR')),'Reconcile adjustments, credits and unconfirmed allocations.');
 const paid=entries.reduce((n,x)=>n+cents(x.amount),0);
 check(p.expected_amount==null||cents(p.expected_amount)===cents(s.current)+s.costs.reduce((n,k)=>n+cents(k.amount),0),'First rent account differs from the verified rent and charges.');
 check(p.paid_amount==null||cents(p.paid_amount)===paid,'Reconcile the monthly payment ledger.');
 return paid
}


const optionKeys=['mode','effective','epcUntil','reference','channel','requirements','evidence','authorisation','authorisedOn','bankVerified','authorised','emailAllowed','verified'];
const options=c=>Object.fromEntries(optionKeys.map(k=>[k,c[k]]).filter(([,v])=>typeof v==='boolean'||typeof v==='string'&&v.length<=230));
const write=(p,body,method='PATCH',prefer='return=representation')=>core.supa(p,{method,body:JSON.stringify(body),prefer});
const scope=r=>'notices244?'+query(r.workspace_id,r.tenant_id);
const getRecord=async r=>(await core.supa(path(r)))[0];
const redact=x=>({...x,s:{...x.s,sender:x.s.sender&&{from:x.s.sender.from,reply:x.s.sender.reply}}});
async function change(r,config,actor){
 const updated=await write(path(r)+'&rev=eq.'+r.rev,{config,rev:r.rev+1,actor,changed:new Date().toISOString(),checked:null,due:config.effective||null,reason:config.mode==='off'?null:'Review annual indexation'});
 check(updated.length,'Settings changed. Reopen this lease.');return updated[0]
}
const attemptPath=(r,due)=>scope(r)+'&anniversary=eq.'+enc(due);
async function prepare(r,x,day,automatic=false,feedFn=()=>require('./statbel118').fresh244(),importing=false){
 const c=r.config,{s,issues}=x;
 check(!issues.length,issues[0]);check(c.fingerprint===x.fingerprint,'Lease, identity or bank details changed. Verify again.');
 validate(s,{...c,mismatch:!importing&&c.mismatch},day,automatic);
 check(day>=s.due,'Waiting for the effective date.');
 const paid=await payments(r,s,c);
 let feed;try{feed=await feedFn()}catch{throw Error('Fresh Statbel data unavailable. No estimate used.')}
 const m=compute(s,c,day,feed,paid);
 if(!importing){
 check(c.evidence!=='required'||c.proof,'Verified calculator evidence required.');
 if(c.proof&&(!matches(m,c.proof.inputs)||c.proof.digest!==hash(c.proof.content))){
 await change(r,{...c,mode:'review',mismatch:true},r.actor);
 throw Error('Evidence is stale or differs. Import and review the result again.')
 }
 }
 return m
}
function token(r,m){return hash([r.rev,r.workspace_id,r.config.proof?.digest,{...m,retrieved:null}])}
async function build(r,m){
 const msg=letter.copy(m),pdf=await letter.pdf(m,r.config.proof?.content);
 check(pdf.length<3500000,'Combined PDF exceeds the email preview limit.');
 return {subject:msg.subject,text:msg.text,html:msg.html,filename:msg.filename,pdf,token:token(r,m)}
}
function publicPreview(p,m){
 return {...p,html:p.html.replace('cid:landlord244','data:image/png;base64,'+letter.logo().toString('base64')),from:m.name+' <'+m.sender.from+'>',reply:m.sender.reply,to:m.to}
}
async function sendMail(m,p,key){
 const response=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'error',signal:AbortSignal.timeout(14000),headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'annual244-'+key},body:JSON.stringify({
 from:'"'+m.name.replace(/["\\]/g,'\\$&')+'" <'+m.sender.from+'>',reply_to:m.sender.reply,to:[m.to],tags:[{name:'annual244',value:key}],subject:p.subject,text:p.text,html:p.html,attachments:[{filename:'logo.png',content:letter.logo().toString('base64'),content_id:'landlord244'},{filename:p.filename,content:p.pdf}]
 })});
 const data=await response.json().catch(()=>({}));
 if(!response.ok||!data.id)throw Object.assign(Error('Mail provider returned '+response.status+'. Check delivery before retrying.'),{rejected:[400,401,403,422].includes(response.status)});
 return data.id
}
async function dispatch(r,m,p,actor,automatic,send=sendMail){
 check(process.env.RESEND_API_KEY,'Mail provider is not configured.');
 check(r.config.channel!=='other'&&r.config.emailAllowed===true,'Verify the permitted notice channel first.');
 const route=attemptPath(r,m.due),key=hash([r.workspace_id,r.tenant_id,m.due]);
 const data={workspace_id:r.workspace_id,tenant_id:r.tenant_id,anniversary:m.due,lease_start:m.start,recipient:m.to,actor,automatic,package:{...p,model:m,settings:options(r.config),approval:r.actor,checked:r.changed,proof:r.config.proof?.digest},state:'Submitting'};
 const inserted=await write('notices244?on_conflict=workspace_id,tenant_id,anniversary',data,'POST','resolution=ignore-duplicates,return=representation');
 check(inserted?.length,'Already submitted or blocked. Check delivery history.');
 const update=patch=>write(route,{...patch,updated:new Date().toISOString()});
 let id;
 try{
 check((await getRecord(r))?.rev===r.rev&&today()===m.day,'Lease settings or notice date changed.');
 id=await send(m,p,key)
 }catch(e){
 await update({state:e.rejected?'Failed':'Unconfirmed',failure:e.message});throw e
 }
 await update({provider_id:id,state:'Accepted'});
 return {state:'Accepted'}
}
async function note(r,due,reason,day=today()){
 await write(path(r)+'&rev=eq.'+r.rev,{due:due||null,reason:reason||null,checked:day})
}
async function scan(r,feedFn){
 const day=today(),c=r.config;
 let due=r.due;
 try{
 if(c.mode==='off')return await note(r,null,null);
 const w=(await core.supa('workspaces?id=eq.'+enc(r.workspace_id)+'&select=status'))[0];
 if(w?.status!=='active')return await note(r,null,null);
 const ctx={wid:r.workspace_id,allowed:null};
 const t=(await docs.rows(ctx.wid,'tenants','&id=eq.'+r.tenant_id))[0];
 if(!t||t.active===false||t.deleted_at||t.archived_at||t.ended_at)return await note(r,null,null);
 const next=cycle(t.tenancy_start_date,day);
 if(!c.effective&&!r.due&&next&&Date.parse(next)-Date.parse(day)>30*86400000)return await note(r,null,null);
 const x=await source(ctx,r.tenant_id,day);due=x.s.due;
 check(due,'Missing anniversary. Verify the lease dates.');
 const previous=(await core.supa(scope(r)+'&select=state,anniversary&order=anniversary.desc&limit=1'))[0];
 if(previous){
 check(['Accepted','Delivered'].includes(previous.state),'Delivery '+previous.state+'. Check the notice log.');
 if(previous.anniversary===due)return await note(r,null,c.channel==='email-plus'?'Complete the additional notice channel.':null)
 }
 if((c.effective||r.due)&&(c.effective||r.due)<due&&(!previous||previous.anniversary!==(c.effective||r.due))){due=c.effective||r.due;throw Error('Missed anniversary. Review notice timing and reference month.')}
 
 if(Date.parse(due)-Date.parse(day)>30*86400000)return await note(r,null,null);
 if(!c.fingerprint)throw Error(x.issues[0]||'Prepare the landlord notice for review.');
 if(day<due){check(!x.issues.length,x.issues[0]);validate(x.s,c,day,c.mode==='auto');check(c.fingerprint===x.fingerprint,'Lease details changed.');return await note(r,due,c.evidence==='required'&&!c.proof?'Calculator evidence required on notice date.':c.mode==='review'?'Upcoming landlord notice':null)}
 const m=await prepare(r,x,day,c.mode==='auto',feedFn);
 if(c.mode!=='auto')return await note(r,due,'Landlord notice ready for review.');
 const p=await build(r,m);
 await dispatch(r,m,p,r.actor,true);
 await note(r,null,null)
 }catch(e){await note(r,due||day,String(e.message).slice(0,200))}
}
async function tick(req){
 const candidate=String(req.headers.authorization||'').match(/^Bearer ([a-f0-9]{64})$/)?.[1];
 check(req.method==='GET'&&candidate&&await core.supa('rpc/auth244',{method:'POST',body:JSON.stringify({candidate})})===true,'Daily worker access required.');
 const start=Date.now(),rs=await core.supa('annual244?or=(checked.is.null,checked.lt.'+today()+')&order=checked.asc.nullsfirst,workspace_id,tenant_id&limit=40');
 let feed,count=0;
 for(const r of rs){if(Date.now()-start>24000)break;await scan(r,()=>feed||=require('./statbel118').fresh244());count++}
 return {checked:count}
}
async function handle(req,b){
 if(b.action==='tick244')return tick(req);
 check(req.method==='POST'&&/^\d+$/.test(String(b.tenant)),'Choose an active lease.');
 const c=await docs.ctx(req,true),day=today(),actor=c.user.id;
 check(eq(c.wid,b.workspace),'Reopen this workspace.');
 const x=await source(c,b.tenant,day),s=x.s;
 let r=await getRecord({workspace_id:c.wid,tenant_id:b.tenant});
 if(!r){await write('annual244?on_conflict=workspace_id,tenant_id',{tenant_id:b.tenant,workspace_id:c.wid},'POST','resolution=ignore-duplicates,return=minimal');r=await getRecord({workspace_id:c.wid,tenant_id:b.tenant})}
 if(b.op==='get'){
 const history=await core.supa(scope(r)+'&select=anniversary,state,recipient,updated,failure&order=anniversary.desc&limit=12');
 return {...redact(x),history,reason:r.reason,rev:r.rev,config:options(r.config),mismatch:r.config.mismatch||false,hasProof:!!r.config.proof,canAuto:['owner','admin'].includes(c.role)}
 }
 if(b.op==='archive'){
 check(C.day(b.date));const entry=(await core.supa(attemptPath(r,b.date)))[0];check(entry&&entry.lease_start===s.start,'Check the lease.');
 const {model,settings,...message}=entry.package;return publicPreview(message,model)
 }
 check(r.rev===b.rev&&b.fingerprint===x.fingerprint,'Lease or settings changed. Reload first.');
 if(b.op==='save'){
 const v=options(b.config);
 check(['off','review','auto'].includes(v.mode));
 if(v.mode==='auto')check(['owner','admin'].includes(c.role),'Only the workspace owner or administrator can authorise automatic delivery.');
 const next={...v,checked:day,version,fingerprint:x.fingerprint,mismatch:!!r.config.mismatch};
 if(v.mode!=='off'){
 check(!x.issues.length,x.issues[0]);validate(s,{...next,mismatch:false},day,v.mode==='auto')
 }
 await change(r,next,actor);return {saved:true}
 }
 if(b.op==='import'){
 check(b.confirmed===true&&b.inputs&&typeof b.content==='string'&&b.content.length<=2000000,'Verify a genuine result and confirm its inputs.');
 const m=await prepare(r,x,day,false,undefined,true);
 let match=false;try{match=matches(m,b.inputs)}catch{}
 if(!match){await change(r,{...r.config,mode:'review',proof:null,mismatch:true},actor);throw Error('Result mismatch. Delivery paused. Verify and import again.')}
 await letter.evidence(Buffer.from(b.content,'base64'));
 await change(r,{...r.config,mode:r.config.mode,mismatch:false,proof:{content:b.content,inputs:b.inputs,digest:hash(b.content),verifiedBy:actor,verifiedAt:new Date().toISOString()}},actor);
 return {saved:true}
 }
 check(['preview','send'].includes(b.op));
 try{
 const m=await prepare(r,x,day),p=await build(r,m);
 if(b.op==='preview')return publicPreview(p,m);
 check(b.confirmed===true&&p.token===b.token,'The package changed. Review it again.');
 const result=await dispatch(r,m,p,actor,false);await note(r,null,r.config.channel==='email-plus'?'Complete the additional notice channel.':null);return result
 }catch(e){await note(r,s.due||day,e.message.slice(0,200));throw e}
}
module.exports={identity,handle,cycle,compute,validate,matches,dispatch,source,scan,prepare,sendMail,version};

