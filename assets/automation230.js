(function(){
'use strict';
const {createElement:h,useState:S,useEffect:E}=React,ic=window.Follow229.icon,el=(k,c,...kids)=>h(k,{className:c},...kids),div=(c,...kids)=>el('div',c,...kids);
const btn=(label,fn,cls='',disabled=false)=>h('button',{type:'button',className:cls,onClick:fn,disabled},label);
const field=(l,v,f,type='text')=>h('label',null,l,h(type==='textarea'?'textarea':'input',{type,value:v??'',onChange:e=>f(type==='number'?+e.target.value:e.target.value)}));
const sel=(l,v,f,opts)=>h('label',null,l,h('select',{value:v,onChange:e=>f(e.target.value)},...opts.map(x=>{const [id,n]=Array.isArray(x)?x:[x,x];return h('option',{key:id,value:id},n)})));
const tick=(l,on,f)=>h('label',{className:'fCheck'},h('input',{type:'checkbox',checked:!!on,onChange:e=>f(e.target.checked)}),l);
const box=(name,c,i,...kids)=>el('section','fBox',el('h3',c,ic(i),name),...kids);
const call=(workspace,op,p={})=>sysCall('automation230',{workspace,op,...p});
const flip=(arr,id)=>arr.includes(id)?arr.filter(x=>x!==id):[...arr,id];
const local=t=>t?new Date(t).toLocaleString('en-GB',{timeZone:'Europe/Brussels',dateStyle:'medium',timeStyle:'short'}):'None';
function next(c){
 const now=new Date().toLocaleString('sv-SE',{timeZone:'Europe/Brussels'}).slice(0,16).replace(' ','T');
 for(let i=0;i<8;i++){
  const d=new Date(Date.parse(now.slice(0,10))+i*86400000),v=d.toISOString().slice(0,10)+'T'+c.time;
  if(c.days.includes(d.getUTCDay())&&v>now){
   const trial=new Date(v+'Z');for(const hours of [2,1]){const t=+trial-hours*36e5;if(new Date(t).toLocaleString('sv-SE',{timeZone:'Europe/Brussels'}).slice(0,16).replace(' ','T')===v)return local(t)}
   return v.slice(0,10)+' 03:00'
  }
 }
 return 'Choose weekdays'
}
const week=(days,f)=>div('week230',...['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((v,i)=>{const n=(i+1)%7;return h('button',{key:n,type:'button','aria-pressed':days.includes(n),onClick:()=>f(flip(days,n)),className:days.includes(n)?'fSelected':''},days.includes(n)&&ic('check',15),v)}));
function Panel({workspace,db,close}){
 const [info,I]=S(),[c,C]=S(),[dirty,D]=S(false),[tab,T]=S(0),[person,P]=S(''),[edit,A]=S(''),[preview,V]=S(),[busy,L]=S(false),[err,X]=S(''),[notice,N]=S(''),[filter,F]=S(''),[kind,K]=S('');
 const run=async fn=>{if(busy)return;L(true);X('');N('');try{await fn()}catch(e){X(e.message)}finally{L(false)}};
 const load=async()=>{const r=await call(workspace,'get');I(r);C(r.config);D(false);P(r.config.people[0]?.id||'')};
 E(()=>{run(load)},[]);
 const Dialog=window.MR4UTenants95.Dialog,dialog=(body,actions)=>h(Dialog,{title:'Notifications & automation',wide:true,className:'fcDialog229 auto230',dirty,busy,onClose:close,footer:div('fc229 fFoot',btn('Cancel',async()=>{if(!dirty||await appConfirm('Discard unsaved changes?'))close()},'',busy),...actions)},div('fc229',err&&div('fError',err),notice&&div('mint fFact',notice),body));
 if(!info)return dialog(busy?'Checking settings…':btn('Retry',()=>run(load)),[]);
 const put=obj=>{D(true);C({...c,...obj});V(null)};
 const team=info.team,who=id=>team.find(t=>t.id===id)?.name||'Former member',options=team.map(t=>[t.id,t.name]);
 const properties=db.buildings.map(b=>[String(b.id),b.address||b.name||String(b.id)]);
 const p=c.people.find(x=>x.id===person)||c.people[0],change=obj=>put({people:c.people.map(x=>x===p?{...x,...obj}:x)});
 const add=id=>{if(id){P(id);put({people:[...c.people,{id,scope:'All',language:'en',detail:'Full list',properties:[],private:false}]})}};
 const rule=c.rules.find(x=>x.id===edit),update=(r,obj)=>put({rules:c.rules.map(x=>x===r?{...r,...obj}:x)});
 const set=obj=>update(rule,obj);
 const previewNow=()=>run(async()=>V(await call(workspace,tab?'rules':'preview',{config:c,person:p?.id})));
 const save=()=>run(async()=>{
  if(!c.paused&&c.rules.some(r=>r.enabled)){
   const plan=await call(workspace,'rules',{config:c});V(plan);
   if(plan.conflicts)throw Error('Overlapping rules. Pause one before saving.');
   if(!await appConfirm(plan.count+' matching checks or drafts before pauses. No external messages will be sent. Save rules?'))return
  }
  if(info.history.some(x=>x.status==='Approved')&&!await appConfirm('Changing settings cancels existing scheduled appointment emails. Continue?'))return;
  if(c.enabled&&!await appConfirm('Enable private briefing delivery to '+c.people.length+' staff at '+c.time+' Brussels time?'))return;
  await call(workspace,'save',{config:c,version:info.version});close()
 });
 const tabs=div('nav230',...['Morning briefing','Reminder rules','Delivery history'].map((name,i)=>btn([ic(['calendar','bell','mail'][i]),name],()=>{T(i);V(null);X('')},i===tab?'on230':'')));
 const morning=div('fStack',box('Delivery schedule','mint','calendar',div('fLine',tick('Daily email',c.enabled,v=>put({enabled:v})),field('Time',c.time,v=>put({time:v}),'time'),div('fFact',ic('calendar'),'Europe/Brussels')),week(c.days,days=>put({days})),
 h('details',null,h('summary',null,'Quiet days and late delivery'),tick('Skip quiet days',c.quiet,quiet=>put({quiet})),field('Catch-up window in minutes',c.window,window=>put({window}),'number'))),
 box('Recipients','blue','user',div('fLine',...c.people.map(x=>div('chip230',btn(who(x.id),()=>P(x.id),x===p?'fSelected':''),btn('×',()=>put({people:c.people.filter(y=>y!==x)})))),sel('','',add,[['','+ Add staff'],...options.filter(([id])=>!c.people.some(x=>x.id===id)&&team.find(t=>t.id===id).verified)])),
 team.filter(t=>!t.verified).map(t=>div('amber',t.name+' · Verified email required')),
 p&&div('fGrid',sel('Scope',p.scope,scope=>change({scope}),[['All','All authorised properties'],['Mine','Assigned to this person'],['Selected','Selected properties']]),sel('Language',p.language,language=>change({language}),[['en','English'],['nl','Nederlands']])),
 p?.scope==='Selected'&&div('fGrid',...properties.map(([id,n])=>tick(n,p.properties.includes(id),()=>change({properties:flip(p.properties,id)})))),
 div('fFact',ic('lock'),'Each person receives only permitted records.')),
 box('Include in briefing','purple','mail',div('fGrid',...info.sections.map(l=>tick(l,c.sections.includes(l),()=>put({sections:flip(c.sections,l)})))),
 p&&div('fGrid',sel('Detail level',p.detail,detail=>change({detail}),['Full list','Compact']),tick('Hide names and amounts',p.private,v=>change({private:v})))));
 const list=external=>box(external?'External reminders':'Internal checks',external?'purple':'mint',external?'mail':'bell',
 external&&div('fLine',tick('Pause external reminders',c.paused,paused=>put({paused})),'Review before sending'),
 div('rule230 blue','Check','When',external?'Channel':'Assigned to'),
 ...c.rules.filter(r=>r.external===external).map(r=>div('rule230',btn(r.name,()=>A(r.id),'fLink'),(r.offset<0?Math.abs(r.offset)+' days before':r.offset?'After '+r.offset+' days':'Same day')+' · '+r.time,btn(r.enabled?'Pause':'Resume',()=>update(r,{enabled:!r.enabled}),r.enabled?'fSelected':''),el('small','',external?r.channel:!r.staff?'Job manager':who(r.staff)))));
 const form=rule&&box('Edit rule','blue','bell',div('fGrid',field('Name',rule.name,name=>set({name})),sel('Event',rule.event,v=>{const base=Rules230.rule(Rules230.events.indexOf(v));set({...base,id:rule.id})},Rules230.events),field('Category',rule.category,category=>set({category})),sel('Property',rule.property,property=>set({property}),[['','All authorised'],...properties]),sel('Assigned staff',rule.staff,staff=>set({staff}),[['','Record manager'],...options]),field('Recipient role',rule.role,role=>set({role})),field('Offset in days',rule.offset,offset=>set({offset}),'number'),field('Local time',rule.time,time=>set({time}),'time'),field('Allowed from',rule.start,start=>set({start}),'time'),field('Quiet after',rule.end,end=>set({end}),'time'),field('Repeat every (days)',rule.repeat,repeat=>set({repeat}),'number'),field('Maximum occurrences',rule.max,max=>set({max}),'number'),sel('Escalate to',rule.escalate,escalate=>set({escalate}),[['','None'],...options]),rule.external&&sel('Channel',rule.channel,channel=>set({channel}),['Email','WhatsApp'])),week(rule.days,days=>set({days})),rule.external&&field('Message for review',rule.template,template=>set({template}),'textarea'),rule.stop,tick('Enabled',rule.enabled,enabled=>set({enabled})),div('fLine',btn('Duplicate',()=>{const id=crypto.randomUUID();put({rules:[...c.rules,{...rule,id,name:rule.name+' copy',enabled:false}]});A(id)}),btn('Done',()=>A(''))));
 const rules=form||div('fStack',list(false),list(true),btn('+ Add rule',()=>{const id=crypto.randomUUID();put({rules:[...c.rules,{...Rules230.rule(0),id}]});A(id)}));
 const fact=(i,s)=>div('fFact',ic(i),s),summary=div('fSummary',h('h2',null,tab?'Rule summary':'Delivery summary'),...(tab?[fact('calendar',c.rules.filter(r=>r.enabled&&!r.external).length+' internal checks'),fact('mail',c.rules.filter(r=>r.enabled&&r.external).length+' draft rules'),fact('lock',info.history.some(x=>x.status==='Approved')?'Approved emails scheduled':'Automatic sending off'),div('amber fFact','Recheck payments and cancellations before sending.')]:[fact('calendar',(c.enabled?'Next run · ':'Off · Next if enabled · ')+next(c)),fact('calendar',c.days.length===7?'Every day':c.days.length===1?'Weekly':c.days.length+' days a week'),fact('user',c.people.length+' private emails'),p&&fact('file',who(p.id)+' · '+p.scope+' · '+p.detail),fact('lock',c.paused?'External reminders paused':'Review before sending'),fact('check','Last successful run · '+local(info.last)),btn('Send test to myself',()=>run(async()=>{if(await appConfirm('Send one test only to your verified email?'))N('TEST · '+(await call(workspace,'test',{config:c})).status)}),'fAction',busy)]),info.problem&&div('fError',info.problem));
 const history=div('fStack',info.name+' · Europe/Brussels',div('fGrid',sel('Status',filter,F,[['','All'],...new Set(info.history.map(x=>x.status))]),sel('Type',kind,K,[['','All'],...new Set(info.history.map(x=>x.kind))])),
 ...info.history.filter(x=>(!filter||x.status===filter)&&(!kind||x.kind===kind)).map(x=>h('details',{className:'fBox',key:x.id},h('summary',null,x.kind+' · '+(x.recipient?who(x.recipient):'Unassigned')+' · '+local(x.scheduled)+' · '+x.status),local(x.updated_at)+' · '+x.attempts+' attempts · '+(x.provider||'No provider reference')+' · '+(x.reason||''),x.kind==='Briefing'&&x.status==='Failed'&&btn('Retry failed',()=>run(async()=>{await call(workspace,'retry',{id:x.id});await load()})),x.status==='Approved'&&btn('Cancel scheduled email',()=>run(async()=>{if(await appConfirm('Cancel this approved email?')){await call(workspace,'stop',{id:x.id});await load()}}),'',dirty),x.rule_id&&btn('Open rule',()=>{A(x.rule_id);T(1)}))),!info.history.length&&'No activity yet.');
 const authorise=a=>run(async()=>{
  if(dirty)throw Error('Save settings first, then preview the saved rule.');
  V(await call(workspace,'appointment',{version:info.version,key:a.key}))
 });
 const confirmAuto=()=>run(async()=>{
  if(!await appConfirm('I confirm this recipient opted in. Send this one private appointment email automatically to '+preview.to+' at '+local(preview.scheduled)+'?'))return;
  await call(workspace,'approve',{key:preview.key,version:info.version,fingerprint:preview.fingerprint,consent:true});V(null);await load();N('Appointment email scheduled.')
 });
 const view=preview&&(preview.html?div('fStack',preview.to?'To '+preview.to+' · '+local(preview.scheduled):preview.sample?'Sample preview · live data unavailable':preview.subject,h('iframe',{sandbox:'',title:'Briefing preview',srcDoc:preview.html})):div('fStack',preview.count+' checks and drafts before pauses'+(preview.count>100?' · first 100 shown':''),...preview.items.map(a=>div('fFact',a.name+' · '+a.title+' · '+(a.person||'')+' · '+local(a.scheduled)+(a.conflict?' · Overlap':''),!a.due&&!a.conflict&&a.event==='Appointment'&&a.channel==='Email'&&!c.paused&&btn('Review for automatic send',()=>authorise(a),'',busy)))));
 return dialog(div('fStack',tabs,tab===2?history:div('fSplit',view||(tab?rules:morning),summary)),tab===2?[btn('Refresh',()=>run(load),'',busy||dirty)]:[btn(preview?'Back to edit':tab?'Preview rules':'Preview briefing',preview?()=>V(null):previewNow,'fAction',busy),preview?.to?btn('Authorise this email',confirmAuto,'fPrimary',busy):btn('Save settings',save,'fPrimary',busy)])
}
function Entry({workspace,db,openItem,version}){
 const [show,SShow]=S(false),[inbox,I]=S(),[error,X]=S('');
 const load=()=>call(workspace,'inbox').then(I).catch(e=>X(e.message));
 E(()=>{if(workspace&&canEditWorkspace()&&!show)load()},[workspace,show,version]);
 const act=async(q,op)=>{try{X('');if(op!=='draft'&&!await appConfirm('Confirm '+op+'?'))return;const r=await call(workspace,op,{id:q.id});if(op==='draft')openItem({x:r.item,mode:r.channel==='WhatsApp'?'WhatsApp':'Email',automation:q.id,note:r.note});else load()}catch(e){X(e.message)}};
 return div('entry230',inbox?.manage&&btn([ic('bell'),'Notifications & automation'],()=>SShow(true),'fOpen229'),inbox?.alert&&div('amber','Check delivery history'),show&&h(Panel,{workspace,db,close:()=>SShow(false)}),error&&el('small','',error),
 openItem&&inbox?.tasks.length>0&&h('details',null,h('summary',null,'Checks and drafts ('+inbox.tasks.length+')'),...inbox.tasks.map(q=>div('fLine',q.event+' · '+q.title+' · '+q.channel,btn('Review',()=>act(q,'draft')),btn('Snooze',()=>act(q,'snooze')),btn('Cancel',()=>act(q,'cancel')),btn('Mark reviewed',()=>act(q,'complete'))))))
}
window.Auto230={Entry,Panel};
})();
