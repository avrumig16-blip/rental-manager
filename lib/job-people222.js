'use strict';
function clean(people){
 if(!Array.isArray(people))throw Error('Check the job participants.');
 const seen=new Set();
 return people.map((p,i)=>{
  const name=String(p.name||'').trim(),email=String(p.email||'').trim().toLowerCase(),phone=p.phone?.trim()?require('../assets/wa-gateway204-model').phone(p.phone,'BE'):'';
  if(!name||name.length>150||/[\r\n]/.test(name)||(!email&&!phone))throw Error('Person '+(i+1)+' needs a name and email or WhatsApp number.');
  if(email&&(/[,;\s]/.test(email)||require('./mail-recipients').addresses(email).length!==1))throw Error('Check the email for '+name);
  if(!['Broker','Viewer','Viewing agent','Inspector','Contractor','Participant'].includes(p.job_role))throw Error('Choose a role for '+name);
  for(const x of [phone,email].filter(Boolean)){if(seen.has(x))throw Error('Duplicate contact details for '+name);seen.add(x)}
  return {name,email,phone,job_role:p.job_role,appointment:p.appointment?new Date(p.appointment).toISOString():null}
 })
}
module.exports={clean};
