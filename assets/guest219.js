(function(){
'use strict';
const h=React.createElement,{useState:S,useEffect:E}=React;
const button=(label,onClick,primary=false,disabled=false)=>h('button',{type:'button',onClick,className:primary?'primary':'',disabled},label);
function fresh(d={}){
 return {id:crypto.randomUUID(),revision:0,data:{type:({viewing:'Viewing',repair:'Repair',inspection:'Inspection',other:'Other'})[d.job_type197]||'Repair',priority:({urgent:'Urgent',high:'High'})[d.priority]||'Normal',status:'New',title:d.title||'',description:d.description||'',contractor:d.contractor_name||'',email:d.contractor_email||'',telephone:d.contractor_phone||''}}
}
window.GuestJobs219=function({initial,onClose,onCancel}){
 const [job,J]=S(()=>initial?fresh(initial):null),[jobs,L]=S([]),[query,Q]=S(''),[error,X]=S(''),[busy,B]=S(false),[note,N]=S(''),[more,M]=S(false),[workspace]=S(()=>window.__MR4U_WORKSPACE_INFO?.workspace?.id),lock=React.useRef(false);
 const d=job?.data;
 async function run(save=false,offset=0){
  if(lock.current)return;
  lock.current=true;B(true);X('');N('');
  try{
   const r=await sysCall(save?'guest219_save':'guest219_list',{workspace,...(save?job:{offset})});
   if(save){L(rows=>[r.job,...rows.filter(x=>x.id!==job.id)]);J(null);Q('');N('Guest job saved.');if(initial){showSaved('Guest job saved');onClose()}}
   else{L(rows=>offset?[...rows,...r.jobs]:r.jobs);M(r.jobs.length===50)}
  }catch(e){X(/guest_jobs219|schema cache/.test(e.message)?'Install V219.sql in Supabase to enable guest jobs.':e.message)}
  finally{lock.current=false;B(false)}
 }
 E(()=>{if(!initial)run()},[]);
 const close=()=>{if(!busy){if(job&&!initial){J(null);X('')}else (onCancel||onClose)()}};
 const input=(key,label,type='text',wide=false)=>{
  const options=Array.isArray(type),area=type==='textarea',props={value:d[key]||'',onChange:e=>J({...job,data:{...d,[key]:e.target.value}}),style:{width:'100%',minWidth:0,marginTop:4,padding:'8px 10px',border:'1px solid #ccdcd6',borderRadius:7,background:'white',color:'#122a25'}};
  return h('label',{style:{minWidth:0,gridColumn:wide?'1 / -1':undefined,fontSize:13,fontWeight:600}},label,options?h('select',props,...type.map(x=>h('option',{key:x},x))):h(area?'textarea':'input',{...props,type:area?undefined:type,rows:area?2:undefined,maxLength:area?3000:250}))
 };
 return h(MR4UTenants95.Dialog,{title:job?(job.revision?'Edit guest job':'New guest job'):'Guest jobs',wide:true,busy,onClose:close,footer:h('div',{className:'c199-actions'},button(job?'Cancel':'Close',close,false,busy),job?button(busy?'Saving…':'Save guest job',()=>run(true),true,busy||!d.title?.trim()):button('+ Guest job',()=>{N('');J(fresh())},true,busy))},
 h('p',{style:{color:'#49685f',margin:'0 0 14px'}},'Independent of saved properties · Visible to workspace-wide managers only'),
 error&&h('p',{role:'alert',className:'security-error'},error),note&&h('p',{role:'status'},note),
 job?h('fieldset',{disabled:busy,style:{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,240px),1fr))',gap:'12px 16px',border:0,padding:0,margin:0}},
 input('title','Job title *'),input('type','Job type',['Repair','Viewing','Inspection','Other']),input('location','Location or address (optional)'),input('status','Status',['New','Scheduled','In progress','Completed','Cancelled']),input('priority','Priority',['Normal','High','Urgent']),input('cost','Cost (€)'),input('date','Visit date','date'),input('time','Time · Brussels','time'),input('access','Access contact'),input('phone','Access phone','tel'),input('contractor','Assigned to'),input('telephone','Assignee phone','tel'),input('email','Assignee email','email'),input('description','Work or visit details','textarea'),input('notes','Private management notes','textarea',true)):
 h('div',{style:{display:'grid',gap:10}},h('input',{type:'search',placeholder:'Search guest jobs, locations or people',value:query,onChange:e=>Q(e.target.value)}),
 !jobs.length&&!error&&h('p',null,busy?'Loading…':'No guest jobs yet.'),
 ...jobs.filter(j=>Object.values(j.data).join(' ').toLowerCase().includes(query.toLowerCase())).map(j=>h('button',{key:j.id,type:'button',disabled:busy,style:{textAlign:'left',height:'auto',padding:14,display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:8},onClick:()=>{N('');J(j)}},h('strong',null,j.data.title),[j.data.location,j.data.contractor,j.data.date,j.data.time,j.data.status].filter(Boolean).join(' · '))),
 more&&button('Load more',()=>run(false,jobs.length),false,busy)))
};
})();
