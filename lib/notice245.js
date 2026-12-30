'use strict';
const A=require('../assets/email-appearance196'),{esc}=A,{titles}=require('../assets/stages245'),{logo}=require('./landlord244'),fs=require('fs');
const money=(v,full=false)=>(v<0?'−':'')+(Math.abs(v)/100).toLocaleString('en-GB',{style:'currency',currency:'EUR',minimumFractionDigits:full||v%100?2:0}),date=d=>new Date(d+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'long',timeZone:'UTC'});
function words(m){
 const {r,c,p,n,deadline}=m,month=r.month,partial=r.paid>0,rem='the remaining rent balance for '+month;
 const opening=['',partial?'Thank you for your payment towards the rent for '+month+'. A balance remains outstanding.':'Our records show that we have not yet received your rent for '+month+'.',
 'Following my first reminder, '+(partial?rem+' is outstanding.':'your rent for '+month+' remains unpaid.'),
 partial?'Despite two reminders, '+rem+' is outstanding.':'Despite two reminders, I have received no payment for '+month+'.',
 'I hereby give you formal notice of default for '+(partial?rem:'unpaid rent for '+month)+'. Three reminders have been sent.'][n];
 const ask=['','Please arrange payment at your earliest convenience.','Please arrange payment without further delay.','Immediate payment of the outstanding balance is required.',n===4?'The full balance must reach the account below no later than '+date(deadline)+'.':''][n],
 end=['','If you have already paid, you may disregard this reminder.','If you have already paid, send me the payment date and reference so I can trace the transfer.','If you cannot pay in full, contact me today to discuss a payment arrangement.','If you have already paid, send the payment date and reference immediately.'][n];
 const lines=[['Rent due '+date(r.due),r.original],['Payment received',-r.paid],...r.changes.map(x=>[x.amount>0?'Adjustment':'Credit',x.amount]),['Balance due',r.balance]];
 const bank=[['Pay to',m.holder],['IBAN',m.iban],['Reference',r.reference]];
 const title=titles[n-1],hello='Dear '+p.name+',',sign='Kind regards,\n'+m.name,link='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(m.place);
 const disclosure=n===1?[c.book?m.name+' · Enterprise number '+c.enterprise+'. This first reminder is free. You have at least 14 calendar days from the day after this email to pay. No fees or interest are requested.':'',c.disclosure].filter(Boolean).join(' '):'';
 return {opening,ask,end,lines,bank,title,hello,sign,link,disclosure}
}
function email(m){
 const {opening,ask,end,lines,bank,title,hello,sign,link,disclosure}=words(m),subject=title+' | '+m.r.month+' | Unit '+m.unit;
 const attached=m.n===4?'Formal notice and rent statement attached (PDF)':m.r.month+' statement attached (PDF)';
 const para=x=>x?'<p style="margin:0 0 20px">'+esc(x).replace(/\n/g,'<br>')+'</p>':'';
 const figures='<table role="presentation" width="100%" cellspacing="0" style="max-width:425px;border-left:3px solid #ccaa22;margin-bottom:26px">'+lines.map(([label,v],i)=>{
 const style='padding:4px 0 4px 13px;'+(i===lines.length-1?'border-top:1px solid #afbcb5;font-weight:bold;color:#064823;font-size:21px':'');
 return '<tr><td style="'+style+'">'+esc(label)+'</td><td align="right" style="'+style+'">'+money(v)+'</td></tr>'
 }).join('')+'</table>';
 const details='<table role="presentation" style="margin-bottom:23px;table-layout:fixed;width:100%">'+bank.map(([l,v])=>'<tr><td width="95" style="color:#555">'+l+'</td><td style="word-break:break-word">'+esc(v)+'</td></tr>').join('')+'</table>';
 const body='<div style="margin-bottom:32px">'+A.graphic('property',15)+' <a style="color:#09552c" href="'+link+'">'+esc(m.place)+'</a></div>'+para(hello)+para(opening)+figures+para(ask)+para(disclosure)+details+'<p style="color:#555">'+A.graphic('clip',16)+' '+esc(attached)+'</p>'+para(end)+para(sign);
 const html=A.compact({style:'A',title,body}).replace('https://www.managerent4u.com/assets/repair236-logo.png','cid:rent245');
 const text=[title,m.place,link,hello,opening,lines.map(([l,v])=>l+'  '+money(v)).join('\n'),ask,disclosure,bank.map(x=>x.join('  ')).join('\n'),attached,end,sign].filter(Boolean).join('\n\n');
 return {html,text,subject}
}
async function pdf(m){
 const {PDFDocument,rgb,PDFName,PDFString}=require('pdf-lib'),doc=await PDFDocument.create(),{r,p,c,n}=m,w=words(m);
 doc.setCreationDate(new Date(m.day+"T00:00Z"));doc.setModificationDate(new Date(m.day+"T00:00Z"));doc.registerFontkit(require('../assets/fontkit.min.js'));
 const font=f=>doc.embedFont(fs.readFileSync('assets/'+f+'.ttf'),{subset:true});
 const [reg,bold,sans,img]=await Promise.all([font('LiberationSerif-Regular'),font('LiberationSerif-Bold'),font('Lato_700Bold'),doc.embedPng(logo())]);
 const green=rgb(.02,.29,.17),ink=rgb(.08,.1,.09),gray=rgb(.33,.39,.37),gold=rgb(.79,.62,.13),light=rgb(.78,.84,.81);
 const ref=(m.demo?'SAMPLE ONLY · ':m.draft?'DRAFT · ':'')+m.ref+' / '+r.month;
 let page,y;
 function put(v,x,size=12,f=reg,color=ink,right=false){
 const t=String(v),width=f.widthOfTextAtSize(t,size);
 if(width>506||y<44)throw Error('Review notice layout.');
 page.drawText(t,{x:right?x-width:x,y,size,font:f,color})
 }
 function rule(col=light){page.drawLine({start:{x:44,y},end:{x:551,y},color:col,thickness:.65})}
 function start(){
 page=doc.addPage([595.28,841.89]);const width=182,height=width*img.height/img.width;
 page.drawImage(img,{x:(595-width)/2,y:785,width,height});y=775;rule(green);y-=20;put(date(m.day),44,10,sans,gray);put(ref,551,10,sans,green,true);y-=29
 }
 function space(h){if(y-h<62)start()}
 function wrap(t,max,f,size){
 const out=[];let l='';
 for(const word of t.split(/\s+/)){
 if(f.widthOfTextAtSize(l+' '+word,size)>max&&l){out.push(l);l=''}
 for(const ch of (l?' ':'')+word){if(f.widthOfTextAtSize(l+ch,size)>max){out.push(l);l=''}l+=ch}
 }return [...out,l]
 }
 function para(t,f=reg,size=12.5,color=ink,gap=10){
 const ls=wrap(t,503,f,size);space(ls.length*(size+3)+gap);for(const l of ls){put(l,44,size,f,color);y-=size+3}y-=gap
 }
 function heading(title){
 para(title,sans,23,green,1);
 const ls=wrap(m.place,500,reg,13);space(ls.length*16);
 for(const line of ls){put(line,44,13,reg,green);const a=doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[44,y-3,44+reg.widthOfTextAtSize(line,13),y+14],Border:[0,0,0],A:{S:'URI',URI:PDFString.of(w.link)}});page.node.addAnnot(doc.context.register(a));y-=16}y-=7
 }
 function bar(top,bottom){page.drawLine({start:{x:45,y:top},end:{x:45,y:bottom},color:gold,thickness:2.5})}
 start();
 if(m.plan){
 const a=m.plan;
 heading('Rent payment agreement');
 para('Lease '+c.lease+'   /   '+r.month,sans,10,gray);
 para('Landlord     '+m.name+'     ·     '+m.address,reg,11,ink,4);
 para('Tenant         '+p.name+'     ·     '+p.address,reg,11,ink,14);
 space(90);bar(y+11,y-30);put('OUTSTANDING RENT',57,10,sans,green);put('RENT PERIOD',300,10,sans,green);y-=23;
 put(money(r.balance,true),57,18,bold,green);put(r.month,300,17,bold,green);y-=32;
 para('Instalment schedule',sans,16,green,5);para('The tenant agrees to pay these arrears in '+a.rows.length+' instalments by the dates below.',reg,12,ink,8);
 function schedule(){put('DUE DATE',44,10,sans,green);put('INSTALMENT',308,10,sans,green,true);put('BALANCE AFTER PAYMENT',551,10,sans,green,true);y-=7;rule(green);y-=17}
 space(60);schedule();let left=r.balance;
 for(const row of a.rows){if(y<81){start();schedule()}left-=row.amount;put(date(row.date),44);put(money(row.amount,true),308,12,reg,ink,true);put(money(left,true),551,12,bold,green,true);y-=7;rule();y-=16}
 space(100);y-=5;para('Payment details',sans,15,green,4);
 for(const [l,v] of w.bank)para(l+'     '+v,reg,12,ink,2);
 space(98);y-=6;para('Conditions',sans,15,green,4);
 for(const l of a.terms)para(l,reg,11.5,ink,2);
 const names=[m.name,p.name].map(a=>wrap(a,230,bold,11));const count=Math.max(...names.map(a=>a.length));
 space(101+count*13);y-=10;put('Landlord',44,11,sans,green);put('Tenant',310,11,sans,green);y-=15;
 for(let i=0;i<count;i++){put(names[0][i]||'',44,11,bold);put(names[1][i]||'',310,11,bold);y-=13}
 y-=23;for(const x of [44,310])put('Signature   _______________________',x,11);y-=22;for(const x of [44,310])put('Date           _______________________',x,11)
 }else{
 if(n===4){
 const party=(x,label,name,address)=>{put(label,x,10,sans,green);let start=y;y-=18;for(const l of wrap(name,236,bold,12)){put(l,x,12,bold);y-=14}for(const l of wrap(address,236,reg,12)){put(l,x);y-=14}const end=y;y=start;return end};
 y=Math.min(party(44,'FROM / LANDLORD',m.name,m.address),party(305,'TO / TENANT',p.name,p.address))-20;
 heading(w.title);para('Lease '+c.lease+' · '+r.month,sans,10,gray);para(w.hello);
 para(w.opening+' The rent fell due on '+date(r.due)+'.'+(r.paid?' After allowing for your payments, the remaining rent balance is '+money(r.balance,true)+'.':''));
 space(105);bar(y+10,y-31);put('OUTSTANDING RENT',59,10,sans,green);put('PAYMENT DEADLINE',306,10,sans,green);y-=24;put(money(r.balance,true),59,18,bold,green);put(date(m.deadline),306,17,bold,green);y-=29;
 para(w.ask);for(const [l,v] of w.bank)para(l+'     '+v,bold,12,ink,3);
 y-=7;para('If you have already paid, send the transfer date and payment reference to '+m.reply+' so I can check the payment against my records.');
 space(85);para('Kind regards,',reg,12,ink,3);para(m.name,bold,13,ink,1);para('Landlord');para('Enclosure / '+r.month+' rent statement',reg,11,gray);start()
 }
 m.statementPage=doc.getPageCount();heading('Rent statement');para('Lease '+c.lease+' · '+r.month+' · Ledger checked through '+date(m.day),sans,10,gray);
 para('Tenant     '+p.name+'      /      Landlord     '+m.name);
 for(const [l,v] of w.lines){
 space(30);const total=l==='Balance due';if(total){rule();y-=18}bar(y+13,y-6);put(l,58,total?15:12,total?bold:reg,total?green:ink);put(money(v,true),550,total?15:12,total?bold:reg,total?green:ink,true);y-=19
 }
 function header(){para('Account activity',sans,15,green);for(const [x,l] of [[44,'Date'],[145,'Entry'],[370,'Charge'],[460,'Paid / credit'],[550,'Balance']])put(l,x,10,sans,gray,x>150);y-=7;rule(green);y-=16}
 space(85);header();let bal=0;
 for(const a of [{date:r.due,label:'Rent charged',amount:r.original},...r.activity]){
 if(y<75){start();header()}bal+=a.amount;
 put(a.date,44,11);put(a.label,145,11);put(a.amount<0?'':money(a.amount,true),370,11,reg,ink,true);put(a.amount<0?money(-a.amount,true):'',460,11,reg,ink,true);put(money(bal,true),550,11,bold,green,true);y-=7;rule();y-=14
 }
 if(bal!==r.balance)throw Error('Reconcile the ledger.');
 }
 const pages=doc.getPages();m.pageCount=pages.length;pages.forEach((a,i)=>{page=a;y=60;rule(green);y=44;put(ref,44,9,sans,gray);put((i+1)+' / '+pages.length,551,9,sans,gray,true)});
 return doc.saveAsBase64()
}
module.exports={email,pdf,words,money};
