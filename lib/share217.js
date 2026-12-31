'use strict';
const card=require('../assets/card217'),enc=encodeURIComponent;
const table='contact_shares218',uuid=/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
const check=(ok,why)=>{if(!ok)throw Error(why)};
const labels={pending:'Submission pending',unknown:'Submission unconfirmed',failed:'Not submitted'};
module.exports=async function share(req,c,b,contacts,core){
 check(['owner','admin','editor'].includes(c.role),'Sharing requires edit access.');
 const p=await contacts.resolve(c,b.key),filter=table+'?workspace_id=eq.'+enc(c.wid);
 const storageError='Sharing history is unavailable. Check the V218 setup before sending.';
 if(b.action==='contacts199_share_history'){
  const cursor=String(b.before||'');check(!cursor||/^\d+$/.test(cursor),'Invalid page.');
  const path=filter+'&contact_key=eq.'+enc(p.key)+(c.allowed||c.role==='editor'?'&sender_id=eq.'+enc(c.user.id):'')+(cursor?'&id=lt.'+cursor:'')+'&order=id.desc&limit=31&select=id,contact_name,recipient_name,destination,channel,state,created_at';
  let rows;try{rows=await core.supa(path)}catch{throw Error(storageError)}
  return {rows:rows.slice(0,30),next:rows.length>30?rows[29].id:null}
 }
 check(b.workspace===c.wid,'The active workspace changed. Refresh before sharing.');
 const wa=b.channel==='whatsapp',review=b.action==='contacts199_share_review';
 check(wa||b.channel==='email','Choose a channel.');
 check(Array.isArray(b.fields)&&b.fields.length<=6&&typeof b.note==='string'&&b.note.length<=1500,'Check your message.');
 const v=card.card(p,b.fields);
 check(Object.keys(v).length&&JSON.stringify(v)===JSON.stringify(b.details),'Contact details changed. Refresh and review again.');
 const people=review?b.recipients:[b.recipient];
 check(Array.isArray(people)&&people.length&&(review||b.confirmed===true),'Review and confirm before sending.');
 const gateway=wa&&require('./wa-gateway204');
 if(people.length>1&&people.some(x=>x?.key))await contacts.list(c);
 const seen=new Set(),destinations=[];
 const signature=c.signature218=(await core.workspaceSignature(c.wid))||c.user.user_metadata?.full_name||c.user.user_metadata?.name||'';
 const reply=wa?null:await core.workspaceReplyTo(c.wid);
 const opt={vcf:b.vcf===true,photo:b.includePhoto===true?b.photo:''};
 const copy=wa?null:card.shared(v,b.note,signature,opt);
 let content;
 let prepared;
 for(const item of people){
  check(item&&typeof item.to==='string'&&uuid.test(item.request_id),'Check recipient.');
  const t=item.key?await contacts.resolve(c,item.key):null;
  content=wa?card.whatsapp(v,b.note,t?.name):copy.html;
  let to=item.to.trim();
  check(!t||String(wa?t.phone:t.email).trim()===to,'A saved recipient changed. Refresh and review again.');
  if(wa){
   check(!t||t.whatsapp_enabled201!==false,'WhatsApp is disabled for this recipient.');
   const target=t?{type:t.source,id:t.id}:{type:'manual217',id:p.key};
   prepared=await gateway.handle(req,{action:'wa204_preview',target,phone:to,body:content,kind:'message'},c);
   to=prepared.snapshot.phone;
  }else check(/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(to)&&to.length<=254,'Enter a valid recipient email.');
  check(!seen.has(to.toLowerCase()),'Duplicate destination. Remove the repeated recipient.');seen.add(to.toLowerCase());
  destinations.push({body:wa?prepared.snapshot.body:content,key:t?.key||'',name:t?.name||'External recipient',to:item.to.trim(),destination:to,request_id:item.request_id});
 }
 const body=wa?prepared.snapshot.body:content;
 if(review)return {recipients:destinations,body:destinations[0].body};
 const r=destinations[0];
 check(body===b.reviewed&&r.destination===b.recipient.destination&&r.name===b.recipient.name,'Message or recipient changed. Review again.');
 const row={workspace_id:c.wid,sender_id:c.user.id,request_id:r.request_id,contact_key:p.key,contact_name:p.name,recipient_key:r.key||null,recipient_name:r.name,destination:r.destination,channel:b.channel};
 const locator=filter+'&sender_id=eq.'+enc(c.user.id)+'&request_id=eq.'+enc(r.request_id);
 let inserted;
 try{inserted=await core.supa(table+'?on_conflict=workspace_id,sender_id,request_id',{method:'POST',prefer:'resolution=ignore-duplicates,return=representation',body:JSON.stringify(row)})}catch{throw Error(storageError)}
 if(!inserted?.length){
  const old=(await core.supa(locator))[0];
  check(old&&old.destination===row.destination&&old.contact_key===p.key&&old.channel===row.channel,'Use a fresh review.');
  return {state:old.state};
 }
 let state='unknown';
 try{
  if(wa){
   const result=await gateway.handle(req,{...prepared,action:'wa204_send',request_id:r.request_id,confirmed:true},c);
   if(['submitted','failed'].includes(result.message.state))state=result.message.state;
  }else{
   const attachments=[];
   if(copy.photo){
    attachments.push({filename:'portrait.jpg',content_id:'portrait243',content:copy.photo.split(',')[1]});
    content=content.replace(copy.photo,'cid:portrait243');
   }
   if(copy.file){
    const E=card.Export223,vcf=E.vcf(E.data(v)).replace('END:VCARD',copy.photo?'PHOTO;ENCODING=b;TYPE=JPEG:'+copy.photo.split(',')[1].replace(/(.{70})/g,'$1\r\n ')+'\r\nEND:VCARD':'END:VCARD');
    attachments.push({filename:copy.file,content:Buffer.from(vcf).toString('base64')});
   }
   const id=await require('./owner-collaboration').email(r.destination,'ManageRent4U | Contact details',content,'share218-'+c.wid+'-'+c.user.id+'-'+r.request_id,reply||undefined,{text:copy.text,...attachments.length?{attachments}:{}});
   if(id)state='submitted'
  }
 }catch(e){if(e.providerRejected)state='failed'}
 try{const updated=await core.supa(locator,{method:'PATCH',body:JSON.stringify({state,updated_at:new Date().toISOString()})});if(!updated?.length)throw Error()}catch{return {state,warning:'History update unconfirmed. Check before resending.'}}
 return {state}
};
