'use strict';
const core=require('./core'),docs=require('./property-documents'),A=require('../assets/email-appearance196'),address=require('../assets/address-model'),crypto=require('crypto'),{esc}=A,enc=encodeURIComponent;
const check=(v,msg='The record changed. Review again.')=>{if(!v)throw Error(msg)},hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex'),same=(a,b)=>String(a)===String(b);
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels'}).format(new Date());
const fmt=(d,w=false)=>new Date(d+'T12:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',weekday:w?'long':undefined,day:'numeric',month:'long',year:'numeric'});
function clean(v,n=200){check(typeof v==='string'&&v.trim()&&v.length<=n&&!/[\r\n\x00-\x1f]/.test(v),'Check the required text fields.');return v.trim()}
function amount(v,signed=false){check(/^-?\d{1,10}(\.\d{1,2})?$/.test(String(v))&&(signed||+v>=0),'Check the amount. Use up to two decimals.');return Math.round(Number(v)*100)}
function money(v,c){return new Intl.NumberFormat('en-GB',{style:'currency',currency:c,minimumFractionDigits:2,maximumFractionDigits:2}).format(v/100).replace('-','−')}
function date(v){check(/^\d{4}-\d\d-\d\d$/.test(v)&&new Date(v).toISOString().slice(0,10)===v,'Check the date.');return v}
const email=v=>/^[^\s,;<>@]+@[^\s,;<>@]+\.[^\s,;<>@]+$/.test(v||'')&&!/no.?reply@/i.test(v);
function letter({title,place,person,sender,formal,lead,lines=[],after=[],file,access,link=true}){
 const hello=(formal?'Dear ':'Hello ')+clean(person).split(/\s+/)[0]+',',url='https://www.google.com/maps/search/?api=1&query='+enc(place);
 const p=x=>x?'<p style="margin:0 0 16px">'+esc(x).replace(/\n/g,'<br>')+'</p>':'';
 let body='<div style="overflow-wrap:anywhere;font-family:'+(formal?'Georgia,serif':'Arial,sans-serif')+'"><p style="margin-bottom:26px">'+(link?A.graphic('property',16)+' <a style="color:#07552f" href="'+url+'">'+esc(place)+'</a>':esc(place))+'</p>'+p(hello)+p(lead);
 if(lines.length)body+='<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="table-layout:fixed;margin:20px 0"><tr><td style="border-left:3px solid #c6a12c;padding-left:13px"><table role="presentation" width="100%" cellspacing="0" style="table-layout:fixed">'+lines.map(([l,v,last,left])=>{const css='padding:5px 2px;vertical-align:top;overflow-wrap:anywhere;'+(last?'border-top:1px solid #bbb;color:#055128;font-size:19px;font-weight:bold':'');return '<tr><td width="49%" style="'+css+'">'+esc(l)+'</td><td align="'+(left?'left':'right')+'" style="'+css+'">'+esc(v)+'</td></tr>'}).join('')+'</table></td></tr></table>';
 if(access)body+='<h3 style="color:#065930">Access</h3>'+p(access);
 const sign='Kind regards,\n'+sender;
 body+=after.map(p).join('')+(file?'<p style="color:#555">'+A.graphic('metric239-4',16)+' '+esc(file)+'</p>':'')+p(sign)+'</div>';
 return {html:A.compact({title,kind:false,style:formal?'A':'B',body}),text:[title,place,link&&url,hello,lead,...lines.map(x=>x[0]+'   '+x[1]),access&&'Access\n'+access,...after,file,sign].filter(Boolean).join('\n\n')};
}
const q=c=>'workspace_id=eq.'+enc(c.wid);
async function rows(c,t,suffix=''){
 const a=[];for(let i=0;i<50000;i+=500){
 const page=await core.supa(t+'?'+q(c)+suffix+'&order='+(t==='tenant_units'?'tenant_id,unit_id':'id')+'&limit=500&offset='+i);
 a.push(...page);if(page.length<500)return a
 }throw Error('Ledger too large for a single statement.')
}
async function get(c,key){return (await core.supa('records243?'+q(c)+'&key=eq.'+enc(key)))[0]}
async function put(c,key,data,rev){
 const r=await core.supa('records243'+(rev?'?'+q(c)+'&key=eq.'+enc(key)+'&rev=eq.'+enc(rev):''),{method:rev?'PATCH':'POST',body:JSON.stringify({workspace_id:c.wid,key,data,rev:(rev||0)+1,actor:c.user.id,updated_at:new Date().toISOString()})});
 check(r?.length);return r[0]
}
async function who(c,owner){check(/^\d+$/.test(owner));const o=(await rows(c,'owners','&id=eq.'+owner))[0];check(o&&!o.deleted_at,'Owner unavailable.');return o}
function local(v){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels',dateStyle:'short',timeStyle:'short',hour12:false}).format(new Date(v)).replace(' ','T')}
function notice(j,t,b,place,sender,reply){
 check(!['completed','cancelled','canceled','rescheduled'].includes(String(j.status).toLowerCase())&&!j.deleted_at,'This visit is no longer open.');
 const when=j.visit_start?local(j.visit_start):j.visit_date213||'',d=when.slice(0,10),time=when.slice(11,16);
 const lines=[],add=(l,v)=>lines.push([l,v,false,true]);
 let timing=b.timing||(!d?'Within a few days':time?'Start time':'Date only');
 if(d)check(d>=day()&&(!time||new Date(j.visit_start).getTime()>Date.now()),'This visit date has passed. Update the job first.');
 const fixed=['Start time','Date only','Arrival window'].includes(timing);
 if(fixed){add('Date',fmt(date(d),true));
 if(timing==='Start time'){check(time,'Choose a start time on the job.');add(timing,time)}
 if(timing==='Arrival window'){
  check([b.from,b.until].every(x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x))&&b.from<b.until&&(!time||b.from<=time&&time<=b.until),'Choose a window covering the scheduled start.');add(timing,b.from+' – '+b.until)
 }}else if(timing!=='Omit timing')add('Timing',timing==='Custom'?clean(b.custom):['Within a few days','Within a week'].includes(timing)?timing:clean(''));
 if(b.shareTech){check(b.authorised===true,'Approve sharing this technician with this tenant.');add(j.job_type197==='viewing'?'Contact':'Technician',clean(j.contractor_name))}
 const access=b.accessNeeded&&b.access?.trim()?clean(b.access,650):'';
 const title=clean(b.title||j.title),lead=clean(b.lead,750);
 check(!/\b(?:code|pin|password|lockbox|key safe|access key|iban|invoice|costs?|owner|management notes?)\b|\d{4,}|[€$£]/i.test([title,lead,access,b.custom].join(' ')),'Remove private codes, costs and internal details from tenant wording.');
 const after=email(reply)?['If the time doesn’t work for you, please reply to this email.']:['If the time doesn’t work for you, please contact '+clean(b.contact)+'.'];
 return {subject:title+(fixed?' on '+fmt(d).replace(/ \d{4}$/,''):'')+(b.unit?' | Unit '+b.unit:''),...letter({title,person:t.name,place,sender,formal:b.style==='A',lead,lines,access,after}),to:t.email}
}
const cash=(v,c)=>money(v,c);
function ledger(o,period,currency,buildings,data,adjustments,direct){
 check(/^\d{4}-(0[1-9]|1[0-2])$/.test(period)&&period<=day().slice(0,7)&&/^[A-Z]{3}$/.test(currency),'Check month and currency.');
 check(buildings.length&&new Set(buildings.map(b=>String(b.id))).size===buildings.length,'Select distinct properties.');
 const properties=buildings.map(b=>{
  const cfg=adjustments[b.id]||{},share=Number(b.ownership_percentage??b.share_percent??cfg.share);
  check(same(b.owner_id,o.id)&&share>0&&share<=100,'Verify the linked owner and recorded ownership share.');
  const part=v=>Math.round(amount(v,true)*share/100),rent=[],expenses=[],other=[],units=data.units.filter(u=>same(u.building_id,b.id));
  const unit=id=>units.find(u=>same(u.id,id)),label=u=>String(u.unit_number||u.number||u.name||u.id);
  const checkCurrency=x=>check((x.currency||x.lease_currency||'EUR')===currency,'Mixed currencies require separate statements.');
  const seen=new Set();
  for(const t of data.tenants){
   const ids=[...new Set([t.unit_id,...data.tenant_units.filter(l=>same(l.tenant_id,t.id)).map(l=>l.unit_id)].filter(Boolean).map(String))];
   if(!ids.some(unit))continue;
   const ps=data.payments.filter(p=>same(p.tenant_id,t.id)&&!p.deleted_at);
   const ym=p=>p.year+'-'+String(p.month).padStart(2,'0');
   const relevant=ps.filter(p=>ym(p)===period||data.payment_entries.some(e=>same(e.payment_id,p.id)&&e.payment_date?.startsWith(period)));
   if(!relevant.some(p=>ym(p)===period)&&!t.archived_at&&t.active!==false&&!(t.tenancy_start_date?.slice(0,7)>period||t.tenancy_end_date?.slice(0,7)<period))throw Error('Missing rent account for unit '+label(unit(ids.find(unit))));
   if(!relevant.length){
    check(t.active===false||t.archived_at||t.tenancy_start_date?.slice(0,7)>period||t.tenancy_end_date?.slice(0,7)<period,'Missing monthly rent account. Check unit '+label(unit(ids.find(unit))));continue
   }
   check(ids.every(unit),'Allocate cross-property leases before finalising.');
   checkCurrency(t);
   for(const p of relevant){
    if(p.currency)checkCurrency(p);
    const current=ym(p)===period,entries=data.payment_entries.filter(e=>same(e.payment_id,p.id)&&!e.deleted_at&&e.payment_date?.slice(0,7)<=period);
    check(entries.every(e=>require('./receipt240').posted(e)&&(!e.currency||e.currency===currency)),'Resolve pending or reversed payment entries first.');
    check(p.expected_amount!=null,'Finalise the rent due for each unit.');
    check(!data.payment_entries.some(e=>same(e.payment_id,p.id)&&!e.deleted_at&&!e.payment_date),'Check missing allocation dates.');
    const adj=data.tenant_adjustments.filter(a=>same(a.payment_id,p.id)&&a.status!=='rejected');
    check(!adj.some(a=>a.status==='pending'),'Check unposted adjustments.');
    const r=require('./statements').buildModel(t,[p],entries,adj,units,[b]).rows[0];
    const selected=entries.filter(e=>e.payment_date.startsWith(period)).sort((a,b)=>a.payment_date.localeCompare(b.payment_date)||String(a.id).localeCompare(String(b.id)));
    if(!current&&!selected.length)continue;
    const title=ids.map(i=>label(unit(i))).join(', ')+(current?'':(ym(p)<period?' arrears ':' advance ')+ym(p));
    (selected.length?selected:[null]).forEach((e,i)=>{
     if(e){check(!seen.has(e.id),'Duplicate rent allocation.');seen.add(e.id)}
     rent.push({unit:title,date:e?.payment_date||'',due:!i&&current?part(r.due):null,paid:e?part(e.amount):0,left:!i&&current?part(r.bal):null})
    })
   }
  }
  for(const e of data.expense_records){
   if(e.status!=='approved'||e.deleted_at||!e.expense_date?.startsWith(period)||!(same(e.building_id,b.id)||unit(e.unit_id)))continue;
   checkCurrency(e);
   const ref=String(e.invoice_number||e.reference||e.id);
   check(!direct.some(x=>same(x.building,b.id)&&(x.reference.toLowerCase()===ref.toLowerCase()||x.contractor.toLowerCase()===String(e.supplier||'').toLowerCase()&&amount(e.amount)===x.total)),'Possible duplicate owner-paid cost. Reconcile the expense first.');
   const fee=/management (fee|commission)|beheerloon/i.test(e.category);
   expenses.push({date:e.expense_date,label:clean(e.category||'Expense')+' · '+(unit(e.unit_id)?label(unit(e.unit_id)):'Common area'),ref,n:part(e.amount),fee})
  }
  for(const x of cfg.lines||[]){
   check(['Opening balance','Credit','Reserve retained','Reserve released','Other debit','Distribution','Management fee'].includes(x.kind),'Unknown adjustment.');
   if(x.kind==='Opening balance')check(!other.some(y=>y.label===x.kind),'Only one opening balance per property.');
   const n=amount(x.amount,x.kind==='Opening balance');check(n!==0&&date(x.date).startsWith(period),'Check adjustment date and amount.');
   const ref=clean(x.ref),desc=clean(x.description);
   check(!expenses.concat(other).some(e=>e.ref===ref),'Duplicate reference.');
   if(x.kind==='Management fee'){check(!expenses.some(e=>e.fee),'A management fee has already been recorded.');expenses.push({date:x.date,label:'Management fee · '+desc,n,ref,fee:true})}
   else other.push({date:x.date,label:x.kind,description:desc,ref,n:['Reserve retained','Other debit','Distribution'].includes(x.kind)?-n:n})
  }
  const info=direct.filter(x=>x.verified&&same(x.building,b.id)&&same(x.owner,o.id)&&x.issued.slice(0,7)<=period&&(x.issued.startsWith(period)||!x.paidDate||x.paidDate.slice(0,7)>=period)).map(x=>({contractor:x.contractor,reference:x.reference,status:x.status,balance:x.balance,total:x.total,currency:x.currency}));
  return {id:b.id,address:address.format(b),share,rent,expenses,other,direct:info}
 });
 const sum=a=>a.reduce((n,x)=>n+x,0),expenses=properties.flatMap(p=>p.expenses),other=properties.flatMap(p=>p.other);
 const collected=sum(properties.flatMap(p=>p.rent.map(r=>r.paid))),fees=sum(expenses.filter(e=>e.fee).map(e=>e.n)),cost=sum(expenses.map(e=>e.n))-fees;
 const totals=[['Rent collected',collected],['Expenses and maintenance',-cost],['Management fee',-fees]];
 for(const label of new Set(other.map(e=>e.label)))totals.push([label,sum(other.filter(e=>e.label===label).map(e=>e.n))]);
 const get=k=>totals.find(x=>x[0]===k)?.[1]||0,net=collected-fees-cost,reserve=get('Reserve retained')+get('Reserve released'),due=sum(totals.map(x=>x[1])),closing=due-reserve;
 check(closing===net+get('Opening balance')+get('Credit')+get('Other debit')+get('Distribution'),'Account does not reconcile.');
 return {properties,owner:o.name,ownerId:o.id,currency,period,net,closing,reserve,due,totals:totals.filter((x,i)=>!i||x[1])}
}
async function statement(c,b,o,sender){
 check(b.properties?.length,'Select a property.');
 const data={};await Promise.all(['units','tenant_units','tenants','payments','payment_entries','tenant_adjustments','expense_records'].map(async t=>{
  data[t]=await rows(c,t,t==='tenant_units'?'':'')
 }));
 check(Array.isArray(b.properties)&&b.properties.length,'Select at least one property.');
 const bs=await Promise.all(b.properties.map(id=>require('./workspace77').property(c,id)));
 const invoices=await invoicesFor(c);
 const m=ledger(o,b.period,b.currency,bs,data,b.adjustments||{},invoices.filter(i=>i.route==='owner').map(i=>i));
 const period=new Date(m.period+'-01T12:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric'}),place=bs.length>1?bs.length+' properties':m.properties[0].address;
 const line=v=>cash(v,m.currency),after=[];
 if(b.transfer==='Scheduled'){
  check(m.due>0,'No funds payable.');after.push('The transfer is scheduled for '+fmt(date(b.transferDate))+'.')
 }else if(b.transfer==='Paid'){
  check(date(b.transferDate)<=day()&&m.due>0&&amount(b.transferred)===m.due&&b.transferDate.slice(0,7)>m.period,'Record in-period payments as distributions. Check the completed payout amount and date.');
  after.push('Amount transferred on '+fmt(b.transferDate)+' · '+line(m.due))
 }
 const title='Monthly owner statement',file=period+' owner statement.pdf';
 const lines=m.totals.map(([k,n])=>[k,line(n)]);lines.push([m.due<0?'Shortfall':!m.due?'Nothing payable':b.transfer==='Paid'?'Amount transferred':'Net amount payable',line(Math.abs(m.due)),true]);
 if(b.note)after.push(clean(b.note,650));
 const ref='OS-'+b.period+'-'+hash([m,after,day(),lines]).slice(0,10).toUpperCase();
 const model={...m,ref,issued:day(),lines,periodLabel:period,after};
 const attachment=await require('./pdf243')(model);
 return {to:o.email,subject:period+' owner statement | '+place,record:ref,model,warning:m.due<0?'Shortfall. Check the owner account before sending.':'',...letter({person:o.name,formal:b.style!=='B',sender,lead:'Here is your rental income summary for '+period+'.',title,place,link:bs.length===1,lines,after,file:file.replace('.pdf',' (PDF)')}),attachment:{filename:file,content:attachment}}
}

