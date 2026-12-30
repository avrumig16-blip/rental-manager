'use strict';
const crypto=require('crypto'),core=require('./core'),statements=require('./statements'),enc=encodeURIComponent;
function slot(payment,tenant,pref,day){const due=String(payment.year)+'-'+String(payment.month).padStart(2,'0')+'-'+String(Math.min(28,Math.max(1,Number(tenant.rent_due_day)||1))).padStart(2,'0'),age=Math.floor((Date.parse(day+'T12:00Z')-Date.parse(due+'T12:00Z'))/86400000)-pref.first_days;return age<0?null:Math.floor(age/pref.repeat_days)}
module.exports={drain:async()=>({sent:0,checked:0}),slot};
