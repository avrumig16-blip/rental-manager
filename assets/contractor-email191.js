(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f();else r.MR4UContractorEmail191=f()})(typeof window==='object'?window:globalThis,function(){'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function phone(v,country=''){let n=String(v||'').trim().replace(/[\s()./-]/g,'');if(n.startsWith('00'))n='+'+n.slice(2);if(/^0\d{8,9}$/.test(n)&&/^(BE|Belgium|Belgique|België|Belgium)$/i.test(country))n='+32'+n.slice(1);return /^\+[1-9]\d{6,14}$/.test(n)?{tel:'tel:'+n,whatsapp:'https://wa.me/'+n.slice(1)}:{}}
function directions(address){return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(String(address||'').trim())}
function links(s){const nav=encodeURIComponent(s.navigation_address||s.address||'');return {directions:directions(s.navigation_address||s.address),maps:'https://www.google.com/maps/dir/?api=1&destination='+nav,waze:'https://www.waze.com/ul?q='+nav+'&navigate=yes',...phone(s.contact_phone??s.tenant_phone,s.country),...s.contact_whatsapp201===false?{whatsapp:undefined}:{}}}
function normalizeTerms(v){if(v==null)return {};if(typeof v!=='object'||Array.isArray(v))throw Error('Enter valid viewing terms');const out={};for(const k of ['rent','deposit']){const raw=v[k];if(raw==null||raw==='')continue;const n=Number(raw);if(typeof raw==='boolean'||!Number.isFinite(n)||n<0||n>100000000||Math.abs(n*100-Math.round(n*100))>0.00001)throw Error('Enter a valid '+k+' amount with up to two decimals');out[k]=Math.round(n*100)/100;}for(const k of ['utilities','other']){if(v[k]==null)continue;if(typeof v[k]!=='string'||v[k].length>2000)throw Error('Keep viewing terms within 2,000 characters');if(v[k].trim())out[k]=v[k].trim();}return out;}
function termsRows(s){if(s.job_type197!=='viewing')return [];const v=normalizeTerms(s.viewing_terms198),money=n=>new Intl.NumberFormat('en-BE',{style:'currency',currency:'EUR'}).format(n);return [...v.rent!=null?[['Monthly rent',money(v.rent)]]:[],...v.deposit!=null?[['Deposit',money(v.deposit)]]:[],...v.utilities?[['Utilities',v.utilities]]:[],...v.other?[['Other agreed terms',v.other]]:[]];}
// Only approved recipient fields belong here. Never render the internal contact/billing object.
function repairUnit(unit,guest,plan={}){
 return [...new Set([unit,guest&&plan?.unit?'Unit '+plan.unit:'',plan?.floor?'Floor '+plan.floor:'',plan?.room].filter(v=>v&&v!=='Communal / whole property').flatMap(v=>String(v).split(' · ')))].join(' · ');
}
function repairEmail(s){
 const clean=x=>String(x??'').trim(), line=x=>esc(clean(x)).replace(/\r?\n/g,'<br>');
 const root=/^https:\/\//.test(s.navigation_icons_url||'')?s.navigation_icons_url:
   /^https?:\/\//.test(s.logo_url||'')?s.logo_url.replace(/[^/]+$/,''):'/assets/';
 const image=(file,w,alt='')=>'<img src="'+esc(root+file)+'" width="'+w+'" alt="'+esc(alt)+'" style="border:0;vertical-align:middle">';
 const paragraph=x=>x?'<p style="margin:0 0 12px">'+line(x)+'</p>':'';
 const title=clean(s.title)||clean(s.subject);
 const ref=clean(s.reference),label=s.quote236?'Quotation request':'Repair request';
 const greeting=clean(s.greeting227)||'Hello '+(clean(s.contractor_name).split(/\s+/)[0]||'there')+',';
 const copy=[...new Set([s.guard227,s.message,s.instructions222].map(clean).filter(Boolean))];
 const sign=clean(s.signature).replace(/(?:^|\r?\n)\s*ManageRent4U\s*$/i,'').trim();
 const text=[[label,ref].filter(Boolean).join(' / '),title,greeting,...copy];
 const photos=(s.files||[]).filter(f=>f.inline);
 let gallery='';
 for(let i=0;i<photos.length;i+=2){
  const pair=photos.slice(i,i+2),width=pair.length===2?288:584;
  gallery+='<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:8px"><tr>'+pair.map((f,k)=>
    '<td valign="top" width="'+(100/pair.length)+'%" style="padding:'+(pair.length===1?'0':k?'0 0 0 3px':'0 3px 0 0')+'"><img src="cid:'+esc(f.inline)+'" alt="'+esc(f.caption||'Repair photo')+'" width="'+width+'" style="width:100%;height:auto;display:block">'+(f.caption?'<small>'+line(f.caption)+'</small>':'')+'</td>').join('')+'</tr></table>';
  for(const f of pair)if(f.caption)text.push(clean(f.caption));
 }
 let rows='';
 function row(icon,name,content,plain){
  if(!content)return;
  rows+='<tr><td width="54" style="padding:12px 0;border-bottom:1px solid #bad6ca">'+image('repair236-'+icon+'.png',36)+'</td><td style="font:16px/1.4 Arial,sans-serif;padding:12px 0;border-bottom:1px solid #bad6ca"><div style="font-weight:'+(icon==='visit'?400:700)+'">'+name+'</div>'+content+'</td></tr>';
  text.push(name+'\n'+plain);
 }
 if(s.visit_start&&/T\d\d:\d\d/.test(s.visit_start)&&Number.isFinite(Date.parse(s.visit_start))){
  const date=new Date(s.visit_start),zone={timeZone:'Europe/Brussels'};
  const time=date.toLocaleDateString('en-GB',{...zone,dateStyle:'full'}).replace(',','')+' · '+date.toLocaleTimeString('en-GB',{...zone,timeStyle:'short'});
  row('visit','Proposed visit','<strong>'+esc(time)+'</strong>',time);
 }
 const address=clean(s.navigation_address||s.address),unit=s.unit==='Communal / whole property'?'':clean(s.unit);
 const location=address?'<a style="color:#006331;font-weight:bold" href="'+esc(directions(address))+'">'+line(address)+'</a>':'';
 row('property','Property',[location,line(unit)].filter(Boolean).join('<br>'),[address,unit].filter(Boolean).join('\n'));
 const name=s.share_contact?clean(s.contact_name??s.tenant_name):'';
 const number=s.share_contact?clean(s.contact_phone??s.tenant_phone):'';
 const contact=phone(number,s.country||'BE'),note=clean(s.access);
 const tel=contact.tel?'<a style="color:#121915;text-decoration:none" href="'+esc(contact.tel)+'">'+esc(number)+'</a>':esc(number);
 const wa=contact.whatsapp&&s.contact_whatsapp201===true?'&nbsp;<a href="'+esc(contact.whatsapp)+'">'+image('contact-whatsapp197.png',21,'WhatsApp')+'</a>':'';
 const details=[line(name),tel+wa].filter(Boolean).join(' &nbsp; ');
 row('access','Access',[details?'<strong>'+details+'</strong>':'',line(note)].filter(Boolean).join('<br>'),[name,number,note].filter(Boolean).join('\n'));
 text.push(sign);
 const html='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>'+
 '<body style="background:#ffffff;margin:0"><table width="100%" role="presentation" cellspacing="0" cellpadding="0" bgcolor="#ffffff"><tr><td align="center" bgcolor="#ffffff" style="padding:10px 15px 32px">'+
 '<table width="100%" role="presentation" cellspacing="0" cellpadding="0" style="max-width:584px;background:#ffffff"><tr><td align="center" style="border-bottom:2px solid #076335;padding-bottom:12px">'+
 '<img src="'+esc(root+'repair236-logo.png')+'" width="234" style="display:block;width:100%;max-width:234px;height:auto" alt="ManageRent4U"></td></tr>'+
 '<tr><td align="center" style="padding:13px 0 10px;font:bold 16px Arial;color:#087750;letter-spacing:1px">'+esc(label.toUpperCase())+(ref?' &nbsp; / &nbsp; '+esc(ref):'')+'</td></tr>'+
 '<tr><td align="left" style="font:17px/1.42 Arial,sans-serif;color:#101813;overflow-wrap:anywhere;border-bottom:2px solid #076335;padding:0 0 6px">'+
 (title?'<h1 style="margin:0 0 12px;font:bold 34px/1.15 Arial;color:#003f1d">'+line(title)+'</h1>':'')+
 paragraph(greeting)+copy.map(paragraph).join('')+gallery+
 (rows?'<table width="100%" cellspacing="0" cellpadding="0" role="presentation" style="margin-bottom:14px">'+rows+'</table>':'')+
 paragraph(sign)+'</td></tr></table></td></tr></table></body></html>';
 return {html,text:text.filter(Boolean).join('\n\n'),links:address?{directions:directions(address)}:{}};
}
function render(s){
 if(s.job_type197==='repair'&&!s.forward201&&!s.wa236)return repairEmail(s);
 const l=links(s),contactName=s.contact_name??s.tenant_name,contactPhone=s.contact_phone??s.tenant_phone,custom=s.contact_source==='other',btn=(label,url)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'" style="display:inline-block;border:1px solid #007757;border-radius:6px;padding:12px 18px;margin:5px 8px 5px 0;color:#00513d;text-decoration:none;font-weight:bold;font-size:14px">'+label+'</a>',paragraph=v=>esc(v).replace(/\n/g,'<br>');
 if(s.forward201){const appearance=typeof module==='object'&&module.exports?require('./email-appearance196'):globalThis.MR4UEmail196;return {html:appearance.frame({title:s.subject||'Forwarded message',style:s.email_style196==='A'?'A':'B',body:'<div style="white-space:normal">'+paragraph(s.message)+'</div>'+(s.signature?'<p>'+paragraph(s.signature)+'</p>':'')}),text:[s.subject,s.message,s.signature].filter(Boolean).join('\n\n'),links:l}}
 const icon=(name,file,url,caption='')=>{const base=/^https:\/\//.test(s.navigation_icons_url||'')?s.navigation_icons_url:/^https:\/\//.test(s.logo_url||'')?s.logo_url.replace(/[^/]*$/,''):'assets/';return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(name)+'" title="'+esc(name)+'" style="display:inline-block;padding:7px 10px;border:1px solid #d4dfd8;border-radius:6px;margin:5px 8px 5px 0;text-decoration:none;background:#fff;color:#23523d;font:600 13px/24px Arial;vertical-align:middle"><img src="'+esc(base+file)+'" width="24" height="24" alt="'+esc(name)+'" style="display:inline-block;vertical-align:middle;border:0">'+(caption?'<span style="vertical-align:middle;padding-left:8px">'+esc(caption)+'</span>':'')+'</a>'};
 const graphics=typeof module==='object'&&module.exports?require('./email-appearance196'):globalThis.MR4UEmail196;
 const contact=s.share_contact&&contactName?'<div style="border:1px solid #cbded5;background:#edf7f3;border-radius:8px;padding:16px;margin:14px 0"><div style="font-size:11px;letter-spacing:1px;color:#006348;font-weight:bold">'+(custom?'CONTACT FOR THIS VISIT':'TENANT CONTACT')+'</div><h3 style="margin:8px 0">'+esc(contactName)+'</h3>'+(contactPhone?graphics.graphic('phone',19)+' &nbsp;'+(l.tel?'<a style="color:#004632" href="'+esc(l.tel)+'">'+esc(contactPhone)+'</a>':esc(contactPhone))+(l.whatsapp?' &nbsp;<a title="WhatsApp" href="'+esc(l.whatsapp)+'">'+graphics.graphic('wa',22)+'</a>':''):'')+'</div>':'';
 const logo=/^https:\/\//.test(s.logo_url||'')||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/(?:UPLOAD-TO-GITHUB\/)?assets\/workspace-brand210\.png$/.test(s.logo_url||'')?'<img src="'+esc(s.logo_url)+'" width="40" height="40" alt="MR" style="vertical-align:middle;margin-right:12px;border:0">':'<span style="display:inline-block;border:2px solid white;border-radius:4px;padding:4px;margin-right:12px;font-size:13px;vertical-align:middle">MR</span>';
 const when=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toLocaleString('en-GB',{timeZone:'Europe/Brussels',dateStyle:'medium',timeStyle:'short'}):'';
 const time=s.visit_date213?new Date(s.visit_date213+'T00:00:00Z').toLocaleDateString('en-GB',{dateStyle:'medium',timeZone:'UTC'})+' · Time to confirm':when(s.visit_start)+(when(s.visit_end)?' – '+when(s.visit_end):'');
 const rows198=termsRows(s),terms198=rows198.length?'<h3 style="margin:14px 0 6px">Viewing terms</h3><table role="presentation" width="100%" cellspacing="0" style="border-collapse:collapse">'+rows198.map(([k,v])=>'<tr><td style="background:#f5f8f6;padding:7px 10px;border-bottom:1px solid #e0e7e2;vertical-align:top;width:38%">'+esc(k)+'</td><td style="padding:7px 10px;border-bottom:1px solid #e0e7e2;white-space:normal">'+paragraph(v)+'</td></tr>').join('')+'</table>':'';
 if(s.wizard227){
  const place=[s.navigation_address||s.address,s.unit].filter(Boolean).join(' · ');
  const when227=time?time+' (Brussels)':'';
  const parts=[s.greeting227,s.guard227,s.message,when227,place,...rows198.map(([k,v])=>k+': '+v),s.instructions222,s.share_contact&&contactName?[contactName,contactPhone,l.whatsapp].filter(Boolean).join('\n'):'',s.reference,s.signature];
  const para=t=>t?'<p style="margin:0 0 9px">'+paragraph(t)+'</p>':'';
  const photos=(s.files||[]).filter(f=>f.inline),originals=(s.files||[]).filter(f=>f.original);
  const gallery=photos.length?'<table role="presentation" width="100%" cellspacing="0" cellpadding="0">'+(photos.length%2?[[photos[0]],photos.slice(1)]:[photos.slice(0,2),photos.slice(2)]).filter(row=>row.length).map(row=>'<tr>'+row.map(f=>'<td colspan="'+(row.length===1?2:1)+'" width="'+(row.length===1?100:50)+'%" valign="top" style="padding:5px;font:14px/22px Arial"><img src="cid:'+esc(f.inline)+'" width="'+(row.length===1?540:265)+'" style="display:block;width:100%;height:auto;border-radius:6px" alt="'+esc(f.caption||f.file_name)+'">'+esc(f.caption)+'</td>').join('')+'</tr>').join('')+'</table>':'';
  const body=para(s.greeting227)+para(s.guard227)+para(s.message)+para(when227)+(place?'<p style="margin-bottom:10px">'+(s.navigation_address||s.address?'<a style="color:#00674d;font-weight:bold" href="'+esc(l.directions)+'">'+esc(place)+'</a>':esc(place))+'</p>':'')+rows198.map(([k,v])=>para(k+': '+v)).join('')+para(s.instructions222)+contact+gallery+para(s.reference)+(originals.length?para('Attachments · '+originals.map(x=>x.file_name).join(', ')):'')+para(s.signature);
  return {html:graphics.frame({title:s.subject,body,style:'B',kind:false}).replace(/#edf2f4/g,'#ffffff').replace('padding:30px 12px','padding:0'),text:parts.filter(Boolean).join('\n\n'),links:{}}
 }
 if(s.invitee221){
  const greeting='Hello '+s.contractor_name+',',place=[s.navigation_address||s.address,s.unit].filter(Boolean).join(' · '),when221=time?time+' (Brussels)':'';
  const body=(s.full225?'<p style="font-size:12px;color:#006348">Reference: '+esc(s.reference)+'</p>':'')+'<p>'+esc(greeting)+'</p><p>'+paragraph(s.message)+'</p>'+(s.instructions222?'<h3>Instructions</h3><p>'+paragraph(s.instructions222)+'</p>':'')+terms198+((place||when221)?'<div style="background:#edf7f3;border:1px solid #d7e9df;border-radius:10px;padding:5px 18px;margin:20px 0">'+(when221?'<p>'+graphics.graphic('visit',18)+' &nbsp;'+esc(when221)+'</p>':'')+(place?'<p>'+graphics.graphic('property',18)+' &nbsp;'+'<a style="color:#00684e" href="'+esc(l.directions)+'">'+esc(place)+'</a></p>':'')+'</div>':'')+(s.full225?contact:'')+(s.signature?'<p>'+paragraph(s.signature)+'</p>':'');
  return {html:graphics.frame({title:s.subject,style:'B',brand:'<div style="font:600 20px Arial;color:white;background:#004934;padding:14px 18px">'+logo+'ManageRent4U</div>',body}),text:s.full225?[greeting,s.message,s.instructions222,when221?'📅 *Visit time*\n'+when221:'',place?'📍 *Property*\n'+place:'',...rows198.map(([k,v])=>k+': '+v),s.share_contact&&contactName?['👤 *Contact for access*',contactName,contactPhone&&'📞 '+contactPhone,l.whatsapp].filter(Boolean).join('\n'):'','Reference: '+s.reference,s.signature].filter(Boolean).join('\n\n'):[greeting,s.message,s.instructions222,when221,place,...rows198.map(([k,v])=>k+': '+v),s.signature].filter(Boolean).join('\n\n'),links:{}}
 }
 const extra220=(typeof module==='object'&&module.exports?require('./job-billing220'):globalThis.JobBilling220);const content='<p style="font-size:11px;letter-spacing:1px;color:#007757;margin:0 0 8px">'+esc(({repair:'REPAIR FOLLOW-UP',viewing:'VIEWING FOLLOW-UP',inspection:'INSPECTION FOLLOW-UP',other:'VISIT FOLLOW-UP'})[s.job_type197]||'WORK FOLLOW-UP')+' · '+esc(s.reference)+'</p><p>Hello '+esc(s.contractor_name||'')+',</p><p>As discussed by phone, here are the agreed details:</p><p style="white-space:normal">'+paragraph(s.message)+'</p>'+(s.instructions222?'<h3>Instructions</h3><p>'+paragraph(s.instructions222)+'</p>':'')+terms198+(time?'<p>'+graphics.graphic('visit',19)+' &nbsp;<strong>Date &amp; time</strong> · '+esc(time)+' (Brussels)</p>':'')+((s.navigation_address||s.address)?'<div style="background:#eaf5ef;border-radius:8px;padding:10px 12px;margin-top:10px">'+graphics.graphic('property',19)+' &nbsp;<a target="_blank" rel="noopener noreferrer" href="'+esc(l.directions)+'" style="color:#145837;text-decoration:underline;font-size:15px;font-weight:bold">'+esc(s.navigation_address||s.address)+'</a>'+(s.unit?'<div>'+esc(s.unit)+'</div>':'')+'</div>':'')+contact+extra220.html(s.contacts220)+(s.access?'<h3 style="margin-bottom:6px">Access instructions</h3><p>'+paragraph(s.access)+'</p>':'')+((s.files||[]).length?'<p>'+graphics.graphic('document',19)+' &nbsp;<b>Attached:</b> '+s.files.map(f=>esc(f.file_name)).join(', ')+'</p>':'')+'<hr style="border:0;border-top:1px solid #dce6df;margin:14px 0"><p>Please reply directly to this email with any questions, photos or your findings.</p>'+(s.signature?'<p>'+paragraph(s.signature)+'</p>':'');
 const appearance=typeof module==='object'&&module.exports?require('./email-appearance196'):globalThis.MR4UEmail196,html=appearance.frame({title:s.job_type197==='viewing'&&s.title==='Viewing'?'Property viewing':s.title,subtitle:'',style:s.email_style196==='A'?'A':'B',brand:'<div style="font:600 20px Arial;color:#fff;background:#004934;padding:14px 18px;border-radius:8px 8px 0 0">'+logo+'ManageRent4U</div>',body:content});
 const text=[s.title,'Following our phone call','Hello '+s.contractor_name+',','As discussed by phone, here are the agreed details:',s.message,time?'Date & time: '+time+' (Brussels)':'',...rows198.map(([k,v])=>k+': '+v),s.navigation_address||s.address,s.unit,...(s.navigation_address||s.address?['Google Maps: '+l.maps,'Waze: '+l.waze]:[]),...s.share_contact&&contactName?[(custom?'Visit contact: ':'Tenant: ')+contactName,contactPhone,...l.tel?[(custom?'Call contact: ':'Call tenant: ')+l.tel,...l.whatsapp?[(custom?'WhatsApp contact: ':'WhatsApp tenant: ')+l.whatsapp]:[]]:[]]:[],extra220.plain(s.contacts220),s.access?'Access instructions: '+s.access:'','Please reply directly to this email with questions, photos or your findings.',s.signature].filter(Boolean).join('\n\n');return {html,text,links:l};
}return {repairUnit,render,phone,links,directions,esc,normalizeTerms,termsRows};});
