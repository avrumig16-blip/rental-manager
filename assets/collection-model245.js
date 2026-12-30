(function(root,make){if(typeof module==='object')module.exports=make(require('./stages245'));else root.Collection245=make(root.Stages245)})(globalThis,function(S){
const total=rows=>rows.reduce((sum,a)=>sum+a.amount,0);
function generate(balance,count,start,kind){
 if(!Number.isInteger(count)||count<1||count>120||!start||!Number.isSafeInteger(balance)||balance<count)throw Error('Check the first date, count and balance.');
 const each=Math.floor(balance/count);
 return Array.from({length:count},(_,i)=>{
 const d=new Date(start+'T12:00Z');if(kind==='Monthly'){const day=d.getUTCDate();d.setUTCMonth(d.getUTCMonth()+i,1);d.setUTCDate(Math.min(day,new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate()))}
 return {date:kind==='Weekly'?S.plus(start,7*i):kind==='Custom'&&i?'':d.toISOString().slice(0,10),amount:i===count-1?balance-each*i:each}
 })
}
function validate(rows,balance,day){
 if(!rows.length||rows.length>120||total(rows)!==balance||rows.some(({amount,date},i)=>!Number.isSafeInteger(amount)||amount<1||!/^\d{4}-\d\d-\d\d$/.test(date)||S.plus(date,0)!==date||date<= (i?rows[i-1].date:day)))throw Error('Use increasing future dates and positive amounts totalling the current balance.')
}
function progress(plan,activity,now){
 const rows=plan.rows.map((a,i)=>({...a,received:0,index:i,check:S.plus(a.date,plan.delay)+'T'+plan.time}));
 const available=Array.from(new Map(activity.filter(a=>a.entry&&!plan.baseline.includes(a.entry)).map(a=>[a.entry,a])).values());
 for(const a of available){
 const links=plan.links?.[a.entry];
 if(!links||total(links)!==-a.amount)continue;
 for(const l of links)if(rows[l.index])rows[l.index].received+=l.amount
 }
 return rows.map(a=>({...a,remaining:a.amount-a.received,status:a.amount===a.received?'Paid':a.check<=now?'Overdue':a.received?'Partly paid':'Upcoming'}))
}
const rank=r=>r.status==='Deadline expired'?0:['Failed','Complaint','Bounced','Unconfirmed','Submitting','Disputed','Missed instalment'].includes(r.status)?1:r.status==='Approval required'?2:r.status==='Scheduled'?4:['Paused','Active plan'].includes(r.status)?5:3;
function register(rows,f={}){
 const groups=new Map(),seen=new Set();
 for(const a of rows){
 if(!a.balance||seen.has(a.key)||f.search&&![a.name,a.place,a.month].join(' ').toLowerCase().includes(f.search.trim().toLowerCase())||f.property&&String(a.building)!==f.property||f.stage&&String(a.stage)!==f.stage||f.tab==='Needs attention'&&rank(a)>3||f.tab==='Past deadline'&&rank(a)!==0||f.tab==='Scheduled'&&rank(a)!==4||f.tab==='Paused'&&a.status!=='Paused')continue;
 seen.add(a.key);
 const key=a.group||a.tenant;
 if(!groups.has(key))groups.set(key,{key,rows:[],amount:0});
 const g=groups.get(key);g.rows.push(a);g.amount+=a.balance
 }
 const compare=(a,b)=>rank(a)-rank(b)||String(a.at||'').localeCompare(b.at||'');
 const items=Array.from(groups.values());for(const a of items)a.rows.sort(compare);items.sort((a,b)=>compare(a.rows[0],b.rows[0]));
 return {items,amount:total(items),count:items.length,attention:items.filter(a=>rank(a.rows[0])<=3).length,expired:items.filter(a=>!rank(a.rows[0])).length}
}
return {total,generate,validate,progress,register,rank}
});
