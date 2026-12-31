'use strict';
const core=require('./core'),docs=require('./property-documents'),m=require('./follow-model229'),uuid=require('crypto').randomUUID;
const check=(ok,msg)=>{if(!ok)throw Error(msg)},query=w=>'workspace_id=eq.'+encodeURIComponent(w);
const tables={buildings:'*',units:'*',tenant_units:'tenant_id,unit_id',tenants:'*',payments:'*',payment_entries:'*',tenant_adjustments:'*',maintenance_jobs77:'*',viewing_people221:'id,job_id,appointment,job_role,name,stage,archived_at',job_plans227:'job_id,plan',contract_intakes:'*',lease_notice_plans:'*',lease_notice_preferences:'*',owners:'*',indexation_preferences153:'tenant_id,mode,next_due_date,error',property_documents:'*',owner_tasks:'*',tenant_tasks95:'*',bank_transactions:'*',maintenance_messages191:'id,job_id,direction,parent_id,state,created_at,bounced_at201,person:snapshot->>invitee221,invitation:snapshot->>invitation221',wa_messages204:'id,job_id,state,created_at,recipient_key,invitation:snapshot->target->>invitation'};
async function fetchRows(w,t,fields,extra=''){
 const out=[],order={job_plans227:'job_id',tenant_units:'tenant_id,unit_id',lease_notice_preferences:'workspace_id',lease_notice_plans:'tenant_id',indexation_preferences153:'tenant_id',annual244:'tenant_id',rent245:'tenant_id,lease'}[t]||'id';
 for(let n=0;;n+=500){
 const rows=await core.supa(t+'?'+query(w)+extra+'&select='+fields+'&order='+order+'&limit=500&offset='+n);
 out.push(...rows);if(rows.length<500)return out
 }
}
const read=w=>fetchRows(w,'follow229','*');
const commit=(w,changes,who=null)=>changes.length?core.supa('rpc/follow_commit229',{method:'POST',body:JSON.stringify({w,changes,who})}):0;
const running=new Map();
async function sync(w){
 if(running.has(w))return running.get(w);
 const task=(async()=>{
 const optional={bank_transactions:['bank'],owner_tasks:['owner'],tenant_tasks95:['tenant'],property_documents:['document'],indexation_preferences153:['index'],wa_messages204:['wa','reply'],maintenance_messages191:['mail','reply']};
 const unavailable=new Set(),partial=[],d={},pending=Object.keys(tables),prior=await read(w);
 async function next(){while(pending.length){
  const t=pending.shift(),filter={maintenance_messages191:'&or=(state.eq.failed,bounced_at201.not.is.null,direction.eq.incoming,snapshot->>invitation221.eq.true)',wa_messages204:'&job_id=not.is.null&or=(state.in.(failed,unknown),snapshot->target->>invitation.eq.true)',bank_transactions:'&or=(match_status.is.null,match_status.in.(unmatched,suggested))&hidden_at131=is.null',property_documents:'&deleted_at=is.null'}[t]||'';
  try{d[t]=await fetchRows(w,t,tables[t],filter)}catch(e){
   if(!optional[t])throw Error('Unable to refresh '+t+'. Check the workspace migration and retry.');
   d[t]=[];partial.push(t);for(const key of optional[t])unavailable.add(key)
  }
 }}
 await Promise.all(Array.from({length:5},next));
 d.previousRent=new Set(prior.filter(x=>x.active&&x.source.type==='rent').map(x=>x.source_key));
 try{d.direct243=await require('./letters243').invoicesFor({wid:w})}catch{unavailable.add('direct')}
 try{d.annual244=await fetchRows(w,'annual244','tenant_id,due,reason','&reason=not.is.null')}catch{unavailable.add('annual244')}
 d.rent245=await fetchRows(w,'rent245','tenant_id,lease,policy,controls');
 d.dispatch245=await fetchRows(w,'dispatch245','tenant_id,lease,charge,stage,sent,state,person,deadline,channel,evidence');
 d.contracts=(await require('./lease-notices').list(w,{},d)).models;
 const available=s=>!unavailable.has(s.key.split(':')[0])&&!(s.type==='response'&&unavailable.has('reply'))&&!(s.type==='task'&&!s.job&&unavailable.has(s.owner?'owner':'tenant'));
 const changes=m.changes(prior.filter(r=>available(r.source)),m.derive(d).filter(available));
 await commit(w,changes);
 const rows=changes.length?await read(w):prior;
 if(!partial.length)return rows;
 return Object.assign(rows.filter(r=>available(r.source)),{partial})
 })();running.set(w,task);try{return await task}finally{running.delete(w)}
}
async function cron(){
 const workspaces=await core.supa('workspaces?status=eq.active&select=id');
 let ok=0,errors=0;
 for(const {id} of workspaces)try{if((await sync(id)).partial)errors++;else ok++}catch{errors++}
 return {ok,errors}
}
const trim=(v,n=1500)=>String(v??'').trim().slice(0,n);
const fields='staff support supervisor escalation priority waiting request requested expected reminder next action note work verification attendance arrival departure confirmation explanation completedWork materials remaining finish appointmentNext interest documents channel outcome call reply replyTime replyChannel resolution recurrence snooze messageType'.split(' ');
const requirements=['Photos','Invoice','Tenant confirmation','Verification','Documents','Revised quotation','Final approval','Contractor payment','Additional visit'];
function update(r,b,c,team,now=m.local(Date.now())){
 const delta={},input=b.data||{},s=r.source,reason=trim(b.reason),d={...r.data},prior=m.present(r,now);
 check(r.active&&r.revision===b.revision,'Refresh before changing this item.');
 for(const k of fields)if(Object.hasOwn(input,k))delta[k]=trim(input[k],3000);
 for(const k of ['staff','support','supervisor','escalation'])if(delta[k])check(team.some(x=>x.id===delta[k])||delta[k]===d[k]||delta[k]===s.staff,'Choose an available team member.');
 for(const k of ['next','snooze','expected','reminder','replyTime','appointmentNext'])if(delta[k])check(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(delta[k])&&Number.isFinite(Date.parse(delta[k])),'Choose a valid date.');
 if(delta.snooze)delta.snoozedAt=now;
 if(delta.snooze&&delta.snooze!==d.snooze)check(delta.snooze>now,'Choose a future snooze time.');
 if(Object.hasOwn(delta,'staff')&&delta.staff!==(d.staff??s.staff??''))check(reason,'Explain the reassignment.');
 if(delta.reply){check(delta.replyChannel&&delta.replyTime,'Record the reply channel and time.');delta.waiting='';delta.expected='';if(s.type==='response'&&!b.transition)b={...b,transition:'Resolved',reason:'Reply recorded'}}
 if(delta.request&&!delta.reply){delta.reply='';delta.replyTime='';delta.replyChannel=''}
 if(input.required){delta.required=requirements.filter(k=>input.required.includes(k));delta.received=delta.required.filter(k=>input.received?.includes(k));
 if((d.required||[]).some(k=>!delta.required.includes(k)))check(reason,'Explain why a requirement was removed.')}
 if(input.waive){check(reason&&requirements.includes(input.waive),'Select a requirement and explain the waiver.');delta.waived={...d.waived,[input.waive]:reason}}
 if(input.promise){
 const p=input.promise,amount=m.cents(p.amount);
 check(s.type==='rent'&&amount>0&&amount+prior.ps.reduce((n,x)=>n+x.left,0)<=s.balance&&/^\d{4}-\d\d-\d\d$/.test(p.date)&&Number.isFinite(Date.parse(p.date)),'Check the promised amount and date against the current balance.');
 delta.promises=[...d.promises||[],{id:uuid(),amount,date:p.date,method:trim(p.method),base:s.paid,created:now,channel:trim(p.channel),staff:delta.staff||prior.staff,explanation:trim(p.explanation),balance:s.balance}];
 }
 if(s.type==='manual'&&b.title){delta.title=trim(b.title,160);delta.description=trim(b.description,3000);delta.category=trim(b.category,40)}
 if(Object.hasOwn(input,'payment242')){
  check(s.type==='visit'&&!s.nonRepair242&&['Paid','No charge','Unpaid'].includes(input.payment242),'Choose a valid contractor payment status.');
  delta.payment242=input.payment242;
  delta.paymentRecorded242=now;
 }
 if(s.type==='visit'&&!s.nonRepair242&&(delta.payment242||input.required)){
  const payment=delta.payment242||prior.payment242;
  if(payment){
   const received=(delta.received||d.received||[]).filter(k=>k!=='Contractor payment');
   if(payment!=='Unpaid'&&(delta.required||d.required||[]).includes('Contractor payment'))received.push('Contractor payment');
   delta.received=received;
  }
 }
 if(delta.work==='Completed'&&prior.work!=='Completed')delta.completedOn=now;
 Object.assign(d,delta);
 if(d.verification&&/^Verified by/.test(d.verification)&&d.required?.includes('Verification')&&!d.received?.includes('Verification'))d.received=delta.received=[...d.received||[],'Verification'];
 const current=m.present({...r,data:d},now);
 if(s.type==='visit'&&!s.nonRepair242){
  const completed=current.work==='Completed',settled=['Paid','No charge'].includes(current.payment242);
  const ready=completed&&settled&&!current.verify&&!current.missing.length;
  if(b.transition==='Resolved'&&completed&&!settled)throw Error('Mark the contractor as paid or choose No charge. Save an unpaid repair as open.');
  if(prior.state==='Resolved'&&d.closed242&&!ready&&!b.transition)throw Error('Reopen the follow-up before changing completion or payment.');
  if(ready&&(!b.transition||b.transition==='Resolved')&&(['Open','Snoozed'].includes(prior.state))&&
    (b.transition||['work','verification','attendance','payment242','required','waive'].some(k=>Object.hasOwn(input,k)))){
   delta.closed242=true;
   b={...b,transition:'Resolved',reason:reason||'Work completed · '+current.payment242};
  }
  if(b.transition==='Open')delta.closed242=false;
 }
 if(['Not interested','Withdrawn'].includes(delta.interest)&&s.view&&!b.transition)b={...b,transition:'Resolved',reason:delta.interest};
 if(b.transition){
 check(['Open','Cancelled','Resolved'].includes(b.transition),'Check the status.');
 check(reason||b.reason||['Not interested','Withdrawn'].includes(delta.interest),'Enter a reason for this change.');
 if(b.transition!=='Open'){
 check(!['rent','bank','approval','deposit','direct'].includes(s.type),'Resolve this in the original record.');
 check(s.type!=='visit'||!current.verify||b.transition==='Cancelled','Record attendance before closing a visit.');
 check(!current.missing.length,'Still required · '+current.missing.join(', '));
 }
 delta.state=b.transition;delta.snooze='';delta.resolvedAt=b.transition==='Open'?null:now;
 if(b.transition==='Resolved'&&s.type==='manual'&&d.recurrence&&d.recurrence!=='Never'){
  const date=new Date((d.next||s.due||now)+'Z');
  if(d.recurrence==='Monthly'){const day=date.getUTCDate();date.setUTCDate(1);date.setUTCMonth(date.getUTCMonth()+1);date.setUTCDate(Math.min(day,new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate()))}
  else date.setUTCDate(date.getUTCDate()+(d.recurrence==='Daily'?1:7));
  delta.next=date.toISOString().slice(0,16);delta.state='Open';delta.resolvedAt=null
 }}
 const action=b.transition|| (delta.promises?'Promise recorded':delta.call?'Call logged':delta.reply?'Reply recorded':delta.snooze?'Snoozed':Object.hasOwn(delta,'staff')&&delta.staff!==prior.staff?'Assigned':'Updated');
 return {key:r.source_key,revision:r.revision,action,reason:reason||trim(b.reason),data:{...d,...delta},delta}
}
async function handle(req,b){
 check(req.method==='POST','Use POST.');
 const c=await docs.ctx(req,true),w=c.wid,actor=c.user.id;
 check(!b.workspace||String(w)===String(b.workspace),'Workspace changed. Reload before continuing.');
 check(c.access?.role!=='viewer','Read-only workspace.');
 if(b.op==='badge'){
  const active=await fetchRows(w,'follow229','active,source,data','&active=eq.true');
  return {badge:m.query(active.filter(r=>m.visible(c,r.source)),{},undefined,actor).badge}
 }
 if(b.op==='create'){
 const x=b.data||{},building=x.building?await require('./workspace77').property(c,x.building):null;
 check(!c.allowed||building,'Select a permitted property.');
 const key='manual:'+uuid(),source={key,type:'manual',module:'Management',source:key,title:trim(b.title,160),category:trim(b.category,40)||'Tasks',description:trim(b.description),priority:'Normal',building:building?.id,property:building?require('../assets/address-model').short(building):'',owner:building?.owner_id,due:m.iso(x.next),status:'Open',action:'Open details',creator:actor,...x.private?{privateActor:actor}:{}};
 check(source.title,'Enter a title.');
 if(x.tenant){const {tenant,units}=await docs.tenantAccess(c,x.tenant);check(!building||units.some(u=>u.building_id==building.id),'Choose the matching tenant.');Object.assign(source,{person:tenant.name,tenant:tenant.id,buildings:units.map(u=>u.building_id)})}
 if(x.job){const j=await require('./workspace77').repair(c,x.job);check(String(j.building_id||'')===String(building?.id||''),'Choose the matching job location.');source.job=j.id;source.guest=!j.building_id}
 const row={active:true,revision:0,source_key:key,source,data:{}},team=await require('./job-plan227').staff(c);
 const result=update(row,{...b,revision:0,reason:'Created'},c,team);
 await commit(w,[{...result,source,action:'Created'}],actor);return {ok:true}
 }
 const fresh=b.refresh||c.allowed||['change','detail','bulk','remove'].includes(b.op);
 const all=fresh?await sync(w):await read(w);
 if(!c.allowed&&['owner','admin'].includes(c.role)&&all.some(r=>r.source.type==='bank')){
  try{const bank=await core.requireBankPermission(req);c.bank=bank.workspaceId===w}catch{c.bank=false}
 }
 const rows=all.filter(r=>!r.data?.removed242&&m.visible(c,r.source));
 
 const team=await require('./job-plan227').staff(c);
 if(b.op==='list'){
 let results=rows;
 if(b.filters?.brief230){
  const B=require('./brief230'),s=await core.supa('automation230?'+query(w)+'&select=config'),config=s[0]?.config,p=config?.people.find(p=>p.id===actor),now=m.local(Date.now());
  if(p)results=B.scope(rows,{...config,...p},c,now);
  const dest=b.filters.brief230;
  if(/^g\d+$/.test(dest)){
   const k=B.order[Number(dest.slice(1))];
   results=results.filter(r=>{const x=m.present(r,now);return (x.priority==='Urgent'?'Urgent':B.group(x,now.slice(0,10)))===k});
   if(['Overdue rent','Missed promises'].includes(k))b.filters.tile='Rent';
  }
 }
 const out=m.query(results,b.filters,undefined,actor);
 return {...out,partial:all.partial||[],actor,team,requirements,statuses:[...new Set(rows.map(r=>m.present(r).status))],jobs:[...new Map(rows.filter(r=>r.active&&r.source.job).map(x=>[x.source.job,{id:x.source.job,title:x.source.title,building:x.source.building}])).values()],empty:!all.partial&&!rows.some(r=>m.present(r).state==='Open')}
 }
 if(b.op==='bulk'){
 const results=[];
 for(const item of (b.items||[]).slice(0,50)){
  try{const r=rows.find(x=>x.id===item.id);check(r,'Item unavailable');const x=update(r,{...b,revision:item.revision},c,team);await commit(w,[x],actor);results.push({id:item.id,ok:true})}catch(e){results.push({id:item.id,error:e.message})}
 }return {results}
 }
 const r=rows.find(x=>x.id===b.id);check(r,'Follow-up unavailable.');
 if(b.op==='change'){
  const change=update(r,b,c,team);
  await commit(w,[change],actor);
  return {ok:true,resolved:change.delta.state==='Resolved'}
 }
 if(b.op==='remove'){
  check(b.confirmed===true&&r.revision===b.revision,'Refresh before deleting this follow-up.');
  check(r.source.type==='visit'&&r.data.state==='Resolved'&&r.data.closed242,'Only a completed and settled follow-up can be deleted.');
  await commit(w,[{key:r.source_key,revision:r.revision,active:false,action:'Deleted follow-up',reason:'Removed from resolved follow-ups',data:{...r.data,removed242:m.local(Date.now())}}],actor);
  return {ok:true}
 }
 check(b.op==='detail','Unknown request.');
 const s=r.source,related=rows.filter(x=>x.active&&s.job&&x.source.job===s.job&&x.source.type===s.type);
 const logs=await core.supa('follow_log229?'+query(w)+'&item=eq.'+r.id+'&select=actor,action,details,created_at&order=created_at.desc&limit=100');
 let comm=[],jobRevision,personRevision;
 if(s.job&&s.participant&&r.active){
  try{
  const data=await require('./viewing221').handle(req,{action:'view221_list',id:s.job});
  jobRevision=(await require("./workspace77").repair(c,s.job)).revision;personRevision=data.people.find(p=>p.id===s.participant)?.revision;comm=data.people.find(p=>p.id===s.participant)?.events||[]
  }catch{comm=null}
 }else if(s.tenant&&!s.job&&r.active){
  await docs.tenantAccess(c,s.tenant);
  comm=await core.supa('tenant_messages?'+query(w)+'&tenant_id=eq.'+encodeURIComponent(s.tenant)+'&select=created_at,direction,subject&order=created_at.desc&limit=6').catch(()=>null)
 }
 return {jobRevision,personRevision,item:m.present(r),data:r.data,logs,comm,related:related.map(x=>({item:m.present(x),data:x.data}))}
}
module.exports={sync,handle,cron,update};
