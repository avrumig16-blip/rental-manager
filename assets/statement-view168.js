/* Preserve the email as issued. This is a display snapshot, never a calculation source. */
(function(root,f){if(typeof module==='object'&&module.exports)module.exports=f();else root.MR4UStatementView168=f()})(typeof window==='object'?window:globalThis,function(){'use strict';
const pattern=/__MR4U_STATEMENT168:([A-Za-z0-9+/=]+)__/;
const encode=s=>typeof Buffer!=='undefined'?Buffer.from(s,'utf8').toString('base64'):btoa(unescape(encodeURIComponent(s))),decode=s=>typeof Buffer!=='undefined'?Buffer.from(s,'base64').toString('utf8'):decodeURIComponent(escape(atob(s)));
function pack(html){if(typeof html!=='string'||html.length>500000)throw Error('Statement email snapshot is unavailable');return '\n__MR4U_STATEMENT168:'+encode(JSON.stringify({version:1,html}))+'__'}
function read(body){try{const raw=String(body||'').match(pattern)?.[1];if(!raw||raw.length>700000)return '';const v=JSON.parse(decode(raw));return v.version===1&&typeof v.html==='string'&&v.html.length<=500000?v.html:''}catch{return ''}}
function isStatement(m){if(read(m?.body))return true;try{const raw=String(m?.body||'').match(/__MR4U_ATTACHMENTS:([A-Za-z0-9+/=]+)__/)?.[1];return raw&&JSON.parse(decode(raw)).some(f=>/^(Payment-statement-|Statement-).*\.pdf$/i.test(f?.name||''))}catch{return false}}
function source(m){if(m?.direction==='incoming')return '';return read(m?.body)||(isStatement(m)?m.statement_html168||m.payload95?.html||'':'')}
return {pack,read,isStatement,source};});
