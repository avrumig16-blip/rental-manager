'use strict';
const core=require('./core'),statements=require('./statements'),appearance=require('../assets/email-appearance196'),{esc,graphic}=appearance;
const moneyId=require('../assets/bank-identifiers85'),ledger=require('../assets/reminder-ledger131'),crypto=require('crypto');
const check=(v,msg='The balance changed. Refresh the preview and statement before approval.')=>{if(!v)throw Error(msg)};
const cents=v=>Math.round(v*100),hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const words={
 en:['Rent reminder','Hello','Rent due','Payment received','Credits applied','Balance due','Pay to','IBAN','Reference','statement attached (PDF)','If you’ve already paid the balance, please disregard this reminder.','This is a reminder that your rent is outstanding.','Thank you for your payment towards ','Kind regards,',' for ','Unit','Your rent is overdue. Please arrange payment.'],
 nl:['Huurherinnering','Beste','Huur vervallen op','Betaling ontvangen','Verrekende kredieten','Nog te betalen','Begunstigde','IBAN','Mededeling','overzicht bijgevoegd (PDF)','Als u het saldo al hebt betaald, mag u deze herinnering negeren.','Wij herinneren u aan uw openstaande huur.','Bedankt voor uw betaling voor de huur van ','Met vriendelijke groeten,',' voor ','Unit','Uw huur is achterstallig. Gelieve te betalen.'],
 fr:['Rappel de loyer','Bonjour','Loyer dû le','Paiement reçu','Crédits déduits','Solde dû','Bénéficiaire','IBAN','Communication','relevé joint (PDF)','Si vous avez déjà réglé le solde, veuillez ignorer ce rappel.','Nous vous rappelons que votre loyer reste à payer.','Merci pour votre paiement du loyer de ','Cordialement,',' pour ','Unité','Votre loyer est en retard. Merci de procéder au paiement.']
};
function render({tenant:t,model:m,signature,attached=true,note='',kind,style243}){
 const lang=[t.communication_language,t.preferred_language,t.language,'en'].find(l=>Object.hasOwn(words,l)),w=words[lang],locale={en:'en-GB',nl:'nl-BE',fr:'fr-BE'}[lang];
 const a=m.bank,holder=a?.account_holder||a?.owner_name,iban=moneyId.iban(a?.iban);
 check(String(holder||'').trim()&&iban&&a.verified!==false&&a.is_verified!==false&&!a.archived_at,'Check the lease owner, account holder and full IBAN before sending.');
 const rows=m.rows,unit=m.unit239,address=m.address239;
 check(address&&t.name&&rows.length,'Check the tenant, linked property and rent period.');
 const date=(d,fields)=>{const v=new Date(d+'T12:00:00Z');check(!isNaN(+v)&&v.toISOString().slice(0,10)===d,'Check the rent due date.');return v.toLocaleDateString(locale,{timeZone:'UTC',...fields})};
 const period=r=>date(r.period_start,{month:'long',year:'numeric'}),months=rows.map(period).join(', '),month=date(rows[0].period_start,{month:'long'});
 const currency=m.currency||'EUR',money=c=>new Intl.NumberFormat(locale,{style:'currency',currency,minimumFractionDigits:c%100?2:0,maximumFractionDigits:2}).format(c/100);
 const subject=w[0]+w[14]+(months.length<140?months:period(rows[0])+' – '+period(rows.at(-1)))+(unit?' | '+w[15]+' '+unit:'');
 check(subject.length<=300&&!/[\r\n]/.test(subject),'Check the subject and unit.');
 const url='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(m.map239||address);
 const hello=w[1]+' '+String(t.name).trim().split(/\s+/)[0]+',';
 const intro=rows.some(r=>r.paid>0)?w[12]+(lang==='en'?(rows.length===1?month+'’s rent.':'the outstanding rent.'):(rows.length===1?month:months)+'.'):w[kind==='late_reminder'?16:11];
 const sign=signature||w[13]+'\n'+({en:'Property management',nl:'Vastgoedbeheer',fr:'Gestion immobilière'})[lang],lines=[w[0],address,url,hello,intro];
 const para=v=>'<p style="margin:0 0 16px">'+esc(v).replace(/\n/g,'<br>')+'</p>';
 let html='<p style="margin:-10px 0 26px">'+graphic('property',17)+' <a style="color:#07532c" href="'+esc(url)+'">'+esc(address)+'</a></p>'+para(hello)+para(intro);
 if(note){lines.push(note);html+=para(note)}
 const table=(s,b)=>'<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:480px;margin:20px 0;'+s+'">'+b+'</table>';
 let total=0,detail='';
 function line(label,n,final=false){
  const amount=(n<0?'−':'')+money(Math.abs(n)),style=final?'border-top:1px solid #a9ada9;font:bold 21px Arial;color:#064822;padding-top:8px;':'';
  lines.push(label+'   '+amount);
  return '<tr><td style="padding:3px 4px 3px 12px;'+style+'">'+esc(label)+'</td><td align="right" style="padding:3px 0;white-space:nowrap;'+style+'">'+esc(amount)+'</td></tr>';
 }
 for(const r of rows){
  const gross=cents(r.chargesTotal),paid=cents(r.paid),credit=cents(r.creditsApplied),bal=cents(r.bal);
  check(bal>0&&paid>=0&&credit>=0&&gross-credit===cents(r.due)&&gross-credit-paid===bal);
  check(String(r.reference||'').trim(),'Check the payment reference.');
  detail+=line(w[2]+' '+date(r.due_date,{day:'numeric',month:'long',year:'numeric'}),gross)+line(w[3],-paid)+(credit?line(w[4],-credit):'');total+=bal;
 }
 html+=table('border-left:3px solid #cda520',detail+line(w[5],total,true));
 const fields=[[w[6],holder],[w[7],iban.match(/.{1,4}/g).join(' ')],...rows.map(r=>[w[8]+(rows.length>1?' · '+period(r):''),r.reference])];
 html+=table('text-align:left',fields.map(([k,v])=>{lines.push(k+'   '+v);return '<tr><td valign="top" width="30%" style="color:#525952;padding:3px 8px 3px 0">'+esc(k)+'</td><td align="left" style="font-weight:bold;overflow-wrap:anywhere;white-space:pre-wrap">'+esc(v)+'</td></tr>'}).join(''));
 if(attached){const label=(rows.length===1?month+' ':'')+w[9];lines.push(label);html+='<p style="font-size:14px;color:#525952">'+graphic('metric239-4',17)+' '+esc(label)+'</p>'}
 lines.push(w[10],sign);
 return {html:appearance.frame({title:w[0],kind:'rent239',style:style243==='B'?'B':'A',body:html+para(w[10])+para(sign)}),text:lines.join('\n'),subject,total:total/100};
}
async function build(wid,id,ids,to,cc,kind='rent_reminder',note='',withPdf=false,style243){
 check(Array.isArray(ids)&&ids.length&&ids.length<=600&&ids.every(id=>/^\d+$/.test(String(id))),'Select outstanding rent periods.');
 const {tenant:t,model:m}=await statements.statementData(wid,id,ids);
 check(String(t.id)===String(id)&&!t.archived_at&&t.email&&!t.email_opt_out&&!t.do_not_contact,'Check the tenant and email address.');
 const dest=require('./mail-recipients').recipients(to,cc,t.email);
 check(dest.to.some(x=>x.toLowerCase()===t.email.trim().toLowerCase()),'The saved tenant email must be in To. Review the recipient.');
 const selected=ledger.summary(m.rows);
 
 check(m.lease239&&m.lease239.at(-1).length,'Verify the linked unit and property before sending.');
 check(selected.rows.length===ids.length&&selected.total>0,'The balance changed or the period is settled. Refresh the reminder.');
 m.rows=selected.rows;
 check(m.rows.every(r=>r.currency239===m.currency),'Select periods with the same lease currency.');
 check(m.rows.every(r=>r.period_start>=(t.tenancy_start_date||'').slice(0,7)&&(!t.tenancy_end_date||r.period_start<=t.tenancy_end_date)),'Check that the selected period belongs to this lease.');
 const signature=await core.workspaceSignature(wid);
 note=String(note||'').trim();check(note.length<=2000,'Shorten the personal note.');
 const copy=render({tenant:t,model:m,signature,kind,note,style243});
 const guard={ids:m.rows.map(r=>String(r.id)),kind,note,style243,token:hash([wid,id+'',t.name,t.email,m.lease239,m.rows,m.receipts,m.bank?.id,m.currency,copy,dest])};
 const file=withPdf?await statements.pdfAttachment(m):null;
 return {...copy,guard,dest,file};
}
async function verify(wid,id,dest,guard,pdf=false){
 check(guard?.token);
 const p=await build(wid,id,guard.ids,dest.to,dest.cc,guard.kind,guard.note,pdf,guard.style243);
 check(p.guard.token===guard.token);return p;
}
module.exports={render,build,verify};
