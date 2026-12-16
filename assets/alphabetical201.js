/* One display order for named records. Record IDs and source arrays are never changed. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MR4UAlpha201=factory()})(typeof window==='undefined'?globalThis:window,function(){'use strict';
const collator=new Intl.Collator('nl-BE',{numeric:true,sensitivity:'base',ignorePunctuation:true});
function text(v){return String(v??'').normalize('NFKC').trim().replace(/\s+/g,' ')}
function compare(a,b){const x=text(a),y=text(b);if(!x||!y)return x? -1:y?1:0;return collator.compare(x,y)}
function sorted(items,key=x=>x.name||x.label||x.title||''){return [...(items||[])].sort((a,b)=>compare(key(a),key(b))||compare(a.key??a.id??'',b.key??b.id??''))}
function property(b){const A=typeof globalThis==='object'?globalThis.MR4UAddress:null;return A?.short?.(b)||[b.postal_address?.street,b.postal_address?.number].filter(Boolean).join(' ')||b.address||b.name||''}
function db(source){if(!source||typeof source!=='object')return source;let out=source;for(const k of ['owners','tenants','buildings','units'])if(Array.isArray(source[k])){const values=source[k],kind=k==='buildings'?property:k==='units'?x=>x.unit_number??x.name??'':x=>x.name??'',order=sorted(values,kind);if(order.some((x,i)=>x!==values[i])){if(out===source)out={...source};out[k]=order}}return out}
// Named choices sort by their displayed label; empty/All prompts and add-new actions keep their places.
function choices(items){const prompt=[],values=[],actions=[];for(const x of items||[]){if(x[0]===''||x[0]==='all')prompt.push(x);else if(/^__(?:other|add)/.test(String(x[0])))actions.push(x);else values.push(x)}return [...prompt,...sorted(values,x=>x[1]),...actions]}
function options(label,items){return /property|properties|building|unit|tenant|owner|contact|contractor|recipient|customer|supplier|repair type/i.test(label||'')&&!/status|month|date|language|mode|sort|role|source|type of/i.test(label||'')?choices(items):items}
return {compare,sorted,property,db,choices,options};
});
