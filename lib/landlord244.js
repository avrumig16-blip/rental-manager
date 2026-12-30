'use strict';
const A=require('../assets/email-appearance196'),{esc}=A,fs=require('fs'),path=require('path');
const asset=f=>fs.readFileSync(path.join(process.cwd(),'assets',f)),logo=()=>asset('repair236-logo.png');
const eur=n=>(n/100).toLocaleString('en-GB',{style:'currency',currency:'EUR'}),date=d=>new Date(d+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'long',timeZone:'UTC'});
function copy(m){
 const effective=date(m.due),title='Rent indexation',subject=title+' from '+effective+' | '+m.place,opening='Dear '+m.tenant+',';
 const intro='I’m writing to let you know how the annual indexation affects your rent from '+effective+'.';
 const rows=[['Current monthly rent',eur(m.current)],['Monthly increase','+'+eur(m.change)],['New monthly rent',eur(m.rent)]];
 if(m.charges)rows.push(['Separate monthly charges',eur(m.charges)],['Monthly transfer',eur(m.total)]);
 const note=m.paid===m.total?'I’ve received the full first adjusted payment. No further payment is needed for that month.':m.paid?'I’ve received '+eur(m.paid)+' towards the first adjusted payment. The remaining balance is '+eur(m.total-m.paid)+'.':'Please use '+eur(m.total)+' for the first adjusted payment.';
 const order='If you pay by standing order, please update it for '+(m.paid?'future payments':effective)+'. If you’ve already made the change, no further change is needed.';
 const sign='Kind regards,\n'+m.name+'\nLandlord',attached='I’ve attached my formal notice, the step-by-step calculation and the payment details in one PDF.',filename='ManageRent4U-Landlord-Package.pdf';
 const para=s=>'<p style="margin:0 0 19px">'+esc(s).replace(/\n/g,'<br>')+'</p>';
 const url='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(m.place);
 const table='<table role="presentation" cellspacing="0" width="100%" style="border-left:3px solid #c4a331;max-width:460px;table-layout:fixed;margin:22px 0">'+rows.map(([l,v],i)=>{
 const style='padding:5px 0 5px 12px;vertical-align:top;'+(i===2||i===4?'border-top:1px solid #bbb;color:#045128;font-size:19px;font-weight:bold':'');
 return '<tr><td width="59%" style="'+style+'">'+esc(l)+'</td><td align="right" style="'+style+'">'+esc(v)+'</td></tr>'
 }).join('')+'</table>';
 const body='<div style="margin-bottom:32px">'+A.graphic('property',15)+' <a href="'+url+'" style="color:#065d38">'+esc(m.place)+'</a></div>'+para(opening)+para(intro).replace(effective,'<b>'+effective+'</b>')+table+para(attached)+'<p style="color:#555;overflow-wrap:anywhere">'+A.graphic('document',17)+' '+filename+'</p>'+para(note+' '+order)+para(sign);
 const html=A.compact({style:'A',title,body}).replace('https://www.managerent4u.com/assets/repair236-logo.png','cid:landlord244');
 if(!html.includes('cid:landlord244'))throw Error('Missing embedded logo');
 return {subject,filename,html,text:[title,m.place,url,opening,intro,rows.map(x=>x.join('   ')).join('\n'),attached,filename,note,order,sign].join('\n\n'),rows,opening,note,order,sign}
}
async function evidence(bytes){
 const {PDFDocument,PDFName}=require('pdf-lib');
 if(!bytes||bytes.length>1500000||bytes.slice(0,5).toString()!=='%PDF-')throw Error('Import the original result as a PDF up to 1.5 MB.');
 const d=await PDFDocument.load(bytes,{updateMetadata:false});
 if(!d.getPageCount()||d.getPageCount()>5||['OpenAction','AA','AcroForm','Names'].some(k=>d.catalog.has(PDFName.of(k))))throw Error('Use a static result PDF without forms, attachments or scripts.');
 return d
}
async function pdf(m,extra){
 const {PDFDocument,rgb,PDFName}=require('pdf-lib'),doc=await PDFDocument.create(),c=copy(m),timestamp=new Date(m.day+'T00:00Z');
 doc.setCreationDate(timestamp);doc.setModificationDate(timestamp);doc.setTitle(c.subject);
 doc.registerFontkit(require('../assets/fontkit.min.js'));
 const load=name=>doc.embedFont(asset(name+'.ttf'),{subset:true}),body=await load('LiberationSerif-Regular'),bold=await load('LiberationSerif-Bold'),sans=await load('OpenSans-Bold'),image=await doc.embedPng(logo());
 const green=rgb(.015,.30,.17),black=rgb(.08,.14,.12),gray=rgb(.32,.38,.35),gold=rgb(.75,.59,.13);
 let p,y;
 const line=(at=y,color=green)=>p.drawLine({start:{x:44,y:at},end:{x:551,y:at},color,thickness:.8});
 function put(v,x,size=12,font=body,color=black,right=false){
 const str=String(v),width=font.widthOfTextAtSize(str,size);
 if(width>508||y<60)throw Error('Review long fields before printing the notice.');
 p.drawText(str,{x:right?x-width:x,y,font,size,color})
 }
 function wrap(str,width,size,font){
 const result=[];let a='';
 for(const ch of String(str)){if(font.widthOfTextAtSize(a+ch,size)>width){const k=a.lastIndexOf(' ');result.push(k>0?a.slice(0,k):a);a=k>0?a.slice(k+1):''}a+=ch}result.push(a);return result
 }
 function para(v,size=12,font=body,color=black){
 for(const a of v.split('\n'))for(const l of wrap(a,505,size,font)){put(l,44,size,font,color);y-=size*1.38}y-=9
 }
 function page(){
 p=doc.addPage([595.28,841.89]);p.drawImage(image,{x:207,y:782,width:181,height:181*image.height/image.width});line(769);
 y=748;put(date(m.day),44,10,sans,gray);put(m.refNo,551,10,sans,gray,true);y-=31;
 }
 const title=v=>para(v,21,sans,green),section=v=>para(v,14,sans,green);
 function rows(list,accent=false){
 const top=y+12;
 list.forEach(([k,v],i)=>{
 const final=accent&&(i===list.length-1||k==='New monthly rent'),font=final?bold:body,size=final?14:12;
 if(final)line(y+14,rgb(.72,.77,.74));
 put(k,55,size,font,final?green:black);
 for(const a of wrap(v,242,size,font)){put(a,551,size,font,final?green:black,true);y-=23}
 });
 if(accent)p.drawLine({start:{x:45,y:top},end:{x:45,y:y+11},color:gold,thickness:2.6});y-=9
 }
 page();const top=y;
 function party(x,label,name,address){
 y=top;put(label,x,10,sans,green);y-=19;
 for(const s of [...wrap(name,240,12,bold),...wrap(address,240,12,body)]){put(s,x);y-=16}return y
 }
 const from=party(44,'FROM',m.name,m.address),to=party(308,'TO',m.tenant,m.place);y=Math.min(from,to)-19;
 title('Notice of rent indexation');para(m.place+'  /  Lease starting '+date(m.start),11,body,gray);para(c.opening);
 para('I am writing to notify you of the annual rent indexation. From '+date(m.due)+', your monthly rent increases by '+eur(m.change)+'.');
 rows(c.rows,true);para(c.note+' '+c.order);para('Page 2 shows the calculation. Page 3 lists my payment details. If you have any questions, please contact me at '+m.sender.reply+' and quote '+m.refNo+'.');para(c.sign);
 page();title('Rent calculation');para(m.place+'  /  Effective '+date(m.due),11,body,gray);
 para('ManageRent4U calculation using Statbel data',13,bold,green);
 rows([['Lease signed',date(m.signed)],['Lease start',date(m.start)],['Original base rent',eur(m.base)],['Starting index · '+m.initialMonth,m.initial.toFixed(2)],['New index · '+m.newMonth,m.latest.toFixed(2)],['Flanders · EPC '+m.epc+' · correction factor',String(m.factor)]]);
 section('Calculation step by step');rows([['Index ratio',m.latest.toFixed(2)+' ÷ '+m.initial.toFixed(2)],['Base rent × ratio × correction',eur(m.base)+' × ('+m.latest.toFixed(2)+' / '+m.initial.toFixed(2)+') × '+m.factor],['Indexed monthly rent',eur(m.rent)],['Change in monthly rent','+'+eur(m.change)]],true);
 para('Separate charges are excluded from the base rent. The final rent is rounded to cents.');section('Sources');para(m.series+'  /  '+m.version+'\nRetrieved '+m.retrieved+'\n'+m.source+'\n'+m.rules,10,body,gray);
 page();title('Payment details');para(m.place+'  /  Effective '+date(m.due),11,body,gray);
 rows([['Indexed monthly rent',eur(m.rent)],['Separate monthly charges',eur(m.charges)],['Monthly transfer',eur(m.total)]],true);
 section('Bank transfer');rows([['Account holder',m.holder],['IBAN',m.iban.match(/.{1,4}/g).join(' ')],['Payment reference',m.reference],['First adjusted payment',date(m.due)]]);
 para(c.note);section('Standing order');para(c.order);para('Questions? '+m.sender.reply);
 if(extra){const e=await evidence(Buffer.from(extra,'base64'));for(const page of await doc.copyPages(e,e.getPageIndices())){page.node.delete(PDFName.of('Annots'));page.node.delete(PDFName.of('AA'));doc.addPage(page)}}
 doc.getPages().slice(0,3).forEach((pg,i)=>{p=pg;line(47);p.drawText(m.refNo,{x:44,y:28,size:9,font:body,color:gray});p.drawText((i+1)+' of '+doc.getPageCount(),{x:505,y:28,size:9,font:body,color:gray})});
 return doc.saveAsBase64()
}
module.exports={pdf,copy,evidence,logo};

