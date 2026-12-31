'use strict';
const m=require('./follow-model229'),design=require('./email-design'),{graphic,endRule}=require('../assets/email-appearance196'),esc=design.esc;
const sections=['Overdue rent','Missed promises','Yesterday’s visits','Today’s appointments','Pending jobs','Viewings','Quotations','Approvals','Invoices','Contracts','Documents','Communications','Staff','Tasks','Changes','Financials'];
const days=[1,2,3,4,5,6,0],clock=t=>m.local(+new Date(t)),dayOf=d=>new Date(d.slice(0,10)).getUTCDay();
function instant(local){
 // Search possible offsets, including both occurrences of a repeated wall time.
 const utc=Date.parse(local+'Z'),early=utc-7200000,late=utc-3600000;
 if(clock(early)===local)return early;
 if(clock(late)===local)return late;
 for(let t=early;t<=late;t+=60000)if(clock(t)>=local)return t;
 throw Error('Choose a valid Brussels time');
}
function next(c,t){
 const day=clock(t).slice(0,10);
 for(let i=0;i<=7;i++){
  const d=m.shift(day,i);if(!c.days.includes(dayOf(d)))continue;
  const run=instant(d+'T'+c.time);if(run>=t)return run
 }
 return null
}
function access(user,bank){
 const allowed=user.scope?.scope==='all'?null:new Set((user.scope?.building_ids||[]).map(String));
 return {user,role:user.member_role,allowed,bank:!!bank&&!allowed&&['owner','admin'].includes(user.member_role)}
}
function group(x,day){
 if(x.type==='rent')return x.missed?'Missed promises':'Overdue rent';
 if(x.type==='direct')return 'Invoices';
 if(x.type==='quote')return 'Quotations';
 if(x.missing.includes('Invoice'))return 'Invoices';
 if(['visit','viewing'].includes(x.type)){
  if(x.appointment?.startsWith(m.shift(day,-1)))return 'Yesterday’s visits';
  if(x.appointment?.startsWith(day))return 'Today’s appointments'
 }
 return x.category==='Jobs'?'Pending jobs':x.category
}
function scope(rows,c,u,now,extra){
 const day=now.slice(0,10),allowed=new Set(c.sections);
 return rows.filter(r=>{
  if(!m.visible(u,r.source)||extra&&!m.visible(extra,r.source))return false;
  const x=m.present(r,now);
  if(c.scope==='Mine'&&x.staff!==u.user.id||c.scope==='Selected'&&!c.properties.includes(String(x.building)))return false;
  if(['visit','viewing'].includes(x.type)&&['Cancelled','Rescheduled'].includes(x.attendance))return false;
  if(r.source.charge245&&(['Resolved','Follow-up scheduled','Active plan'].includes(r.source.status)||r.source.status==='Missed instalment'&&(!r.source.collection?.brief||r.source.collection.staff!==u.user.id)))return false;
  if(x.type==='rent'&&x.original.slice(0,10)>=day&&!r.source.charge245)return false;
  return !!r.source.charge245||r.source.annual244===true||allowed.has(group(x,day))||x.type==='rent'&&allowed.has('Overdue rent')||allowed.has(x.category==='Jobs'?'Pending jobs':x.category)
 })
}
const colors=['#be352c','#068443','#1068a1','#9d7200','#683b9b'];
 const order=['Urgent','Yesterday’s visits','Overdue rent','Missed promises','Today’s appointments','Pending jobs','Viewings','Invoices','Quotations','Approvals','Contracts','Documents','Communications','Financials','Staff','Tasks'];
