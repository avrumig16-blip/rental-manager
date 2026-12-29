'use strict';
const core=require('./core'),docs=require('./property-documents'),jobs=require('./workspace77'),mail=require('./contractor-followup191'),model=require('../assets/contractor-email191'),enc=encodeURIComponent;
const valid=x=>/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(x);
const check=(ok,msg='Refresh this job and try again.')=>{if(!ok)throw Error(msg)};
const q=(c,j)=>'workspace_id=eq.'+enc(c.wid)+'&job_id=eq.'+enc(j.id);
async function person(c,j,id){
 check(valid(id));const [p]=await core.supa('viewing_people221?'+q(c,j)+'&id=eq.'+id+'&archived_at=is.null&select=*');
 check(p,'This person is no longer on the job.');return p
}
async function waTarget(c,t){
 const j=await jobs.repair(c,t.job),p=await person(c,j,t.id);
 check(j.revision===t.job_revision&&p.revision===t.revision&&p.phone,'Job or contact changed. Review again.');
 return {recipient_key:'viewing221:'+p.id,recipient_name:p.name,phone:p.phone,whatsapp_available:true,building_id:j.building_id||null,property_label:j.job_type197==='viewing'?'Viewing':'Job',job_id:j.id,linked_contact_key:null,target:{type:'viewing221',job:j.id,id:p.id,revision:p.revision,job_revision:j.revision,invitation:t.invitation===true}}
}
async function history(c,j){
 async function get(table,fields){
  const a=[];for(let offset=0;;offset+=500){
   const rows=await core.supa(table+'?'+q(c,j)+(table==='maintenance_messages191'?'&snapshot->>invitee221=not.is.null':table==='wa_messages204'?'&recipient_key=like.viewing221%3A*':'')+'&select='+fields+'&order=created_at.desc,id.desc&limit=500&offset='+offset);
   a.push(...rows);if(rows.length<500)return a
  }
 }
 const people=await get('viewing_people221','*');if(!people.length)return {people:[]};
 const [personal,emails,wa]=await Promise.all([core.supa('job_reminders221?'+q(c,j)+'&actor=eq.'+enc(c.user.id)+'&select=person_id,follow_at,minutes_before'),get('maintenance_messages191','id,parent_id,direction,state,created_at,body,delivered_at201,opened_at201,bounced_at201,person:snapshot->>invitee221,invitation:snapshot->>invitation221,content:snapshot->>message,destination:snapshot->to,copy:payload->>text'),get('wa_messages204','id,recipient_key,state,created_at,body,phone,invitation:snapshot->target->>invitation')]);
 const parents=new Map(emails.filter(m=>m.person).map(m=>[m.id,m]));
 return {people:people.reverse().map(p=>{
  const events=[...(p.call_log||[])];
  for(const m of emails){
   const parent=m.direction==='incoming'?parents.get(m.parent_id):m;
   if(parent?.person!==p.id)continue;
   events.push({date:m.created_at,kind:'Email',content:m.direction==='outgoing'?m.content:'',invitation:String(m.invitation)==='true',to:parent.destination?.[0],state:m.direction==='incoming'?'Reply':m.bounced_at201?'Bounced':m.delivered_at201?'Delivered':m.state,body:m.direction==='incoming'?m.body:m.copy||m.content})
  }
  for(const m of wa)if(m.recipient_key==='viewing221:'+p.id)events.push({date:m.created_at,kind:'WhatsApp',invitation:String(m.invitation)==='true',to:m.phone,state:m.state==='submitted'?'Submitted to gateway':m.state,body:m.body});
  const {call_log,...publicFields}=p;return {...publicFields,reminder:personal.find(x=>x.person_id===p.id)||{},events:events.sort((a,b)=>b.date.localeCompare(a.date))}
 })}
}
async function handle(req,b){
 check(req.method==='POST');const c=await docs.ctx(req,b.action!=='view221_list'),j=await jobs.repair(c,b.id);

 if(b.action==='view221_list')return history(c,j);
 check(j.revision===b.job_revision,'Job changed. Reopen it before continuing.');
 const path='viewing_people221?'+q(c,j);
 if(b.action==='view221_save'||b.action==='view221_remove'){
  const d=b.person||{},remove=b.action==='view221_remove',old=d.id?await person(c,j,d.id):null;
  check(!remove||old);check(!old||old.revision===d.revision);
  let data={};
  if(remove)data.archived_at=new Date().toISOString();
  else{
   const name=String(d.name||'').trim(),email=String(d.email||'').trim().toLowerCase(),raw=String(d.phone||'').trim();
   check(name&&name.length<=150&&!/[\r\n]/.test(name),'Enter a name.');
   check(email||raw,'Enter an email or WhatsApp number.');
   if(email)check(!/[,;\s]/.test(email)&&require('./mail-recipients').addresses(email).length===1,'Use a single email address.');
   const phone=raw?require('../assets/wa-gateway204-model').phone(raw,'BE'):'';
   data={name,email,phone,job_role:d.job_role||old?.job_role||'Participant',notes:String(d.notes||''),stage:d.stage||'New',appointment:d.appointment?new Date(d.appointment).toISOString():null};
   const logs=[...(old?.call_log||[])],date=new Date().toISOString();
   if(d.log){check(typeof d.log==='string'&&d.log.trim()&&d.log.length<=3000,'Enter a telephone conversation up to 3,000 characters.');logs.push({date,kind:'Telephone',state:'Call logged',body:d.log.trim()})}
   if(old&&data.stage!==old.stage)logs.push({date,kind:'Status',state:data.stage});
   if(new Date(old?.appointment||0).getTime()!==new Date(data.appointment||0).getTime())logs.push({date,kind:'Appointment',state:data.appointment?'Scheduled':'Job default',body:data.appointment?new Date(data.appointment).toLocaleString('en-GB',{timeZone:'Europe/Brussels'})+' Brussels':''});
   data.call_log=logs;
   if(d.reminder?.changed&&!['Cancelled','Declined'].includes(data.stage)){
    if(d.reminder.follow_at)check(Date.parse(d.reminder.follow_at)>Date.now(),'Choose a future follow-up time.');
    if(d.reminder.minutes_before!=null)check([15,30,60,120,1440].includes(Number(d.reminder.minutes_before))&&Date.parse(data.appointment||j.visit_start)>Date.now(),'Choose a future appointment with a start time for the reminder.');
   }
   check(data.notes.length<=3000,'Keep notes under 3,000 characters.');
  }
  if(old)data.revision=old.revision+1;else Object.assign(data,{workspace_id:c.wid,job_id:j.id});
  const rows=await core.supa(old?path+'&id=eq.'+old.id+'&revision=eq.'+old.revision+'&archived_at=is.null':'viewing_people221',{method:old?'PATCH':'POST',body:JSON.stringify(data)}).catch(e=>{if(/duplicate|unique/i.test(e.message))throw Error('That email or phone is already on this job.');throw e});
  check(rows?.length);
  if(!remove&&!['Cancelled','Declined'].includes(data.stage)&&d.reminder&&d.reminder.changed===true){
   const follow=d.reminder.follow_at?new Date(d.reminder.follow_at).toISOString():null,minutes=d.reminder.minutes_before==null?null:Number(d.reminder.minutes_before);
   const reminder={workspace_id:c.wid,job_id:j.id,actor:c.user.id,person_id:rows[0].id,follow_at:follow,minutes_before:minutes};
   await core.supa('job_reminders221?on_conflict=person_id,actor',{method:'POST',prefer:'resolution=merge-duplicates,return=representation',body:JSON.stringify(reminder)}).catch(()=>{throw Error('Person saved. Refresh and check the reminder settings.')});
  }
  return {ok:true,id:rows[0].id}
 }
 const p=await person(c,j,b.person_id);check(p.revision===b.revision,'Contact changed. Review again.');
 const email=b.channel==='email';check(email||b.channel==='wa');check(email?p.email:p.phone,'Missing contact details for this channel.');
 if(b.action==='view221_preview'&&b.wizard227===true){
  const engine=require('./job-plan227'),settings=await engine.plan(c,j.id);
  const copy=await engine.preview(c,b,j,p,settings,true);
  if(email)return copy;
  const target={type:'viewing221',job:j.id,id:p.id,revision:p.revision,job_revision:j.revision,invitation:b.follow229!==true};
  return require('./wa-gateway204').handle(req,{action:'wa204_preview',target,kind:'message',body:copy.body},c)
 }
 if(b.action==='view221_preview'){
  const settings=await require('./job-plan227').plan(c,j.id);
  const guard=settings.mode==='quote'?'Quotation only. No work is authorised.':settings.needsApproval?'Do not start work without separate written approval.':'';
  const message=[guard,String(b.message||'').trim()].filter(Boolean).join('\n\n');check(message&&message.length<=3000,'Enter a message up to 3,000 characters.');
  const signature=email?await core.workspaceSignature(c.wid):'';
  const safeJob={...j,...p.appointment?{visit_start:p.appointment,visit_end:null,visit_date213:null}:{},tenant_id:null,contacts220:null,contractor_name:p.name,contractor_email:p.email,contact_source193:'tenant',contact_name193:'',contact_phone193:'',viewing_terms198:j.job_type197==='viewing'?(b.full222===true?j.viewing_terms198:{rent:j.viewing_terms198?.rent,deposit:j.viewing_terms198?.deposit}):{}};
  const full225=b.follow225===true&&b.full222===true&&!b.call;
  const access=full225&&!settings.noAccess&&b.access225===true&&(j.contact_source193==='other'?!!j.contact_phone193:!!j.tenant_id);
  if(access)Object.assign(safeJob,j.contact_source193==='other'?{contact_source193:'other',contact_name193:j.contact_name193,contact_phone193:j.contact_phone193}:{tenant_id:j.tenant_id});
  const base=await mail.preview(c,{share_contact:access,to:[p.email],cc:[],subject:j.job_type197==='viewing'?'Property viewing':j.title,message,signature},safeJob,!email);
  const s={...base.snapshot,...full225?{full225,country:base.snapshot.country||'BE'}:{},instructions222:b.full222===true?String(j.description||'').trim():'',invitee221:p.id,invitee_revision221:p.revision,actor221:c.user.id,invitation221:b.invitation===true};
  if(s.repair236){
   s.quote236=settings.mode==='quote';
   s.unit=model.repairUnit(s.unit,!j.building_id,settings);
   if(!s.signature)s.signature=['Kind regards,',c.user.user_metadata?.full_name||'Management team'].join('\n');
   if(full225&&!settings.noAccess&&b.access225===true)s.access=String(b.accessNote236??'').trim().slice(0,2000);
  }
  if(access){
   const roster=await core.supa('viewing_people221?'+q(c,j)+'&select=name,phone');
   const norm=v=>String(v||'').trim().toLowerCase().replace(/\s+/g,' ');
   const tel=v=>model.phone(v,s.country).tel||String(v||'').replace(/\D/g,'');
   if([...roster,{name:j.contractor_name,phone:j.contractor_phone}].some(x=>(x.phone&&tel(x.phone)===tel(s.contact_phone))||(x.name&&norm(x.name)===norm(s.contact_name))))
    Object.assign(s,{share_contact:false,access:'',contact_phone:'',contact_name:'',tenant_phone:'',tenant_name:''})
  }
  const rendered=model.render(s);
  if(email)return {snapshot:s,preview_token:mail.sign(s),html:rendered.html};
  const target={type:'viewing221',job:j.id,id:p.id,revision:p.revision,job_revision:j.revision};
  return require('./wa-gateway204').handle(req,{action:'wa204_preview',target:{...target,invitation:b.invitation===true},kind:b.call?'call_request':'message',body:'🏠 *ManageRent4U | '+s.subject+'*\n\n'+rendered.text},c)
 }
 check(b.action==='view221_send'&&b.confirmed===true&&valid(b.request_id));
 const s=b.snapshot;check(s&&s.job_id===j.id);
 if(b.automation){
   const r=await require('./automation230').handle(req,{workspace:b.workspace,id:b.automation,op:'draft'});
   check(r.item.job===j.id&&r.item.participant===p.id&&r.channel===(email?'Email':'WhatsApp'),'The draft has changed. Reopen for review.');
 }
 const request={id:j.id,confirmed:true,request_id:b.request_id,snapshot:s,preview_token:b.preview_token};
 if(email){
  check(s.invitee221===p.id&&s.invitee_revision221===p.revision&&s.actor221===c.user.id&&s.revision===j.revision&&s.to.length===1&&s.to[0]===p.email&&!s.cc.length);
  const r=await mail.handle(c,{...request,action:'repair_followup_send191'},true);if(r.ok&&b.automation)await require('./automation230').record(c,b.automation,'Sent');return {status:r.ok?'Email sent':r.warning||'Check email status'}
 }
 check(s.target?.type==='viewing221'&&s.target.id===p.id&&s.phone===p.phone);
 const r=await require('./wa-gateway204').handle(req,{...request,action:'wa204_send'},c);
 if(b.automation&&r.message.state==='submitted')await require('./automation230').record(c,b.automation,'Submitted');
 return {status:r.message.state==='submitted'?'Submitted to gateway':r.message.state}
}
module.exports={handle,waTarget};
