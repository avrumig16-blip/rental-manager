(function(root,f){
 if(typeof module==='object'&&module.exports)module.exports=f(require('./html-mail237'));
 else root.Template238=f(root.Mail237);
})(globalThis,function(M){
 'use strict';
 function apply(t,person){
  const name=String(person?.name||'').trim().replace(/[\r\n]+/g,' ');
  const fill=(s,html=false)=>String(s).replace(/{{\s*(first_name|name)\s*}}/gi,(_,k)=>{
   const v=k.toLowerCase()==='first_name'?name.split(/\s+/)[0]:name;
   return html?M.esc(v):v;
  });
  const saved=M.read(t.body);
  if(!saved)throw Error('Choose a valid email template.');
  const html=saved.html.replace(/<[^>]+>|[^<]+/g,x=>x.startsWith('<')?x:fill(x,true));
  const body=M.pack(html,saved.original,saved.signature);
  return {subject:fill(t.subject),body,tone:t.tone,signature:saved.signature};
 }
 return {apply};
});