function render({rows,c,u,now,base,team,prior,partial=[],test=false}){
 const day=now.slice(0,10),nl=c.language==='nl',T=(a,b)=>nl?b:a,loc=nl?'nl-BE':'en-GB';
 const currency=n=>c.private?'—':new Intl.NumberFormat(loc,{style:'currency',currency:'EUR',minimumFractionDigits:0}).format(n/100);
 const date=d=>d?new Date(d.slice(0,10)+'T12:00Z').toLocaleDateString(loc,{day:'numeric',month:'short',year:'numeric'})+(d.length>10?' '+d.slice(11,16):''):'—';
 const long=new Date(day+'T12:00Z').toLocaleDateString(loc,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const url=k=>base.replace(/\/$/,'')+'/?brief230='+encodeURIComponent(c.workspace+'.'+(k||'all'));
 const link=(l,k)=>'<a href="'+esc(url(k))+'" style="color:#006b52;text-decoration:underline">'+esc(l)+'</a>';
 const table=content=>'<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="width:100%;border-collapse:collapse;font:15px/1.4 Arial,sans-serif;color:#14223b">'+content+'</table>';
 const data=m.query(rows,{},now,u.user.id),all=rows.map(r=>m.present(r,now)),open=all.filter(x=>x.state==='Open'),debt=all.filter(x=>x.active&&x.type==='rent'&&x.original.slice(0,10)<day);
 const shown=[...open,...debt.filter(x=>x.state==='Snoozed')],count=data.count;
 const title=T('Morning briefing','Ochtendoverzicht'),subject=(test?'TEST | ':'')+'ManageRent4U | '+title+' | '+long;
 const greeting=T('Good morning','Goedemorgen')+(c.private?'':', '+u.user.staff_name.split(' ')[0])+'.';
 const workspace=c.private?'ManageRent4U':u.user.workspace_name;
 const metrics=[['Overdue','Te laat','visit'],['Today','Vandaag','check'],['Visits','Bezoeken na te kijken','property'],['Rent','Achterstallige huur','payment']];
 const labels=['Overdue','Due today','Visits to verify','Rent overdue'];
 let plain=[title,workspace,long+' · '+now.slice(11,16)+' Brussels',greeting];
 let html='<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>@media(max-width:560px){.mr230{display:block!important;width:auto!important}}</style></head><body style="margin:0;background:#fff;color:#14223b;font:16px/1.45 Arial,sans-serif"><div style="max-width:700px;margin:auto;padding:12px">'+design.brand()+'<h1 style="color:#07462a;margin:18px 0 0">'+title+'</h1>'+esc(workspace)+' · '+long+' · '+now.slice(11,16)+' Brussels<h2 style="padding-top:6px">'+esc(greeting)+'</h2>';
 html+=table('<tr>'+metrics.map(([k,d,i],n)=>{
  const l=nl?d:labels[n],val=partial.length?'—':n===3?currency(count[k]):count[k];
  plain.push(l+' '+val+' '+url(k));return '<td class="mr230" width="25%" style="padding:3px"><div style="padding:10px;color:'+colors[n]+'">'+graphic('metric239-'+n,26)+' <strong style="font-size:21px">'+val+'</strong><br>'+link(l,k)+'</div></td>'
 }).join('')+'</tr>');
 const note=v=>{plain.push(v);html+='<p style="padding:8px 0">'+esc(v)+'</p>'};
 if(partial.includes('ledger'))note('Balance unavailable');
 if(partial.length)note(T('Incomplete data. Check the Follow-up centre.','Onvolledige gegevens. Controleer de opvolging.'));
 const snapshot=Object.fromEntries(all.map(x=>[x.id,[x.state,x.overdue,x.paid||0,x.job||'',x.finished||false,x.type]]));
 if(prior&&c.sections.includes('Changes')){
  const newRows=open.filter(x=>!prior[x.id]||prior[x.id][0]!=='Open'),closed=new Set(all.filter(x=>x.finished&&x.job&&prior[x.id]&&!prior[x.id][4]).map(x=>x.job));
  note(T('Since last briefing','Sinds vorig overzicht')+' · '+[T('Accounts with new receipts','Rekeningen met ontvangsten')+' '+all.filter(x=>x.type==='rent'&&prior[x.id]&&x.paid>prior[x.id][2]).length,T('Newly overdue','Nieuw achterstallig')+' '+open.filter(x=>x.overdue&&!prior[x.id]?.[1]).length,T('Jobs completed','Opdrachten voltooid')+' '+closed.size,T('New items','Nieuwe punten')+' '+newRows.length,T('Failures','Fouten')+' '+newRows.filter(x=>x.type==='failed').length].join(' · '))
 }
 if(!shown.length&&!partial.length)note(T('All clear for your selected scope.','Alles in orde voor uw selectie.'));
 if(debt.length)note(debt.length+T(' tenants · ',' huurders · ')+debt.reduce((n,x)=>n+x.periods.length,0)+T(' outstanding instalments',' openstaande termijnen'));

 const dutch=['Dringend','Bezoeken gisteren','Achterstallige huur','Gemiste betaalbeloften','Afspraken vandaag','Open opdrachten','Bezichtigingen','Facturen','Offertes','Goedkeuringen','Contracten','Documenten','Communicatie','Financiën','Personeel','Taken'];
 const groups=new Map();let rentBox='';
 for(const x of shown){
  const category=group(x,day),k=x.priority==='Urgent'||!order.includes(category)?'Urgent':category;
  if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x)
 }
 let omitted=0;
 for(const k of [...new Set([...order,...groups.keys()])]){
  const xs=groups.get(k);if(!xs)continue;
  xs.sort((a,b)=>String(a.appointment||a.due||'z').localeCompare(b.appointment||b.due||'z'));
  const label=(nl&&dutch[order.indexOf(k)]||k)+' · '+xs.length;
  let tr='',lines=[],n=0;
  for(const x of xs){
   if(c.detail==='Compact'&&n>=3&&!x.charge245)continue;
   const act=x.state==='Snoozed'?'Snoozed':x.missing.includes('Invoice')?'Request invoice':x.verify?'Check attendance':x.view&&x.attendance==='Attended'?'Request feedback':x.action;
   const who=team.find(t=>t.id===x.staff)?.staff_name||(x.staff?'Assigned':'Unassigned');
   const details=c.private?[k,date(x.due)]:[x.title,x.person,x.property,x.unit&&'Unit '+x.unit,who,x.untimed?date(x.appointment.slice(0,10))+' · Time to arrange':x.appointment?date(x.appointment):['visit','viewing'].includes(x.type)?'Time to arrange':'',x.due!==x.appointment&&x.due&&'Due '+date(x.due),x.status,...x.missing];
   if(x.type==='rent'&&!c.private)details.push(currency(x.balance),x.periods.map(p=>p.period).join(', '),...x.ps.map(p=>'Promise '+currency(p.amount)+' · '+date(p.date)+' · Applied '+currency(p.received)+' · Left '+currency(p.left)));
   if(c.detail==='Compact'&&!c.private&&x.type==='rent'&&!x.missed)details.splice(0,details.length,x.person,x.charge245&&x.title,x.unit&&'Unit '+x.unit,currency(x.balance));
   const desc=details.filter(Boolean).join(' · '),action=c.private?T('Review','Bekijk'):act;
   const row='<tr><td style="border-bottom:1px solid #dce4e8;padding:8px">'+esc(desc)+'</td><td align="right" style="padding:8px;border-bottom:1px solid #dce4e8">'+link(action,x.id)+'</td></tr>';
   if(Buffer.byteLength(html+tr+row)>82500)break;
   tr+=row;n++;lines.push(desc+' — '+action+' '+url(x.id))
  }
  omitted+=xs.length-n;
  const more=n<xs.length?' · '+(xs.length-n)+T(' more',' meer'):'';
  const icon=k.includes('rent')||k==='Invoices'?'payment':k.includes('visit')||k.includes('Today')?'visit':'document';
  const block='<div style="margin-top:14px;padding:9px 0;color:#064a2b;font-size:18px;border-top:1px solid #cddbd5">'+graphic(icon==='payment'?'metric239-3':icon,22)+' <b>'+esc(label+more)+'</b> · '+link(T('View all','Alles bekijken'),'g'+order.indexOf(k))+'</div>'+table(tr);
  if(c.detail==='Compact'&&k==='Overdue rent'&&groups.has('Today’s appointments'))rentBox=block;
  else if(k==='Today’s appointments'&&rentBox)html+=table('<tr><td class="mr230" width="49%" valign="top">'+rentBox+'</td><td width="2%"></td><td class="mr230" width="49%" valign="top">'+block+'</td></tr>');
  else html+=block;
  plain.push(label+more,...lines,url('g'+order.indexOf(k)))
 }
 if(c.detail==='Compact'){
  const summary=['Pending jobs','Viewings','Approvals','Contracts'].filter(k=>groups.has(k)).map(k=>link((nl?dutch[order.indexOf(k)]:k)+' '+groups.get(k).length,'g'+order.indexOf(k)));
  if(summary.length)html+='<p style="color:#064a2b;padding:14px 0;border-top:1px solid #ccc">'+summary.join(' · ')+'</p>'
 }
 if(omitted)note(omitted+T(' items omitted. Open the complete list below.',' punten weggelaten. Open de volledige lijst hieronder.'));
 const button=T('Open all '+open.length+' follow-ups','Open alle '+open.length+' opvolgingen');
 html+=design.button('Rent Collection Centre',url('collection'));plain.push('Rent Collection Centre '+url('collection'));html+=design.button(button,url('all'))+endRule()+'</div></body></html>';plain.push(button+' '+url('all'));
 if(Buffer.byteLength(html)>98000)throw Error('Briefing exceeds email limit');
 return {html,text:plain.join('\n'),subject,snapshot,count,total:open.length,quiet:!shown.length&&!partial.length}
}
module.exports={order,sections,days,clock,instant,next,access,scope,group,render};
