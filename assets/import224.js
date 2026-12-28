(function(root){
'use strict';
const fields=['name','company','phone','email','specialty','address224','roles','building_ids','whatsapp_enabled201'];
const clean=v=>String(v??'').replace(/[\x00-\x1f]/g,' ').trim();
const norm=s=>clean(s).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function phone(s){
 let n=clean(s).replace(/\D/g,'').replace(/^00/,'');
 if(n.startsWith('0'))n='32'+n.slice(1);
 return n.replace(/^320/,'32')
}
function similar(a,b){
 if(!a||!b)return false;
 if(a===b||a.split(' ').sort().join(' ')===b.split(' ').sort().join(' '))return true;
 if(Math.min(a.length,b.length)<5||Math.abs(a.length-b.length)>1)return false;
 if(a.length>b.length)[a,b]=[b,a];
 let i=0;while(i<a.length&&a[i]===b[i])i++;
 return a.slice(i+(a.length===b.length?1:0))===b.slice(i+1)
}
function signature(p){return {n:norm(p.name),e:clean(p.email).toLowerCase(),t:phone(p.phone)}}
function compare(a,b){
 const reasons=[];
 if(a.e&&a.e===b.e)reasons.push('email');
 if(a.t&&a.t===b.t)reasons.push('phone');
 const exact=!!reasons.length&&!!a.n&&a.n===b.n;
 if(similar(a.n,b.n))reasons.push('name');
 return reasons.length?{exact,reasons}:null
}
function matches(p,index){
 const a=signature(p),out=[];
 for(const [person,b] of index){const m=compare(a,b);if(m)out.push({person,...m})}
 return out.sort((x,y)=>Number(y.exact)-Number(x.exact)||y.reasons.length-x.reasons.length)
}
function issue(p){
 if(!clean(p.name)||!(clean(p.phone)||clean(p.email)))return 'Missing information';
 if((p.email&&!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(clean(p.email)))||(p.phone&&(!/^\+?[0-9 ().\/-]+$/.test(clean(p.phone))||!/^\d{7,15}$/.test(phone(p.phone))))||['name','company','phone','email','specialty','address224'].some((k,i)=>clean(p[k]).length>[180,180,80,320,300,500][i]))return 'Invalid information';
 return ''
}
function record(v,role,ids=[]){
 const p=Object.fromEntries(fields.slice(0,6).map(k=>[k,clean(v[k])]));
 const skills=[['Heating',/\b(heating|verwarming|chauffage|boiler)\b/i],['Plumbing',/\b(plumb(er|ing)|loodgieter|plomberie)\b/i],['Electrical work',/\b(electrician|electricien|electrical)\b/i],['Painting',/\b(painting|painter|schilder)\b/i],['Cleaning',/\b(cleaning|schoonmaak)\b/i]];
 const s=[p.specialty,p.company].join(' '),skill=skills.find(([,r])=>r.test(s));
 if(!p.specialty&&skill)p.specialty=skill[0];
 return {...p,roles:[role||(/\b(broker|makelaar|estate agent)\b/i.test(s)?'broker':skill?'contractor':'other')],building_ids:ids.map(String),whatsapp_enabled201:false}
}
function vcards(text){
 const results=[];let v=null;
 for(const line of text.replace(/\r\n?/g,'\n').replace(/=\n(?=[\dA-F]{2}=)/gi,'').replace(/\n[ \t]/g,'').split('\n')){
  if(/^BEGIN:VCARD\s*$/i.test(line)){v={};continue}
  if(!v)continue;
  if(/^END:VCARD\s*$/i.test(line)){results.push({name:v.FN||v.N,company:v.ORG,phone:v.TEL,email:v.EMAIL,specialty:v.TITLE||v.ROLE,address224:v.ADR});v=null;continue}
  const pos=line.indexOf(':');if(pos<1)continue;
  const head=line.slice(0,pos).toUpperCase(),k=head.split(';')[0].split('.').pop();
  if(!['N','FN','ORG','TEL','EMAIL','TITLE','ROLE','ADR'].includes(k)||v[k]&&!head.includes('PREF'))continue;
  let raw=line.slice(pos+1);
  if(head.includes('QUOTED-PRINTABLE'))try{raw=decodeURIComponent(raw.replace(/%/g,'%25').replace(/=([\dA-F]{2})/gi,'%$1'))}catch{}
  const dec=x=>clean(x.replace(/\\([nN,;\\])/g,(_,a)=>/[nN]/.test(a)?' ':a));
  const parts=raw.split(/(?<!\\);/g).map(dec);
  v[k]=k==='N'?[3,1,2,0,4].map(i=>parts[i]).filter(Boolean).join(' '):k==='ADR'?[2,1,0,5,3,4,6].map(i=>parts[i]).filter(Boolean).join(', '):k==='ORG'?parts.filter(Boolean).join(' · '):dec(raw).replace(/^(tel|mailto):/i,'')
 }
 if(v||!results.length)throw Error('No complete vCard found. Check the BEGIN:VCARD and END:VCARD lines.');
 return results
}
const mail=/[\w.!#$%&'*+/=?^_\x60{|}~-]+@[\p{L}\d.-]+\.[\p{L}]{2,}/iu;
const tel=/(?:\+|00|0)?\d[\d(). /-]{5,24}\d/;
function plain(text){
 const rows=[];let p={},blanks=false;
 const finish=()=>{if(Object.keys(p).length)rows.push(p);p={};if(rows.length>250)throw Error('Review up to 250 contacts per import.')};
 for(let line of text.split(/\r?\n|\s+[|•]\s+/)){
  line=line.trim().replace(/^\[[^\]]{1,60}\]\s*/,'').replace(/^[^\p{L}\d+(@]+/u,'').trim();
  if(!line){blanks=true;continue}
  line=line.replace(/^\d{1,2}[\/.\-]\d{1,2}[\/.\-]\d{2,4},?\s+\d\d?:\d\d(?:\s*[AP]M)?\s*-\s*[^:]+:\s*/i,'').replace(/^\*([^*]+)\*:?\s*/, '$1 ').trim();
  if(/^(?:\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4})$/.test(line))continue;
  if(/^(?:notes?|internal|private|management notes|password|reference|subject|invoice|payment|sent from|https?:|www\.)\b/i.test(line))continue;
  const inline=line.match(/\b(?:call|contact|reach|bel)\s+([\p{Lu}][\p{L}’'-]+(?:\s+[\p{Lu}][\p{L}’'-]+){1,3})(?=\s+(?:on|at|via|about|for|op|\+|\d)|[,.:])/u);
  if(inline&&(mail.test(line)||tel.test(line)))p.name=inline[1];
  if(/^(?:hello|hi|hey|dear|beste|hallo|thanks|thank you|kind regards|regards|best wishes|met vriendelijke groeten|sent from|https?:|www\.|subject:|onderwerp:|please (?:call|contact|send)|can you|could you)\b/i.test(line)&&!mail.test(line)&&!tel.test(line))continue;
  const field=line.match(/^(full name|name|naam|company|bedrijf|firm|specialty|trade|beroep|address|adres|email|e-mail|phone|mobile|tel|gsm|telephone|telefoon)\s*[:=]\s*(.+)$/i);
  if(field){
   const k=/name|naam/i.test(field[1])?'name':/company|bedrijf|firm/i.test(field[1])?'company':/trade|specialty|beroep/i.test(field[1])?'specialty':/adres|address/i.test(field[1])?'address224':/mail/i.test(field[1])?'email':'phone';
   if(k==='name'&&p.name&&(p.email||p.phone))finish();
   if((k==='email'||k==='phone')&&p[k]&&blanks)finish();
   p[k]=field[2].trim();blanks=false;continue
  }
  const e=line.match(mail)?.[0],t=line.replace(e||'','').match(tel)?.[0];
  if((e&&p.email||t&&p.phone)&&(blanks||e&&t||line.match(/^[^@]+</)||/^[\p{Lu}][\p{L}' -]+\s+[+0]/u.test(line)))finish();
  if(e&&!p.email)p.email=e;if(t&&!p.phone)p.phone=t;
  let rest=line.replace(/^From:\s*/i,'').replace(e||'','').replace(t||'','').replace(/^[\s,;<>:"-]+|[\s,;<>:"-]+$/g,'');
  if(/^(?:e-?mail|phone|mobile|tel|gsm|whatsapp|call|contact|fax|from)$/i.test(rest)||!rest)continue;
  if(/\b(?:straat|laan|weg|plein|street|road|avenue|rue|boulevard)\b/i.test(rest)||/(?:straat|laan|weg|plein)\s+\d/i.test(rest)){p.address224=rest;continue}
  if(p.address224&&/^\d{4,5}\s+[\p{L} -]+$/u.test(rest)){p.address224+=', '+rest;continue}
  if(/^(?:plumber|heating|electrician|cleaning|contractor|broker|makelaar|loodgieter|painting|schilder|heating & plumbing|electricien|heating technician|manager|director|sales manager)$/i.test(rest)){p.specialty=rest;continue}
  if(/\b(?:bvba|bv|nv|vof|ltd|gmbh|srl|inc|llc|sa|services|heating|plumbing|cleaning|construction)\.?$/i.test(rest)){if(!p.company)p.company=rest;continue}
  
  if(!/^[\p{L}][\p{L}\p{M}’' .-]{1,89}$/u.test(rest)||/[.!?]$/.test(rest)||rest.split(/\s+/).length>5||/^(please|this|here|i |we |you |he |she |call |contact |send |let |can |regards|thank |see |the |hi |hello )/i.test(rest))continue;
  if(p.name&&(p.email||p.phone)&&!e&&!t)finish();
  if(!p.name)p.name=rest;
  else if(!p.company&&!p.phone&&!p.email)p.company=rest;
  blanks=false
 }
 finish();return rows
}
function parse(text,file=false){
 const s=text.replace(/^\uFEFF/,'').trim();
 if(!s){if(file)throw Error('The vCard is empty.');return []}
 if(!file&&!/BEGIN:VCARD/i.test(s)&&s.length>100000)throw Error('Use a shorter message.');
 if(s.length>2000000)throw Error('Use a file or message under 2 MB.');
 const a=file||/BEGIN:VCARD/i.test(s)?vcards(s):plain(s);
 if(a.length>250)throw Error('Review up to 250 contacts per import.');
 return a
}
const api={fields,record,signature,compare,matches,phone,issue,parse};
if(typeof module==='object'&&module.exports)module.exports=api;else root.Import224=api
})(globalThis);
