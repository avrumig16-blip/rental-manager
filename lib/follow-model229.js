'use strict';
const statements=require('./statements'),addr=require('../assets/address-model');
const local=d=>new Date(d).toLocaleString('sv-SE',{timeZone:'Europe/Brussels',hourCycle:'h23'}).slice(0,16).replace(' ','T');
const iso=x=>!x?'':x.length===10?x+'T09:00':x.endsWith('Z')||/[+-]\d\d:\d\d$/.test(x)?local(x):x.slice(0,16);
const shift=(day,n)=>new Date(Date.parse(day.slice(0,10)+'T12:00Z')+n*86400000).toISOString().slice(0,10);
const cents=v=>Math.round(Number(v)*100),same=(a,b)=>String(a)===String(b);
const group=(rows,k)=>{const m=new Map();for(const r of rows){const id=String(r[k]);if(!m.has(id))m.set(id,[]);m.get(id).push(r)}return id=>m.get(String(id))||[]};
function derive(d,now=local(Date.now())){
 const day=now.slice(0,10),items=new Map(),put=(key,src)=>items.set(key,{key,priority:'Normal',...src,due:iso(src.due)});
 const map=rows=>Object.fromEntries(rows.map(x=>[x.id,x])),buildings=map(d.buildings),units=map(d.units),tenants={},jobs={},byTenant=group(d.tenant_units,'tenant_id');
 function location(id,uid){
  const u=units[uid],b=buildings[id||u?.building_id];
  return {building:b?.id,owner:b?.owner_id,unit:u?.unit_number||'',property:b?addr.short(b)||b.name||b.address:''}
 }
 const bills=group(d.payments,'tenant_id'),entries=group(d.payment_entries,'payment_id'),adjust=group(d.tenant_adjustments,'tenant_id');
 for(const t of d.tenants){
  if(t.archived_at||t.active===false||t.deleted_at||t.ended_at||['inactive','ended','archived'].includes(String(t.status||'').toLowerCase()))continue;
  const ids=[...new Set([t.unit_id,...byTenant(t.id).map(l=>l.unit_id)].filter(Boolean))],tu=ids.map(x=>units[x]).filter(Boolean);
  const ctx=tenants[t.id]={...location(null,ids[0]),buildings:ids.map(x=>units[x]?.building_id||null),tenant:t.id,person:t.name};
  const deposit=require('../assets/security-deposit146').read(t);
  if(deposit.outstanding>0&&t.security_deposit146?.due_date&&t.security_deposit146.due_date<day)
   put('deposit:'+t.id,{...ctx,type:'deposit',category:'Financials',module:'Tenants',title:'Deposit outstanding · €'+deposit.outstanding,source:t.id,due:t.security_deposit146.due_date,status:'Overdue',action:'Review payment'});
  const ps=bills(t.id).filter(p=>p.month>=1&&p.month<=12&&p.year>0&&!p.deleted_at).sort((a,b)=>a.year-b.year||a.month-b.month);
  if(!ps.length)continue;
  if(d.rent245){
   const engine=require('./rent245'),lease=String(t.lease_id||t.tenancy_start_date||'unknown'),match=a=>same(a.tenant_id,t.id)&&a.lease===lease;
   const rec=d.rent245.find(match)||{policy:{},controls:{}},events=d.dispatch245.filter(match);
   for(const row of engine.monthly(t,ps,ps.flatMap(p=>entries(p.id)),adjust(t.id),tu,d.buildings,day).rows){
    const x=engine.attach(row,rec,events,now);
    if(!x.balance||x.due>day||x.ym>day.slice(0,7))continue;
    const critical=['Missed instalment','Deadline expired','Approval required','Unconfirmed','Failed','Submitting','Bounced','Complaint','Post outstanding'].includes(x.status);
    put('rent:'+t.id+':'+encodeURIComponent(lease)+':'+x.id,{...ctx,category:'Rent',module:'Tenants',source:t.id,joint:rec.policy.people?.map(p=>p.name).join(' & '),collection:{payment:x.payment,stage:x.stage,last:x.last,at:x.at,next:x.next,deadline:x.deadline,lease,group:rec.policy.people?.length>1?JSON.stringify(rec.policy.people.map(p=>p.email).sort()):t.contact_id||t.id,plan:x.control.plan?.state,brief:x.control.plan?.brief,staff:x.control.plan?.staff},charge245:x.id,type:'rent',status:x.status,action:x.next==='Review notice'?x.next:'Review month',priority:critical?'Urgent':'Normal',title:x.month+' · '+x.stage+'/4'+(x.last?' · '+x.last.replace('T',' '):'')+' · '+x.next+(x.at?' · '+x.at.replace('T',' '):''),balance:x.balance,paid:x.paid,due:x.due+'T23:59',periods:[{id:x.payment,period:x.month,due:x.due,amount:x.original,paid:x.paid,balance:x.balance}],original245:x.original,receipts:x.activity.filter(y=>y.label==='Payment allocated').map(a=>({date:a.date,amount:-a.amount/100}))})
   }
   continue
  }
  const es=ps.flatMap(p=>entries(p.id)).filter(e=>!e.deleted_at&&(!e.payment_date||e.payment_date.slice(0,10)<=day));
  const rows=statements.buildModel(t,ps,es,adjust(t.id),tu,d.buildings).rows.filter(x=>x.period_start<=day&&x.due_date<=day);
  const unpaid=rows.filter(x=>cents(x.bal)>0);
  if(!unpaid.length&&!(d.previousRent||new Set()).has('rent:'+t.id))continue;
  const sum=(a,k)=>a.reduce((n,x)=>n+cents(x[k]),0);
  const periods=unpaid.map(x=>({id:x.id,period:x.month,due:x.due_date,amount:cents(x.due),paid:cents(x.paid),balance:cents(x.bal)}));
  put('rent:'+t.id,{...ctx,category:'Rent',module:'Tenants',source:t.id,title:'Rent balance',type:'rent',settled:!unpaid.length,due:periods.length?periods.map(x=>x.due).sort()[0]+'T23:59':'',balance:sum(unpaid,'bal'),paid:sum(rows,'paid'),periods,receipts:rows.flatMap(x=>x.entries).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,5),action:'Review payment',status:'Payment due',email:t.email,phone:t.phone})
 }
 const people=group(d.viewing_people221.filter(p=>!p.archived_at),'job_id'),plans=group(d.job_plans227,'job_id');
 const requests=new Map(),replied=new Set((d.maintenance_messages191||[]).filter(m=>m.direction==='incoming').map(m=>m.parent_id));
 function request(id,msg,wa){
  if(!id||String(msg.invitation)!=='true'||msg.state!==(wa?'submitted':'sent'))return;
  const k=msg.job_id+':'+id;
  if(!requests.has(k)||requests.get(k).created_at<msg.created_at)requests.set(k,{...msg,wa})
 }
 for(const msg of d.maintenance_messages191||[])if(msg.direction==='outgoing')request(msg.person,msg,false);
 for(const msg of d.wa_messages204||[])if(msg.recipient_key?.startsWith('viewing221:'))request(msg.recipient_key.slice(11),msg,true);
 for(const j of d.maintenance_jobs77){
  if(j.deleted_at||j.status==='cancelled')continue;
  const plan=plans(j.id)[0]?.plan||{},view=j.job_type197==='viewing',members=people(j.id),finished=j.status==='completed';
  const base=jobs[j.id]={...location(j.building_id,j.unit_id),buildings:tenants[j.tenant_id]?.buildings,...!j.building_id?{property:j.guest_address220,unit:plan.unit,guest:true}:{},job:j.id,source:j.id,module:'Jobs',category:view?'Viewings':'Jobs',title:j.title,description:j.description,tenant:j.tenant_id,staff:plan.followStaff||plan.lead,priority:j.priority==='urgent'?'Urgent':j.priority==='high'?'High':'Normal',reference:'JOB-'+j.id.slice(0,8).toUpperCase(),contact:j.assigned_contact199};
  const job=(key,x)=>put('job:'+j.id+':'+key,{...base,...x});
  if(!finished&&!members.length&&!j.contractor_name)job('assign',{type:'assignment',status:'Unassigned',action:'Assign people',due:plan.deadline});
  if(!finished&&j.approval_status==='pending')job('approve:'+String(j.approval_requested_at||''),{category:'Approvals',type:'approval',status:'Awaiting approval',action:'Review quote',due:plan.response||plan.deadline});
  for(const task of plan.tasks||[])if(task.state==='Pending'&&(!task.person||members.some(p=>p.id===task.person&&!['Cancelled','Declined'].includes(p.stage)))&&!/attendance/i.test(task.type))
   job('task:'+task.id,{type:'task',title:task.type+' · '+j.title,participant:task.person,person:members.find(p=>p.id===task.person)?.name,staff:task.staff||base.staff,due:task.snooze||task.due,status:'Pending',action:'Follow up'});
  for(const p of members.length?members:[{}]){
   if(['Cancelled','Declined','Not interested'].includes(p.stage))continue;
   const when=iso(p.appointment||j.visit_start||j.visit_date213),end=iso(p.appointment||j.visit_end||j.visit_start)||(j.visit_date213?j.visit_date213+'T23:59':'');
   const id=p.id||'primary',q=plan.quotes?.[id],result=plan.results?.[id]||{};
   const person={participant:p.id,role:plan.profiles?.[id]?.role||p.job_role,person:p.name||j.contractor_name,staff:plan.profiles?.[id]?.staff||base.staff,appointment:when,untimed:!!(j.visit_date213&&!p.appointment&&!j.visit_start),stage:p.stage,attendance:(result.attendance==='No show'?'Did not attend':result.attendance)||(['Viewed','Interested'].includes(p.stage)?'Attended':p.stage==='No show'?'Did not attend':''),work:result.completed?'Completed':'',interest:p.stage==='Interested'?'Interested':''};
   if(!finished&&plan.mode==='quote'&&p.id&&!q?.decision)job('quote:'+id,{...person,type:'quote',category:'Approvals',status:q?.received?'Awaiting review':'Quotation missing',due:q?.expiry||plan.response,action:'Review quote'});
   const msg=requests.get(j.id+':'+id);
   if(!finished&&plan.mode!=='quote'&&(!when||when>now)&&['New','Invitation sent','Awaiting reply'].includes(p.stage)&&
      (msg?!msg.bounced_at201&&!replied.has(msg.id):p.stage!=='New'))
    job('reply:'+id+':'+(msg?.id||when||'none'),{...person,type:'response',category:'Communications',status:msg?.wa?'Verify WhatsApp response':'Awaiting reply',action:'Follow up',due:plan.response||when});
   if(!when&&!person.person)continue;
   const elapsed=end&&end<now,verify=elapsed&&!person.attendance;
   if(finished&&!when)continue;
   const auto=(plan.tasks||[]).find(t=>t.state==='Pending'&&/attendance/i.test(t.type)&&(!t.person||t.person===id));
   if(!when&&plan.mode==='quote')continue;
   job('visit:'+id+':'+(when||'none'),{...person,...['inspection','other'].includes(j.job_type197)?{nonRepair242:true}:{},type:view?'viewing':'visit',status:verify?'Visit unverified':elapsed?view?'Feedback due':'Check work':when?'Scheduled':'Not scheduled',action:view?'Follow up':elapsed?'Check visit':'Schedule visit',due:elapsed&&auto?.due?auto.snooze||auto.due:when||plan.deadline,view,elapsed:!!elapsed,finished})
  }
 }
 for(const x of d.contracts||[])if(tenants[x.tenant_id]&&x.enabled&&!x.handled&&x.deadline&&x.automatic)
  put('contract:'+x.tenant_id+':'+x.deadline,{...tenants[x.tenant_id],category:'Contracts',module:'Tenants',type:'contract',source:x.tenant_id,title:'Lease renewal',due:x.deadline,reminder:x.remind_at,status:'Review due',action:'Open contract'});
 for(const x of d.annual244||[])if(tenants[x.tenant_id]&&x.reason)put('annual244:'+x.tenant_id,{...tenants[x.tenant_id],category:'Contracts',module:'Tenants',type:'index',source:x.tenant_id,title:'Landlord notice · '+x.reason,due:x.due||day,status:'Review required',action:'Review notice',annual244:true,priority:'Urgent'});
 for(const x of d.annual244?[]:d.indexation_preferences153||[])if(tenants[x.tenant_id]&&x.mode!=='off'&&x.next_due_date)
  put('index:'+x.tenant_id+':'+x.next_due_date,{...tenants[x.tenant_id],category:'Contracts',module:'Tenants',type:'index',source:x.tenant_id,title:'Indexation review',due:x.next_due_date,status:x.error?'Check calculation':'Upcoming',action:'Open contract'});
 for(const x of d.property_documents||[]){
  const due=x.expiry_date||x.expires_at||x.renewal_date;if(!due||x.deleted_at||x.state!=='ready')continue;
  put('document:'+x.id+':'+due,{...tenants[x.tenant_id]||location(null,x.unit_id),category:'Documents',module:'Documents',source:x.id,type:'document',title:x.title||x.file_name,due,status:'Renewal',action:'Open document'})
 }
 for(const x of [...d.owner_tasks||[],...d.tenant_tasks95||[]])if(!x.deleted_at&&!['done','completed','cancelled'].includes(x.status)&&(!x.tenant_id||tenants[x.tenant_id]))
  put('task:'+x.id,{owner:x.owner_id,...tenants[x.tenant_id],category:'Tasks',module:x.owner_id?'Owners':'Tenants',source:x.id,type:'task',title:x.title,due:x.due_date,status:'Pending',action:'Review task'});
 for(const x of d.bank_transactions||[])if((!x.match_status||['unmatched','suggested'].includes(x.match_status))&&!x.deleted_at&&!x.hidden_at131)
  put('bank:'+x.id,{category:'Financials',module:'Banking',source:x.id,type:'bank',title:'Unmatched transaction',reference:x.reference||x.remittance_information||x.description,due:x.booking_date||x.transaction_date,status:'Unmatched',action:'Review allocation'});
 for(const m of d.maintenance_messages191||[]){
  const ctx=jobs[m.job_id];if(!ctx||m.direction!=='outgoing')continue;
  const who=people(m.job_id).find(x=>x.id===m.person);
  if(m.bounced_at201||m.state==='failed')put('mail:'+m.id,{...ctx,category:'Communications',type:'failed',source:m.id,participant:who?.id,person:who?.name,title:'Email · '+ctx.title,due:m.created_at,status:'Failed communication',action:'Review email'});
 }
 for(const m of d.wa_messages204||[])if(jobs[m.job_id]&&['failed','unknown'].includes(m.state)){
  const who=people(m.job_id).find(x=>'viewing221:'+x.id===m.recipient_key);
  put('wa:'+m.id,{...jobs[m.job_id],person:who?.name,participant:who?.id,category:'Communications',source:m.id,type:'failed',title:m.state==='failed'?'WhatsApp submission failed':'Verify WhatsApp submission',due:m.created_at,status:m.state==='failed'?'Failed communication':'Submission unknown',action:'Review message'})
 }
 for(const x of d.direct243||[])if(x.route==='owner'&&x.balance>0&&x.status!=='Paid')put('direct:'+x.key,{...location(x.building),type:'direct',category:'Jobs',module:'Jobs',source:x.job,invoice:x.key,job:x.job,title:'Contractor invoice '+x.reference+' · '+x.contractor+' · '+x.currency+' '+(x.balance/100).toFixed(2),due:x.due+'T23:59',status:['Payment reported','Disputed'].includes(x.status)?x.status:x.due<day?'Overdue':x.status,action:'Review invoice'});
 return [...items.values()]
}
function changes(records,sources){
 const old=new Map(records.map(r=>[r.source_key,r])),out=[];
 const equal=require('node:util').isDeepStrictEqual;
 for(const s of sources){
  const r=old.get(s.key),source=JSON.parse(JSON.stringify(s));old.delete(s.key);
  if(r?.data?.removed242&&!s.charge245)continue;
  if(s.settled){
   if(r?.active)out.push({key:s.key,revision:r.revision,source:{...source,due:r.source.due},active:false,action:'Ledger settled'});
   continue
  }
  if(r?.active&&equal(r.source,source))continue;
  const action=!r?'Created':!r.active?'Reopened from source':s.type==='rent'?'Ledger changed':'Source updated';
  out.push({key:s.key,revision:r?.revision||0,source,active:true,action,...r&&!r.active&&!r.data?.closed242?{data:{...r.data,state:'Open',snooze:'',next:'',resolvedAt:null}}:{}})
 }
 for(const r of old.values())if(r.active&&r.source.type!=='manual')out.push({key:r.source_key,revision:r.revision,active:false,action:'Source settled or superseded'});
 return out
}
function visible(c,s){
 if(c.role==='viewer'||c.access?.role==='viewer')return false;
 if(s.privateActor&&s.privateActor!==c.user.id)return false;
 if(s.type==='bank')return !c.allowed&&c.bank===true;
 if(!c.allowed)return true;
 return !!s.building&&!s.guest&&c.allowed.has(String(s.building))&&(!s.buildings||s.buildings.every(b=>b&&c.allowed.has(String(b))))
}
function promises(data,paid){
 let allocated=0;
 return (data.promises||[]).map(p=>{
  const start=Math.max(p.base,allocated),received=Math.max(0,Math.min(p.amount,paid-start));
  allocated=start+received;
  return {...p,received,left:p.amount-received}
 })
}
function present(r,now=local(Date.now())){
 const s=r.source,d=r.data,day=now.slice(0,10),a=d.attendance||s.attendance,work=d.work||s.work,ps=promises(d,s.paid||0),remaining=ps.filter(p=>p.left>0),missed=remaining.some(p=>p.date<day);
 const payment=s.type==='visit'?(d.payment242||(d.received?.includes('Contractor payment')?'Paid':'')):'';
 const missing=(d.required||[]).filter(k=>!d.received?.includes(k)&&!d.waived?.[k]);
 if(work==='Completed'&&!/^Verified by/.test(d.verification||'')&&!d.waived?.Verification&&!missing.includes('Verification'))missing.unshift('Verification');
 let state=r.data.removed242?'Deleted':!r.active?'Resolved':d.state||'Open',status=s.status,action=s.action;
 if(s.type==='rent'&&!s.charge245&&r.active)status=missed?'Payment promise missed':remaining.length?'Payment promised':s.due<now?'Overdue':'Due today';
 if(d.waiting&&!d.reply)status=d.expected&&d.expected<now?'Response overdue':'Waiting for '+d.waiting;
 if(s.elapsed&&a&&a!=='Unconfirmed')status=s.view?d.interest||'Feedback due':work||a;
 if(work==='Completed'&&missing.length)status='Work completed · outstanding requirements';
 if(missing.includes('Invoice')){status='Invoice missing';action='Request invoice'}
 if(s.type==='visit'&&!s.nonRepair242&&work==='Completed'&&!['Paid','No charge'].includes(payment)&&!missing.some(k=>k!=='Contractor payment')){
  status=payment==='Unpaid'?'Payment outstanding':'Check payment';action='Review payment'
 }
 if(missed)status='Payment promise missed';
 if(state==='Open'&&d.snooze>now&&!(d.expected&&d.expected<=now&&d.expected>(d.snoozedAt||now)))state='Snoozed';
 const due=[d.next,d.reminder,!d.reply&&d.expected,missed&&remaining.map(p=>p.date).sort()[0]+'T23:59'].filter(Boolean).sort()[0]||s.reminder||(remaining.length?remaining.map(p=>p.date).sort()[0]+'T23:59':s.due);
 if(s.elapsed&&a==='Confirmed')status='Visit unverified';
 const verify=!!(s.elapsed&&(!a||a==='Unconfirmed'||a==='Confirmed'));
 return {...s,...s.type==="manual"&&d.title?{title:d.title,description:d.description,category:d.category}:{},id:r.id,revision:r.revision,active:r.active,updated:r.updated_at,original:s.due,due,staff:d.staff??s.staff,priority:d.priority||s.priority,waiting:d.waiting,state,status:state==='Open'?status:state,action:s.type==='visit'&&state==='Resolved'?'View details':d.action||action,payment242:payment,closed242:!!d.closed242,missing,verify,missed,ps,attendance:a,work,overdue:!!due&&due<now,today:!!due&&due.startsWith(day)}
}
function query(rows,f={},now=local(Date.now()),actor){
 const day=now.slice(0,10),tom=shift(day,1),end=shift(day,6-(new Date(day).getUTCDay()+6)%7);
 function dates(x){const k=x.due?.slice(0,10)||'';switch(f.date){
 case 'Overdue':return x.overdue;case 'Today':return x.today;case 'Tomorrow':return k===tom;case 'Yesterday':return k===shift(day,-1);
 case 'This week':return k>=shift(end,-6)&&k<=end;case 'Next seven days':return k>=day&&k<shift(day,7);case 'This month':return k.slice(0,7)===day.slice(0,7);case 'No due date':return !k;
 case 'Custom':return !!k&&(!f.from||k>=f.from)&&(!f.to||k<=f.to);default:return true}}
 const matches=rows.filter(r=>{
  if(r.data?.removed242)return false;
  const x=present(r,now);
  if(!dates(x)||f.since&&r.updated_at<f.since)return false;
  if(f.search&&![x.person,x.title,x.description,x.property,x.unit,x.reference,x.action,r.data.note,x.source].join(' ').toLowerCase().includes(f.search.toLowerCase().trim()))return false;
  if(['building','owner','tenant','unit','priority','module','staff','status','waiting','job','contact','type'].some(k=>f[k]&&!same(x[k],f[k])))return false;
  if(f.team&&![x.staff,r.data.support,r.data.supervisor,r.data.escalation].includes(f.team))return false;
  const quick={'My follow-ups':x.staff===actor,'Assigned to others':x.staff&&x.staff!==actor,Unassigned:!x.staff,Urgent:x.priority==='Urgent','Waiting for reply':!!x.waiting||x.type==='response','Waiting for payment':x.status==='Payment outstanding'||x.status==='Check payment'||x.type==='rent'||x.waiting==='Payment','Waiting for documents':x.waiting==='Documents'||x.missing.includes('Documents'),'Awaiting approval':x.type==='approval','Failed communication':x.status==='Failed communication','Missed promises':x.missed,'Invoices':x.missing.includes('Invoice'),'Upcoming appointments':x.appointment>=now,"Yesterday’s visits":x.appointment?.startsWith(shift(day,-1))};
  return !f.quick||quick[f.quick]
 }).map(r=>present(r,now));
 const open=matches.filter(x=>x.state==='Open'),debt=matches.filter(x=>x.type==='rent'&&x.active&&x.original.slice(0,10)<day);
 const count={Overdue:open.filter(x=>x.overdue).length,Today:open.filter(x=>x.today).length,Visits:open.filter(x=>x.verify).length,Rent:debt.reduce((n,x)=>n+x.balance,0)};
 const tabs={'All open':open.length,'All history':matches.length};
 for(const x of matches){const key=x.state==='Open'?x.category:x.state;tabs[key]=(tabs[key]||0)+1}
 const tab=f.tab||'All open',rank=x=>x.priority==='Urgent'?0:x.overdue?1:x.today?2:3;
 const selected=f.tile==='Rent'?debt:f.tile?open.filter(x=>f.tile==='Overdue'?x.overdue:f.tile==='Today'?x.today:x.verify):matches.filter(x=>tab==='All history'||tab===x.state||x.state==='Open'&&(tab==='All open'||tab===x.category));
 selected.sort((a,b)=>(f.sort?String(a[f.sort]||'').localeCompare(String(b[f.sort]||''))*(f.reverse?-1:1):rank(a)-rank(b)||(a.due||'z').localeCompare(b.due||'z'))||a.key.localeCompare(b.key));
 const limit=6,page=Math.min(Math.max(1,+f.page||1),Math.max(1,Math.ceil(selected.length/limit)));
 return {count,tabs,page,total:selected.length,rows:selected.slice((page-1)*limit,page*limit).map(({receipts,periods,ps,email,phone,description,...x})=>x),badge:open.filter(x=>x.staff===actor&&(x.overdue||x.today)).length}
}
module.exports={derive,changes,local,shift,iso,present,visible,query,cents};
