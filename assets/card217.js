(function(root){
'use strict';
const fields=[['name','Name'],['company','Company'],['specialty','Trade or specialty'],['phone','Phone'],['email','Email'],['wa','WhatsApp available']];
function values(p){
 return Object.fromEntries(fields.map(([k])=>[k,k==='wa'?(p.phone&&p.whatsapp_enabled201!==false?'WhatsApp available':''):String(p[k]||'').trim()]).filter(([,v])=>v))
}
function card(p,keys){
 const all=values(p);
 return Object.fromEntries(Object.entries(all).filter(([k])=>keys.includes(k)))
}
function whatsapp(v,note){
 return ['🏠 *ManageRent4U | Contact details*',note.trim(),[v.name&&'*'+v.name+'*',v.company,v.specialty].filter(Boolean).join('\n'),[v.phone&&'📞 *Phone:* '+v.phone,v.email&&'✉︎ *Email:* '+v.email,v.wa&&'🟢 '+v.wa].filter(Boolean).join('\n')].filter(Boolean).join('\n\n')
}
const esc=s=>String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/\r?\n/g,'<br>');
function email(v,note,signature){
 const sig=String(signature||'').trim()||'ManageRent4U',sign=/^(kind regards|regards|best regards|warm regards|met vriendelijke groet|vriendelijke groeten|cordialement)\b/i.test(sig)?sig:'Kind regards,\n'+sig;
 const initials=String(v.name||'').trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
 const identity=[v.name&&'<strong style="font-size:18px">'+esc(v.name)+'</strong>',esc(v.company),esc(v.specialty)].filter(Boolean).join('<br>');
 const line=(ic,value)=>'<tr><td width="31" style="padding:3px 0;color:#005c42">'+ic+'</td><td style="padding:3px 0;word-break:break-word">'+esc(value)+'</td></tr>';
 const contact=(identity?'<table role="presentation" width="100%" style="margin-bottom:10px"><tr>'+(initials?'<td width="65"><div style="background:#dff1e7;color:#005b40;border-radius:50%;line-height:52px;width:52px;font-size:20px;font-weight:bold;text-align:center">'+esc(initials)+'</div></td>':'')+'<td>'+identity+'</td></tr></table>':'')+'<table role="presentation" width="100%">'+[v.phone&&line('☎︎',v.phone),v.email&&line('✉︎',v.email),v.wa&&line('<img src="https://www.managerent4u.com/assets/contact-whatsapp197.png" width="19" height="19" alt="">',v.wa)].filter(Boolean).join('')+'</table>';
 return '<!doctype html><html><body style="margin:0;background:white"><div style="max-width:600px;margin:auto;font:15px/1.35 Arial,sans-serif;overflow-wrap:anywhere;color:#11242c"><div style="padding:12px 17px;background:#003e30;color:white;font-size:19px;font-weight:bold"><img src="https://www.managerent4u.com/assets/workspace-brand210.png" alt="" width="30" height="30" style="vertical-align:middle"> &nbsp;ManageRent4U</div><div style="padding:13px">Hello,'+(note.trim()?'<p>'+esc(note.trim())+'</p>':'')+'<div style="padding:13px;margin:11px 0;background:#f2f7f5;border:1px solid #dde8e2;border-radius:12px">'+contact+'</div><p>If you have any questions, feel free to get in touch.</p>'+esc(sign).replace(/([^>]+)$/,'<strong>$1</strong>')+'</div></div></body></html>'
}
const api={fields,card,values,whatsapp,email};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ContactCard217=api;
})(globalThis);
