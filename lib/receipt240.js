'use strict';
const core=require('./core'),A=require('../assets/email-appearance196'),{esc,graphic}=A,crypto=require('crypto'),enc=encodeURIComponent;
const check=(v,msg='Payment changed. Review the receipt again.')=>{if(!v)throw Error(msg)};
const cents=n=>Math.round(Number(n)*100),same=(a,b)=>String(a)===String(b);
const digest=data=>crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
const key=e=>{
 const bank=e.bank_transaction_id||String(e.notes||'').match(/Bank transaction #(\d+)\b/i)?.[1];
 const id=String(e.notes||'').match(/__MR4U_RECEIPT169:([a-f\d-]{36})__/i)?.[1];
 return bank?'bank:'+bank:id?'receipt:'+id.toLowerCase():'entry:'+e.id;
};
function posted(x){
 return x&&x.confirmed!==false&&!x.deleted_at&&!x.reversed_at&&!x.cancelled_at&&!x.voided_at&&!x.reversed&&!x.cancelled&&!x.pending&&!x.is_reversed&&!x.is_cancelled&&!x.is_pending&&
 ![x.status,x.state,x.transaction_status,x.raw?.status,x.raw?.transaction_status,x.raw?.transactionStatus].some(v=>/pending|pndg|unmatched|cancel|revers|void|reject|failed|deleted|draft|rjct|unconfirmed|removed/i.test(v||''));
}
function group(entries,id){
 const seed=entries.find(e=>same(e.id,id));check(seed,'Posted payment unavailable.');
 const k=key(seed),list=entries.filter(e=>key(e)===k).sort((a,b)=>String(a.id).localeCompare(String(b.id),'en',{numeric:true}));
 check(list.every(e=>posted(e)&&cents(e.amount)>0&&e.payment_date===seed.payment_date),'Check payment status and allocation dates.');
 check(new Set(list.map(e=>String(e.id))).size===list.length,'Duplicate payment entry.');
 return {list,k,first:list[0]};
}
function allocate(t,m,id,entries,tx){
 const {first,list,k}=group(entries,id),date=first.payment_date;
 check(/^\d{4}-\d\d-\d\d$/.test(date)&&new Date(date).toISOString().slice(0,10)===date,'Invalid payment date.');
 const byMonth=new Map();
 for(const e of list){
  const r=m.rows.find(x=>same(x.id,e.payment_id));
  check(r&&(!e.tenant_id||same(t.id,e.tenant_id))&&(!e.lease_id||same(t.lease_id,e.lease_id)),'Check tenant and lease.');
  check(r.period_start>=(t.tenancy_start_date||'').slice(0,7)&&(!t.tenancy_end_date||r.period_start<=t.tenancy_end_date),'Payment outside this lease.');
  check(r.currency239===m.currency&&(!e.currency||e.currency===m.currency),'Currency mismatch.');
  const prior=byMonth.get(r.period_start);check(!prior||same(prior.r.id,r.id),'Multiple rent accounts for this period.');
  byMonth.set(r.period_start,{r,n:(prior?.n||0)+cents(e.amount)});
 }
 const rows=[...byMonth.values()].sort((a,b)=>a.r.period_start.localeCompare(b.r.period_start));
 for(const x of rows){
  const r=x.r;
  check(entries.filter(e=>same(e.payment_id,r.id)).every(posted),'Review pending or reversed allocations first.');
  x.previous=cents(r.paid)-x.n;x.gross=cents(r.chargesTotal);x.credits=cents(r.creditsApplied);
  const net=x.gross-x.credits-x.previous-x.n;
  x.remaining=Math.max(0,net);x.credit=Math.max(0,-net)-Math.max(0,-net-x.n);
  check(x.previous>=0&&x.remaining===cents(r.bal)&&Math.max(0,-net)===cents(r.credit),'The receipt does not reconcile with the ledger.');
 }
 const sum=rows.reduce((n,x)=>n+x.n,0);
 if(k.startsWith('bank:')){
  check(posted(tx)&&same(tx.id,k.slice(5))&&tx.match_status==='matched'&&same(tx.matched_tenant_id,t.id)&&(!tx.currency||tx.currency===m.currency),'Check the posted bank match before sending.');
  check(!tx.booking_date||tx.booking_date.slice(0,10)===date,'Check the bank booking date.');
 }
 const total=cents(tx?.amount??first.transfer_amount??sum/100),unapplied=cents(tx?.unapplied_credit??first.unapplied_credit??0);
 check(total>0&&unapplied>=0&&total===sum+unapplied,'Allocated payments and posted credit do not match the transfer.');
 const credit=rows.reduce((n,x)=>n+x.credit,unapplied);
 return {rows,first,k,list,date,total,credit,unapplied,full:rows.every(x=>x.remaining===0)};
}
function render({t,m,g,sender,attach}){
 const {rows,date,total,credit,full}=g,one=rows.length===1,x=rows[0];
 const name=String(t.name||'').trim().split(/\s+/)[0],simple=one&&full&&!x.previous&&!credit&&!x.credits,personal=simple||!one&&full&&!credit;
 check(name&&m.address239&&sender,'Check the tenant name, address and sender.');
 const fmt=(day,options)=>new Date(day+'T12:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',...options});
 const money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:m.currency,minimumFractionDigits:n%100?2:0,maximumFractionDigits:2}).format(n/100);
 const month=fmt(x.r.period_start,{month:'long'}),periods=rows.map(y=>fmt(y.r.period_start,{month:'long',year:'numeric'}));
 const months=rows.map(y=>fmt(y.r.period_start,{month:'long'})),pair=rows.length===2,unit=m.unit239?' | Unit '+m.unit239:'';
 const title=personal?'Thank you, '+name+'!':'Payment received';
 const creditOnly=credit===total&&full;
 const subject=creditOnly?title+' | Credit'+unit:personal?title+' '+(one?'Your '+month+' rent is paid in full':pair?months.join(' and ')+' are paid in full':'All listed months are paid in full'):title+' | '+(one?periods[0]+' rent'+(full?' paid in full':''):rows.length+' rent periods')+unit;
 check(subject.length<=300&&!/[\r\n]/.test(subject));
 const intro=(personal?'We received':'Thank you, we received')+' your '+money(total)+' payment on '+fmt(date,{day:'numeric',month:'long',year:'numeric'})+'.';
 const paid='Your '+month+' rent is paid in full.',url='https://www.google.com/maps/search/?api=1&query='+enc(m.map239||m.address239);
 const lines=[title,m.address239,url],P=v=>'<p style="margin:0 0 16px">'+esc(v).replace(/\n/g,'<br>')+'</p>';
 let html='<p style="margin:-8px 0 24px">'+graphic('property',17)+' <a href="'+esc(url)+'" style="color:#07532c">'+esc(m.address239)+'</a></p>',warning='';
 const say=v=>{lines.push(v);html+=P(v)};
 const table=(s,body)=>'<table role="presentation" cellspacing="0" cellpadding="0" width="100%" style="'+s+'">'+body+'</table>';
 const gold=v=>table('margin:16px 0 20px','<tr><td style="border-left:3px solid #c6a12c;padding:2px 0 2px 14px;font:16px/1.5 Arial;color:#14221e">'+v+'</td></tr>');
 let detail='';
 function line(label,n,last=false){
  const val=(n<0?'−':'')+money(Math.abs(n)),css=last?'border-top:1px solid #bbc3bf;color:#064924;font:bold 20px Arial;padding-top:8px;':'';
  lines.push(label+'   '+val);
  detail+='<tr><td style="padding:4px 8px 4px 0;'+css+'">'+esc(label)+'</td><td align="right" style="white-space:nowrap;padding:4px 0;'+css+'">'+esc(val)+'</td></tr>';
 }
 if(creditOnly){say('Hello '+name+',');say(intro);line('Credit from this transfer',credit,true);html+=gold(table('max-width:460px',detail));say('The full payment is recorded as credit.');}
 else if(simple){const text=intro+' '+paid;lines.push(text);html+=gold(esc(text))}
 else{
  if(!personal)say('Hello '+name+',');
  say(intro);
  if(one){
   line(month+' rent',cents(x.r.rent));
   if(x.gross!==cents(x.r.rent))line('Additional charges',x.gross-cents(x.r.rent));
   if(x.credits)line('Credits applied',-x.credits);
   if(x.previous)line('Previous payment',-x.previous);
   line('Payment received',-x.n);line('Balance due',x.remaining,true);
  }else rows.forEach((y,i)=>{
   line(periods[i]+(y.remaining?' applied':y.previous?' balance':' rent'),y.n);
   if(y.remaining)line(periods[i]+' balance due',y.remaining,true);
  });
  if(credit)line('Credit from this transfer',credit,true);
  html+=gold(table('max-width:460px',detail));
  if(full){const text=one?paid+' No further payment is needed for this month.':pair?'Both months are paid in full.':'All listed months are paid in full.';
   lines.push(text);html+='<p style="color:#064924;font-weight:bold;'+(one?'':'border-top:1px solid #bbc3bf;padding-top:12px')+'">'+esc(text)+'</p>'}
  else{
   const bank=m.bank,holder=bank?.account_holder||bank?.owner_name,iban=require('../assets/bank-identifiers85').iban(bank?.iban);
   if(holder&&iban&&(bank.verified===true||bank.is_verified===true||!!bank.verified_at)&&bank.verified!==false&&bank.is_verified!==false&&!bank.archived_at&&rows.every(y=>!y.remaining||y.r.reference)){
    say('You can use the details below to pay the remaining balance.');
    const fields=[['Pay to',holder],['IBAN',iban.match(/.{1,4}/g).join(' ')],...rows.flatMap((y,i)=>y.remaining?[['Reference'+(one?'':' · '+periods[i]),y.r.reference]]:[])];
    html+=table('margin-bottom:18px',fields.map(([l,v])=>{lines.push(l+'   '+v);return '<tr><td width="30%" valign="top" style="color:#525952;padding:3px 6px 3px 0">'+esc(l)+'</td><td style="padding:3px 0;font-weight:bold;overflow-wrap:anywhere;white-space:pre-wrap">'+esc(v)+'</td></tr>'}).join(''));
   }else warning='Check the lease bank account and reference. Payment instructions omitted.';
  }
 }
 if(attach){const label=(one?month+' statement':'Rent statement')+' attached (PDF)';lines.push(label);html+='<p style="font-size:14px;color:#555">'+graphic('metric239-4',17)+' '+esc(label)+'</p>'}
 say('Kind regards,\n'+sender);
 return {subject,html:A.frame({title,kind:false,body:html}),text:lines.join('\n'),warning};
}
module.exports={key,group,posted,allocate,render};

