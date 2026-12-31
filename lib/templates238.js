'use strict';
const core=require('./core'),docs=require('./property-documents'),directory=require('./contacts199'),clock=require('./brief230');
const M=require('../assets/html-mail237'),model=require('../assets/template-model238'),crypto=require('crypto');
const db=(...a)=>core.supa(...a),enc=encodeURIComponent,iso=t=>new Date(t).toISOString();
const write=(path,v,method='PATCH')=>db(path,{method,body:JSON.stringify(v),prefer:'return=representation'});
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const scope=c=>'workspace_id=eq.'+enc(c.wid)+'&actor=eq.'+enc(c.user.id);
const templates=c=>'mail_templates238?'+scope(c),jobs=c=>'mail_schedules238?'+scope(c);
const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function next(day,time,annual,now){
 check(/^\d{2}:\d{2}$/.test(time)&&+time.slice(0,2)<24&&+time.slice(3)<60,'Choose a valid time.');
 check(/^\d{4}-\d\d-\d\d$/.test(day)&&Number.isFinite(Date.parse(day))&&iso(day).slice(0,10)===day,'Choose a valid date.');
 const year=Number(clock.clock(now).slice(0,4));
 for(let i=0;i<=8;i++){
  const d=annual?(year+i)+day.slice(4):day;
  if(iso(d).slice(0,10)!==d)continue;
  const when=clock.instant(d+'T'+time);
  if(when>now)return iso(when);
  if(!annual)break;
 }
 throw Error('Choose a future date and time.');
}
async function savedDay(c,key){
 check(/^tenant:\d+$/.test(key),'Choose a tenant with a saved date.');
 const [t]=await db('tenants?workspace_id=eq.'+enc(c.wid)+'&id=eq.'+key.slice(7)+'&select=stay_notes');
 const data=t?.stay_notes?.match(/__MR4U_ID102:([A-Za-z0-9+/=]+)__/);
 let day;
 try{day=JSON.parse(Buffer.from(data[1],'base64').toString()).dateOfBirth}catch{}
 check(day,'No date of birth is saved. Enter a date instead.');
 return day;
}
async function staff(c){
 const rows=await write('rpc/staff230',{w:c.wid},'POST'),me=rows.find(x=>x.id===c.user.id);
 check(me&&['owner','admin','editor'].includes(me.member_role),'Sender no longer has permission.');
 if(me.scope?.scope!=='all')c.allowed=new Set((me.scope?.building_ids||[]).map(String).filter(id=>!c.allowed||c.allowed.has(id)));
}
async function load(c,id){
 const [t]=await db(templates(c)+'&id=eq.'+enc(id));check(t,'Template unavailable.');return t;
}
const valid=p=>p&&/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(p.email||'')&&!p.suppressed&&!p.email_opt_out&&!p.do_not_contact;
async function plan(c,b,now){
 await staff(c);
 const t=await load(c,b.id),annual=b.yearly===true,source=b.source==='saved'?'saved':'manual';
 check(Array.isArray(b.people)&&b.people.length&&b.people.length<=100,'Choose 1–100 recipients.');
 check(annual||source==='manual','Select a future date.');
 const people=await directory.list(c),rows=[],review=[],seen=new Set();
 for(const item of b.people){
  const p=people.find(x=>x.key===item.key);
  check(valid(p),'Recipient unavailable or missing a valid email address.');
  const email=p.email.toLowerCase();check(!seen.has(email),'The same email address is selected twice.');seen.add(email);
  const date=source==='saved'?await savedDay(c,p.key):item.date;
  const next_at=next(date,b.time,annual,now);
  const copy=model.apply(t,p);
  check(copy.subject.trim()&&copy.body,'Check the personalised subject and message.');
  rows.push({workspace_id:c.wid,actor:c.user.id,template:t.id,person:p.key,email,date_key:annual?date.slice(5):date,source,repeat_yearly:annual,at_time:b.time,next_at});
  review.push({key:p.key,name:p.name,email,next_at});
 }
 return {rows,review,token:digest([t.id,t.body,t.subject,t.tone,rows,review])};
}
async function handle(req,b){
 if(b.action==='tick238'){
  check(await require('./mail-auth240')(req),'Scheduler access required.');
  const [normal,rent,receipts]=await Promise.allSettled([tick(),require('./rent245').tick(),require('./statements').drainReceipts(null,2,true)]);if(normal.status==='rejected')throw normal.reason;return {...normal.value,rent245:rent.status,receipts246:receipts.status==='fulfilled'?receipts.value:'Check receipt queue'};
 }
 const c=await docs.ctx(req,true);
 check(req.method==='POST'&&b.workspace===c.wid,'Select the intended workspace.');
 const now=Date.now();
 if(b.op==='list'){
  const list=await db(templates(c)+'&order=created_at.desc');
  const schedules=await db(jobs(c)+'&order=next_at.asc');
  return {list,schedules};
 }
 if(b.op==='people')return {people:(await directory.list(c)).filter(valid).map(({key,name,email})=>({key,name,email}))};
 if(b.op==='save'){
  const name=String(b.name||'').trim(),subject=String(b.subject||'').trim(),v=M.read(b.body);
  check(name&&name.length<=100&&subject&&subject.length<=180&&!/[\r\n]/.test(subject)&&v?.plain,'Enter a template name, subject and email body.');
  const [template]=await write('mail_templates238',{workspace_id:c.wid,actor:c.user.id,name,subject,tone:b.tone==='A'?'A':'B',body:M.pack(v.html,v.original,v.signature)},'POST');
  return {template};
 }
 if(b.op==='review'||b.op==='activate'){
  const p=await plan(c,b,now);
  if(b.op==='review')return {review:p.review,token:p.token};
  check(b.confirmed===true&&b.token===p.token,'Recipient or date changed. Review again.');
  check(process.env.RESEND_API_KEY&&(process.env.RESEND_FROM_EMAIL||process.env.REMINDER_FROM_EMAIL),'Configure the sender and scheduler before activation.');
  check(await write('rpc/mail_ready238',{},'POST')===true,'Set up V240-EMAIL-SCHEDULER.sql before activating automatic delivery.');
  await write('mail_schedules238',p.rows,'POST');return {ok:true};
 }
 if(b.op==='pause'||b.op==='cancel'||b.op==='resume'){
  const path=jobs(c)+'&id=eq.'+enc(b.id),[q]=await db(path);
  check(q&&['Active','Paused','Check'].includes(q.status),'Refresh to check the current delivery status.');
  let update={status:b.op==='pause'?'Paused':'Cancelled'};
  if(b.op==='resume'){
   check(q.status==='Paused','Only paused schedules can resume.');
   const p=await directory.resolve(c,q.person);check(valid(p)&&p.email.toLowerCase()===q.email,'Recipient changed. Create a new schedule.');
   update={status:'Active',next_at:next(q.repeat_yearly?'2000-'+q.date_key:q.date_key,q.at_time,q.repeat_yearly,now)};
  }
  check(b.op==='cancel'||q.status!=='Check','Verify delivery before creating a replacement.');
  check((await write(path+'&status=eq.'+q.status,update)).length,'Refresh and try again.');return {ok:true};
 }
 throw Error('Unknown template action.');
}
async function tick(){
 const now=Date.now();
 await write('mail_schedules238?status=eq.Sending&started=lt.'+iso(now-600000),{status:'Check',problem:'Interrupted. Check delivery before rescheduling.'});
 const due=await db('mail_schedules238?status=eq.Active&next_at=lte.'+iso(now)+'&order=next_at,id&limit=40');
 let sent=0;
 for(const row of due){
  if(Date.now()-now>35000)break;
  const c={wid:row.workspace_id,user:{id:row.actor}};
  const path=jobs(c)+'&id=eq.'+row.id+'&next_at=eq.'+enc(row.next_at);
  const [q]=await write(path+'&status=eq.Active',{status:'Sending',started:iso(now)});
  if(!q)continue;
  let problem='Review permissions, template and recipient.';
  try{
   await staff(c);
   const p=await directory.resolve(c,q.person);
   check(valid(p)&&p.email.toLowerCase()===q.email,problem);
   if(q.source==='saved')check((await savedDay(c,q.person)).slice(5)===q.date_key,problem);
   problem='Missed delivery window. Review before rescheduling.';
   check(Date.now()-Date.parse(q.next_at)<3600000,problem);
   const t=await load(c,q.template),copy=model.apply(t,p),content=M.render(copy.body,copy.subject,copy.tone);
   problem='Check delivery with the email provider before rescheduling.';
   const reply=await core.workspaceReplyTo(c.wid);
   const provider=await require('./owner-collaboration').email(q.email,copy.subject,content.html,'mail238-'+q.id+'-'+Date.parse(q.next_at),reply||undefined,{text:content.text});
   check(provider,problem);
   await write(path+'&status=eq.Sending',{provider,last_sent:iso(Date.now()),problem:null,status:q.repeat_yearly?'Active':'Sent',next_at:q.repeat_yearly?next('2000-'+q.date_key,q.at_time,true,Date.now()):q.next_at});
   sent++;
  }catch{await write(path+'&status=eq.Sending',{status:'Check',problem})}
 }
 return {sent};
}
module.exports={handle,next,tick};
