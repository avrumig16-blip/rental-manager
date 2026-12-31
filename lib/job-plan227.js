'use strict';
const core=require('./core'),docs=require('./property-documents'),model=require('../assets/contractor-email191'),mail=require('./contractor-followup191');
const text=(v,n=2000)=>String(v||'').trim().slice(0,n);
const ensure=(v,msg)=>{if(!v)throw Error(msg)};
const same=(x,y)=>String(x)===String(y);
const uuid=x=>/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(x);
async function plan(c,id){
 return (await docs.rows(c.wid,'job_plans227','&job_id=eq.'+encodeURIComponent(id),'plan'))[0]?.plan||{}
}
function prepare(d,people){
 const meta=d.plan227||{};
 ensure(uuid(d.id||d.key227)&&JSON.stringify(meta).length<190000,'Check the job details.');
 const profiles={...meta.profiles};
 people.forEach((p,i)=>{
  const x=d.pending222[i];ensure(uuid(x.key),'Re-add this participant.');
  p.key=x.key;p.notes=text(x.notes,3000);
  profiles[p.key]={company:text(x.company),role:text(x.role227),staff:text(x.staff),outcome:text(x.outcome),quote:x.quote||{},channel:x.channel||'email'};
 });
 return {...meta,profiles}
}
async function preview(c,b,j,p,settings,live=false){
 const email=b.channel==='email',repair=email&&(j.job_type197||'repair')==='repair';
 const opt=repair?{...b.options,billing:false}:b.options||{},view=j.job_type197==='viewing',quote=settings.mode==='quote'&&!view;
 ensure(email?p.email:b.channel==='wa'&&p.phone,email?'Enter an email address for '+p.name:'Enter a WhatsApp number for '+p.name);
 const subject=text(opt.subject|| (quote?'Quotation request':view?'Viewing invitation':j.title),180);
 const instructions=[text(opt.common),text(opt.personal),text(opt.instructions)].filter(Boolean).join('\n\n');
 const access=opt.access===true&&!settings.noAccess;
 const r={...j,contractor_name:p.name,contractor_email:p.email,contacts220:null,tenant_id:access&&j.contact_source193!=='other'?j.tenant_id:null,...p.appointment?{visit_start:p.appointment,visit_date213:null,visit_end:null}:{}};
 if(!access)Object.assign(r,{contact_source193:'tenant',contact_name193:'',contact_phone193:''});
 if(!live){
  if(j.id&&b.editing)await require('./workspace77').repair(c,j.id);
  if(j.building_id)await require('./workspace77').property(c,j.building_id);
  else ensure(!c.allowed&&['owner','admin','editor'].includes(c.role),'Guest jobs require workspace access.');
  if(j.unit_id)ensure(same((await docs.unitAccess(c,j.unit_id)).unit.building_id,j.building_id),'Choose the matching unit.');
  if(r.tenant_id)ensure((await docs.tenantAccess(c,r.tenant_id)).units.some(u=>same(u.building_id,j.building_id)&&(!j.unit_id||same(u.id,j.unit_id))),'Choose the matching tenant.');
 }
 const signature=email&&opt.signature!==false?text(opt.closing??await core.workspaceSignature(c.wid),6000):'';
 const base=await mail.preview(c,{to:[p.email],cc:[],subject,message:instructions||'Invitation',signature,share_contact:access,file_ids:live&&email?b.files:[]},r,!email);
 const s=base.snapshot;
 const additional=!view?(j.contacts220?.people||[]).filter((x,i)=>x.share&&opt['extra'+i]===true):[];
 if(access||additional.length||opt.billing){
  const other=live?await core.supa('viewing_people221?workspace_id=eq.'+c.wid+'&job_id=eq.'+j.id+'&select=name,phone,email'):b.job.pending222;
  const digits=v=>String(v||'').replace(/\D/g,'').replace(/^(0032|32|0)/,'');
  const blocked=[...other,{name:j.contractor_name,phone:j.contractor_phone}].some(x=>(x.phone&&digits(x.phone)===digits(s.contact_phone))||(x.name&&text(x.name).toLowerCase()===text(s.contact_name).toLowerCase()));
  const overlaps=x=>x&&other.some(person=>(x.email&&text(person.email).toLowerCase()===text(x.email).toLowerCase())||(x.phone&&digits(person.phone)===digits(x.phone))||(x.name&&text(x.name).toLowerCase()===text(person.name).toLowerCase()));
  ensure(!additional.some(overlaps)&&!(opt.billing&&overlaps(j.contacts220?.billing)),'A selected contact is also a participant. Remove them from the shared information.');
  ensure(!access||!blocked,'The access contact is an assigned person. Exclude this contact to keep invitations private.');
 }
 const extra=[];
 if(additional.length)extra.push(require('../assets/job-billing220').plain({people:additional}));
 if(view){
  for(const k of ['rent','deposit','utilities','other'])if(opt[k]===false)delete s.viewing_terms198[k];
  if(opt.other!==false&&settings.charges)extra.push('Additional monthly charges · €'+text(settings.charges));
  if(opt.other!==false&&settings.available)extra.push('Available · '+text(settings.available));
 }
 if(repair){
  s.access=opt.note===true&&!settings.noAccess?text(settings.accessNote):'';
  s.quote236=quote;
 }else if(opt.note===true&&settings.accessNote)extra.push(text(settings.accessNote));
 if(opt.completion&&settings.completion)extra.push(text(settings.completion));
 if(!view&&!quote&&opt.billing===true&&p.job_role==='Contractor'&&j.contacts220?.billing?.share)
  extra.push(require('../assets/job-billing220').plain({billing:j.contacts220.billing}));
 if(opt.phone===false)s.contact_phone='';
 if(opt.address===false){s.navigation_address='';s.address=''}
 if(opt.time===false){s.visit_start=null;s.visit_end=null;s.visit_date213=null}
 if(opt.unit===false)s.unit='';
 else s.unit=[s.unit==='Communal / whole property'?'':s.unit,!j.building_id&&settings.unit?'Unit '+text(settings.unit):'',settings.floor?'Floor '+text(settings.floor):'',text(settings.room)].filter(Boolean).join(' · ');
 Object.assign(s,{wizard227:true,invitee221:p.id,invitee_revision221:p.revision,actor221:c.user.id,invitation221:b.follow229!==true,
  greeting227:text(opt.greeting||'Hello '+p.name.split(' ')[0]+',',200),message:instructions||(repair?'':view?'Here are your viewing details.':quote?'Please review the job details below.':'Here are the job details.'),
  guard227:quote?'Please provide a quotation only. No work is authorised.':settings.needsApproval?'For review only. Do not start work without separate written approval.':'',
  instructionsExtra228:extra.join('\n\n'),instructions222:[opt.description!==false&&text(j.description,6000),...extra].filter(Boolean).join('\n\n'),
  reference:(repair?opt.reference!==false:opt.reference)?s.reference:'',country:s.country||'BE'});
 if(!live&&email)s.files=(b.names||[]).map(name=>({file_name:text(name,180)}));
 require('./job-mail228').decorate(s,opt,p,r,settings,c.user);
 const rendered=model.render(s);
 if(email)return live?{snapshot:s,preview_token:mail.sign(s),html:rendered.html}:{html:rendered.html,text:rendered.text,reply:s.reply_capture?'Managed inbox':s.reply_to,...b.testInternal?{snapshot:s}:{}};
 const body='*ManageRent4U | '+subject+'*\n\n'+rendered.text;
 if(live)return {body};
 return {body:await require('./wa-gateway204').format227(c,body)};
}
async function draft(c,b,testInternal=false){
 const d=b.job,j={...d,id:d.id||d.key227,building_id:d.building_id==='guest220'?null:d.building_id};
 ensure(uuid(j.id),'Check job reference.');
 const people=require('./job-people222').clean(d.pending222);
 const p=people[b.index];ensure(p,'Choose a recipient.');
 return preview(c,{...b,testInternal,editing:!!d.id},j,{...p,id:d.pending222[b.index].key,revision:1},d.plan227||{});
}
module.exports={plan,prepare,preview,draft};
async function staff(c){
 if(c.allowed)return [{id:c.user.id,name:'Me'}];
 const [ws,members]=await Promise.all([core.supa('workspaces?id=eq.'+c.wid+'&select=owner_user_id'),core.supa('workspace_memberships?workspace_id=eq.'+c.wid+'&role=in.(owner,admin,editor)&select=user_id')]);
 const ids=[...new Set([c.user.id,ws[0].owner_user_id,...members.map(m=>m.user_id)])];
 const rows=await core.supa('user_profiles?user_id=in.('+ids.join(',')+')&select=user_id,display_name,email').catch(()=>core.supa('user_profiles?user_id=in.('+ids.join(',')+')&select=user_id'));
 return ids.map(id=>{const r=rows.find(x=>x.user_id===id);return {id,name:r?.display_name||r?.email||(id===c.user.id?'Me':'Member '+id.slice(0,6))}})
}
module.exports.manage=async function(c,b){
 const {job,slot}=b;
 ensure(slot==='new'||slot==='templates228'||uuid(slot),'Invalid draft');
 if(uuid(slot))await require('./workspace77').repair(c,slot);
 const path='job_drafts227?workspace_id=eq.'+c.wid+'&actor=eq.'+c.user.id+'&slot=eq.'+slot;
 if(slot==='templates228'){
  if(b.op==='save'){
   ensure(Array.isArray(b.templates)&&b.templates.length<=50&&JSON.stringify(b.templates).length<60000,'Check template size.');
   await core.supa('job_drafts227?on_conflict=workspace_id,actor,slot',{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',body:JSON.stringify({workspace_id:c.wid,actor:c.user.id,slot,draft:b.templates.map(t=>({title:text(t.title,90),subject:text(t.subject,180),body:text(t.body,2000)}))})});
   return {ok:true}
  }
  return {templates:(await core.supa(path+'&select=draft'))[0]?.draft||[]}
 }
 if(b.op==='delete'){await core.supa(path,{method:'DELETE'});return {ok:true}}
 if(b.op==='save'){
  ensure((job.id||'new')===slot&&JSON.stringify(job).length<190000,'Check the draft size or job.');
  if(c.allowed)ensure(job.building_id&&c.allowed.has(String(job.building_id)),'Choose a permitted property first.');
  await core.supa('job_drafts227?on_conflict=workspace_id,actor,slot',{method:'POST',prefer:'resolution=merge-duplicates,return=representation',body:JSON.stringify({workspace_id:c.wid,actor:c.user.id,slot,draft:job,updated_at:new Date().toISOString()})});
  return {ok:true}
 }
 const [rows,team]=await Promise.all([core.supa(path+'&select=draft'),staff(c)]);
 const d=rows[0]?.draft;
 const people=slot==='new'?[]:await core.supa('viewing_people221?workspace_id=eq.'+c.wid+'&job_id=eq.'+slot+'&archived_at=is.null&select=id,name,job_role,stage,phone,email,appointment,revision');
 return {me:c.user.id,signature:await core.workspaceSignature(c.wid).catch(()=>''),email:c.user.email_confirmed_at?c.user.email:'',team,people,draft:d&&(!c.allowed||c.allowed.has(String(d.building_id)))?d:null}
}

module.exports.staff=staff;
