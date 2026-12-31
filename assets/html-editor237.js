(function(){
'use strict';
const h=React.createElement,S=React.useState,R=React.useRef,E=React.useLayoutEffect,M=window.Mail237,F=window.MR4UFormat150;
const Previous=MR4UMessages135.Body;
MR4UMessages135.Body=function(props){
 const body=props.message?.body||props.text;
 const rendered=!props.incoming&&M.render(body,props.title||props.message?.subject||'',props.style);
 return rendered?h('iframe',{title:'Email preview',className:'html237-preview',sandbox:'allow-popups allow-popups-to-escape-sandbox',referrerPolicy:'no-referrer',srcDoc:rendered.html}):h(Previous,props);
};
function slice(m,a,b){
 return F.html({text:m.text.slice(a,b),ranges:m.ranges.map(r=>({...r,start:Math.max(0,r.start-a),end:Math.min(r.end,b)-a})).filter(r=>r.end>r.start)}).replace(/\n/g,'<br>');
}
function pasteContent(e){
 const html=e.clipboardData.getData('text/html');
 if(!html)return '';
 const fragment=html.match(/<!--StartFragment-->([\s\S]*?)<!--EndFragment-->/i);
 return fragment&&!/<style\b/i.test(html)?fragment[1]:html;
}
const isGreeting=m=>/^\s*(?:hello|dear|hi|beste|dag|bonjour|cher|chère) [^\n]{1,100},\s*$/i.test(m.text);
function Canvas({html,disabled,change}){
 const node=R(),cb=R(),last=R('');
 cb.current={change,disabled};
 const shell='<!doctype html><html><head><meta name="referrer" content="no-referrer"><style>body{margin:14px;font:16px/1.45 Arial;color:#172b25;min-height:195px;outline:0;overflow-wrap:anywhere}img{max-width:100%}body:empty:before{content:"Write or paste a formatted email…";color:#677873;pointer-events:none}</style></head><body></body></html>';
 function sync(){
  const doc=node.current?.contentDocument,body=doc?.body;if(!body)return;
  body.contentEditable=disabled?'false':'true';
  if(last.current!==html||!body.dataset.ready){body.innerHTML=html;last.current=html}
  if(body.dataset.ready)return;
  body.dataset.ready='1';
  body.oninput=()=>{if(cb.current.disabled)return;last.current=body.innerHTML;cb.current.change(last.current)};
  body.ondrop=e=>e.preventDefault();
  body.onclick=e=>{if(e.target.closest('a'))e.preventDefault()};
  body.onpaste=e=>{
   e.preventDefault();if(cb.current.disabled)return;
   const raw=pasteContent(e);
   if(!raw){doc.execCommand('insertText',false,e.clipboardData.getData('text/plain'));return}
   try{
    const v=M.clean(raw);
    if(!v.plain){cb.current.change(body.innerHTML,false,'No usable content. Use an HTTPS image or paste as text.');return}
    doc.execCommand('insertHTML',false,v.html);
    last.current=body.innerHTML;cb.current.change(last.current,v.removed);
   }catch(error){cb.current.change(body.innerHTML,false,error.message)}
  };
 }
 E(sync,[html,disabled]);
 function tool(label,command,style){
  return h('button',{type:'button',disabled,key:label,style,onMouseDown:e=>e.preventDefault(),onClick:async()=>{
   const doc=node.current.contentDocument;
   doc.body.focus();
   if(command==='createLink'){
    const range=doc.getSelection()?.rangeCount?doc.getSelection().getRangeAt(0).cloneRange():null;const link=await MRFeedback.ask('Enter a link','https://');doc.body.focus();if(range){doc.getSelection().removeAllRanges();doc.getSelection().addRange(range)}if(!link||!/^https?:\/\//i.test(link))return;
    doc.execCommand(command,false,link);
   }else doc.execCommand(command,false);
  }},label);
 }
 return h('div',{className:'html237-canvas'},h('div',{className:'html237-tools'},
  tool('Bold','bold',{fontWeight:700}),tool('Italic','italic',{fontStyle:'italic'}),tool('Underline','underline',{textDecoration:'underline'}),tool('List','insertUnorderedList'),tool('Link','createLink'),tool('Undo','undo'),tool('Redo','redo')),
  h('iframe',{title:'Formatted message',sandbox:'allow-same-origin',referrerPolicy:'no-referrer',ref:node,srcDoc:shell,onLoad:sync}));
}
function Editor({value='',onChange,disabled=false,subject='',tone='B',signature='',contact=false,recipient,onTemplate}){
 const saved=M.read(value),[mode,Mode]=S(saved?'visual':'plain'),[raw,Raw]=S(saved?.html||''),[original,Original]=S(saved?.original??true),[notice,Notice]=S(''),[error,ErrorText]=S(''),last=R(value);
 E(()=>{if(last.current!==value){
  last.current=value;Mode(saved?'visual':'plain');Raw(saved?.html||'');Original(saved?.original??true);Notice('');ErrorText('');
 }},[value]);
 function set(v){last.current=v;onChange(v)}
 function change(source,removed=false,problem='',design=original){
  Raw(source);ErrorText(problem);
  try{
   const v=M.clean(source);
   if(!v.plain&&source.trim()&&mode==='source')ErrorText('Add visible text or an image before reviewing.');
   Notice(removed||v.removed?'Unsupported elements were removed. Check the preview before sending.':'');
   set(M.pack(v.html,design));
  }catch(e){ErrorText(e.message);set('')}
 }
 function open(next,design=original){
  let source=raw;
  if(mode==='plain'){
   const m=F.read(value);source=isGreeting(m)?'':slice(m,0,m.text.length);
  }
  if(next==='visual'){
   try{source=M.clean(source).html}catch(e){ErrorText(e.message);return}
  }
  Mode(next);Original(design);change(source,false,'',design);
 }
 function paste(e){
  if(disabled||mode!=='plain')return;
  const html=pasteContent(e);if(!html)return;
  e.preventDefault();e.stopPropagation();
  const m=F.read(value),el=e.target.closest('[contenteditable],textarea');
  let a=m.text.length,b=a;
  if(el?.tagName==='TEXTAREA'){a=el.selectionStart;b=el.selectionEnd}
  else if(el){
   const sel=window.getSelection();
   if(sel?.rangeCount&&el.contains(sel.anchorNode)&&el.contains(sel.focusNode)){
    const r=sel.getRangeAt(0),before=r.cloneRange();before.selectNodeContents(el);before.setEnd(r.startContainer,r.startOffset);
    a=before.toString().length;b=a+r.toString().length;
   }
  }
  try{
   const v=M.clean(html);
   if(!v.plain)throw Error('No usable HTML found. Paste text or use an HTTPS image.');
   const body=isGreeting(m)?v.html:slice(m,0,a)+v.html+slice(m,b,m.text.length);
   M.clean(body);Mode('visual');Original(true);change(body,v.removed,'',true);
  }catch(err){ErrorText(err.message)}
 }
 const button=(text,pressed,fn)=>h('button',{type:'button',disabled,'aria-pressed':pressed,onClick:fn},text);
 const preview=mode==='source'&&saved&&M.render(M.finish(value,signature),subject,tone);
 return h('section',{className:'html237'},
  window.SavedEmails238&&onTemplate&&h(window.SavedEmails238,{disabled,save:()=>{
   const m=mode==='plain'?F.read(value):null;
   const html=m?(isGreeting(m)?'':slice(m,0,m.text.length)):raw;
   const body=M.pack(html,m?false:original,signature);
   if(!body||!subject.trim())throw Error('Add a subject and message before saving.');
   return {body,subject,tone};
  },use:async t=>{
   if((subject.trim()||value.trim()&&!isGreeting(F.read(value)))&&!await MRFeedback.decide('Replace the current subject and message with this template?'))return false;
   const copy=Template238.apply(t,recipient),v=M.read(copy.body);
   if(!v)throw Error('Check the template content.');
   Mode('visual');Original(v.original);Raw(v.html);Notice('');ErrorText('');
   onTemplate({...copy,body:M.pack(v.html,v.original)});
   return true;
  }}),
  h('div',{className:'html237-row'},h('strong',null,'Message'),h('div',{className:'html237-options'},
   button('Visual editor',mode!=='source',()=>{if(mode==='source')open('visual')}),
   button('HTML source',mode==='source',()=>{if(mode!=='source')open('source')}))),
  mode==='plain'&&h('div',{className:'html237-options'},
   button('Original design',false,()=>open('visual',true)),button('ManageRent4U branding',true,()=>open('visual',false))),
  mode==='plain'?h('div',{onPasteCapture:paste},contact?h('textarea',{'aria-label':'Message',value,maxLength:8000,disabled,onChange:e=>set(e.target.value)}):h(MR4UMessages137.Editor,{value,onChange:set,disabled})):
  h(React.Fragment,null,
   h('div',{className:'html237-options'},button('Original design',original,()=>{Original(true);change(raw,false,'',true)}),button('ManageRent4U branding',!original,()=>{Original(false);change(raw,false,'',false)})),
   h('small',null,original?'The email uses your design without an added header, greeting or signature.':'Includes the ManageRent4U header, subject and your signature.'),
   mode==='source'?h('textarea',{className:'html237-code','aria-label':'HTML source',placeholder:'Paste your HTML here…',spellCheck:false,disabled,value:raw,onChange:e=>change(e.target.value)}):
    h(Canvas,{html:raw,disabled,change})),
  error&&h('div',{role:'alert'},error),
  notice&&h('small',{role:'status'},notice),
  mode==='plain'?h('small',null,'Paste formatted content with Ctrl+V or open HTML source for code.'):h('small',null,'Use hosted images and inline styles. Scripts, forms and unsupported formatting are removed.'),
  preview&&h(React.Fragment,null,h('strong',null,'Live preview'),h('iframe',{title:'Live HTML preview',className:'html237-preview',srcDoc:preview.html,sandbox:'',referrerPolicy:'no-referrer'})));
}
M.Editor=Editor;
})();
