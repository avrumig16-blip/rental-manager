(function(root){
'use strict';
const fields=[['name','Name'],['company','Company'],['specialty','Trade or specialty'],['phone','Phone'],['email','Email'],['wa','WhatsApp icon beside phone']];
function values(p){
 return Object.fromEntries(fields.map(([k])=>[k,k==='wa'?(p.phone&&p.whatsapp_enabled201!==false?'WhatsApp available':''):String(p[k]||'').trim()]).filter(([,v])=>v))
}
function card(p,keys){
 const all=values(p);
 return Object.fromEntries(Object.entries(all).filter(([k])=>keys.includes(k)&&(k!=='wa'||keys.includes('phone'))))
}
function number(v){
 if(!v.phone||!v.wa||!/^[+\d\s().-]+$/.test(v.phone))return '';
 const n=v.phone.replace(/[^0-9]/g,'').replace(/^00/,'').replace(/^0/,'32');
 return /^[1-9]\d{6,14}$/.test(n)?n:'';
}
function hello(name){return 'Hello'+(name?' '+name:'')+','}
function whatsapp(v,note,name){
 const n=number(v);
 return ['🏠 *ManageRent4U | Contact details*',hello(name),note.trim(),[v.name&&'*'+v.name+'*',v.company,v.specialty].filter(Boolean).join('\n'),[v.phone&&'📞 *Phone:* '+v.phone+(n?' · https://wa.me/'+n:''),v.email&&'✉︎ *Email:* '+v.email].filter(Boolean).join('\n')].filter(Boolean).join('\n\n')
}
const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/\r?\n/g,'<br>');
function shared(v,note,signature,opt={}){
 const wrap=s=>String(s).split(/(\s+)/).map(w=>Array.from(w).length<=15?esc(w):w.match(/.{1,10}/gu).map(esc).join('<wbr><span aria-hidden="true" style="user-select:none;-webkit-user-select:none">&#8203;</span>')).join('');
 const A=typeof module==='object'&&module.exports?require('./email-appearance196'):root.MR4UEmail196;
 const sender=String(signature||'').replace(/^(?:(?:kind regards|best regards|best wishes|regards|met vriendelijke groeten|vriendelijke groeten|cordialement)[,!\s]*)+/i,'').trim().split('\n')[0]||'Property management';
 const words=String(v.name||'').trim().split(/\s+/),initials=[words[0],...(words.length>1?[words.at(-1)]:[])].map(w=>Array.from(w)[0]).join('').toUpperCase();
 const file=opt.vcf?((v.name||v.company||'Contact').replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,95).replace(/^-|-$/g,'')||'Contact')+'.vcf':'';
 const photo=/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/=]{10,100000}$/.test(opt.photo)?opt.photo:'';
 const avatar=photo?'<img src="'+photo+'" alt="'+esc(initials)+'" width="60" height="60" style="border-radius:50%;object-fit:cover">':esc(initials);
 const start=sender+' shared a contact with you.',role=[v.specialty,v.company].filter(Boolean).join(' · '),end='Kind regards,\n'+sender;
 const table='<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed">';
 const top=v.name||role||avatar?table+'<tr><td style="overflow-wrap:anywhere;word-break:break-word">'+(v.name?'<strong style="font:bold 26px Georgia,serif;color:#003f30">'+wrap(v.name)+'</strong>':'')+(role?'<div style="margin-top:5px;color:#576561">'+wrap(role)+'</div>':'')+'</td>'+(avatar?'<td align="right" valign="top" width="68" style="font:27px Georgia,serif;color:#ad8522">'+avatar+'</td>':'')+'</tr></table>':'';
 const n=number(v),row=(ic,val,link,extra='')=>val?'<tr><td width="29">'+A.graphic(ic,18)+'</td><td style="padding:5px 0;word-break:break-all"><a style="color:#075731;word-break:break-all;overflow-wrap:anywhere" href="'+esc(link)+'">'+wrap(val)+'</a>'+extra+'</td></tr>':'';
 const details=v.phone||v.email?'<div style="margin-top:12px;padding-top:8px;border-top:1px solid #ccdcd0">'+table+row('phone',v.phone,'tel:'+String(v.phone).replace(/[^+0-9]/g,''),n?' <a href="https://wa.me/'+n+'">'+A.graphic('wa',19)+'</a>':'')+row('mail',v.email,'mailto:'+encodeURIComponent(v.email).replace('%40','@'))+'</table></div>':'';
 const instructions='Open the attachment to save this contact.',html=A.compact({title:'',kind:false,body:'<p>'+esc(start)+'</p>'+(note.trim()?'<p>'+esc(note.trim())+'</p>':'')+'<div style="background:white;border:1px solid #abc6ae;border-radius:12px;padding:18px 12px;margin:20px 0">'+table+'<tr><td style="padding-left:13px;border-left:3px solid #c69e26">'+top+details+'</td></tr></table></div>'+(file?'<p>'+A.graphic('metric239-4',16)+' '+esc(file)+'<br>'+instructions+'</p>':'')+'<p>'+esc(end)+'</p>'});
 return {html,file,photo,text:[start,note.trim(),v.name,role,v.phone,v.email,file,file&&instructions,end].filter(Boolean).join('\n')};
}
function email(v,note,signature,name,direct=false,opt={}){if(!direct)return shared(v,note,signature,opt).html;
 const A=typeof module==='object'&&module.exports?require('./email-appearance196'):root.MR4UEmail196;
 const initials=String(v.name||'').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
 const identity=[v.name&&'<strong class="name219" style="font:bold 23px Arial;color:#003e30">'+esc(v.name)+'</strong>',esc(v.company),esc(v.specialty)].filter(Boolean).join('<br>');
 const badge=initials?'<td width="82" style="padding-right:12px"><div style="width:68px;text-align:center;border-radius:50%;background:#d2efdf;color:#034b36;font:bold 24px/68px Arial">'+esc(initials)+'</div></td>':'';
 const top=identity?'<tr><td bgcolor="#eaf5f1" class="cell219" style="padding:18px 22px;border-radius:10px 10px 0 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'+badge+'<td style="font:16px/1.5 Arial;color:#44554e;word-break:break-word;'+(initials?'border-left:1px solid #adcbc0;padding-left:18px':'')+'">'+identity+'</td></tr></table></td></tr>':'';
 const n=number(v),wa=n?'<a href="https://wa.me/'+n+'" style="margin-left:8px;text-decoration:none" aria-label="WhatsApp">'+A.graphic('wa',24)+'</a>':'';
 function row(kind,label,value,url,extra=''){
  return '<tr><td class="cell219" style="padding:16px 20px;border-top:1px solid #dce6e1"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="36">'+A.graphic(kind,22)+'</td><td class="label219" width="88" style="font:16px Arial;color:#48504d">'+label+'</td><td style="font:16px/1.5 Arial;word-break:break-word"><a style="color:#004632;text-decoration:underline" href="'+esc(url)+'">'+esc(value)+'</a>'+extra+'</td></tr></table></td></tr>'
 }
 const card='<table role="presentation" class="contact219" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #c7d4cf;border-radius:11px;margin:22px 0;table-layout:fixed">'+top+(v.phone?row('phone','Phone',v.phone,'tel:'+String(v.phone).replace(/[^+0-9]/g,''),wa):'')+(v.email?row('mail','Email',v.email,'mailto:'+String(v.email).replace(/[\r\n?]/g,'')):'')+'</table>';
 const sign=String(signature||'').trim(),parts=sign.split('\n'),last=parts.pop();
 const end=sign?'<p style="margin:18px 0 0">'+(parts.length?esc(parts.join('\n'))+'<br>':'')+'<strong style="color:#003f30">'+esc(last)+'</strong></p>':'';
 if(direct&&sign){
  let text=note.trimEnd();
  if(text.endsWith('\n'+sign))text=text.slice(0,-sign.length).trimEnd();
  if(/^(?:kind regards|best wishes|best regards|warm regards|regards|met vriendelijke groeten?|vriendelijke groeten|cordialement|bien cordialement)\b/i.test(sign))text=text.replace(/\n\s*(?:kind regards|best wishes|best regards|warm regards|regards|met vriendelijke groeten?|vriendelijke groeten|cordialement|bien cordialement)[,! ]*$/i,'');
  note=text
 }
 const msg=note.trim()?'<p style="margin:0 0 16px">'+esc(note.trim())+'</p>':'';
 return A.frame({title:direct?'':'Contact details',kind:false,footer:'',body:(direct?'':'<p style="margin:0 0 14px">'+esc(hello(name))+'</p>')+msg+(direct?'':card+'<p>Please feel free to get in touch if you have any questions.</p>')+end})
}
const api={shared,fields,card,values,whatsapp,email};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ContactCard217=api;
})(globalThis);

