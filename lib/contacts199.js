'use strict';
const crypto=require('crypto'),core=require('./core'),docs=require('./property-documents'),enc=encodeURIComponent,same=(a,b)=>String(a)===String(b);
const fail=(message,status=400)=>{const e=Error(message);e.status=status;throw e},roles=['contractor','viewing_agent','broker','helper','guarantor','other'];
const visible=(c,p)=>!c.allowed||(p.building_ids?.length>0&&p.building_ids.every(id=>c.allowed.has(String(id))));
async function rows(c,table,select,filter=''){const out=[];for(let offset=0;;offset+=500){let page;try{page=await core.supa(table+'?workspace_id=eq.'+enc(c.wid)+'&select='+select+filter+'&order=id.asc&limit=500&offset='+offset)||[]}catch(e){if(table==='contacts199'&&/does not exist|schema cache|could not find.*contacts199/i.test(e.message||''))fail('Run SUPABASE-ONLY/V201-CONTACT-WHATSAPP.sql before using Contacts.');throw e}out.push(...page);if(page.length<500)return out}}
const clean=r=>({photo_url:r.photo_url||"",address224:r.address224||"",whatsapp_enabled201:r.whatsapp_enabled201!==false,key:'contact:'+r.id,id:r.id,source:'contact',name:r.name,company:r.company,email:r.email,phone:r.phone,roles:r.roles,specialty:r.specialty,notes:r.notes,building_ids:r.building_ids||[],revision:r.revision,archived_at:r.archived_at});
async function list(c){if(c.directory218)return c.directory218;const [saved,owners,tenants,units,links,buildings]=await Promise.all([
 rows(c,'contacts199','*','&archived_at=is.null'),rows(c,'owners','id,name,email,phone'),rows(c,'tenants','id,name,email,phone,unit_id,photo_url'),rows(c,'units','id,building_id'),rows(c,'tenant_units','id,tenant_id,unit_id'),rows(c,'buildings','id,owner_id')
]);const unitMap=new Map(units.map(u=>[String(u.id),String(u.building_id)]));
 const virtual=(r,source,ids)=>({photo_url:r.photo_url||'',key:source+':'+r.id,id:r.id,source,name:r.name||'',company:'',email:r.email||'',phone:r.phone||'',roles:[source],specialty:'',notes:'',building_ids:ids,revision:null});
 const people=[...saved.map(clean),...owners.map(o=>virtual(o,'owner',buildings.filter(b=>same(b.owner_id,o.id)).map(b=>String(b.id)))),...tenants.map(t=>{const ids=[...new Set([t.unit_id,...links.filter(l=>same(l.tenant_id,t.id)).map(l=>l.unit_id)].filter(Boolean).map(id=>unitMap.get(String(id))).filter(Boolean))];return virtual(t,'tenant',ids)})];return c.directory218=people.filter(p=>visible(c,p)).sort((a,b)=>a.name.localeCompare(b.name));}
