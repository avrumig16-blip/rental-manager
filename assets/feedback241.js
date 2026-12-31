(function(){
 'use strict';
 let timer,exit,toast;
 function node(tag,text,style){
  const el=document.createElement(tag);
  el.style.cssText=style||'';
  if(text!=null)el.textContent=text;
  return el;
 }
 function saved(message){
  clearTimeout(timer);clearTimeout(exit);
  const host=Array.from(document.querySelectorAll('dialog[open]')).pop()||document.body;
  if(!toast||toast.parentNode!==host){
   toast?.remove();
   toast=node('div',null,'position:fixed;z-index:2147483647;right:max(16px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:11px;box-sizing:border-box;max-width:calc(100vw - 32px);padding:13px 19px 13px 14px;border:1px solid #b5dfcc;background:white;color:#054b36;box-shadow:0 6px 24px #003f3029;border-radius:12px;font:600 15px/1.4 system-ui,sans-serif;overflow-wrap:anywhere;pointer-events:none;transition:opacity .18s');
   toast.id='globalSavedToast';toast.setAttribute('role','status');toast.setAttribute('aria-atomic','true');
   host.appendChild(toast);
  }
  const tick=node('span','✓','display:grid;place-items:center;flex:none;width:25px;height:25px;border-radius:50%;background:#007451;color:white;font:bold 17px/1 Arial');
  tick.setAttribute('aria-hidden','true');
  toast.replaceChildren(tick,node('span',String(message)));
  toast.style.opacity='1';
  timer=setTimeout(()=>{toast.style.opacity='0';exit=setTimeout(()=>{toast.remove();toast=null},180)},2400);
 }
 function card(message,{title='ManageRent4U',initial,accept='Continue',notice=false,multi=false}={}){
  return new Promise(resolve=>{
   const d=node('dialog',null,'margin:auto;width:min(420px,92vw);max-height:90vh;overflow:auto;box-sizing:border-box;padding:22px;border-radius:14px;background:white;color:#152a25;border:1px solid #d7e3dd;box-shadow:0 14px 58px #002b2440;font:15px/1.5 system-ui,sans-serif;text-align:left');
   d.setAttribute('aria-label',title);
   const label=node('label',message,'display:block;white-space:pre-wrap;overflow-wrap:anywhere;margin:12px 0 20px');
   d.append(node('strong',title,'font-size:18px;color:#064c39'),label);
   let field;
   if(initial!==undefined){
    field=node(multi?'textarea':'input',null,'display:block;box-sizing:border-box;width:100%;margin:10px 0 0;padding:10px;font:inherit;border:1px solid #9eb7ae;border-radius:6px;'+(multi?'height:140px':''));
    field.value=initial;label.append(field);
   }
   const actions=node('div',null,'display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap');
   const button=(text,primary)=>{
    const b=node('button',text,'font:600 14px system-ui;border-radius:7px;padding:10px 16px;cursor:pointer;'+(primary?'border:1px solid #00634d;background:#00634d;color:white':'background:white;color:#174537;border:1px solid #bed1cb'));
    b.type='button';b.onclick=()=>d.close(primary?'yes':'cancel');actions.append(b);return b;
   };
   const cancel=notice?null:button('Cancel',false),go=button(notice?'Close':accept,true);
   d.append(actions);
   d.onclose=()=>{d.remove();resolve(field?(d.returnValue==='yes'?field.value:null):d.returnValue==='yes')};
   d.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&field&&!multi&&e.target===field){e.preventDefault();go.click()}};
   document.body.appendChild(d);d.showModal();(field||cancel||go).focus();field?.select();
  });
 }
 function sent(status){
  if(status==='Email sent')saved('Email sent');
  else if(['Submitted to gateway','submitted','WhatsApp sent'].includes(status))saved('WhatsApp sent');
  else return false;
  return true;
 }
 window.MRFeedback={saved,sent,ask:(message,initial='',multi=false)=>card(message,{initial,multi,accept:multi?'Done':'Continue'}),decide:message=>card(message,{accept:'Confirm'}),notice:message=>card(message,{notice:true})};
})();
