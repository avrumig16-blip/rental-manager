/* Same constrained email markup in browser previews and server-side delivery.
   Rebuild each tag from known elements and attributes. No raw markup passthrough. */
(function(root,f){
 if(typeof module==='object'&&module.exports)module.exports=f(require('./email-appearance196'));
 else root.Mail237=f(root.MR4UEmail196);
})(globalThis,function(appearance){
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const entities={"AElig":"Æ","Aacute":"Á","Acirc":"Â","Agrave":"À","Alpha":"Α","Aring":"Å","Atilde":"Ã","Auml":"Ä","Beta":"Β","Ccedil":"Ç","Chi":"Χ","Dagger":"‡","Delta":"Δ","ETH":"Ð","Eacute":"É","Ecirc":"Ê","Egrave":"È","Epsilon":"Ε","Eta":"Η","Euml":"Ë","Gamma":"Γ","Iacute":"Í","Icirc":"Î","Igrave":"Ì","Iota":"Ι","Iuml":"Ï","Kappa":"Κ","Lambda":"Λ","Mu":"Μ","Ntilde":"Ñ","Nu":"Ν","OElig":"Œ","Oacute":"Ó","Ocirc":"Ô","Ograve":"Ò","Omega":"Ω","Omicron":"Ο","Oslash":"Ø","Otilde":"Õ","Ouml":"Ö","Phi":"Φ","Pi":"Π","Prime":"″","Psi":"Ψ","Rho":"Ρ","Scaron":"Š","Sigma":"Σ","THORN":"Þ","Tau":"Τ","Theta":"Θ","Uacute":"Ú","Ucirc":"Û","Ugrave":"Ù","Upsilon":"Υ","Uuml":"Ü","Xi":"Ξ","Yacute":"Ý","Yuml":"Ÿ","Zeta":"Ζ","aacute":"á","acirc":"â","acute":"´","aelig":"æ","agrave":"à","alefsym":"ℵ","alpha":"α","amp":"&","and":"∧","ang":"∠","aring":"å","asymp":"≈","atilde":"ã","auml":"ä","bdquo":"„","beta":"β","brvbar":"¦","bull":"•","cap":"∩","ccedil":"ç","cedil":"¸","cent":"¢","chi":"χ","circ":"ˆ","clubs":"♣","cong":"≅","copy":"©","crarr":"↵","cup":"∪","curren":"¤","dArr":"⇓","dagger":"†","darr":"↓","deg":"°","delta":"δ","diams":"♦","divide":"÷","eacute":"é","ecirc":"ê","egrave":"è","empty":"∅","emsp":" ","ensp":" ","epsilon":"ε","equiv":"≡","eta":"η","eth":"ð","euml":"ë","euro":"€","exist":"∃","fnof":"ƒ","forall":"∀","frac12":"½","frac14":"¼","frac34":"¾","frasl":"⁄","gamma":"γ","ge":"≥","gt":">","hArr":"⇔","harr":"↔","hearts":"♥","hellip":"…","iacute":"í","icirc":"î","iexcl":"¡","igrave":"ì","image":"ℑ","infin":"∞","int":"∫","iota":"ι","iquest":"¿","isin":"∈","iuml":"ï","kappa":"κ","lArr":"⇐","lambda":"λ","lang":"〈","laquo":"«","larr":"←","lceil":"⌈","ldquo":"“","le":"≤","lfloor":"⌊","lowast":"∗","loz":"◊","lrm":"‎","lsaquo":"‹","lsquo":"‘","lt":"<","macr":"¯","mdash":"—","micro":"µ","middot":"·","minus":"−","mu":"μ","nabla":"∇","nbsp":" ","ndash":"–","ne":"≠","ni":"∋","not":"¬","notin":"∉","nsub":"⊄","ntilde":"ñ","nu":"ν","oacute":"ó","ocirc":"ô","oelig":"œ","ograve":"ò","oline":"‾","omega":"ω","omicron":"ο","oplus":"⊕","or":"∨","ordf":"ª","ordm":"º","oslash":"ø","otilde":"õ","otimes":"⊗","ouml":"ö","para":"¶","part":"∂","permil":"‰","perp":"⊥","phi":"φ","pi":"π","piv":"ϖ","plusmn":"±","pound":"£","prime":"′","prod":"∏","prop":"∝","psi":"ψ","quot":"\"","rArr":"⇒","radic":"√","rang":"〉","raquo":"»","rarr":"→","rceil":"⌉","rdquo":"”","real":"ℜ","reg":"®","rfloor":"⌋","rho":"ρ","rlm":"‏","rsaquo":"›","rsquo":"’","sbquo":"‚","scaron":"š","sdot":"⋅","sect":"§","shy":"­","sigma":"σ","sigmaf":"ς","sim":"∼","spades":"♠","sub":"⊂","sube":"⊆","sum":"∑","sup":"⊃","sup1":"¹","sup2":"²","sup3":"³","supe":"⊇","szlig":"ß","tau":"τ","there4":"∴","theta":"θ","thetasym":"ϑ","thinsp":" ","thorn":"þ","tilde":"˜","times":"×","trade":"™","uArr":"⇑","uacute":"ú","uarr":"↑","ucirc":"û","ugrave":"ù","uml":"¨","upsih":"ϒ","upsilon":"υ","uuml":"ü","weierp":"℘","xi":"ξ","yacute":"ý","yen":"¥","yuml":"ÿ","zeta":"ζ","zwj":"‍","zwnj":"‌","apos":"'"};
const decode=v=>v.replace(/&(#x[\da-f]+|#\d+|\w+);/gi,(all,k)=>{
 if(k[0]!=='#')return Object.hasOwn(entities,k)?entities[k]:all;
 const n=k[1].toLowerCase()==='x'?parseInt(k.slice(2),16):Number(k.slice(1));
 return n>0&&n<=1114111&&!(n>=55296&&n<=57343)?String.fromCodePoint(n):'';
});
const tags=new Set('a abbr address article b blockquote br caption center code col colgroup del div em font footer h1 h2 h3 h4 h5 h6 header hr i img ins li main ol p pre s section small span strike strong sub sup table tbody td tfoot th thead tr u ul'.split(' '));
const single=new Set(['img','br','hr','col']);
const block=new Set('address article blockquote br center div footer h1 h2 h3 h4 h5 h6 header hr li main ol p pre section table tr ul'.split(' '));
const properties=/^(?:background(?:-color)?|color|font(?:-weight|-size|-family|-style)?|text-(?:align|decoration|transform|indent)|line-height|letter-spacing|word-spacing|vertical-align|white-space|word-break|overflow-wrap|display|(?:min-|max-)?(?:width|height)|(?:padding|margin)(?:-(?:top|bottom|left|right))?|border(?:-(?:top|bottom|left|right))?(?:-(?:color|width|style|radius|collapse|spacing))?|list-style-type|direction|table-layout)$/;
function style(v){
 const map=new Map();
 for(const part of v.split(';')){
  const i=part.indexOf(':'),name=part.slice(0,i).trim().toLowerCase(),val=part.slice(i+1).trim().replace(/\s*!important$/i,'');
  if(i<1||!properties.test(name)||val.length>240||!val)continue;
  if(!/^[\w\s#.%,'"+/-]+$/.test(val)&&!/^rgba?\([\d.,%\s]+\)$/i.test(val))continue;
  if(/\/\*|\*\/|(?:javascript|expression|behavior|url|data):/i.test(val))continue;
  if(name==='display'&&!/^(?:block|inline|inline-block|table|table-row|table-cell|flex)$/i.test(val))continue;
  map.set(name,val);
 }
 return [...map].map(([k,v])=>k+':'+v).join(';');
}
function safeURL(value,image){
 if(/[\s\x00-\x1f\x7f\\]/.test(value))return false;
 if(!image&&/^(?:mailto:|tel:)[^<>]+$/i.test(value)&&!/%0[ad]/i.test(value))return true;
 if(image&&/^data:image\/(?:png|jpeg|gif|webp);base64,[a-zA-Z0-9+/]+={0,2}$/i.test(value))return true;
 if(!/^https?:\/\//i.test(value))return false;
 try{const u=new URL(value);return !!u.hostname&&!u.username&&!u.password}catch{return false}
}
const max=160000;
function clean(input){
 let raw=String(input||'');
 if(raw.length>max)throw Error('HTML is too long. Use a smaller design or hosted images.');
 let removed=false;
 const rules=[];
 raw=raw.replace(/<!--[\s\S]*?(?:-->|$)/g,'').replace(/<(script|iframe|object|svg|math|template|noscript|textarea|title|style)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi,(_,tag,body)=>{
  if(tag.toLowerCase()==='style'){
   for(const m of body.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
    const val=style(m[2]);
    for(const key of m[1].split(',').map(x=>x.trim())){
     if(val&&/^[.#]?[a-zA-Z][\w-]*$/.test(key)&&rules.length<100)rules.push([key,val]);else removed=true;
    }
   }
  }else if(tag.toLowerCase()!=='title')removed=true;
  return '';
 });
 const stack=[],out=[],text=[];
 let bytes=0,images=0;
 function put(v){bytes+=v.length;if(bytes>max)throw Error('Simplify the formatting or use hosted images.');out.push(v)}
 function close(){
  const {name,tag,href}=stack.pop();
  if(href)text.push(' ('+href+')');
  if(block.has(name))text.push('\n');
  if(name==='td'||name==='th')text.push(' ');
  put('</'+tag+'>');
 }
 for(let pos=0;pos<raw.length;){
  if(raw[pos]!=='<'||!/[a-z/!]/i.test(raw[pos+1]||'')){
   let end=raw.indexOf('<',pos+1);if(end<0)end=raw.length;
   const t=decode(raw.slice(pos,end));pos=end;
   put(esc(t));text.push(t);continue;
  }
  let end=pos+1,quote='';
  for(;end<raw.length;end++){
   const c=raw[end];
   if(quote){if(c===quote)quote=''}else if(c==='"'||c==="'")quote=c;else if(c==='>')break;
  }
  const token=raw.slice(pos+1,end);pos=end+1;
  const match=token.match(/^(\/?)([a-z][\w:-]*)(?=\s|\/|$)/i);
  if(!match)continue;
  const name=match[2].toLowerCase(),tag=name==='body'?'div':name;
  if(!tags.has(tag)){if(!['html','head','meta'].includes(name))removed=true;continue}
  if(match[1]){
   const at=stack.map(x=>x.name).lastIndexOf(name);
   if(at>=0)while(stack.length>at)close();
   continue;
  }
  if(stack.length>=64)throw Error('The HTML has too many nested elements.');
  const a=Object.create(null),attrs=[];
  for(const m of token.slice(match[0].length).matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)){
   const key=m[1].toLowerCase();a[key]=decode(m[2]??m[3]??m[4]??'').trim();
   if(/^on/.test(key))removed=true;
  }
  const selectors=new Set([name,'#'+a.id,...(a.class||'').split(/\s+/).map(x=>'.'+x)]);
  const base=name==='body'&&/^#?[a-z0-9]+$/i.test(a.bgcolor||'')?'background-color:'+a.bgcolor:'';
  const styles=style([base,...rules.filter(([k])=>selectors.has(k)).map(x=>x[1]),a.style||''].join(';'));
  if(styles)attrs.push('style="'+esc(styles)+'"');
  let href='';
  for(const [key,val] of Object.entries(a)){
   if(!val)continue;
   if(key==='href'&&tag==='a'||key==='src'&&tag==='img'){
    if(!safeURL(val,key==='src')){removed=true;continue}
    if(key==='href')href=val;
   }else if(/^(?:width|height|cellspacing|cellpadding|border|rowspan|colspan|size|start)$/.test(key)){
    if(!/^\d{1,4}%?$/.test(val))continue;
   }else if(/^(?:dir|align|valign|color|bgcolor|face|role)$/.test(key)){
    if(!/^[\w# ,.-]{1,90}$/.test(val))continue;
   }else if(key!=='alt'&&key!=='title')continue;
   attrs.push(key+'="'+esc(val)+'"');
  }
  if(tag==='img'){
   if(!attrs.some(x=>x.startsWith('src='))){removed=true;continue}
   images++;if(a.alt)text.push(a.alt);
  }
  if(href)attrs.push('target="_blank" rel="noopener noreferrer"');
  if(block.has(tag))text.push('\n');
  put('<'+tag+(attrs.length?' '+attrs.join(' '):'')+'>');
  if(!single.has(tag))stack.push({tag,name,href});
 }
 while(stack.length)close();
 const plain=text.join('').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').replace(/__MR4U_/gi,'MR4U_').trim();
 return {html:out.join('').trim(),plain:plain||(images?'Image message':''),removed};
}
const encode=v=>typeof Buffer!=='undefined'?Buffer.from(v).toString('base64'):btoa(unescape(encodeURIComponent(v)));
const unpack=v=>typeof Buffer!=='undefined'?Buffer.from(v,'base64').toString('utf8'):decodeURIComponent(escape(atob(v)));
function read(value){
 const m=String(value||'').match(/__MR4U_FORMAT:([A-Za-z0-9+/=]+)__/);
 if(!m||m[1].length>1000000)return null;
 let data;try{data=JSON.parse(unpack(m[1]))}catch{return null}
 if(typeof data?.html237!=='string')return null;
 return {...clean(data.html237),original:data.original===true,signature:typeof data.signature==='string'?data.signature.slice(0,4000):''};
}
function pack(raw,original=true,signature=''){
 const v=clean(raw);if(!v.plain)return '';
 const sign=original?'':String(signature||'').trim().slice(0,4000).replace(/__MR4U_/gi,'MR4U_');
 const text=v.plain+(sign?'\n\n'+sign:'');
 return text+'\n__MR4U_FORMAT:'+encode(JSON.stringify({length:text.length,ranges:[],html237:v.html,original,signature:sign}))+'__';
}
function render(value,title,tone){
 const v=read(value);if(!v)return null;
 if(!v.plain)throw Error('Add a message before sending.');
 const html=v.original?'<!doctype html><html data-design237="original"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0">'+v.html+'</body></html>':
 appearance.frame({title,style:tone||appearance.resolve({body:value}),body:v.html+(v.signature?'<p style="margin-top:20px">'+esc(v.signature).replace(/\n/g,'<br>')+'</p>':'')});
 return {html,text:v.plain+(v.original||!v.signature?'':'\n\n'+v.signature)};
}
function finish(value,sign){const v=read(value);return v?pack(v.html,v.original,sign):value}
return {clean,read,pack,render,finish,esc,max};
});
