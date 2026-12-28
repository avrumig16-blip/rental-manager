'use strict';
const core=require('./core'),follow=require('./follow229'),m=require('./follow-model229'),B=require('./brief230'),R=require('./rules230'),uuid=require('crypto').randomUUID;
const db=(...args)=>core.supa(...args),iso=t=>new Date(t).toISOString(),ws=w=>'workspace_id=eq.'+encodeURIComponent(w),check=(v,s)=>{if(!v)throw Error(s)};
const write=(p,v,method='PATCH',prefer='return=representation')=>db(p,{method,prefer,body:JSON.stringify(v)});
const team=w=>write('rpc/staff230',{w},'POST'),settings=async w=>(await db('automation230?'+ws(w)))[0];
const add=(s,q)=>write('delivery230?on_conflict=workspace_id,dedup',{workspace_id:s.workspace_id,version:s.version,...q},'POST','resolution=ignore-duplicates,return=representation');
const patch=(q,v,condition='')=>write('delivery230?'+ws(q.workspace_id)+'&id=eq.'+encodeURIComponent(q.id)+condition,{updated_at:iso(Date.now()),...v});
const valid=t=>t?.email&&/^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/.test(t.email);
const admin=t=>t&&['owner','admin'].includes(t.member_role)&&t.scope?.scope==='all';
const safeTeam=ts=>ts.map(t=>({id:t.id,name:t.staff_name,verified:!!valid(t)}));
const pref=id=>({id,scope:'All',properties:[],detail:'Full list',language:'en',private:false});
function schedule(c,now){
 const next=c.enabled?B.next(c,now):null;
 const rules=c.rules.some(r=>r.enabled&&(!r.external||!c.paused));
 return rules?Math.min(next??Infinity,now+900000):next
}
function origin(){const url=core.appUrl();check(/^https:\/\/[a-z0-9.-]+$/i.test(url),'Set APP_BASE_URL to the HTTPS app origin.');return url}
async function compile(s,staff,person,rows,t,test=false){
 const w=s.workspace_id,c={...s.config,...person,workspace:w},user=staff.find(x=>x.id===person.id);
 check(valid(user),'Recipient unavailable.');
 const u=B.access(user,await core.workspaceBankAutoEnabled(w)),now=B.clock(t);
 const past=test?null:(await db('delivery230?'+ws(w)+'&recipient=eq.'+user.id+'&kind=eq.Briefing&status=in.(Sent,Delivered)&select=meta&order=updated_at.desc&limit=1'))[0];
 const scoped=B.scope(rows,c,u,now);
 return B.render({rows:scoped,c,u,now,base:origin(),team:staff,prior:past?.meta?.snapshot,partial:rows.partial,test})
}
async function provider(payload,key){
 try{
  const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify(payload),signal:AbortSignal.timeout(10000)});
  if(r.status===429)return {status:'Retry',reason:'Provider rate limit'};
  if(!r.ok)return r.status>=500||[408,409].includes(r.status)?{status:'Unknown',reason:'Check provider before retrying'}:{status:'Failed',reason:'Provider rejected request ('+r.status+')'};
  const body=await r.json();if(body.id)return {status:'Sent',provider:body.id,reason:null}
 }catch{}
 return {status:'Unknown',reason:'Acceptance uncertain. Check provider.'}
}
async function send(q,rows,t=Date.now()){
 const w=q.workspace_id,test=q.kind==='Test';
 const claim=(await patch(q,{status:'Sending',attempts:q.attempts+1,retry_at:iso(t+120000)},'&status=in.(Queued,Retry)&attempts=eq.'+q.attempts))[0];
 if(!claim)return;
 const done=(status,reason,extra={})=>patch(q,{status,reason,retry_at:null,...extra},'&status=eq.Sending');
 let mail,payload;
 try{
  const [s,staff,reply]=await Promise.all([settings(w),team(w),core.workspaceReplyTo(w)]);
  const user=staff.find(x=>x.id===q.recipient);
  if(!valid(user)||test&&!admin(user))return done('Cancelled','Access or address changed');
  const c=test?q.meta.config:s?.config,person=test?c.people.find(p=>p.id===user.id)||pref(user.id):c?.people.find(p=>p.id===user.id);
  if(!test&&(!c?.enabled||!person||!admin(staff.find(x=>x.id===s.actor))||s.version!==q.version))return done('Cancelled','Schedule or permissions changed');
  if(!test&&(B.clock(t).slice(0,10)!==B.clock(q.scheduled).slice(0,10)||t-Date.parse(q.scheduled)>(c.window+1)*60000))return done('Missed','Outside catch-up window');
  if(!rows||rows.partial?.length)return done('Failed','Incomplete source data. Recheck before retrying.');
  mail=await compile({workspace_id:w,config:c},staff,person,rows,t,test);
  if(!test&&c.quiet&&mail.quiet)return done('Skipped','Quiet day');
  const from=core.propertyManagerFrom(process.env.RESEND_FROM_EMAIL||process.env.REMINDER_FROM_EMAIL);
  if(!from||!process.env.RESEND_API_KEY)return done('Failed','Email provider not configured');
  const [last,again]=await Promise.all([team(w),settings(w)]);
  if(!test&&!admin(last.find(x=>x.id===s.actor)))return done('Cancelled','Administrator access changed');
  if(R.hash(last.find(x=>x.id===user.id)||{})!==R.hash(user)||!test&&again?.version!==q.version)return done('Cancelled','Settings or access changed');
  payload={from,to:[user.email],subject:mail.subject,html:mail.html,text:mail.text,...reply?{reply_to:reply}:{}}
 }catch{return done('Failed','Unable to verify workspace, configuration or data')}
 const out=await provider(payload,q.id+'-'+claim.attempts);
 if(out.status==='Retry'&&(claim.attempts>=3||test))out.status='Failed';
 return done(out.status,out.reason,{provider:out.provider||null,retry_at:out.status==='Retry'?iso(t+60000*Math.pow(3,claim.attempts-1)):null,meta:out.status==='Sent'&&!test?{snapshot:mail.snapshot}:{}});
}
async function reconcileRules(s,rows,t){
 const w=s.workspace_id,c=s.config,planned=R.plan(rows,c,t).filter(a=>a.due);
 const existing=await db('delivery230?'+ws(w)+'&status=in.(Draft,Check)&limit=1000');
 const lookup=new Map(planned.map(a=>[a.key,a]));
 for(const q of existing){
  const a=lookup.get(q.dedup);
  if(!a||a.conflict||q.version!==s.version||a.revision!==q.meta.revision)
   await patch(q,{status:'Obsolete',reason:'Replaced, paused or no longer due'},'&status=in.(Draft,Check)')
 }
 for(const a of planned.filter(x=>!x.conflict)){
  const {key,item,rule,kind,recipient,scheduled,revision,channel,event}=a;
  const data={item,kind,recipient,scheduled,rule_id:rule,status:kind,meta:{revision,channel,event},reason:channel==='WhatsApp'?'Manual send required':null};
  if(existing.some(q=>q.dedup===key&&q.version===s.version&&q.meta.revision===revision))continue;
  if(!(await add(s,{...data,dedup:key})).length)await write('delivery230?'+ws(w)+'&dedup=eq.'+key+'&status=eq.Obsolete',{...data,version:s.version,updated_at:iso(t)})
 }
}
async function tick(s,t){
 const w=s.workspace_id,c=s.config;
 const claimed=await write('automation230?'+ws(w)+'&version=eq.'+s.version+'&next_at=lte.'+iso(t),{next_at:iso(t+120000)});
 if(!claimed.length)return;
 const staff=await team(w);check(admin(staff.find(x=>x.id===s.actor)),'Access changed');
 const start=Date.parse(s.last_tick||s.updated_at),day=B.clock(t).slice(0,10),queue=[];
 if(c.enabled){
  const due=B.next(c,start+1);
  if(due&&due<=t){
   const run=c.days.includes(new Date(day).getUTCDay())&&B.instant(day+'T'+c.time)<=t?B.instant(day+'T'+c.time):due;
   const missed=B.clock(run).slice(0,10)!==day||t-run>(c.window+1)*60000;
   for(const p of c.people){
    const [q]=await add(s,{dedup:'daily:'+p.id+':'+B.clock(run).slice(0,10),recipient:p.id,kind:'Briefing',scheduled:iso(run),status:missed?'Missed':'Queued',retry_at:missed?null:iso(t+120000),reason:missed?'Outside catch-up window':null});
    if(q&&!missed)queue.push(q)
   }
  }
 }
 const rows=await follow.sync(w);
 for(const q of queue)await send(q,rows,t);
 if(!rows.partial?.length)await reconcileRules(s,rows,t);
 const next=schedule(c,t+1);
 await write('automation230?'+ws(w)+'&version=eq.'+s.version,{next_at:next?iso(next):null,last_tick:iso(t),problem:rows.partial?.length?'Incomplete source data':null})
}
async function cron(req){
 check(req.method==='GET'&&process.env.CRON_SECRET&&req.headers.authorization==='Bearer '+process.env.CRON_SECRET,'Scheduler access required');
 const t=Date.now();let errors=0;
 await write('delivery230?status=eq.Sending&retry_at=lte.'+iso(t),{status:'Unknown',reason:'Worker interrupted. Verify provider acceptance.',retry_at:null});
 for(const q of await db('delivery230?status=eq.Approved&retry_at=lte.'+iso(t)+'&order=retry_at&limit=5')){
  if(Date.now()-t>35000)break;
  try{await dispatchExternal(q)}catch{errors++}
 }
 for(const q of await db('delivery230?status=in.(Queued,Retry)&retry_at=lte.'+iso(t)+'&kind=eq.Briefing&limit=8')){
  try{await send(q,await follow.sync(q.workspace_id))}catch{errors++}
 }
 for(const s of await db('automation230?next_at=lte.'+iso(t)+'&order=next_at&limit=8')){
  if(Date.now()-t>43000)break;
  try{await tick(s,Date.now())}catch{errors++;await write('automation230?'+ws(s.workspace_id)+'&version=eq.'+s.version,{problem:'Check source data or manager permissions.'})}
 }
 return {errors}
}
async function handle(req,b){
 if(b.action==='tick230')return cron(req);
 const c=await require('./property-documents').ctx(req,true),w=c.wid,id=c.user.id,t=Date.now();
 check(b.workspace===w&&req.method==='POST','Select the intended workspace first.');
 const [staff,s]=await Promise.all([team(w),settings(w)]),me=staff.find(x=>x.id===id),manage=admin(me);
 check(me,'Workspace staff access required.');
 if(b.op==='inbox'){
  const tasks=await db('delivery230?'+ws(w)+'&status=in.(Check,Draft)&order=scheduled&limit=200'+(manage?'':'&recipient=eq.'+id));
  const rows=tasks.length?await db('follow229?'+ws(w)+'&select=id,source,revision&active=eq.true&id=in.('+tasks.map(x=>x.item).join(',')+')'):[];
  const alerts=manage?await db('delivery230?'+ws(w)+'&status=in.(Failed,Missed,Unknown)&order=updated_at.desc&select=id&limit=1'):[];
  return {manage,alert:manage&&(s?.problem||!!alerts.length),tasks:tasks.flatMap(q=>{
   const r=rows.find(x=>x.id===q.item);
   return r&&m.visible(c,r.source)&&q.version===s?.version&&r.revision===q.meta.revision&&!(q.kind==='Draft'&&s.config.paused)?[{id:q.id,item:q.item,title:r.source.title,event:q.meta.event,channel:q.meta.channel,kind:q.kind}]:[]
  })}
 }
 if(['draft','cancel','snooze','complete'].includes(b.op)){
  const q=(await db('delivery230?'+ws(w)+'&id=eq.'+encodeURIComponent(b.id)))[0];
  check(s&&q&&['Draft','Check'].includes(q.status)&&s.version===q.version&&(manage||q.recipient===id),'This action is no longer available.');
  const rows=await follow.sync(w),r=rows.find(r=>r.id===q.item);
  check(!rows.partial?.length&&r&&m.visible(c,r.source)&&r.revision===q.meta.revision,'Refresh the original responsibility.');
  const a=R.plan(rows,s.config,t).find(a=>a.key===q.dedup&&a.due&&!a.conflict);
  check(a,'Rule paused or action no longer due.');
  if(b.op==='draft')return {item:m.present(r),note:a.template,channel:a.channel};
  if(b.op==='snooze')await follow.handle(req,{op:'change',workspace:w,id:q.item,revision:r.revision,data:{snooze:m.shift(B.clock(t),1)+'T09:00'}});
  await patch(q,{status:b.op==='cancel'?'Cancelled':b.op==='snooze'?'Obsolete':'Reviewed',reason:'Staff review · '+id},'&status=eq.'+q.status);return {ok:true}
 }
 check(manage,'Workspace administrator access required.');
 if(b.op==='get'){
  const history=await db('delivery230?'+ws(w)+'&order=updated_at.desc&limit=120&select=id,kind,recipient,scheduled,updated_at,attempts,status,reason,provider,rule_id');
  const last=await db('delivery230?'+ws(w)+'&kind=eq.Briefing&status=in.(Sent,Delivered)&order=updated_at.desc&limit=1&select=updated_at');
  return {history,team:safeTeam(staff),me:id,name:me.workspace_name,version:s?.version,config:s?.config||R.defaults(),sections:B.sections,last:last[0]?.updated_at,problem:s?.problem||(!process.env.RESEND_API_KEY||!(process.env.RESEND_FROM_EMAIL||process.env.REMINDER_FROM_EMAIL)?'Set up the sender before testing.':'')}
 }
 if(['appointment','approve'].includes(b.op)){
  check(s&&s.version===b.version,'Save settings and preview the saved rule first.');
  const {mail,event,fingerprint,to}=await appointment(s,b.key,id,await follow.sync(w),Date.now());
  check(!event.due,'Choose a future reminder. Review current drafts manually.');
  if(b.op==='appointment')return {html:mail.html,to,fingerprint,scheduled:event.scheduled,key:b.key};
  check(b.consent===true&&fingerprint===b.fingerprint,'Review recipient permission and the new copy again.');
  const values={kind:'Appointment',recipient:id,item:event.item,rule_id:event.rule,scheduled:event.scheduled,retry_at:event.scheduled,status:'Approved',meta:{fingerprint,actor:id,consent:true}};
  const saved=await add(s,{...values,dedup:b.key});
  check(saved.length,'Already scheduled or previously processed. Check delivery history.');
  return {ok:true}
 }
 if(b.op==='stop'){
  const cancelled=await write('delivery230?'+ws(w)+'&id=eq.'+encodeURIComponent(b.id)+'&status=eq.Approved',{status:'Cancelled',reason:'Cancelled by '+id,updated_at:iso(t),retry_at:null});
  check(cancelled.length,'Already processing or cancelled. Check history.');return {ok:true}
 }
 if(b.op==='retry'){
  const q=(await db('delivery230?'+ws(w)+'&id=eq.'+encodeURIComponent(b.id)))[0];
  check(q?.status==='Failed'&&q.kind==='Briefing'&&q.version===s?.version&&q.attempts<4&&B.clock(q.scheduled).slice(0,10)===B.clock(t).slice(0,10),'Only confirmed failures within today’s run can be retried.');
  await patch(q,{status:'Retry',retry_at:iso(t)},'&status=eq.Failed');return {ok:true}
 }
 const config=R.validate(b.config,staff);
 if(b.op==='save'){
  check((s?.version||'')===(b.version||''),'Settings changed. Reopen to refresh.');
  if(config.enabled){origin();check(process.env.RESEND_API_KEY&&(process.env.RESEND_FROM_EMAIL||process.env.REMINDER_FROM_EMAIL),'Configure the sender first.')}
  const next=schedule(config,t+1),v={workspace_id:w,version:uuid(),updated_at:iso(t),last_tick:iso(t),actor:id,config,next_at:next?iso(next):null,problem:null};
  const changed=await write('automation230'+(s?'?'+ws(w)+'&version=eq.'+s.version:''),v,s?'PATCH':'POST');
  check(changed.length,'Settings changed. Refresh.');
  await write('delivery230?'+ws(w)+'&version=neq.'+v.version+'&status=in.(Draft,Check,Approved)',{status:'Obsolete',reason:'Rules changed'});
  return {ok:true}
 }
 const temp={workspace_id:w,version:uuid(),config};
 let rows;
 try{rows=await follow.sync(w)}catch{if(b.op!=='preview')throw Error('Sources unavailable. Delivery blocked.');rows=[];rows.partial=['ledger']}
 if(b.op==='rules'){
  check(!rows.partial?.length,'Incomplete source data.');
  const items=R.plan(rows,{...config,paused:false},t);
  return {count:items.length,items:items.slice(0,100),conflicts:items.some(x=>x.conflict)}
 }
 if(b.op==='test'){
  check(valid(me)&&!rows.partial?.length,'Check verified address and live records.');
  const [q]=await add(temp,{kind:'Test',recipient:id,scheduled:iso(t),dedup:'test:'+uuid(),status:'Queued',meta:{config}});
  const result=await send(q,rows,t);return {status:result?.[0]?.status||'Check history'}
 }
 check(b.op==='preview','Unknown operation.');
 const p=config.people.find(p=>p.id===b.person)||pref(id);
 if(rows.partial?.includes('ledger')){
  const sample={...me,staff_name:'Sample',workspace_name:'Sample preview · Balance unavailable'};
  const mail=B.render({rows:[{id:'sample',active:true,source:{key:'sample',type:'task',title:'Sample appointment check',category:'Tasks',action:'Review',due:B.clock(t)},data:{}}],c:{workspace:w,...config,...p},u:B.access(sample,false),team:[],now:B.clock(t),partial:['ledger'],base:'https://www.managerent4u.com'});
  return {html:mail.html,sample:true}
 }
 const mail=await compile(temp,staff,p,rows,t);
 return {html:mail.html,subject:mail.subject}
}
module.exports={handle,send,cron,tick,provider,schedule};
module.exports.record=async(c,id,status)=>patch({id,workspace_id:c.wid},{status,reason:'Approved by '+c.user.id},'&status=eq.Draft');
// Only administrator-reviewed, individual appointment email copies can be scheduled.
async function appointment(s,key,actor,rows,t){
 const w=s.workspace_id,config=s.config,users=await team(w),manager=users.find(x=>x.id===actor);
 check(admin(manager)&&!config.paused&&!rows.partial?.length,'Recheck access, source data and the global pause.');
 const event=R.plan(rows,config,t).find(x=>x.key===key&&!x.conflict&&x.event==='Appointment'&&x.channel==='Email');
 check(event,'Appointment replaced or unavailable.');
 const item=rows.find(x=>x.id===event.item),x=m.present(item,B.clock(t));
 check(m.visible(B.access(manager,false),item.source)&&!x.untimed&&x.participant&&x.appointment>B.clock(t),'Choose a future timed visit.');
 const c={wid:w,user:manager,allowed:null,role:manager.member_role};
 const j=await require('./workspace77').repair(c,x.job);
 const [p]=await db('viewing_people221?'+ws(w)+'&job_id=eq.'+j.id+'&id=eq.'+x.participant+'&archived_at=is.null');
 check(valid(p)&&!p.suppressed&&!p.do_not_contact&&!p.email_opt_out&&!['Declined','Cancelled','Not interested','Reschedule requested'].includes(p.stage),'Recipient unavailable or suppressed.');
 check(m.iso(p.appointment||j.visit_start)===x.appointment,'Appointment changed.');
 const bounce=await db('maintenance_messages191?'+ws(w)+'&job_id=eq.'+j.id+'&snapshot->>invitee221=eq.'+p.id+'&bounced_at201=not.is.null&select=id&limit=1');
 check(!bounce.length,'Review prior email bounce.');
 const engine=require('./job-plan227'),plan=await engine.plan(c,j.id);
 const mail=await engine.preview(c,{channel:'email',files:[],follow229:true,options:{subject:'Appointment reminder',personal:event.template,description:false,rent:false,utilities:false,deposit:false,other:false}},j,p,plan,true);
 const snap=mail.snapshot;check(snap.to.length===1&&snap.to[0]===p.email&&!snap.cc.length&&!snap.files?.length,'Review recipient and files.');
 const fingerprint=R.hash([s.version,event.revision,event.scheduled,p.revision,j.revision,p.email,mail.html,snap.reply_to]);
 return {event,fingerprint,mail,c,j,to:p.email}
}
async function dispatchExternal(q){
 const w=q.workspace_id;
 const claimed=await patch(q,{status:'Sending',attempts:1,retry_at:iso(Date.now()+120000)},'&status=eq.Approved');
 if(!claimed.length)return;
 let attempted=false;
 try{
  const s=await settings(w);check(s?.version===q.version,'Changed');
  const {event,fingerprint,c,j,mail}=await appointment(s,q.dedup,q.meta.actor,await follow.sync(w),Date.now());
  const r=s.config.rules.find(x=>x.id===event.rule),now=B.clock(Date.now());
  check(event.due&&fingerprint===q.meta.fingerprint&&r.days.includes(new Date(now.slice(0,10)).getUTCDay())&&now.slice(11)>=r.start&&now.slice(11)<r.end&&now.slice(0,10)===B.clock(q.scheduled).slice(0,10),'Changed or quiet hours');
  check((await settings(w))?.version===s.version,'Changed');
  attempted=true;
  const result=await require('./contractor-followup191').handle(c,{action:'repair_followup_send191',confirmed:true,id:j.id,snapshot:mail.snapshot,request_id:q.id,preview_token:mail.preview_token},true);
  await patch(q,{status:result.ok?'Sent':'Unknown',retry_at:null,provider:result.message?.provider_id||null,reason:result.ok?null:'Check job communication history.'})
 }catch{
  await patch(q,{status:attempted?'Unknown':'Cancelled',retry_at:null,reason:attempted?'Check job communication history.':'Review changed source, permissions or allowed time.'})
 }
}
module.exports.dispatchExternal=dispatchExternal;