async function resolve(c,key,{allowArchived=false}={}){if(typeof key!=='string'||!/^(contact:[a-f\d-]{36}|owner:\d+|tenant:\d+)$/i.test(key))fail('Choose a saved contact');if(c.directory218&&!allowArchived){const hit=c.directory218.find(p=>p.key===key);if(!hit)fail('Contact unavailable',403);return hit}if(key.startsWith('contact:')){const r=(await rows(c,'contacts199','*','&id=eq.'+enc(key.slice(8))))[0];if(!r||(!allowArchived&&r.archived_at)||!visible(c,r))fail('Contact unavailable',403);return clean(r)}const p=(await list(c)).find(p=>p.key===key);if(!p)fail('Contact unavailable',403);return p;}
function normalize(d){const get=(key,max)=>{if(d[key]!=null&&typeof d[key]!=='string')fail('Check '+key);const v=String(d[key]||'').trim();if(v.length>max)fail('Keep '+key+' within '+max+' characters');return v};const name=get('name',180),email=get('email',320).toLowerCase(),phone=get('phone',80);if(!name)fail('Enter a contact name');if(email&&!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email))fail('Enter one valid email address');if(phone&&(!/^[+0-9 ().\/-]+$/.test(phone)||phone.replace(/\D/g,'').length<7||phone.replace(/\D/g,'').length>15))fail('Enter a valid phone number');const tags=d.roles||['other'];if(!Array.isArray(tags)||!tags.length||tags.some(t=>!roles.includes(t)))fail('Choose a contact role');const props=d.building_ids||[];if(!Array.isArray(props)||props.some(id=>!/^\d+$/.test(String(id))))fail('Choose valid linked properties');if(d.whatsapp_enabled201!==undefined&&typeof d.whatsapp_enabled201!=='boolean')fail('Choose WhatsApp availability');return {...d.whatsapp_enabled201!==undefined?{whatsapp_enabled201:d.whatsapp_enabled201}:{},name,email,phone,...d.address224!==undefined?{address224:get('address224',500)}:{},company:get('company',180),specialty:get('specialty',300),notes:get('notes',4000),roles:[...new Set(tags)],building_ids:[...new Set(props.map(String))]};}
async function history(c,p){const jobs=await rows(c,'maintenance_jobs77','id,building_id,tenant_id,title,status,job_type197,visit_date213,visit_start,visit_end,assigned_contact199,access_contact199,updated_at','&deleted_at=is.null');const match=jobs.filter(j=>(j.building_id==null?!c.allowed&&['owner','admin','editor'].includes(c.role):!c.allowed||c.allowed.has(String(j.building_id)))&&(j.assigned_contact199===p.key||j.access_contact199===p.key||p.source==='tenant'&&same(j.tenant_id,p.id)||p.source==='owner'&&p.building_ids.includes(String(j.building_id)))).sort((a,b)=>String(b.updated_at).localeCompare(String(a.updated_at)));
 // Only concise summaries of permitted job conversations; no snapshots, private files or recipient lists.
 let messages=[];for(let i=0;i<match.length;i+=50){const ids=match.slice(i,i+50).map(j=>j.id);const page=await core.supa('maintenance_messages191?workspace_id=eq.'+enc(c.wid)+'&job_id=in.('+ids.map(enc).join(',')+')&select=id,job_id,direction,state,created_at,sent_at&order=created_at.desc&limit=100')||[];messages.push(...page)}messages.sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)));return {jobs:match,messages:messages.slice(0,100)};}
async function importBatch(c,b){
 const M=require('../assets/import224');
 if(b.confirmed!==true||!same(b.workspace,c.wid)||!Array.isArray(b.items)||!b.items.length||b.items.length>15)fail('Confirm the import in the current workspace.');
 const directory=await list(c),out=[],props=new Set();
 let index=directory.map(p=>[p,M.signature(p)]);
 for(const row of b.items){
  try{
   const {mode,key,values,revision,id}=row,existing=key&&index.find(([p])=>p.key===key)?.[0];
   if(!['create','separate','update'].includes(mode))fail('Choose an import action.');
   if(mode==='update'&&(!existing||existing.source!=='contact'||existing.revision!==revision))fail('Contact changed or unavailable. Refresh and review again.');
   const prev=mode==='update'?existing:null;
   const allowed=M.fields.filter(k=>Object.hasOwn(values,k));
   if(!allowed.length)fail('Select fields to update.');
   const d={whatsapp_enabled201:false,...prev,...Object.fromEntries(allowed.map(k=>[k,values[k]]))};
   if(prev){
    for(const k of ['building_ids','roles'])d[k]=[...new Set([...prev[k],...d[k]])];
    if(M.phone(prev.phone)!==M.phone(d.phone)&&!allowed.includes('whatsapp_enabled201'))d.whatsapp_enabled201=false;
   }
   const data=normalize(d);
   if(prev)data.notes=prev.notes;
   if(!data.phone)data.whatsapp_enabled201=false;
   if(M.issue(data))fail(M.issue(data));
   if(!visible(c,data))fail('Link a permitted property first.');
   for(const k of data.building_ids)if(!props.has(k)){await require('./property-photos').building(c,k);props.add(k)}
   const dup=M.matches(data,index).filter(m=>m.person.key!==prev?.key);
   if(dup.some(m=>m.exact||!row.reviewed?.includes(m.person.key))||mode==='create'&&dup.length)fail('Possible duplicate. Refresh and review before saving.');
   if(!prev&&!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id))fail('Invalid import identifier.');
   const r=await core.supa('rpc/mr4u_contact_save224',{method:'POST',body:JSON.stringify({p_workspace:c.wid,p_id:prev?.id||id,p_revision:prev?.revision||0,p_data:data})});
   const p=clean(Array.isArray(r)?r[0]:r);
   index=index.filter(([x])=>x.key!==p.key);index.push([p,M.signature(p)]);
   out.push({contact:p,status:prev?'Updated':'Imported'})
  }catch(e){out.push({status:'Unsuccessful',error:/save224|schema cache/.test(e.message)?'Run V224.sql before importing.':e.message})}
 }
 return {results:out}
}

