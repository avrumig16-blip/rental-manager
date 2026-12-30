'use strict';
const core=require('./core'),S=require('../assets/stages245'),M=require('../assets/collection-model245'),N=require('./notice245'),A=require('../assets/email-appearance196'),crypto=require('crypto'),{money}=N;
const L=()=>require('./rent245'),uid=crypto.randomUUID,hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex'),read=p=>core.supa(p),write=(p,data,method='POST',prefer='return=representation')=>core.supa(p,{method,prefer,body:JSON.stringify(data)});
function check(ok,m='Review the selected monthly account.'){if(!ok)throw Error(m)}
const valid=v=>typeof v==='string'&&v.trim().length>0&&v.length<1600;
const day=v=>/^\d{4}-\d\d-\d\d$/.test(v)&&S.plus(v,0)===v,time=v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const admin=c=>['owner','admin'].includes(c.role),scope=w=>'workspace_id=eq.'+w;
const rowKey=(x,r)=>({workspace_id:x.w,tenant_id:x.t.id,lease:x.record.lease,charge:r.id});
async function defaults(w){return (await read('defaults245?'+scope(w)+'&select=settings,version'))[0]||{settings:S.defaults,version:null}}
function timing(v){
 check(Array.isArray(v.days)&&v.days.length===4&&v.days.every(n=>Number.isInteger(n)&&n>=0&&n<=365)&&time(v.time)&&Array.isArray(v.auto)&&v.auto.length===3&&v.auto.every(x=>typeof x==='boolean'),'Check calendar days, delivery modes and Brussels time.');
 return {days:v.days,time:v.time,auto:v.auto}
}
async function portfolio(ctx,b){
 const w=ctx.wid,d=await defaults(w),can=admin(ctx)&&!ctx.allowed;
 if(b.op==='global'){
 check(can&&b.version===d.version,'Defaults changed or permission denied.');
 const old=(await read('defaults245?'+scope(w)))[0],settings=timing(b.settings);
 const update={version:uid(),workspace_id:w,settings,audit:[...(old?.audit||[]),{actor:ctx.user.id,at:S.clock(),settings}]};
 const saved=d.version?await write('defaults245?'+scope(w)+'&version=eq.'+d.version,update,'PATCH'):await write('defaults245',update);check(saved.length);return {}
 }
 const F=require('./follow229'),model=require('./follow-model229'),now=S.clock(),rows=await F.sync(w);
 const items=rows.filter(a=>a.active&&a.source.charge245&&model.visible(ctx,a.source)).map(({source:s})=>({...s.collection,key:s.key,tenant:s.tenant,place:[s.property,s.unit&&'Unit '+s.unit].filter(Boolean).join(' · '),building:s.building,property:s.property,name:s.joint||s.person,balance:s.balance,month:s.periods[0].period,status:s.status,id:s.charge245}));
 return {items,now,can,defaults:d}
}
async function team(w){return (await write('rpc/staff230',{w})).filter(x=>x.scope?.scope==='all'&&x.email&&['owner','admin','editor'].includes(x.member_role))}
async function extra(ctx,x){
 const staff=await team(x.w);
 return {defaults:await defaults(x.w),me:ctx.user?.id,staff:staff.map(p=>({id:p.id,name:p.staff_name})),events:await read('event245?'+x.q+'&order=created.desc&limit=1000')}
}
const stamp=(x,r)=>hash([x.identityKey,x.record.policy.people,r.original,r.balance,r.paid,r.reference,r.activity,r.due,x.record.policy.lease]);
const conditions=month=>['This plan covers only '+month+'. Regular monthly rent remains due separately under the lease.','Use the payment reference above for each instalment.','If a payment will be late or incomplete, contact the landlord promptly.','Both parties must agree in writing to any change to this schedule.'];
function agreement(x,r,a,version,draft=false){
 const people=x.record.policy.people;
 check(!x.issue&&people?.length===1&&people[0].name&&people[0].address&&people[0].email&&x.record.policy.until>=x.now.slice(0,10)&&r.reference&&x.iban&&x.holder,'Verify a single tenant, landlord, mailbox, bank and reference.');
 check(!r.issue&&r.balance>0&&r.stage===4&&!r.control.paused,'Reconcile the account before issuing an agreement.');
 M.validate(a.rows,r.balance,x.now.slice(0,10));check(a.approved,'Review and approve the terms first.');
 const m={r:{month:r.month,due:r.due,balance:r.balance,reference:r.reference,changes:[],original:r.original,paid:r.paid},c:{lease:x.record.policy.lease},p:people[0],n:1,day:x.now.slice(0,10),plan:{rows:a.rows,terms:conditions(r.month)},name:x.name,address:x.address,place:x.place,holder:x.holder,iban:x.iban,from:x.from,reply:x.reply,draft,ref:'PA-'+r.ym+'-'+r.payment+'-V'+version};
 return m
}
function email(m){
 const {esc}=A,title='Rent payment agreement',subject=title+' for signature | '+m.place;
 const a='Dear '+m.p.name+',',intro='I have attached a proposed payment agreement for the '+money(m.r.balance)+' outstanding on your '+m.r.month+' rent.',rent='Regular monthly rent remains due separately.',attachment='Rent payment agreement (PDF)',ask='If you agree, please sign and date the tenant section and email the signed copy to '+m.reply+'.',contact='If you would like to discuss the schedule, contact me before signing.',end='Kind regards,\n'+m.name;
 const url='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(m.place),lines=m.plan.rows.map(l=>[new Date(l.date+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'long',timeZone:'UTC'}),money(l.amount)]);
 const para=v=>'<p style="margin:20px 0">'+esc(v).replace(/\n/g,'<br>')+'</p>';
 const body=A.graphic('property',16)+' <a style="color:#075123" href="'+url+'">'+esc(m.place)+'</a>'+para(a)+para(intro)+'<table width="100%" style="border-left:3px solid #cba32a;max-width:430px">'+lines.map(l=>'<tr><td style="padding:6px 12px">'+l[0]+'</td><td align="right">'+l[1]+'</td></tr>').join('')+'</table>'+para(rent)+A.graphic('clip',16)+' '+attachment+para(ask).replace(esc(m.reply),'<a style="color:#065432" href="mailto:'+esc(m.reply)+'">'+esc(m.reply)+'</a>')+para(contact)+para(end);
 return {subject,text:[title,m.place,url,a,intro,lines.map(l=>l.join('    ')).join('\n'),rent,attachment,ask,contact,end].join('\n\n'),html:A.compact({style:'A',title,body}).replace('https://www.managerent4u.com/assets/repair236-logo.png','cid:rent245')}
}
async function store(x,r,actor,kind,payload){
 const id=uid();await write('file245',{...rowKey(x,r),actor,id,kind,payload},'POST','return=minimal');return id
}
async function file(x,r,id){
 check(/^[\da-f-]{36}$/i.test(id));const f=(await read('file245?'+x.q+'&charge=eq.'+encodeURIComponent(r.id)+'&id=eq.'+id))[0];check(f,'File unavailable.');return f.payload
}
async function event(x,r,actor,kind,info,k=uid()){
 const a=await write('event245?on_conflict=workspace_id,tenant_id,lease,charge,k',{...rowKey(x,r),actor,kind,k,info},'POST','resolution=ignore-duplicates,return=representation');return a[0]
}
const update=(id,info)=>write('event245?id=eq.'+id,{info},'PATCH');
async function upload(x,r,actor,b){
 check(b.pdf?.length<2700000&&b.pdf.startsWith('JVBER'),'Choose a verified PDF below 2 MB.');
 const {PDFDocument,PDFName}=require('pdf-lib'),d=await PDFDocument.load(Buffer.from(b.pdf,'base64'));
 check(d.getPageCount()&&d.getPageCount()<=60&&!['AA','OpenAction','Names'].some(k=>d.catalog.has(PDFName.of(k))),'Use a static signed PDF.');
 return store(x,r,actor,'Evidence',{pdf:b.pdf,filename:'Evidence-'+r.id+'.pdf'})
}
async function manage(ctx,x,r,b){
 const actor=ctx.user.id,c=r.control,now=x.now,today=now.slice(0,10),a=c.plan,ev=(kind,info,key)=>event(x,r,actor,kind,info,key);
 const commit=async(action,reason)=>{x.record.controls[r.id]=c;await L().save(x,actor,action,reason,x.record,r.id);return {}};
 if(b.op==='file'){check(admin(ctx),'Authorised manager required.');return file(x,r,b.file)}
 if(b.op==='draftNotice'){check(admin(ctx),'Authorised review required.');
 check(r.stage===3&&r.balance&&(!b.deadline||day(b.deadline)));c.notice={deadline:b.deadline,method:b.method,person:b.person};return commit('Saved draft','No dispatch')
 }
 if(b.op==='export'){
 check(admin(ctx),'Only authorised managers may export cases.');
 const logs=await read('event245?'+x.q+'&charge=eq.'+encodeURIComponent(r.id)+'&order=created');
 const summary={period:r.month,property:x.place,tenant:x.t.name,reference:r.reference,original:r.original,due:r.due,posted:r.activity,balance:r.balance,currency:'EUR cents',deadline:r.deadline,history:r.history.map(({stage,person,state,sent,provider,channel})=>({stage,person,state,sent,provider,channel})),events:logs.filter(l=>['Contact','Registered delivery','Management follow-up'].includes(l.kind)).map(l=>({at:l.created,kind:l.kind,channel:l.info.channel,outcome:l.info.outcome})),missingProof:!logs.some(l=>l.kind==='Registered delivery'&&l.info.file)};
 await ev('Case export',{items:b.items,at:now});return summary
 }
 check(admin(ctx),'Authorised manager required.');
 if(b.op==='note'||b.op==='contact'||b.op==='proof'){
 check(valid(b.note),'Enter details.');const proof=b.pdf?await upload(x,r,actor,b):null;
 if(b.op!=='note')check(validAt(b.when)&&b.when<=now&&valid(b.channel),'Check channel and actual time.');
 if(b.op==='proof')check(r.history.some(h=>h.id===b.dispatch&&h.stage===4&&h.evidence.some(a=>a.tracking&&a.when<=b.when)),'Record postal dispatch first.');
 await ev(({note:'Private note',contact:'Contact',proof:'Registered delivery'})[b.op],{note:b.note,when:b.when,channel:b.channel,file:proof,person:b.person,promise:b.promise,promisedOn:b.promisedOn,dispatch:b.dispatch,balance:r.balance});return {}
 }
 if(b.op==='task'){
 check(valid(b.reason)&&valid(b.outcome)&&((day(b.date)&&b.date>=today&&valid(b.next))||b.resolved)&&(await team(x.w)).some(y=>y.id===b.staff),'Choose a manager, outcome and next step or record a resolution.');
 c.task={date:b.date,next:b.next,staff:b.staff,outcome:b.outcome,resolved:!!b.resolved,actor,now};return commit('Management follow-up',b.reason)
 }
 if(b.op==='link'){
 check(a?.state==='Active'&&r.balance&&valid(b.reason));
 const entry=r.activity.find(y=>y.entry===b.entry&&y.label==='Payment allocated');check(entry&&!a.baseline.includes(entry.entry)&&!a.links[entry.entry]&&Array.isArray(b.links)&&M.total(b.links)===-entry.amount,'Check the posted allocation.');
 const progress=M.progress(a,r.activity,now);for(const l of b.links){const target=progress[l.index];check(target&&Number.isInteger(l.amount)&&l.amount>0&&target.remaining>=l.amount);target.remaining-=l.amount}
 a.links[b.entry]=b.links;return commit('Allocated to instalments',b.reason)
 }
 if(['draftPlan','generate','previewPlan'].includes(b.op)){
 check(!a||a.state!=='Active','An active agreement already exists.');
 const v=b.plan;check(v?.rows?.length<=120&&Array.isArray(v.rows));const rows=v.rows.map(({date,amount})=>({date,amount}));
 const plan={rows,time:v.time,delay:v.delay,staff:v.staff,alerts:!!v.alerts,email:!!v.email,brief:!!v.brief,approved:v.approved===true};
 if(b.op==='draftPlan'){c.draft=plan;return commit('Plan draft','No payment posted')}
 const version=(a?.version||0)+1,m=agreement(x,r,plan,version,b.op==='previewPlan'),pkg={model:m,...email(m),pdf:await N.pdf(m),filename:m.ref+'.pdf'};
 if(m.draft)return L().display(pkg);
 check(!plan.alerts||time(plan.time)&&Number.isInteger(plan.delay)&&plan.delay>=1&&plan.delay<=365&&(plan.email||plan.brief)&&(await team(x.w)).some(y=>y.id===plan.staff),'Verify internal alert recipient, delay, time and channel.');
 if(!plan.alerts){plan.delay=1;plan.time='09:00'}
 const id=await store(x,r,actor,'Proposal',pkg);
 if(a)(c.versions||=[]).push(a);
 c.plan={...plan,state:'Proposed',actor,now,version,file:id,hash:hash(pkg.pdf),stamp:stamp(x,r),baseline:r.activity.filter(a=>a.entry).map(a=>a.entry),links:{}};delete c.draft;
 await commit('Proposal V'+version,'Generated for review');return L().display(pkg)
 }
 check(a,'Generate an agreement.');
 if(b.op==='proposal')return L().display(await file(x,r,a.file));
 check(r.balance&&!r.issue&&!x.issue&&a.stamp===stamp(x,r)&&a.file===b.file&&b.confirm&&a.state!=='Active'&&x.record.policy.until>=today,'Check approval, agreement version and current ledger. Regenerate after changes.');
 const pkg=await file(x,r,a.file);
 check(pkg.model&&!pkg.model.demo&&!pkg.model.draft&&a.hash===hash(pkg.pdf)&&pkg.model.p.email===x.record.policy.people[0].email&&pkg.model.reply===x.reply&&M.total(a.rows)===r.balance,'Check agreement and mailbox.');
 if(b.op==='activate'){check(!c.draft,'Review changes before activation.');
 check(valid(b.reason)&&day(b.accepted)&&b.accepted>=a.now.slice(0,10)&&b.accepted<=today,'Verify signatures, evidence and date.');
 a.signed=b.pdf?await upload(x,r,actor,b):null;a.acceptance=b.reason;a.accepted=b.accepted;a.approver=actor;a.state='Active';return commit('Plan activated',b.reason)
 }
 check(b.op==='sendPlan'&&a.state==='Proposed'&&!c.draft&&process.env.RESEND_API_KEY&&process.env.RESEND_WEBHOOK_SECRET,'Check proposed version or discard pending changes.');
 const fresh=await L().load(ctx,x.t.id),row=fresh.rows.find(y=>y.id===r.id);check(fresh.record.rev===x.record.rev&&row&&!row.issue&&stamp(fresh,row)===a.stamp,'Review the changed package.');
 const dispatch=await ev('Agreement email',{state:'Submitting',file:a.file},'send-'+a.file);check(dispatch,'Already submitted. Review delivery history.');
 try{const provider=await L().mail(pkg,dispatch.id);await update(dispatch.id,{state:'Accepted',file:a.file,provider,sent:S.clock()})}
 catch(e){await update(dispatch.id,{state:e.failed?'Failed':'Unconfirmed',file:a.file});throw e}
 a.state='Awaiting signature';await commit('Agreement sent','Signature pending');return {state:'Accepted'}
}
function validAt(v){return day(v?.slice(0,10))&&v.length===16&&time(v.slice(11))}
async function monitor(x,r){
 if(!r.balance){
 const logs=await read('event245?'+x.q+'&charge=eq.'+enc(r.id)+'&kind=in.(Management%20follow-up,Instalment%20follow-up)');
 for(const row of logs)if(!row.info.closed)await update(row.id,{...row.info,closed:x.now,overdue:0});
 return []
 }
 const c=r.control,p=c.plan,wakes=[];
 if(r.stage===4&&r.deadline&&r.deadline<x.now.slice(0,10))await event(x,r,'Scheduler','Management follow-up',{deadline:r.deadline,balance:r.balance,assigned:c.task?.staff||x.record.policy.actor},'expired-'+r.deadline);
 if(p?.state!=='Active'||!p.alerts||r.issue||c.paused)return wakes;
 if(r.activity.some(t=>t.entry&&!p.baseline.includes(t.entry)&&!p.links[t.entry]))return wakes;
 const checks=M.progress(p,r.activity,x.now);
 for(const a of checks){
 if(a.check>x.now){wakes.push(a.check);continue}
 const k='late-'+p.file+'-'+a.index,url='event245?'+x.q+'&charge=eq.'+enc(r.id)+'&k=eq.'+k,prior=(await read(url))[0];
 const info={expected:a.amount,paid:a.received,overdue:a.remaining,due:a.date,staff:p.staff,brief:p.brief};
 if(prior){if(prior.info.overdue!==a.remaining)await update(prior.id,{...prior.info,...info,closed:a.remaining?null:x.now});continue}
 if(!a.remaining)continue;
 const staff=(await team(x.w)).find(t=>t.id===p.staff);
 const log=await event(x,r,'Scheduler','Instalment follow-up',info,k);
 if(!log||!staff||!p.email)continue;
 const fresh=await L().load({wid:x.w,allowed:null},x.t.id);if(fresh.record.rev!==x.record.rev||!fresh.rows.some(y=>y.id===r.id&&!y.issue&&y.balance===r.balance))continue;
 const text=[x.t.name,x.place,r.month,'Due '+a.date,'Expected '+money(a.amount),'Posted '+money(a.received),'Overdue '+money(a.remaining),'Review plan · '+(process.env.APP_BASE_URL||'https://managerent4u.com')+'/?brief230='+x.w+'.collection'].join('\n');
 try{const result=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(9000),headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':log.id},body:JSON.stringify({from:core.propertyManagerFrom(process.env.RESEND_FROM_EMAIL),to:[staff.email],text,subject:'Missed instalment | '+r.month})});const data=await result.json();await update(log.id,{...info,mail:result.ok&&data.id?'Accepted':'Check delivery',provider:data.id})}catch{await update(log.id,{...info,mail:'Unconfirmed'})}
 }
 return wakes
}
const enc=encodeURIComponent;
module.exports={defaults,timing,portfolio,extra,manage,monitor,agreement,email};