;(function(root){
'use strict';
const types={pdf:'application/pdf',vcf:'text/vcard',png:'image/png'};
function data(v){
 const [name,company,specialty,phone,email]=['name','company','specialty','phone','email'].map(k=>String(v[k]||'').replace(/[\x00-\x1f]/g,' ').trim());
 const digits=phone.replace(/\D/g,'').replace(/^00/,'').replace(/^0/,'32');
 const wa=v.wa&&/^[1-9]\d{6,14}$/.test(digits)?'https://wa.me/'+digits:'';
 const text=[name,company,specialty,phone,email].filter(Boolean).join('\n');
 const filename=(name||company||'Contact').replace(/[<>:"/\\|?*]/g,'-').slice(0,120).replace(/[. ]+$/,'')||'Contact';
 return {name,company,specialty,phone,email,wa,text,filename}
}
function vcf(d){
 const esc=s=>s.replace(/[\\;,]/g,'\\$&'),fn=d.name||d.company||d.email||d.phone||d.specialty;
 const fold=s=>{let n=0,out='';for(const ch of s){let len=new TextEncoder().encode(ch).length;if(n+len>75){out+='\r\n ';n=1}n+=len;out+=ch}return out};
 return ['BEGIN:VCARD','VERSION:3.0','FN:'+esc(fn),'N:'+esc(d.name)+';;;;',d.company&&'ORG:'+esc(d.company),d.specialty&&'TITLE:'+esc(d.specialty),d.phone&&'TEL;TYPE=VOICE:'+esc(d.phone),d.email&&'EMAIL;TYPE=INTERNET:'+esc(d.email),d.wa&&'URL:'+d.wa,'END:VCARD'].filter(Boolean).map(fold).join('\r\n')+'\r\n'
}
const green='#003e31',ink='#162820',line='#dce7e2';
function layout(d,measure){
 const ops=[],rect=(x,y,w,h,c)=>ops.push({x,y,w,h,c}),img=(key,x,y,w,url)=>ops.push({key,x,y,w,url});
 function text(str,x,y,size,bold,c=ink,url){ops.push({str,x,y,size,bold,c,url,w:measure(str,size,bold)})}
 function wrap(s,w,size,b){
  let result=[],row='';
  for(const ch of s){if(row&&measure(row+ch,size,b)>w){const i=row.lastIndexOf(' ');if(i>0&&ch!==' '){result.push(row.slice(0,i));row=row.slice(i+1)}else{result.push(row);row=''}}row+=ch;if(row===' ')row=''}
  if(row)result.push(row);return result
 }
 rect(0,0,420,76,green);img('logo',25,11,54);rect(95,17,1,42,'#c2e2d5');text('ManageRent4U',114,47,26,true,'#ffffff');
 let y=76;
 if(d.name||d.company||d.specialty){
  const x=d.name?139:24;let lines=[];
  for(const [s,size,b] of [[d.name,23,true],[d.company,18,false],[d.specialty,17,false]])for(const t of wrap(s,399-x,size,b))lines.push({t,size,b});
  const space=lines.reduce((n,l)=>n+l.size+8,0),height=Math.max(114,space+30),mid=y+height/2;
  if(d.name){ops.push({circle:true,x:61,y:mid,c:'#daf4e7'});rect(117,mid-38,1,76,'#92b8aa');
   const initials=d.name.split(/\s+/).slice(0,2).map(t=>Array.from(t)[0]).join('').toUpperCase();
   text(initials,61-measure(initials,26,true)/2,mid+9,26,true,green)}
  let top=y+(height-space)/2;
  for(const {t,size,b} of lines){text(t,x,top+size,size,b,b?green:ink);top+=size+8}y+=height
 }
 for(const [s,url,key] of [[d.phone,'tel:'+d.phone.replace(/[^+\d]/g,''),'phone'],[d.email,'mailto:'+d.email,'mail']]){
  if(!s)continue;
  rect(21,y,378,1,line);const wa=key==='phone'&&d.wa;
  let size=19;while(size>13&&measure(s,size,false)>(wa?274:310))size--;
  const rows=wrap(s,wa?274:310,size,false);
  img(key,23,y+14,23,url);
  for(const row of rows){text(row,60,y+32,size,false,green,url);const w=measure(row,size,false);rect(60,y+35,w,1,green);y+=25}
  if(wa)img('wa',70+measure(rows.at(-1),size,false),y-13,28,wa);
  y+=26
 }
 return {ops,height:y+5}
}
const files={logo:'assets/workspace-brand210.png',wa:'assets/contact-whatsapp197.png',
 phone:'data:image/png;base64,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',mail:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFwAAABcCAYAAADj79JYAAAACXBIWXMAAAsTAAALEwEAmpwYAAACoklEQVR4nO2dv2oUURSHjyBBtE4RgoIpLSQ452y28jZu7mFjmy5dxCcI+Aq+gp2dDyFYCRamEN9AiIVgLSJC5O76h8XAzt2ZOffP/D645V12P85+c1mWGSIAAAAAAAAAAABUxdF0l454D4t7cDDdXS/c8ztSucSS7g6CSwgXu2GCcLH95kK4QDjVfL3AhEuBwr18J+VzLD5furCYcC8v6PjeFo0V566T5+e2SfHylnyzQ2ND97dJ+U2ahnu+oHlzQGNh3hwsPnPSi2bomJcnVDvKJ+T5Wz6nlFq77lr22lx4jV3XiF4nEb5cn0knUyod3zwglU+dXPQg/HXrruvklEpFJ6drz9htnHQW/qi5Q8pPSeVHlV13Eb32/JNUni2dDCk8MJeHpPylqq5rTK/5Kx02s8U+E+GBQ75Nnt9X0XUf02v+QLPJ3b97zYQHnLtBnl8WfV7XiPO1l1c0u39rZb+p8H9vuryuuw16TXTtv9dJIry0ruuGvb6KZMJL6brv0OvshOfede3Y6yyF59h111OvsxaeS9e1x15nLzx1133PvS5CeKqu6wC9Lka4ZdfdgL0uTvjQXR+610UKH6rrFr0uVnjfXbfqddHC++i6da+rEL5p11P0uhrhgdDU0NZ203rR/v8hPfa6KuGxXU/R6+qE/0H57HdzNxQd9vIZWVCF8NiuW/W6auGxXbfodfXCY7pu0etRCF93Xh/qfE1jF35l1417PTrhK7/DJOj1KIUHHjc3FysHRiE8JyDcGAg3BsKNgXBjINwYCDcGwo2BcGMg3BgINwbCjYFwYyDcGAg3BsKNgXBjILwm4V4+4vZ5vHoLwYWToYRjXUY5gHCxHRoIFwinmjOFCRcIJx37hOOhG3u2D90AAAAAAAAAAAAAlcMvVDRcyFeCpWIAAAAASUVORK5CYII='};
const assets={};
function load(k){return assets[k]??=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{delete assets[k];no(Error('Could not load the card graphic.'))};i.src=files[k]})}
let fonts;
async function canvas(d){
 if(typeof FontFace!=='undefined')await (fonts??=Promise.all(['Regular','Bold'].map(async k=>{let f=new FontFace('Card223','url(data:font/ttf;base64,'+MR4U_STATEMENT_FONTS[k]+')',{weight:k==='Bold'?'700':'400'});document.fonts.add(await f.load())})));
 const el=document.createElement('canvas'),ctx=el.getContext('2d'),font=(s,b)=>(b?'700 ':'400 ')+s+'px Card223, "Open Sans", sans-serif';
 const {ops,height}=layout(d,(t,s,b)=>{ctx.font=font(s,b);return ctx.measureText(t).width});
 el.width=1260;el.height=height*3;ctx.scale(3,3);ctx.fillStyle='#fff';ctx.fillRect(0,0,420,height);
 const imgs={};await Promise.all([...new Set(ops.map(o=>o.key).filter(Boolean))].map(async k=>imgs[k]=await load(k)));
 for(const o of ops){const {x,y,w,c}=o;ctx.fillStyle=c||ink;
 if(o.str){ctx.font=font(o.size,o.bold);ctx.fillText(o.str,x,y)}
 else if(o.circle){ctx.beginPath();ctx.arc(x,y,37,0,2*Math.PI);ctx.fill()}
 else if(o.key)ctx.drawImage(imgs[o.key],x,y,w,w);
 else ctx.fillRect(x,y,w,o.h)}
 return el
}
async function pdf(d){
 const {PDFDocument,PDFName,PDFString,rgb}=PDFLib,doc=await PDFDocument.create();doc.registerFontkit(fontkit);
 const [r,b]=await Promise.all(['Regular','Bold'].map(k=>doc.embedFont(MR4U_STATEMENT_FONTS[k],{subset:true})));
 const {ops,height}=layout(d,(t,s,bold)=>(bold?b:r).widthOfTextAtSize(t,s)),page=doc.addPage([420,height]),images={},links=[];
 const color=c=>rgb(...c.slice(1).match(/../g).map(t=>parseInt(t,16)/255));
 for(const o of ops){
  const {x,w,c,url}=o,y=height-o.y;
  if(o.str)page.drawText(o.str,{x,y,font:o.bold?b:r,size:o.size,color:color(c)});
  else if(o.key){const src=files[o.key];images[o.key]??=await doc.embedPng(src.startsWith('data:')?src:await (await fetch(src,{cache:'force-cache'})).arrayBuffer());page.drawImage(images[o.key],{x,y:y-w,width:w,height:w})}
  else if(o.circle)page.drawCircle({x,y,size:37,color:color(c)});
  else page.drawRectangle({x,y:y-o.h,width:w,height:o.h,color:color(c)});
  if(url)links.push(doc.context.register(doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[x,y-(o.key?w:5),x+w,y+(o.size||0)],Border:[0,0,0],A:{Type:'Action',S:'URI',URI:PDFString.of(encodeURI(url).replace(/\(/g,'%28').replace(/\)/g,'%29'))}})))
 }
 page.node.set(PDFName.of('Annots'),doc.context.obj(links));return doc.save()
}
function supported(k){
 const cb=navigator.clipboard;
 if(k==='text')return !!cb?.writeText;
 return !!(cb?.write&&root.ClipboardItem&&(ClipboardItem.supports?ClipboardItem.supports(types[k]):k==='png'))
}
async function blob(d,k,el){
 if(k==='png')return new Promise((ok,no)=>el.toBlob(b=>b?ok(b):no(Error('Image export failed.')),'image/png'));
 return new Blob([k==='pdf'?await pdf(d):vcf(d)],{type:types[k]})
}
async function copy(d,k,el){
 if(!supported(k))throw Error('Clipboard format unavailable. Use Download.');
 if(k==='text')return navigator.clipboard.writeText(d.text);
 return navigator.clipboard.write([new ClipboardItem({[types[k]]:blob(d,k,el)})])
}
async function download(d,k,el){
 const a=document.createElement('a');a.download=d.filename+'.'+k;a.href=URL.createObjectURL(await blob(d,k,el));
 document.body.appendChild(a);try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
}
const api={data,vcf,pdf,canvas,supported,copy,download};
if(typeof module==='object'&&module.exports){module.exports.Export223=api;return}
const h=React.createElement;
function icon(k){
 const paths={copy:'M8 8h12v13H8z M4 16H3V3h12v2',done:'M4 12l5 5L20 6',download:'M12 3v13m-6-6 6 6 6-6M4 19v2h16v-2',pdf:'M5 2h9l5 5v15H5z M14 2v6h5',vcf:'M2 4h20v16H2z M6 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0M5 16q3-5 6 0M14 8h5m-5 4h5m-5 4h5',png:'M2 3h20v18H2z M2 18l7-7 6 6 3-3 4 4M15 8h1',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3'};
 return h('svg',{width:k==='lock'?16:22,height:k==='lock'?16:22,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:2,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:paths[k]}))
}
function Panel({details,checks}){
 const d=data(details),key=JSON.stringify(d),[rendered,set]=React.useState(null),[err,error]=React.useState(''),[marks,mark]=React.useState({}),host=React.useRef(),timers=React.useRef({});
 const el=rendered?.key===key?rendered.el:null;
 React.useEffect(()=>{let live=true;error('');mark({});host.current.replaceChildren();
 if(d.text)canvas(d).then(el=>{if(live){host.current.replaceChildren(el);set({key,el})}}).catch(e=>live&&error(e.message));
 return ()=>{live=false;Object.values(timers.current).forEach(clearTimeout)}},[key]);
 const control=(k,id,save=false)=>{
 const bad=!save&&!supported(k),disabled=bad||!d.text||k==='png'&&!el;
 const title=bad?'This browser cannot copy '+k.toUpperCase()+' directly. Use Download or select the text.':!d.text?'Select contact details':(save?'Download ':'Copy ')+({png:'PNG image',text:'contact text',pdf:'PDF card',vcf:'vCard file'}[k]);
 return h('span',{title,className:'cx-control'},h('button',{disabled,type:'button','aria-label':title,'data-ok':!!marks[id],onClick:async()=>{
 error('');try{if(save)return await download(d,k,el);await copy(d,k,el);if(host.current!==null){mark(m=>({...m,[id]:true}));clearTimeout(timers.current[id]);timers.current[id]=setTimeout(()=>mark(m=>({...m,[id]:false})),2000)}}
 catch(e){error(save?'Download failed. '+e.message:'Clipboard access failed. Use Download or select the text manually.')}
 }},icon(save?'download':marks[id]?'done':'copy')))
 };
 const box=(cls,...kids)=>h('div',{className:cls},...kids),title=s=>h('h3',null,s);
 return box('cx-grid',box('cx-left',title('Include contact details'),box('cx-options',...checks),box('cx-note',icon('lock'),'Private notes are never included.'),title('Download'),
 box('cx-options',...[['pdf','PDF card','Selectable text and clickable links'],['vcf','vCard (.vcf)','Save to an address book'],['png','PNG image','Picture only']].map(([k,a,b])=>box('cx-row',icon(k),box('cx-info',h('b',null,a),h('small',null,b)),control(k,k),control(k,'save'+k,true)))),
 (!supported('pdf')||!supported('vcf'))&&box('cx-note','For disabled copy icons, use Download.'),err&&h('div',{role:'alert',style:{color:'#952710'}},err)),
 box('cx-right',title('Card preview'),box('cx-preview',h('div',{ref:host,'aria-label':d.text}),!d.text&&'Choose at least one field.',control('png','card')),title('Text to copy'),box('cx-text',d.text,control('text','text'))))
}
root.Export223={Panel,icon}
})(globalThis);
