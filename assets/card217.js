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
function email(v,note,signature,name,direct=false){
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
const api={fields,card,values,whatsapp,email};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ContactCard217=api;
})(globalThis);
