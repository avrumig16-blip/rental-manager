'use strict';
const core=require('./core'),mail=require('../assets/email-appearance196');
async function drain(){
 let count=0;const start=Date.now();
 while(count<5&&Date.now()-start<6000){
  const r=await core.supa('rpc/job_claim221',{method:'POST',body:'{}'});
  if(!r?.actor)break;
  const follow=r.kind==='follow',title=follow?'Private follow-up reminder':'Appointment reminder',due=follow?r.follow_at:r.visit;
  const when=new Date(due).toLocaleString('en-GB',{timeZone:'Europe/Brussels',dateStyle:'medium',timeStyle:'short'});
  const target='job_reminders221?actor=eq.'+encodeURIComponent(r.actor)+'&person_id=eq.'+encodeURIComponent(r.person_id)+(follow?'&follow_at=eq.'+encodeURIComponent(due):'&minutes_before=eq.'+r.minutes_before);
  if(!(await core.supa(target+'&select=person_id'))?.length)continue;
  const body='<p>'+mail.esc(r.title)+' · <strong>'+mail.esc(r.name)+'</strong></p><p>'+when+' (Brussels)</p><p>Open Jobs &amp; visits → People to follow up.</p>';
  const id=await require('./owner-collaboration').email(r.email,title,mail.frame({title,body,style:'B'}),['reminder221',r.actor,r.person_id,r.kind,Date.parse(due)].join('-'));
  if(!id)throw Error('Private reminder submission not confirmed');
  await core.supa(target,{method:'PATCH',body:JSON.stringify({lease_until:null,...follow?{follow_at:null}:{last_appointment:due}})});
  count++
 }
 return {count}
}
module.exports={drain};
