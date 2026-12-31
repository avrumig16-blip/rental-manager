/* Shared outgoing-email appearance. Selection is message metadata, never financial data. */
(function(root,f){if(typeof module==='object'&&module.exports)module.exports=f();else root.MR4UEmail196=f()})(typeof window==='undefined'?globalThis:window,function(){'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mark=/\n?__MR4U_APPEARANCE196:([AB]):([a-z0-9_]{0,40})__/g,formal=new Set(['rent_reminder','late_reminder','indexation','payment_details','formal_notice','monthly_owner_statement','repair_invoice','invoice']);
function suggest(kind){return formal.has(kind)?'A':'B'}
function read(body){const m=[...String(body||'').matchAll(mark)].at(-1);return m?{style:m[1],kind:m[2]}:null}
function strip(body){return String(body||'').replace(mark,'')}
function pack(body,style,kind=''){if(!['A','B'].includes(style))throw Error('Choose A · Formal or B · Friendly');if(!/^[a-z0-9_]{0,40}$/.test(kind))throw Error('Invalid message type');return strip(body)+'\n__MR4U_APPEARANCE196:'+style+':'+kind+'__'}
function resolve(m={}){const saved=read(m.body);if(saved)return saved.style;if(m.reminder_kind||/__MR4U_INDEXATION175:/.test(m.body||''))return 'A';if(m.kind)return suggest(m.kind);const s=String(m.subject||'').trim();return /^(?:annual rent indexation|rent indexation|annual rent adjustment|huurindexatie|jaarlijkse huurindexatie|indexation annuelle|indexation du loyer|your rent payment details|rent payment bank details|bankgegevens huur|uw huurbetalingsgegevens|coordonnées bancaires du loyer|rent reminder|outstanding rent reminder|late payment reminder|final reminder|huurherinnering|betalingsherinnering|rappel de loyer)(?:\b|\s|·|:)/i.test(s)?'A':'B'}
function bank(rows){return '<table class="mail196-bank" role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;border-left:2px solid #216344"><tr><td style="padding:0 0 0 20px">'+rows.map(([label,value,key])=>'<div style="margin:0 0 18px"><div style="font:11px/1.5 Arial,Helvetica,sans-serif;letter-spacing:1px;color:#67736d;margin-bottom:5px">'+esc(label)+'</div><div style="font-size:'+(key==='iban'?'21':'16')+'px;line-height:1.5;font-weight:'+(key==='iban'?'600':'400')+';color:'+(key==='iban'?'#155b3e':'#26382e')+';overflow-wrap:anywhere;word-break:break-word">'+esc(value)+'</div></div>').join('')+'</td></tr></table>'}
function bankLines(lines){const names={holder:/^(Account holder|Rekeninghouder|Titulaire du compte)\s*:\s*(.+)$/i,iban:/^(IBAN)\s*:\s*(.+)$/i,bic:/^(BIC(?:\s*\/\s*SWIFT)?|SWIFT)\s*:\s*(.+)$/i,reference:/^(Payment reference|Reference|Mededeling|Betalingsmededeling|Communication(?: de paiement)?)\s*:\s*(.+)$/i},out=[];for(const line of lines){if(/^(BIC(?:\s*\/\s*SWIFT)?|SWIFT)\s*:\s*$/i.test(line))continue;let found=false;for(const [key,re]of Object.entries(names)){const m=line.match(re);if(m){out.push([m[1],m[2],key]);found=true;break}}if(!found)return null}return out.length>=3&&['holder','iban','reference'].every(k=>out.filter(r=>r[2]===k).length===1)&&new Set(out.map(r=>r[2])).size===out.length?out:null}
const base='https://www.managerent4u.com/assets/';
function graphic(kind,size=22){
 const file=({phone:'contact-call197',wa:'contact-whatsapp197',brand:'workspace-brand210'})[kind]||'mail219-'+kind;
 return '<img src="'+base+file+'.png" width="'+size+'" height="'+size+'" alt="'+(kind==='wa'?'WhatsApp':'')+'" style="border:0;vertical-align:middle;display:inline-block">'
}
function header(){
 return '<div align="center" style="text-align:center;background:#fff;padding:0 0 16px;border-bottom:2px solid #076335"><img src="'+base+'repair236-logo.png" alt="ManageRent4U" width="234" style="display:block;margin:0 auto;width:100%;max-width:234px;height:auto;border:0"></div>'
}
function endRule(){return '<div aria-hidden="true" style="margin:20px 0 0;border-top:2px solid #076335;height:1px;line-height:1px;font-size:1px;background:#fff">&nbsp;</div>'}
function frame({title='',subtitle='',body='',style='B',tick=false,receipt205=false,footer='Questions? Reply directly to this email.',kind}={}){
 style=style==='A'?'A':'B';
 const font=style==='A'?"Georgia,'Times New Roman',serif":'Arial,Helvetica,sans-serif';
 const icon=kind===false||kind==='rent239'?'':kind||(tick?'check':receipt205?'':/viewing|visit|repair|inspection|appointment|afspraak|rendez-vous/i.test(title)?'visit':/statement|document|contract|lease|overzicht|bail|relevé/i.test(title)?'document':/payment|rent|invoice|indexation|huur|loyer|betaling|paiement/i.test(title)?'payment':'');
 const content=String(body).replace(/&#10003;/g,graphic('check',28));
 return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><style>body{margin:0}p{margin:0 0 16px}.mr-mail-table{border-collapse:separate;border-spacing:0;width:100%}.mr-mail-table th{background:#f4f6f5;color:#66756c;text-align:left;font-size:12px;padding:10px 12px}.mr-mail-table td{padding:12px;border-bottom:1px solid #e2e8e4;font-size:14px;vertical-align:top}.mr-mail-table td:last-child{text-align:right}@media(max-width:600px){.mail196-outer{padding:8px!important}.mail196-head{padding:0 16px!important}.mail196-content{padding:21px 16px!important}.mail196-title{font-size:25px!important}.mr-mail-metrics td{padding:12px 6px!important}.mr-mail-metric{font-size:18px!important;white-space:normal!important}.mr-mail-table td,.mr-mail-table th{font-size:12px!important;padding:9px 6px!important}.mr-mail-summary td{padding:9px!important}.m89-month-cell{padding:10px 4px!important;font-size:11px!important}.mail196-bank td{padding-left:14px!important}.receipt205-amount{font-size:23px!important;padding-left:8px!important}.receipt205-icon{width:38px!important;padding-left:10px!important}.receipt205-label{padding:12px 7px!important}.receipt205-label strong{font-size:16px!important}}.contact219 a{word-break:break-word}@media(max-width:480px){.label219{display:none!important}.cell219{padding:12px 8px!important}.name219{font-size:19px!important}}</style></head>
<body data-email-style="${style}" style="margin:0;background:#ffffff;color:#1a2926;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" bgcolor="#ffffff" style="background-color:#ffffff" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="#ffffff" class="mail196-outer" style="padding:30px 12px">
<!--[if mso]><table role="presentation" width="620"><tr><td><![endif]-->
<table role="presentation" width="100%" bgcolor="#ffffff" cellpadding="0" cellspacing="0" style="max-width:620px;width:100%;margin:auto;table-layout:fixed;text-align:left">
<tr><td class="mail196-head" bgcolor="#ffffff" style="padding:0 32px">${header()}</td></tr>
<tr><td class="mail196-content" style="padding:28px 32px;font-family:${font};font-size:16px;line-height:1.56;color:#1c2825;overflow-wrap:anywhere;word-wrap:break-word">
${title?'<h1 class="mail196-title" style="color:#003f30;font:bold 30px/1.2 Arial,Helvetica,sans-serif;margin:0 0 '+(subtitle?'6':'22')+'px">'+(icon?graphic(icon,27)+'&nbsp; ':'')+esc(title)+'</h1>':''}
${subtitle?'<p style="font:14px/1.6 Arial;color:#54695f;margin:0 0 22px">'+esc(subtitle)+'</p>':''}${content}
<!--end239-->${endRule()}
</td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr></table></body></html>`
}
function compact({title,style='B',body}){
 const font=style==='A'?'Georgia,serif':'Arial,sans-serif';
 return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><style>body{margin:0}table{max-width:100%}td,a{word-wrap:break-word;overflow-wrap:anywhere}@media(max-width:600px){.mail196-title{font-size:25px!important}.compact243{padding:10px 12px!important}}</style></head>
<body data-email-style="${style}" bgcolor="#ffffff" style="background:#ffffff;color:#1c2825;margin:0"><!--[if mso]><table width="620" align="center"><tr><td><![endif]--><div class="compact243" style="max-width:556px;margin:0 auto;padding:20px 14px;background:#ffffff;font:16px/1.45 ${font};overflow-wrap:anywhere">${header()}<div style="padding-top:22px">${title?'<h1 class="mail196-title" style="font:bold 28px/1.2 Arial,sans-serif;margin:0 0 8px;color:#003f30">'+esc(title)+'</h1>':''}${body}</div>${endRule()}</div><!--[if mso]></td></tr></table><![endif]--></body></html>`
}
return {compact,graphic,header,endRule,suggest,read,strip,pack,resolve,bank,bankLines,frame,esc};});
