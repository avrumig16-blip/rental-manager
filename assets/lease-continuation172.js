/* Derived Flemish residential periods. Original contractual dates are never changed. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MR4ULeaseContinuation172=factory()})(typeof window==='object'?window:globalThis,function(){
 'use strict';
 function model(tenant,contracts=[],plan={},today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels'}).format(new Date()),linked){
  const L=typeof module==='object'&&module.exports?require('./lease-notice-model'):window.MR4ULeaseNotices;
  const t={...tenant,stay_notes:[tenant.stay_notes,tenant.notes].filter(Boolean).join(' ')},lease=linked||L.contract(t,contracts),valid=L.valid;
  const start=lease.start_date||plan.start_date||'',original=lease.end_date||plan.end_date||'',region=t.lease_region||plan.region||'',kind=lease.lease_kind==='review'?plan.lease_kind||'review':lease.lease_kind;
  const inactive=t.active===false||!!t.archived_at||['archived','inactive','ended'].includes(t.status),primary=typeof t.primary_residence==='boolean'?t.primary_residence:plan.primary_residence;
  const ends=[String(t.ended_at||'').slice(0,10),plan.notice_served_at?plan.notice_end_date:''].filter(valid).sort(),actual=ends[0]||'';
  const short=valid(start)&&valid(original)&&original>start&&original<=L.dayBefore(L.shift(start,36))&&kind==='short';
  const nine=valid(start)&&valid(original)&&Array.from({length:100},(_,i)=>L.dayBefore(L.shift(start,108+i*36))).includes(original);
  const ordinary=region==='flanders'&&primary!==false&&(!t.lease_kind||['residential','short','nine_year'].includes(t.lease_kind))&&!['short_stay','holiday','hotel','student','social','commercial'].includes(t.tenancy_type)&&['short','nine_year'].includes(kind)&&(short||nine);
  const uncertainNotice=!!(t.notice_date||plan.notice_served_at&&!valid(plan.notice_end_date));
  let end=original,continuing=false,basis='original';
  if(ordinary&&!inactive&&!actual&&!uncertainNotice&&valid(today)&&original<today){
   let months=108; // Always anchor extension dates to the original start.
   if(!short){months=108;while(L.dayBefore(L.shift(start,months))<original)months+=36;months+=36;}
   while(L.dayBefore(L.shift(start,months))<today)months+=36;
   end=L.dayBefore(L.shift(start,months));continuing=true;basis=months===108?'nine_year_from_start':'three_year_extension';
  }
  if(actual)end=actual;
  const ended=inactive||!!actual&&actual<=today,review=!ended&&!actual&&((valid(original)&&original<today&&!continuing)||uncertainNotice);
  return {start_date:start,original_end_date:original,current_end_date:end,actual_end_date:actual,continuing,basis,region,ended,requires_review:review,status:ended?'ended':actual?'notice_recorded':review?'review':continuing?'continuing':'current',source:L.SOURCE};
 }
 return {model};
});
