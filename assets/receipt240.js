window.previewReceipt240=function(tenant_id,entry_id){
 return new Promise(done=>{
 const d=document.createElement('dialog');
 d.style.cssText='background:white;border:0;border-radius:12px;width:min(94vw,720px);padding:16px;max-height:94vh;color:#12342c;box-shadow:0 12px 80px #10231e45';
 function el(tag,text,parent=d){const e=document.createElement(tag);e.textContent=text;parent.appendChild(e);return e}
 const heading=el('strong','Preview payment receipt'),info=el('div',''),notice=el('p',''),frame=el('iframe','');
 frame.title='Private receipt';frame.setAttribute('sandbox','');frame.style.cssText='width:100%;height:58vh;border:0;background:white';
 notice.setAttribute('role','status');notice.style.color='#854d0e';
 const bar=el('div','');bar.style.cssText='display:flex;gap:10px;align-items:center;flex-wrap:wrap';
 const label=el('label','',bar),pdf=el('input','',label);
 pdf.type='checkbox';pdf.checked=true;pdf.style.width='auto';label.append(' Attach statement PDF');
 const close=el('button','Close',bar),send=el('button','Send receipt',bar);
 for(const b of [close,send]){b.type='button';b.style.cssText='padding:9px 16px;border-radius:6px;border:1px solid #00634d;color:#064934;background:white;cursor:pointer'}
 close.style.marginLeft='auto';send.style.background='#00634d';send.style.color='white';
 const request_id=crypto.randomUUID();let r;
 async function run(confirm){
  if(confirm&&r.sent&&!await MRFeedback.decide('Send another copy to '+r.recipient+'?'))return;
  pdf.disabled=send.disabled=true;notice.textContent=confirm?'Submitting…':'Loading…';
  try{
   const base={tenant_id,entry_id,attach:pdf.checked};
   if(confirm){
    const {job}=await statementApi('thank_payment',{...base,confirm:true,token:r.token,resend:r.sent,request_id});
    if(job.state==='sent'){d.close();MRFeedback.saved('Email sent')}else notice.textContent=job.error||job.state;
    return;
   }
   frame.srcdoc='';r=await statementApi('thank_payment',{...base,preview:true});
   heading.textContent=r.subject;info.textContent='To '+r.recipient;notice.textContent=r.warning||'';
   frame.srcdoc=r.html;send.textContent=r.sent?'Resend receipt':'Send receipt';send.disabled=false;
  }catch(e){notice.textContent=e.message+' Close and reopen to refresh.'}
  pdf.disabled=false;
 }
 pdf.onchange=()=>run(false);close.onclick=()=>d.close();d.onclose=()=>{d.remove();done()};
 document.body.appendChild(d);d.showModal();run(false);
 });
};

;(()=>{
const watches=new Set()
window.watchReceipt246=(tenant_id,id)=>{
 if(!tenant_id||watches.has(id))return
 const workspace=window.__MR4U_WORKSPACE_INFO?.workspace?.id
 watches.add(id)
 let count=0
 const poll=async()=>{
  if(window.__MR4U_WORKSPACE_INFO?.workspace?.id!==workspace)return watches.delete(id)
  try{
   const data=await statementApi('receipt_status',{tenant_id})
   const job=data.jobs?.find(j=>String(j.id)===String(id))
   if(job&&workspace===window.__MR4U_WORKSPACE_INFO?.workspace?.id){
    window.dispatchEvent(new CustomEvent('receipt246',{detail:job}))
    if(job.state==='sent'){window.Toast245?.();return watches.delete(id)}
    if(!['queued','sending'].includes(job.state)){showSaved('Payment saved · Check thank-you delivery');return watches.delete(id)}
   }
  }catch{}
  if(++count<20)setTimeout(poll,5000);else watches.delete(id)
 }
 setTimeout(poll,3500)
}
window.ReceiptState246=({tenant,result})=>{
 const [j,set]=React.useState(result.receipt_jobs?.[0])
 React.useEffect(()=>{
  if(!j?.id||!['queued','sending'].includes(j.state))return
  const f=e=>{if(String(e.detail.id)===String(j.id))set(e.detail)}
  window.addEventListener('receipt246',f);window.watchReceipt246(tenant,j.id)
  return()=>window.removeEventListener('receipt246',f)
 },[tenant,j?.id,j?.state])
 const queued=['queued','sending'].includes(j?.state),sent=j?.state==='sent'
 return React.createElement('p',{role:'status',style:{color:queued||sent?'#00654f':'#913e15'}},sent?'Thank-you email sent':queued?'Thank-you queued · You can close this window.':'Thank-you needs review. '+(j?.error||'Check delivery history.'))
}
})()