async function handle(req,b){if(req.method!=='POST')fail('POST required',405);
 if(b.action==='contacts199_import')return importBatch(await docs.ctx(req,true),b);if(!['contacts199_list','contacts199_detail','contacts199_mail','contacts199_save','contacts199_archive','contacts199_share_review','contacts199_share_send','contacts199_share_history'].includes(b.action))fail('Unknown contacts action');const write=['contacts199_mail','contacts199_save','contacts199_archive','contacts199_share_review','contacts199_share_send','contacts199_share_history'].includes(b.action),c=await docs.ctx(req,write);
 if(b.action==='contacts199_list')return {contacts:await list(c),can_edit:c.role!=='viewer'};
 if(b.action==='contacts199_detail'){const p=await resolve(c,b.key);return {contact:p,...await history(c,p)}}
 if(b.request_id&&!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(String(b.request_id)))fail('Refresh the contact form before saving');
 if(b.action==='contacts199_mail'){
  if(!b.request_id||!['owner','admin','editor'].includes(c.role)||b.workspace!==c.wid)fail('Refresh this workspace before sending.');
  const p=await resolve(c,b.key),to=String(p.email||'').trim(),subject=String(b.subject||'').trim(),message=String(b.message||'').trim();
  if(!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(to)||to!==b.to||!subject||/[\r\n]/.test(subject)||subject.length>180||!message||message.length>1000000||message.length>8000&&!require('../assets/html-mail237').read(message))fail('Check the saved address, subject and message.');
  const M=message.includes('__MR4U_FORMAT:')&&require('../assets/html-mail237'),signature=typeof b.templateSignature238==='string'?b.templateSignature238:await core.workspaceSignature(c.wid),rich=M&&M.render(M.finish(message,signature),subject,b.templateTone238==='A'?'A':'B');
  const body=rich?.html||require('../assets/card217').email({},message,signature,'',true);
  if(!b.confirmed)return {body};
  if(b.confirmed!==true||body!==b.reviewed)fail('Message changed. Review again.');
  const id=await require('./owner-collaboration').email(to,subject,body,'contact219-'+c.wid+'-'+c.user.id+'-'+b.request_id,await core.workspaceReplyTo(c.wid)||undefined,rich?{text:rich.text}:{});
  if(!id)fail('Submission unconfirmed. Check before resending.');
  return {state:'submitted'};
 }
 if(b.action.startsWith('contacts199_share_')){
  return require('./share217')(req,c,b,module.exports,core);
 }
 const current=b.id?await resolve(c,'contact:'+b.id):null;if(current&&Number(b.revision)!==current.revision)fail('This contact changed. Refresh before saving',409);
 if(b.action==='contacts199_archive'&&!current)fail('Choose a saved contact');if(b.action==='contacts199_archive'&&b.confirmed!==true)fail('Confirm before archiving this contact');
 let data=b.action==='contacts199_archive'?{archive:true}:normalize(b.contact||{});
 if(!data.archive){if(!visible(c,data))fail('Link the contact to your permitted properties',403);for(const id of data.building_ids)await require('./property-photos').building(c,id);
 const name=p=>String(p.name||'').trim().toLowerCase(),digits=p=>String(p.phone||'').replace(/\D/g,'');const duplicate=(await list(c)).find(p=>p.key!==current?.key&&name(p)===name(data)&&((data.email&&p.email.toLowerCase()===data.email)||(data.phone&&digits(p)===digits(data))));if(duplicate)fail('This person already exists in Contacts. Choose '+duplicate.name+' from the saved contacts.');}
 let result;try{result=await core.supa(data.address224||current?.address224?'rpc/mr4u_contact_save224':'rpc/mr4u_contact_save201',{method:'POST',body:JSON.stringify({p_workspace:c.wid,p_id:current?.id||b.request_id||crypto.randomUUID(),p_revision:current?Number(b.revision):0,p_data:data})})}catch(e){if(/contacts199|mr4u_contact_save201|schema cache/i.test(e.message||'')&& !/duplicate|changed|check constraint/i.test(e.message||''))fail('Run SUPABASE-ONLY/V201-CONTACT-WHATSAPP.sql before using Contacts.');if(/duplicate key/i.test(e.message||''))fail('This contact already exists. Refresh Contacts before saving.');throw e}return {contact:clean(Array.isArray(result)?result[0]:result)};
}
module.exports={handle,list,resolve,normalize,visible,history,rows203:rows};