async function invoicesFor(c){
 const result=[];
 for(let i=0;;i+=200){
 const rs=await core.supa('records243?'+q(c)+'&key=like.inv-*&order=key&limit=200&offset='+i);
 for(const r of rs)if(!c.allowed||c.allowed.has(String(r.data.building)))result.push({...r.data,key:r.key,rev:r.rev});
 if(rs.length<200)return result
 }
}
function invoice(b,j,o,prev){
 const contractor=clean(j.contractor_name),reference=clean(b.reference,90),route=b.route;
 check(['owner','management'].includes(route)&&(!prev||prev.route===route&&same(prev.job,j.id)&&same(prev.owner,o.id)),'Reconcile the previous route first.');
 const total=amount(b.total),credits=amount(b.credits||0),paid=amount(b.paid||0),balance=total-credits-paid;
 check(total>0&&balance>=0&&paid>=(prev?.paid||0)&&date(b.due)>=date(b.issued)&&b.issued<=day()&&/^[A-Z]{3}$/.test(b.currency),'Check invoice totals, dates and currency.');
 if(paid||credits){check(b.evidence?.trim(),'Enter an evidence reference.');if(paid)check(date(b.paidDate)<=day()&&b.paidDate>=b.issued,'Check payment date.')}
 check(balance||b.settled===true,'Confirm settlement after checking the evidence.');
 const norm=v=>v.toLowerCase().replace(/\s+/g,' ').trim();
 const key='inv-'+hash([norm(contractor),norm(reference)]),addressee=clean(b.addressee),payee=clean(b.payee);
 const verified=b.verified===true&&norm(addressee)===norm(o.company_name||o.company||o.name)&&norm(payee)===norm(contractor)&&b.bankChecked===true;
 const status=!balance?'Paid':['Disputed','Payment reported'].includes(b.hold)?b.hold:paid?'Partially paid':prev?.sent?'Sent to owner':'Draft';
 return {key,data:{route,participant:j.participant||null,job:j.id,building:j.building_id,owner:o.id,contractor,reference,total,credits,paid,balance,currency:b.currency,issued:b.issued,due:b.due,addressee,payee,verified,paidDate:paid?b.paidDate:null,evidence:b.evidence||'',status,sent:prev?.sent||null}}
}
async function residents(c,j){
 const [units,links,tenants]=await Promise.all(['units','tenant_units','tenants'].map(t=>rows(c,t)));
 const d=j.visit_start?local(j.visit_start).slice(0,10):j.visit_date213||day();
 const list=[];
 for(const t of tenants){
 if(t.active===false||t.ended_at||['inactive','ended','archived'].includes(String(t.status||'').toLowerCase())||t.deleted_at||t.archived_at||t.tenancy_start_date>d||t.tenancy_end_date&&t.tenancy_end_date<d)continue;
 const ids=[t.unit_id,...links.filter(l=>same(l.tenant_id,t.id)).map(l=>l.unit_id)].filter(Boolean);
 const matches=units.filter(u=>same(u.building_id,j.building_id)&&(!j.unit_id||same(u.id,j.unit_id))&&ids.some(id=>same(id,u.id)));
 if(matches.length&&(!c.allowed||ids.every(id=>units.some(u=>same(u.id,id)&&c.allowed.has(String(u.building_id))))))list.push({id:t.id,name:t.name,email:t.email,unit:matches.map(u=>u.unit_number||u.number||u.name||u.id).join(', ')})
 }return list
}
async function handle(req,b){
 check(req.method==='POST');const c=await docs.ctx(req,true),W=require('./workspace77'),op=b.op;
 check(same(c.wid,b.workspace),'Reopen the workspace.');
 if(op==='options'){
 const buildings=(await rows(c,'buildings')).filter(x=>x.owner_id&&!x.deleted_at&&(!c.allowed||c.allowed.has(String(x.id))));
 const owners=(await rows(c,'owners')).filter(o=>!o.deleted_at&&buildings.some(x=>same(x.owner_id,o.id)));
 const jobs=(await rows(c,'maintenance_jobs77')).filter(j=>!j.deleted_at&&buildings.some(x=>same(x.id,j.building_id)));
 return {owners:owners.map(({id,name,email})=>({id,name,email})),properties:buildings.map(x=>({id:x.id,name:address.format(x),owner:x.owner_id,share:x.ownership_percentage??x.share_percent})),jobs:jobs.map(x=>({id:x.id,title:x.title,building:x.building_id}))}
 }
 if(op==='default'){await W.property(c,b.building);return {route:(await get(c,'route-'+b.building))?.data.route}}
 let m,inv,stamp,j,o,place;
 if(b.kind!=='statement'){
 j=await W.repair(c,b.job);const property=await W.property(c,j.building_id);place=address.format(property);
 o=property.owner_id?await who(c,property.owner_id):null;
 const baseTime=j.visit_start?local(j.visit_start):j.visit_date213||'';
 const candidates=(await rows(c,'viewing_people221','&job_id=eq.'+enc(j.id))).filter(p=>!p.archived_at);
 const members=candidates.filter(p=>!['Cancelled','Declined','Not interested','Rescheduled'].includes(p.stage));
 const contact=members.find(p=>same(p.id,b.participant))||(!b.participant&&members.length===1?members[0]:null);
 if(contact)j={...j,participant:contact.id,contractor_name:contact.name,contractor_email:contact.email,...contact.appointment?{visit_start:contact.appointment,visit_date213:null}:{}};
 const jobKey='jobroute-'+j.id,propKey='route-'+property.id;
 if(op==='route'){
 check(['management','owner'].includes(b.route)&&(!b.route||b.route!=='owner'||o),'Select a linked owner first.');
 for(const key of [jobKey,...(b.remember?[propKey]:[])])await put(c,key,{route:b.route},(await get(c,key))?.rev);
 return {ok:true}
 }
 if(op==='context'){
 const invs=(await invoicesFor(c)).filter(i=>same(i.job,j.id)&&same(i.building,j.building_id)&&same(i.owner,o?.id)).map(({history,...i})=>i);
 const events=await core.supa('outbox243?'+q(c)+'&record=in.('+['visit-'+j.id,'billing-'+j.id,...invs.map(i=>i.key)].map(enc).join(',')+')&select=record,recipient,status,created_at&order=created_at.desc&limit=20');
 return {invs,events,participant:contact?.id,members:members.map(p=>({id:p.id,name:p.name,email:p.email,when:p.appointment?local(p.appointment):baseTime})),route:(await get(c,jobKey)||await get(c,propKey))?.data.route||'management',place,owner:o&&{id:o.id,name:o.company_name||o.company||o.name,email:o.email,address:address.format(o),company:o.vat_number||''},title:j.title,tech:j.contractor_name,techEmail:j.contractor_email,when:j.visit_start?local(j.visit_start):j.visit_date213||'',tenants:await residents(c,j)}
 }
 if(op!=='file'&&!(op==='invoiceSave'&&b.key&&b.hold))check(!candidates.length&&!b.participant||contact,'Choose an active visit participant.');
 if(b.key){
 check(/^inv-[a-f0-9]{64}$/.test(b.key));const r=await get(c,b.key);
 check(r&&same(r.data.job,j.id)&&same(r.data.building,j.building_id)&&same(r.data.owner,o?.id)&&r.rev===b.rev,'Invoice changed. Reopen it.');
 inv=r.data;
 if(op!=='file')check(!inv.participant||same(inv.participant,j.participant),'Choose the contractor on this invoice.');
 if(op==='file')return (await get(c,'file-'+inv.file)).data;
 }
 if(op==='invoiceSave'){
 check(o,'Link a property owner first.');check(inv?.status!=='Paid','Settled invoice locked.');
 const {key,data}=invoice(b,j,o,inv);
 check(inv?b.key===key:!await get(c,key),'Duplicate invoice or changed supplier reference. Open the existing invoice.');
 let file=inv?.file;
 if(b.content){
 const bytes=Buffer.from(b.content,'base64');check(bytes.length<=2300000&&bytes.slice(0,5).toString()==='%PDF-','Choose a PDF up to 2.3 MB.');
 check((await require('pdf-lib').PDFDocument.load(bytes)).getPageCount()>0);
 file=hash(b.content);
 check(!(await invoicesFor(c)).some(x=>x.key!==key&&x.file===file),'This PDF is already recorded.');
 if(!await get(c,'file-'+file))await put(c,'file-'+file,{content:b.content});
 }
 check(file,'Upload the original invoice.');
 if(inv&&inv.file!==file){check(!inv.paid&&b.reconciled,'Reconcile the previous invoice before replacing it.');data.sent=null;if(data.status==='Sent to owner')data.status='Draft'}
 data.file=file;data.history=inv?[...(inv.history||[]),{...inv,history:undefined,at:new Date().toISOString()}]:[];
 const r=await put(c,key,data,b.rev);return {key,rev:r.rev,...data,history:undefined}
 }
 stamp=hash([j.updated_at,j.status,j.visit_start,j.visit_end,j.visit_date213,j.revision,contact?.id,contact?.stage,inv]);
 }else o=await who(c,b.owner);
 check(['preview','send'].includes(op));
 const reply=await core.workspaceReplyTo(c.wid),sender=clean((await core.workspaceSignature(c.wid)).replace(/^(?:(?:kind regards|best wishes|best regards|regards|met vriendelijke groeten|vriendelijke groeten|cordialement)[,!\s]*)+/i,'').split(/\r?\n/)[0]||c.user.user_metadata?.full_name||c.user.user_metadata?.name);
 if(b.kind==='statement')m=await statement(c,b,o,sender);
 else if(b.kind==='notice'){
 if(b.monitored)check(email(reply),'Use an approved contact method. No monitored Reply-To is configured.');
 const t=(await residents(c,j)).find(x=>same(x.id,b.tenant));check(t,'Select a current tenant.');
 m={record:'visit-'+j.id,...notice(j,t,{...b,unit:t.unit},place+' · Unit '+t.unit,sender,b.monitored?reply:null)}
 }else if(b.kind==='billing'||b.kind==='correct'){
 check(o&&j.contractor_email&&j.contractor_name,'Check contractor and owner details.');
 if(b.kind==='correct')check(inv,'Select the original invoice.');
 const title=b.kind==='billing'?'Billing details':'Corrected invoice requested';
 check(b.route==='owner'&&(!inv||inv.route==='owner'&&inv.balance>0),'Check the payment route.');
 m={record:'billing-'+j.id,to:j.contractor_email,subject:title+' | '+place,...letter({sender,formal:b.style!=='B',title,person:j.contractor_name,place,lead:'Please '+(b.kind==='billing'?'issue your invoice':'correct invoice '+clean(inv.reference))+' for '+clean(j.title)+' at the work address above.',lines:[['Bill to',clean(o.company_name||o.company||o.name)],['Billing address',clean(b.billingAddress,450)],...(b.company?[['Company details',clean(b.company)]]:[])],after:['Please send the invoice to our office for forwarding. The owner will pay you directly.']})}
 }else{
 check(b.kind==='invoice'&&inv?.verified&&inv.route==='owner'&&inv.balance>0&&!['Payment reported','Disputed','Paid'].includes(inv.status),'Verify the invoice, addressee, bank and open balance first.');
 check(inv.addressee.toLowerCase()===(o.company_name||o.company||o.name).trim().toLowerCase()&&inv.contractor===j.contractor_name&&b.destination===o.email,'Check the linked owner, destination and contractor.');
 const content=(await get(c,'file-'+inv.file)).data.content;check(hash(content)===inv.file);
 const filename=(inv.contractor+' · '+inv.reference).replace(/[\\/:*?"<>|]/g,'-')+'.pdf';
 check(inv.sent!==day(),'The owner was already emailed today.');
 const title=inv.sent?'Repair invoice reminder':'Repair invoice for payment';
 m={record:b.key,to:o.email,subject:(inv.sent?'Reminder | ':'')+'Repair invoice '+inv.reference+' | '+place+' | Due '+fmt(inv.due),attachment:{filename,content},...letter({title,person:o.name,formal:b.style!=='B',sender,place,lead:clean(b.lead,500)+' Please pay '+inv.contractor+' directly using the bank details on the attached invoice.',lines:[['Billed to',inv.addressee],['Invoice number',inv.reference],['Due date',fmt(inv.due)],['Amount due',money(inv.balance,inv.currency),true]],after:['This amount will not be deducted from your rental income.'],file:filename})}
 }
 check(email(m.to),'Check the private recipient email.');
 if(b.kind==='statement')check(m.attachment.content.length<3800000,'PDF too large. Choose fewer properties.');
 const token=hash([m,stamp,reply]);if(op==='preview')return {...m,model:undefined,token,reply};
 check(b.approved&&token===b.token,'Preview changed. Review the current details again.');
 const key=hash([c.wid,m.record,b.kind==='statement'?m.model.ownerId:b.kind==='invoice'?day():token]);
 const path='outbox243?'+q(c)+'&key=eq.'+key;
 const inserted=await core.supa('outbox243?on_conflict=workspace_id,key',{method:'POST',prefer:'resolution=ignore-duplicates,return=representation',body:JSON.stringify({workspace_id:c.wid,key,record:m.record,actor:c.user.id,recipient:m.to,subject:m.subject})});
 if(!inserted.length){
  const retry=await core.supa(path+'&status=eq.Failed',{method:'PATCH',body:JSON.stringify({status:'Sending',actor:c.user.id,recipient:m.to,subject:m.subject})});
  check(retry.length,'Already submitted or delivery unconfirmed. Check delivery history before retrying.')
 }
 const update=d=>core.supa(path,{method:'PATCH',body:JSON.stringify(d)});
 let id;
 try{
 if(m.model){
 const prior=await get(c,'stmt-'+key);
 if(prior)check(prior.data.token===token,'Finalised version changed.');
 else await put(c,'stmt-'+key,{model:m.model,attachment:m.attachment,token});
 }
 if(inv)check((await get(c,b.key)).rev===b.rev);
 if(b.kind==='notice'){
  const current=await W.repair(c,j.id);
  check(!current.deleted_at&&current.status===j.status&&current.updated_at===j.updated_at&&current.revision===j.revision,'Visit changed. Review again.');
 }
 id=await require('./owner-collaboration').email(m.to,m.subject,m.html,'243-'+key,email(reply)?reply:undefined,{text:m.text,attachments:m.attachment?[m.attachment]:[]});
 }catch(e){await update({status:e.providerRejected?'Failed':'Unconfirmed'});throw e}
 await update({status:'Sent',provider:String(id?.id||id||'')});
 if(b.kind==='invoice')await put(c,b.key,{...inv,sent:day(),status:inv.paid?'Partially paid':'Sent to owner'},b.rev);
 return {ok:true}
}
module.exports={handle,invoice,ledger,notice,letter,invoicesFor};

