'use strict';
const core=require('./core'),crypto=require('crypto');
const validate=(v,msg)=>{if(!v)throw Error(msg)};
const clean=(s,n=160)=>String(s??'').trim().slice(0,n);
const types={'image/jpeg':'jpg','image/png':'png','application/pdf':'pdf'};
function decorate(s,o,p,j,plan,actor){
 const date=j.visit_start||j.visit_date213;
 const fmt=opts=>date?new Date(date).toLocaleString('en-GB',{timeZone:'Europe/Brussels',...opts}):'';
 const fields={recipient_first_name:p.name.split(' ')[0],recipient_full_name:p.name,property_address:s.navigation_address||s.address,unit:s.unit,floor:o.unit===false?'':plan.floor,appointment_date:o.time===false?'':fmt({dateStyle:'long'}),appointment_time:o.time===false||!j.visit_start?'':fmt({timeStyle:'short'}),job_title:j.title,job_reference:s.reference,monthly_rent:s.viewing_terms198?.rent,deposit:s.viewing_terms198?.deposit,access_contact:s.share_contact?s.contact_name:'',access_phone:s.share_contact?s.contact_phone:'',access_note:s.repair236?s.access:o.note?plan.accessNote:'',billing_company:!s.repair236&&o.billing&&p.job_role==='Contractor'&&j.contacts220?.billing?.share&&!s.guard227?j.contacts220.billing.company:'',staff_name:actor.user_metadata?.full_name,reply_email:s.reply_to};
 const fill=v=>String(v||'').replace(/{{\s*(\w+)\s*}}/g,(m,k)=>{validate(Object.hasOwn(fields,k),'Unknown field '+k);return m}).replace(/{{\s*(\w+)\s*}}/g,(_,k)=>Object.hasOwn(fields,k)?fields[k]??'':'').trim();
 if(s.repair236&&o.signature!==false&&!s.signature)s.signature=['Kind regards,',actor.user_metadata?.full_name||'Management team'].join('\n');
 if(o.body228!==undefined&&o.description!==false)s.instructions222=[clean(o.body228,6000),s.instructionsExtra228].filter(Boolean).join('\n\n');
 if(o.reply228==='me'&&s.to.length){
  validate(actor.email&&actor.email_confirmed_at,'Verify your management email first.');
  s.reply_capture=false;s.reply_to=fields.reply_email=actor.email;
 }else if(s.to.length&&o.reply228==='workspace'){validate(s.reply_to,'Set your workspace reply address first.');s.reply_capture=false;}
 for(const k of ['subject','message','greeting227','instructions222','signature']){
  s[k]=fill(s[k]);validate(!/[{}]{2}/.test(s[k]),'Check the template fields.')
 }
 validate(s.subject&&!/[\r\n]/.test(s.subject),'Check the subject.');
 const used=new Set();let index=0;
 s.files=(s.files||[]).map((f,i)=>{
  const info=o.media228?.[i]||{},ext=types[f.mime_type||info.type];
  validate(ext,'Choose a JPG, PNG or PDF.');
  const caption=clean(info.caption,120),base=clean(info.name||caption||j.title||'Document',90).replace(/\.(jpg|jpeg|png|pdf)$/i,'').replace(/[\da-f-]{24,}/ig,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,'')||'Document';
  let n=i+1,name=base+'-'+String(n).padStart(2,'0')+'.'+ext;
  while(used.has(name.toLowerCase()))name=base+'-'+(++n)+'.'+ext;
  used.add(name.toLowerCase());
  const inline=ext!=='pdf'&&info.inline===true&&index<4;
  return {...f,file_name:name,caption,inline:inline?'job-photo-'+(++index):'',original:!inline||info.original!==false}
 });
}
function parts(f,content){
 const file={filename:f.file_name,content};
 return [...f.inline?[{...file,content_id:f.inline}]:[],...!f.inline||f.original?[file]:[]]
}
async function test(c,b){
 validate(c.user.email_confirmed_at&&c.user.email&&b.confirmed===true&&b.channel==='email','Verify your own account email first.');
 const model=require('../assets/contractor-email191');
 const copy=await require('./job-plan227').draft(c,b,true);
 validate(copy.html===b.expected,'Preview changed. Review again.');
 const attachments=[];
 for(const [i,f] of copy.snapshot.files.entries()){
  const bytes=Buffer.from(b.data?.[i]||'','base64');
  const type=bytes[0]===255&&bytes[1]===216?'image/jpeg':bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'image/png':bytes.subarray(0,5).toString()==='%PDF-'?'application/pdf':'';
  validate(type&&type===b.options.media228[i].type,'Check test attachments.');
  attachments.push(...parts(f,bytes.toString('base64')))
 }
 const id=crypto.randomUUID(),dest=c.user.email;
 const log=state=>core.supa('job_drafts227?on_conflict=workspace_id,actor,slot',{method:'POST',prefer:'resolution=merge-duplicates,return=minimal',body:JSON.stringify({workspace_id:c.wid,actor:c.user.id,slot:'test-'+id,draft:{state,at:new Date().toISOString()}})});
 await log('attempt');
 const sent=await require('./owner-collaboration').email(dest,'[TEST] '+copy.snapshot.subject,copy.html,'test-'+id,copy.snapshot.reply_to||dest,{to:[dest],cc:[],attachments,text:model.render(copy.snapshot).text});
 validate(sent,'Test submission could not be confirmed.');await log('submitted');return {destination:dest};
}
module.exports={decorate,parts,test};
