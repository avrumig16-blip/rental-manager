const {events,rule}=require('../assets/rules230'),m=require('./follow-model229'),B=require('./brief230'),{createHash}=require('crypto');
const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const time=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t),check=(x,msg)=>{if(!x)throw Error(msg)};
function defaults(){return {enabled:false,time:'07:00',days:B.days,window:120,quiet:false,paused:true,sections:B.sections,people:[],rules:[0,1,2,7,8,9].map(rule)}}
function validate(c,team){
 check(c&&['enabled','paused','quiet'].every(k=>typeof c[k]==='boolean')&&time(c.time)&&Array.isArray(c.days)&&c.days.every(x=>B.days.includes(x))&&Number.isInteger(c.window)&&c.window>=0&&c.window<=720,'Check the time, days and catch-up window.');
 check(Array.isArray(c.sections)&&c.sections.every(x=>B.sections.includes(x))&&Array.isArray(c.people)&&new Set(c.people.map(p=>p.id)).size===c.people.length,'Check recipients and sections.');
 if(c.enabled)check(c.days.length&&c.sections.length&&c.people.length,'Select staff, days and briefing sections.');
 for(const p of c.people){
  check(team.some(t=>t.id===p.id&&t.email),'A recipient is unavailable or lacks a verified email.');
  check(['All','Selected','Mine'].includes(p.scope)&&['Full list','Compact'].includes(p.detail)&&['en','nl'].includes(p.language)&&Array.isArray(p.properties)&&(p.scope!=='Selected'||p.properties.length),'Check the staff scope and language.')
 }
 check(Array.isArray(c.rules)&&c.rules.length<=50&&JSON.stringify(c).length<55000&&new Set(c.rules.map(r=>r.id)).size===c.rules.length,'Check for duplicate rule identifiers.');
 for(const r of c.rules){
  check(/^[\w-]{1,64}$/.test(r.id)&&events.includes(r.event)&&r.external===(events.indexOf(r.event)>=7)&&r.name.trim()&&r.days.length&&r.days.every(x=>B.days.includes(x))&&[r.time,r.start,r.end].every(time)&&r.start<r.end&&['Email','WhatsApp'].includes(r.channel),'Check rule names, days and quiet hours.');
  check([r.offset,r.repeat,r.max].every(Number.isInteger)&&Math.abs(r.offset)<=365&&r.max>=1&&r.max<=30&&r.repeat>=0&&r.repeat<=365,'Check rule offsets and repetitions.');
  if(r.external)check(r.template.trim()&&r.template.length<=2000&&r.mode==='Review','External messages require review. Automatic delivery needs verified contact preferences.');
  for(const id of [r.staff,r.escalate])if(id)check(team.some(t=>t.id===id),'Choose an active team member.')
 }
 return c
}
function plan(rows,c,t){
 const now=B.clock(t),items=[],seen=new Map();
 for(const r of c.rules){
  if(!r.enabled||r.external&&c.paused)continue;
  for(const row of rows){
   const x=m.present(row,now);if(x.state!=='Open'||r.property&&String(x.building)!==r.property||['Cancelled','Rescheduled'].includes(x.attendance))continue;
   const visit=['visit','viewing'].includes(x.type),invoice=x.missing.includes('Invoice')&&x.work==='Completed';
   const ok=[x.verify,x.missed,invoice,x.type==='quote'&&x.status==='Quotation missing',x.type==='approval',x.type==='contract',x.status==='Failed communication',visit&&!x.untimed&&x.appointment>now&&!x.finished&&!x.attendance?.includes('Attended'),x.view&&x.attendance==='Attended'&&!['Not interested','Withdrawn'].includes(row.data.interest),x.type==='rent'&&x.balance>0&&!x.ps.some(p=>p.left&&p.date>=now.slice(0,10)),invoice&&x.role==='Contractor',x.type==='response'][events.indexOf(r.event)];
   if(x.charge245&&r.external)continue;
   if(!ok||r.external&&!(x.participant||x.type==='rent'&&x.tenant))continue;
   const origin=r.event==='Missed payment promise'?x.ps.find(p=>p.left&&p.date<now.slice(0,10))?.date:invoice?row.data.completedOn||x.appointment:visit?x.appointment:x.original||B.clock(Date.parse(row.created_at));
   if(!origin)continue;
   for(let n=0;n<(r.repeat?r.max:1);n++){
    let d=m.shift(origin,r.offset+r.repeat*n),at=r.time;
    if(r.event==='Appointment'&&origin.length>=16)at=origin.slice(11,16);
    if(r.external&&at>=r.end){d=m.shift(d,1);at=r.start}
    if(r.external&&at<r.start)at=r.start;
    while(!r.days.includes(new Date(d).getUTCDay()))d=m.shift(d,1);
    const scheduled=B.instant(d+'T'+at);
    if(r.event==='Appointment'&&B.clock(scheduled)>=x.appointment)break;
    if(n+1<r.max&&r.repeat&&m.shift(origin,r.offset+r.repeat*(n+1))<now.slice(0,10))continue;
    const key=hash([x.key,r.event,r.external?r.channel:'Internal',origin,n]);
    const a={key,item:x.id,revision:x.revision,rule:r.id,kind:r.external?'Draft':'Check',recipient:n&&r.escalate||r.staff||x.staff||null,scheduled:new Date(scheduled).toISOString(),due:t>=scheduled,channel:r.external?r.channel:'Internal',event:r.event,name:r.name,title:x.title,person:x.person,template:r.template};
    if(seen.has(key)){seen.get(key).conflict=true;continue}
    seen.set(key,a);items.push(a)
   }
  }
 }
 return items.sort((a,b)=>a.scheduled.localeCompare(b.scheduled))
}
module.exports={defaults,validate,plan,hash};
