'use strict';
const {PDFDocument,rgb}=require('pdf-lib'),fs=require('fs'),path=require('path');
const asset=n=>fs.readFileSync(path.join(process.cwd(),'assets',n));
module.exports=async function pdf(m){
 const doc=await PDFDocument.create(),stamp=new Date(m.issued+'T00:00Z');
 doc.setCreationDate(stamp);doc.setModificationDate(stamp);doc.registerFontkit(require('../assets/fontkit.min.js'));
 const serif=await doc.embedFont(asset('LiberationSerif-Regular.ttf'),{subset:true}),bold=await doc.embedFont(asset('LiberationSerif-Bold.ttf'),{subset:true}),sans=await doc.embedFont(asset('OpenSans-Bold.ttf'),{subset:true}),logo=await doc.embedPng(asset('repair236-logo.png'));
 const green=rgb(.02,.32,.2),ink=rgb(.1,.16,.14),gold=rgb(.73,.57,.11),grey=rgb(.76,.81,.79);
 const cash=(n,c=m.currency)=>n==null?'':(n/100).toLocaleString('en-GB',{style:'currency',currency:c,minimumFractionDigits:2,maximumFractionDigits:2}).replace('-','−');
 let p,y;
 function text(s,x,font=serif,size=11,color=ink,right=false){
 s=String(s);p.drawText(s,{x:right?x-font.widthOfTextAtSize(s,size):x,y,font,size,color})
 }
 function rule(col=grey){p.drawLine({start:{x:40,y},end:{x:555,y},color:col,thickness:.6})}
 function page(){
 p=doc.addPage([595,842]);y=810;
 const w=Math.min(184,logo.width*33/logo.height);
 p.drawImage(logo,{x:(595-w)/2,y:786,width:w,height:w*logo.height/logo.width});
 y=777;rule(green);y-=24;text('Monthly owner statement',40,sans,17,green);text(m.periodLabel,555,bold,14,green,true);
 y-=18;text(m.ref,40,sans,9);text('Issued '+m.issued,555,serif,10,ink,true);y-=21
 }
 function wrap(s,width,font,size){
 const a=[];let line='';
 for(const ch of String(s)){if(font.widthOfTextAtSize(line+ch,size)>width){const i=line.lastIndexOf(' ');a.push(i>0?line.slice(0,i):line);line=i>0?line.slice(i+1):''}line+=ch}a.push(line);return a
 }
 function label(s,h=false){
 const font=h?sans:serif,size=h?13:11,ls=wrap(s,508,font,size);if(y<75+ls.length*16)page();
 for(const l of ls){text(l,40,font,size,h?green:ink);y-=16}y-=5
 }
 let section='';
 function table(title,heads,widths,rows,right){
 const cells=r=>r.map((s,i)=>wrap(s,widths[i]-8,r.bold?bold:serif,10.5));
 const height=r=>Math.max(...cells(r).map(c=>c.length))*13+8;
 function row(r,header=false){
 const top=y;let x=40;
 cells(r).forEach((a,i)=>{y=top;for(const s of a){text(s,i>=right?x+widths[i]-4:x,header?sans:r.bold?bold:serif,header?9:10.5,r.bold?green:ink,i>=right);y-=13}x+=widths[i]});
 y=top-height(r)+12;rule();y-=12
 }
 function start(){label(title,true);row(heads,true)}
 if(y<125+height(rows[0])){page();if(section)label(section,true)}start();
 rows.forEach((r,i)=>{if(y<55+height(r)+(rows[i+1]?.bold?height(rows[i+1]):0)){page();if(section)label(section,true);start()}row(r)});y-=10
 }
 const total=a=>Object.assign(a,{bold:true}),sum=(a,key)=>a.reduce((n,x)=>n+(x[key]||0),0);
 page();label('Prepared for '+m.owner);label(m.properties.length===1?m.properties[0].address:m.properties.length+' properties');
 const start=y+10;
 for(const [l,v,end] of m.lines){if(end){y+=8;rule();y-=17}text(l,54,end?bold:serif,end?14:12,end?green:ink);text(v,555,end?bold:serif,end?14:12,end?green:ink,true);y-=18}
 p.drawLine({start:{x:42,y:start},end:{x:42,y:y+10},color:gold,thickness:2.5});
 m.after.forEach(s=>label(s));y-=6;
 for(const a of m.properties){
 const r=a.rent,e=a.expenses;
 if(y<175)page();const name=a.address+' · '+a.share+'%';
 section=name;label(name,true);
 table('Rental income by unit',['Unit','Payment date','Rent due','Collected','Outstanding'],[140,87,95,95,98],[...r.map(x=>[x.unit,x.date,cash(x.due),cash(x.paid),cash(x.left)]),total(['Total','',cash(sum(r,'due')),cash(sum(r,'paid')),cash(sum(r,'left'))])],2);
 if(e.length)table('Expenses and fees',['Date','Work and location / fee basis','Reference','Amount'],[75,218,118,104],[...e.map(x=>[x.date,x.label,x.ref,cash(x.n)]),total(['','Total deductions','',cash(sum(e,'n'))])],3);
 if(a.other.length)table('Account movements',['Date','Movement','Reference','Amount'],[75,216,119,105],a.other.map(x=>[x.date,x.label+' · '+x.description,x.ref,cash(x.n)]),3);
 if(a.direct.length)table('Owner-paid costs and pending direct payments · excluded from payout',['Contractor','Reference','Status','Invoice','Remaining'],[125,98,109,92,91],a.direct.map(x=>[x.contractor,x.reference,x.status,cash(x.total,x.currency),cash(x.balance,x.currency)]),3);
 if(m.properties.length>1)label('Property contribution to payout   '+cash(sum(r,'paid')-sum(e,'n')+sum(a.other,'n')))
 }
 section='';table('Owner account',['Movement','Amount'],[385,130],[['Net income',cash(m.net)],...m.totals.slice(1).filter(([k])=>!['Expenses and maintenance','Management fee','Reserve retained','Reserve released'].includes(k)).map(([k,n])=>[k,cash(n)]),total(['Closing balance',cash(m.closing)]),...(m.reserve?[['Reserve movement outside distributable funds',cash(m.reserve)]]:[]),total(m.lines.at(-1).slice(0,2))],1);
 doc.getPages().forEach((pg,i)=>{p=pg;y=43;rule(green);y=27;text(m.ref,40,serif,9);text((i+1)+' of '+doc.getPageCount(),555,serif,9,ink,true)});
 return doc.saveAsBase64()
}
