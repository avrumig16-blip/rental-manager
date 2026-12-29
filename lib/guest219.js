'use strict';
const {supa}=require('./core'),docs=require('./property-documents');
module.exports=async function(req,b){
 if(req.method!=='POST'||!['guest219_list','guest219_save'].includes(b.action))throw Error('Invalid guest job action.');
 const c=await docs.ctx(req,true);
 if(c.allowed||!['owner','admin','editor'].includes(c.role)||c.wid!==b.workspace)throw Error('Guest jobs require workspace-wide edit access in the current workspace.');
 const path='guest_jobs219?workspace_id=eq.'+encodeURIComponent(c.wid);
 if(b.action==='guest219_list'){
  const offset=Number(b.offset||0);
  if(!Number.isSafeInteger(offset)||offset<0)throw Error('Invalid page.');
  return {jobs:await supa(path+'&select=id,revision,data,updated_at&order=updated_at.desc,id.desc&limit=50&offset='+offset)};
 }
 const {id,revision,data:d}=b;
 if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id)||!Number.isSafeInteger(revision)||revision<0||!d)throw Error('Reopen the job.');
 const data={};
 for(const key of ['title','location','type','description','priority','status','access','phone','contractor','email','telephone','date','time','cost','notes']){
  const v=String(d[key]??'').trim();
  if(v.length>(['description','notes'].includes(key)?3000:250))throw Error('Shorten the '+key+' field.');
  data[key]=v;
 }
 if(!data.title||!['Repair','Viewing','Inspection','Other'].includes(data.type)||!['Normal','High','Urgent'].includes(data.priority)||!['New','Scheduled','In progress','Completed','Cancelled'].includes(data.status))throw Error('Check the title and job options.');
 if((data.time||data.status==='Scheduled')&&!data.date||data.date&&(!/^\d{4}-\d\d-\d\d$/.test(data.date)||!Number.isFinite(Date.parse(data.date))||new Date(data.date).toISOString().slice(0,10)!==data.date)||data.time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(data.time))throw Error('Enter a valid visit date and time.');
 if(data.cost&&!/^\d{1,10}([.,]\d{1,2})?$/.test(data.cost))throw Error('Check the cost in euros.');
 const rows=revision?await supa(path+'&id=eq.'+id+'&revision=eq.'+revision,{method:'PATCH',body:JSON.stringify({data,updated_at:new Date().toISOString(),revision:revision+1})}):await supa('guest_jobs219',{method:'POST',body:JSON.stringify({id,workspace_id:c.wid,created_by:c.user.id,data})});
 if(!rows?.length)throw Error('Job changed. Reopen the guest register before editing.');
 return {job:rows[0]};
};
