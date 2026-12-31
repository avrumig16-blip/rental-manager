(function(root,make){if(typeof module==='object')module.exports=make();else root.Stages245=make()})(globalThis,function(){
'use strict';
const titles=['Rent reminder','Second rent reminder','Third rent reminder','Formal notice of default'];
const defaults={days:[3,15,14,14],time:'09:00',auto:[false,false,false]};
function clock(t=Date.now()){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels',dateStyle:'short',timeStyle:'short'}).format(new Date(t)).replace(' ','T')}
function plus(day,n){return new Date(Date.parse(day+'T12:00Z')+86400000*n).toISOString().slice(0,10)}
function state(row,c={},control={},logs=[],now=clock()){
 const day=now.slice(0,10),sent=logs.filter(l=>l.sent),stage=c.people?.length?Math.min(...c.people.map(p=>Math.max(0,...sent.filter(h=>h.person===p.email).map(h=>h.stage)))):Math.max(0,...sent.map(l=>l.stage)),last=sent.filter(l=>l.stage===stage).map(x=>x.sent).sort().pop();
 const base={stage,last,deadline:sent.find(l=>l.stage===4)?.deadline},stop=(status,next='',at='')=>({...base,status,next,at});
 if(!row.balance)return stop('Settled','Paid in full');
 if(row.issue&&/dispute|reconcile/i.test(row.issue))return stop('Manual review',row.issue);
 if(stage===4&&!base.deadline)return stop('Manual review','Verify notice deadline');
 const trouble=logs.find(l=>['Submitting','Failed','Bounced','Unconfirmed','Complaint'].includes(l.state));
 if(trouble)return stop(trouble.state,'Review delivery');
 if(control.plan?.state==='Active'&&row.balance&&row.activity){
 const progress=(typeof module==='object'?require('./collection-model245'):globalThis.Collection245).progress(control.plan,row.activity,now);
 const late=progress.filter(a=>a.status==='Overdue'&&a.remaining>0);
 if(row.issue||row.activity.some(a=>a.entry&&!control.plan.baseline.includes(a.entry)&&!control.plan.links[a.entry]))return stop('Manual review','Reconcile plan payments');
 if(late.length)return stop('Missed instalment','Review plan · €'+(late.reduce((a,b)=>a+b.remaining,0)/100).toFixed(2),late[0].check);
 return stop('Active plan','Review plan',progress.find(a=>a.remaining)?.date)
 }
 if(stage===4&&control.task?.resolved)return stop('Resolved','Recorded resolution');
 if(stage===4&&control.task?.date>day)return stop('Follow-up scheduled',control.task.next,control.task.date);
 if(stage===4&&(sent.some(l=>l.channel==='Email + post pending')||c.channel==='both')&&sent.some(l=>l.stage===4&&!l.evidence?.some(e=>e.tracking))&&day<=base.deadline)return stop('Post outstanding','Record registered post',base.deadline);
 if(stage===4)return stop(base.deadline<day?'Deadline expired':'Notice dispatched',base.deadline<day?'Management review':'Payment deadline',base.deadline);
 if(control.paused)return stop('Paused',control.reason);
 if(row.issue||!c.checked||c.until<day||!c.people?.length)return stop('Manual review',row.issue||'Verify lease and recipients');
 if(logs.some(l=>l.state==='Print ready')&&!c.people.some(p=>!logs.some(l=>l.person===p.email&&l.stage===4)))return stop('Print ready','Record registered post');
 if(stage&&(!c.people.every(p=>sent.some(l=>l.stage===stage&&l.person===p.email))))return stop('Manual review','Complete private dispatches');
 const gap=Math.max(c.days[stage],stage&&stage<3?1:0,stage===1&&c.book?15:0);
 const at=[plus(last?last.slice(0,10):row.due,gap)+'T'+c.time,control.after||'',c.notBefore+'T00:00'].sort().pop();
 if(at.slice(0,10)>c.until)return stop('Manual review','Renew verification');
 if(logs.some(l=>l.state==='Retry'))return stop('Manual review','Review retry',at);
 if(stage===3)return stop(at<=now?'Approval required':'Waiting period',at<=now?'Review notice':'Review after',at);
 if((c.defaultsAt&&at<=c.defaultsAt)||(control.reviewOnly&&control.reviewOnly===stage+1))return stop('Manual review','Review overdue action',at);
 if(!c.auto[stage])return stop('Manual review',titles[stage],at);
 const next=at<now&&at.slice(0,10)<day?day+'T'+c.time:at;
 return stop('Scheduled',titles[stage],next)
}
return {titles,defaults,state,clock,plus}
});