async function build(wid,tid,id,attach=true){
 const svc=require('./statements'),{tenant:t,model:m,entryRows,payments}=await svc.statementData(wid,tid,undefined,true);
 const {list,k,first}=group(entryRows,id);
 const recipient=String(t.email||'').trim().toLowerCase();
 check(!t.archived_at&&!t.deleted_at&&!t.email_disabled&&!t.email_opt_out&&!t.do_not_contact&&/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(recipient),'Check the tenant email.');
 m.rows=m.rows.filter(r=>list.some(e=>same(e.payment_id,r.id))).sort((a,b)=>a.period_start.localeCompare(b.period_start));
 check(m.rows.length);
 for(const r of m.rows){
  const p=payments.find(p=>same(p.id,r.id));
  check(p&&same(p.tenant_id,tid)&&(!p.lease_id||same(p.lease_id,t.lease_id))&&!p.cancelled_at&&!p.deleted_at,'Check the lease and period.');
 }
 m.currency=m.rows[0].currency239;
 m.receipts=require('../assets/statement-receipts169').forRows(m.receipts,m.rows);
 const tx=k.startsWith('bank:')?(await core.supa('bank_transactions?workspace_id=eq.'+enc(wid)+'&id=eq.'+enc(k.slice(5))+'&select=*'))?.[0]:null;
 const g=allocate(t,m,id,entryRows,tx);
 const sender=(await core.workspaceSignature(wid)).replace(/^(?:(?:kind regards|best regards|regards|met vriendelijke groeten|vriendelijke groeten)[,.!\s]*)+/i,'').trim().split(/\r?\n/)[0];
 check(sender&&!sender.includes('@'),'Save a signature with the sender name in email settings.');
 const reply=require('./inbound').inboundConfigured()?'inbound':await core.workspaceReplyTo(wid);
 check(!m.rows.some(row=>row.entries.some(e=>!Number.isFinite(+e.amount))),'Review invalid payment amounts.');
 const copy=render({t,m,g,sender,attach});
 m.hideBank240=g.full||!!copy.warning;if(m.hideBank240)m.bank=null;
 const guard={id:String(first.id),attach,token:digest([String(wid),String(tid),recipient,m.lease239,m.rows,m.receipts,k,list.map(e=>String(e.id)),copy,reply,attach])};
 return {...copy,guard,g,m,t,recipient,reply};
}
async function verify(wid,tid,guard,to){
 const r=await build(wid,tid,guard.id,guard.attach);
 check(guard.manual||require('./statements').receiptMode(r.t)==='auto','Automatic receipts disabled.');
 check(guard.token===r.guard.token&&to.length===1&&to[0].toLowerCase()===r.recipient);
}
async function mail(wid,tid,id,attach,token,expected,manual){
 const svc=require('./statements'),r=await build(wid,tid,id,attach);
 check(expected&&expected===r.guard.token&&same(id,r.guard.id));
 check(manual||svc.receiptMode(r.t)==='auto','Automatic receipts disabled.');
 const reply=r.reply==='inbound'?core.replyAddress(token):r.reply;
 check(reply&&!/no.?reply@/i.test(reply),'Configure a monitored Reply-To in email settings.');
 const file=attach?await svc.pdfAttachment(r.m):null;
 const payload={from:core.propertyManagerFrom(process.env.RESEND_FROM_EMAIL||process.env.REMINDER_FROM_EMAIL),to:[r.recipient],subject:r.subject,html:r.html,text:r.text,reply_to:reply,receipt240:{...r.guard,manual},...(file?{attachments:[{filename:file.name,content:file.content}]}:{})};
 const body=r.text+require('../assets/statement-view168').pack(r.html)+(file?'\n__MR4U_ATTACHMENTS:'+Buffer.from(JSON.stringify([file])).toString('base64')+'__':'');
 return {payload,body,subject:r.subject,warning:r.warning};
}
async function history(wid,tid,g){
 return core.supa('mr4u_payment_receipts?workspace_id=eq.'+enc(wid)+'&tenant_id=eq.'+enc(tid)+'&entry_id=in.('+g.list.map(e=>enc(e.id)).join(',')+')&select=id,state,message_id,entry_id,first_attempt_at,error');
}
async function handle(req,res){
 try{
  check(req.method==='POST','POST required');
  const b=req.body,svc=require('./statements'),{workspace:w,tenant}=await svc.tenantAccess(req,b.tenant_id),tid=tenant.id;
  const r=await build(w,tid,b.entry_id,b.attach!==false),jobs=await history(w,tid,r.g),sent=jobs.some(j=>j.state==='sent');
  if(b.preview)return res.status(200).json({ok:true,subject:r.subject,html:r.html,text:r.text,token:r.guard.token,recipient:r.recipient,warning:r.warning,sent});
  check(b.confirm===true&&b.token===r.guard.token);
  if(sent){
   check(b.resend===true&&/^[a-f0-9-]{36}$/i.test(b.request_id),'Already sent. Review the receipt to resend.');
   const token=digest(['receipt-resend',String(w),String(tid),r.guard.id,b.request_id]);
   const mailer=await mail(w,tid,r.guard.id,r.guard.attach,token,b.token,true);
   let msg=(await core.supa('tenant_messages?workspace_id=eq.'+enc(w)+'&tracking_token=eq.'+token+'&select=*'))?.[0];
   if(!msg)msg=(await core.supa('tenant_messages',{method:'POST',body:JSON.stringify({workspace_id:w,tenant_id:tid,subject:r.subject,body:mailer.body+'\n__MR4U_PAYMENT_THANKS:'+r.guard.id+'__',reply_mode:'allow',delivery_channel:'email',status:'queued',tracking_token:token})}))[0];
   if(msg.status!=='sent'){const out=await require('./recipient-tracking').send('tenant_message',msg,mailer.payload);check(!out.remaining&&!out.review,out.warning||'Review recipient delivery status.')}
   return res.status(200).json({ok:true,job:{state:'sent',message_id:msg.id}});
  }
  check(!b.resend);
  const [job]=await svc.queueThanks(w,[r.g.first],{manual:true,approval:r.guard});
  check(job?.id,'Check the payment and recipient.');
  const {state,error,message_id}=await svc.dispatchReceipt(job.id);
  return res.status(200).json({ok:true,job:{state,error,message_id}});
 }catch(e){return res.status(400).json({error:e.message})}
}
Object.assign(module.exports,{build,verify,mail,history,handle});
