(function(){
'use strict';
const h=React.createElement,S=React.useState;
const stamp=d=>new Date(d).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Brussels'});
const roles222=['Viewer','Broker','Viewing agent','Contractor','Inspector','Participant'];
function role222(p,change){
 return h('label',null,'Role on job',h('select',{value:p.job_role||'Participant',onChange:e=>change(e.target.value)},roles222.map(x=>h('option',{key:x},x))))
}
function brussels222(v){
 if(!v)return null;
 const found=[2,1].map(n=>new Date(Date.parse(v+':00Z')-n*3600000).toISOString()).find(x=>new Date(x).toLocaleString('sv-SE',{timeZone:'Europe/Brussels'}).slice(0,16).replace(' ','T')===v);
 if(!found)throw Error('Choose a valid Brussels appointment time.');
 return found
}
window.brussels227=brussels222;window.team222=j=>[...new Set([j.contractor_name,...(j.team222||[]).filter(x=>x.job_role!=='Viewer').map(x=>x.name)].filter(Boolean))];
window.people222=(rows=[])=>rows.map((p,i)=>{
 if(!p.name?.trim()||!(p.email?.trim()||p.phone?.trim()))throw Error('Add a name and email or WhatsApp number for person '+(i+1)+', or remove the empty row.');
 return {...p,appointment:brussels222(p.local)}
});
window.Roster222=function({db,draft:d,change,view}){
 const rows=d.pending222||[],add=(job_role,p={})=>change([...rows,{key:crypto.randomUUID(),name:p.name||'',email:p.email||'',phone:p.whatsapp_enabled201===false?'':p.phone||'',job_role}]);
 const button=(label,fn)=>h('button',{type:'button',onClick:fn},label);
 return h('div',{className:'roster222'},h('h3',null,'Assigned people & viewers'),h('small',null,'Add as many people as needed. Each receives a private copy after you review and send.'),
 (d.team222||[]).map((p,i)=>h('div',{key:i},p.name+' · '+p.job_role)),
 d.contractor_name&&!(d.team222||[]).some(p=>p.name===d.contractor_name)&&!rows.some(p=>p.name===d.contractor_name)&&button('Include '+d.contractor_name+' in private invitations',()=>add(view?'Viewing agent':'Contractor',{name:d.contractor_name,email:d.contractor_email,phone:d.contractor_phone})),h(window.MR4UContacts199.Picker,{db,label:'Add from Contacts',onSelect:p=>p&&add(p.roles?.includes('broker')?'Broker':p.roles?.includes('viewing_agent')?'Viewing agent':view?'Viewer':'Contractor',p)}),
 rows.map((p,i)=>{
 const patch=x=>change(rows.map((v,k)=>k===i?{...v,...x}:v));
 const field=(key,label,type='text')=>h('label',null,label,h('input',{type,value:p[key]||'',onChange:e=>patch({[key]:e.target.value})}));
 return h('div',{key:p.key,className:'roster222-row'},role222(p,job_role=>patch({job_role})),field('name','Name'),field('email','Email','email'),field('phone','WhatsApp number','tel'),field('local','Own time · Brussels (optional)','datetime-local'),button('Remove',()=>change(rows.filter(x=>x!==p))))
 }),
 h('div',{className:'vi221-buttons'},button('+ Broker',()=>add('Broker')),view&&button('+ Viewer',()=>add('Viewer')),button('+ Person',()=>add(view?'Viewing agent':'Contractor'))),
 h('small',null,'Leave individual times blank to use the shared visit below.'))
};
window.Viewing221=function({db,job,initialChannel,onPrimary,onRoster,editable,closeView,editView,terms,filesPane}){
 const [note236,Note236]=S('');
 const [choices,Choices]=S(null),[includeAccess,IncludeAccess]=S(job.job_type197!=='viewing'&&!job.plan227?.noAccess),[focus,Focus]=S(''),[log,Log]=S(false),[join,Join]=S(false),[tab,Tab]=S('People'),[methods,Methods]=S({}),[list,L]=S([]),[checked,C]=S([]),[dialog,D]=S(''),[draft,F]=S({}),[error,E]=S(''),[busy,B]=S(false),[message,M]=S(''),[batch,T]=S([]),[index,I]=S(0),[ready,R]=S(false),lock=React.useRef(false);
 const call=(action,data={})=>sysCall('view221_'+action,{id:job.id,job_revision:job.revision,...data});
 const via=p=>methods[p.id]||(p.events.find(m=>m.kind==='WhatsApp'||m.kind==='Email')?.kind==='WhatsApp'&&p.phone?'wa':p.email?'email':'wa');
 const viewing=job.job_type197==='viewing',name221=viewing?'Viewing':job.title;
 const stages=['New','Invitation sent','Awaiting reply','Confirmed','Reschedule requested','Viewed','Interested','Documents requested','Not interested','Declined','No show','Cancelled'];
 const stopped=p=>['Cancelled','Declined'].includes(p.stage);
 const invitation=p=>p.events.find(x=>x.invitation);
 const active=list.filter(p=>!p.archived_at),selected=active.filter(p=>checked.includes(p.id));
 const load=async(initial=false)=>{const r=await call('list');L(r.people);if(initial===true&&initialChannel&&editable)begin225(r.people);onRoster?.(r.people.filter(p=>!p.archived_at).map(({id,name,job_role,stage})=>({id,name,job_role,stage})));if(focus)F(r.people.find(x=>x.id===focus)||{});R(true);return r.people.find(x=>x.id===focus)};
 const run=async fn=>{if(lock.current)return;lock.current=true;E('');B(true);try{await fn()}catch(e){E(/viewing_people221|job_reminders221|schema cache/i.test(e.message)?'Install V221.sql in Supabase to enable job participants.':e.message)}finally{lock.current=false;B(false)}};
 React.useEffect(()=>{run(()=>load(true))},[]);
 const btn=(name,onClick,primary=false,disabled=false)=>h('button',{type:'button',onClick,disabled:busy||disabled,className:primary?'primary':''},name);
 const close=()=>{if(!lock.current){D('');E('');T([]);Choices(null);Note236('')}};
 const current=list.find(p=>p.id===focus),dirty=!!current&&draft.id===current.id&&current!==draft;
 const discard=async()=>!dirty||await appConfirm('Discard unsaved participant changes?');
 const open=async p=>{if(!await discard())return;F(p||{stage:'New',job_role:viewing?'Viewer':'Contractor'});Log(false);E('');if(p&&!p.archived_at){Focus(p.id);D('')}else{Focus('');D('person')}};
 const back=async()=>{if(await discard()){Focus('');F({});Log(false)}};
 const defaultMessage=viewing?'Please confirm your availability for this property viewing.':(job.job_type197||'repair')==='repair'?(job.description?.trim()||'Please review the repair request.'):'Please confirm your availability for this appointment.';

 const primaryDest=initialChannel==='email'?job.contractor_email:job.contractor_phone;
 const hasPrimary=options=>primaryDest&&onPrimary&&!options.some(x=>dest(x)&&dest(x).toLowerCase()===primaryDest.toLowerCase());
 function begin225(rows){
  const channel=initialChannel==='email'?'email':'wa',call=initialChannel==='call';
  const options=rows.filter(p=>!p.archived_at).map(p=>({p,channel,call}));
  if(!options.length)return;
  const eligible=options.filter(x=>!stopped(x.p)&&dest(x));
  write(!hasPrimary(options)&&options.length===1&&eligible.length?[eligible[0].p]:[],channel,call);
  Choices(options)
 }
 const write=(people,via,call=false)=>{Choices(null);Note236('');IncludeAccess(!viewing&&!job.plan227?.noAccess);T(people.map(p=>({p,channel:via,call})));I(0);M(call?'Please send me a WhatsApp call invitation link by email so we can discuss the appointment.':viewing?'Here are the details for your property viewing.':'Here are the details for this job. Please let me know if you have any questions.');E('');D('compose')};
 const save=(remove,after)=>run(async()=>{
  if(remove&&!await appConfirm('Remove this person from this job? Their history will stay under Removed.'))return;
  if(log&&!remove&&!draft.log?.trim())throw Error('Enter your call notes or cancel the log.');
  const {id,revision,name,email,phone,stage,notes,appointment,reminder}=draft;
  await call(remove?'remove':'save',{person:{id,revision,name,email,phone,job_role:draft.job_role,stage,notes,appointment:appointment||null,reminder:stopped(draft)?null:reminder,log:log?draft.log:null}});
  D('');if(remove)Focus('');Log(false);Methods({...methods,[id]:undefined});C(checked.filter(x=>x!==id));const refreshed=await load();if(after&&refreshed)after(refreshed)
 });
 const review=(group=batch,text=message)=>run(async()=>{
  const next=[];
  for(const {p,channel,call:requestCall,invitation:invite} of group){
   const params={accessNote236:includeAccess&&channel==='email'?note236:'',follow225:!requestCall,access225:includeAccess&&!requestCall,full222:!requestCall,person_id:p.id,revision:p.revision,channel,call:!!requestCall,invitation:!!invite};
   try{
    const preview=await call('preview',{...params,message:text});
    next.push({p,channel,call:requestCall,invitation:invite,preview,params,request_id:crypto.randomUUID()})
   }catch(e){throw Error(p.name+' · '+e.message)}
  }
  T(next);I(0);D('review')
 });
 const send=()=>run(async()=>{
  const repeated=batch.filter(x=>x.invitation&&(invitation(x.p)||stopped(x.p)));
  if(repeated.length&&!await appConfirm('Previously invited or declined/cancelled · '+repeated.map(x=>x.p.name).join(', ')+'. Send another invitation?'))return;
  D('results');const next=batch.slice();
  for(const [i,x] of batch.entries()){
   let status;
   try{const r=await call('send',{...x.params,request_id:x.request_id,snapshot:x.preview.snapshot,preview_token:x.preview.preview_token,confirmed:true});status=r.status}
   catch(e){status='Check history before retrying · '+e.message}
   next[i]={...x,status};T([...next])
  }
  C([]);await load()
 });
 const field=(key,label,area=false)=>h('label',null,label,h(area?'textarea':'input',{value:draft[key]||'',rows:3,onChange:e=>F({...draft,[key]:e.target.value})}));
 const actions=p=>h('div',{className:'vi221-buttons'},btn('Email',()=>write([p],'email'),false,!p.email),btn(h(React.Fragment,null,h('img',{src:'assets/contact-whatsapp197.png',alt:'',width:16,height:16}),' WhatsApp'),()=>write([p],'wa'),false,!p.phone));
 const errorBox=error&&h('p',{role:'alert',className:'security-error'},error);
 const person=dialog==='person',composing=dialog==='compose',reviewing=dialog==='review',archived=!!draft.archived_at,canEdit=editable&&!archived,recipient=batch[index],dest=({p,channel})=>channel==='email'?p.email:p.phone;
 const n=selected.length,emails=selected.filter(p=>via(p)==='email').length;
 const title='Review '+n+' invitation'+(n===1?'':'s');
 function start(){const group=selected.map(p=>({p,channel:via(p),invitation:true})),text=defaultMessage;M(text);T(group);I(0);return review(group,text)}
 const building=db.buildings.find(b=>String(b.id)===String(job.building_id)),unit=db.units.find(u=>String(u.id)===String(job.unit_id)),where=building?MR4UAddress.short(building):job.guest_address220||'Guest job',v=job.viewing_terms198||{};
 const money=x=>x==null?'—':new Intl.NumberFormat('en-GB',{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:2}).format(x);
 const time=job.visit_date213||job.visit_start,date=time?new Date(job.visit_date213?time+'T12:00:00Z':time).toLocaleDateString('en-GB',{timeZone:'Europe/Brussels',weekday:'short',day:'numeric',month:'short',year:'numeric'}).replace(',','')+(job.visit_start?' · '+new Date(job.visit_start).toLocaleTimeString('en-GB',{timeZone:'Europe/Brussels',hour:'2-digit',minute:'2-digit'}):' · Time to confirm'):'Time to arrange';
 const icon=(type,size=22)=>h('svg',{viewBox:'0 0 24 24',width:size,height:size,fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:type==='mail'?'M2 5h20v14H2z M2 5l10 8L22 5':type==='date'?'M4 5h16a2 2 0 012 2v13H2V7a2 2 0 012-2 M7 2v6m10-6v6M2 11h20':'M2 12a7 3 0 1014 0a7 3 0 10-14 0M2 12v7a7 3 0 0014 0v-7M2 15.5a7 3 0 0014 0M8 6a7 3 0 1014 0a7 3 0 10-14 0M8 6v3m14-3v8q0 2-5 3m5-7q0 2-5 3'}));
 const row=p=>h('div',{key:p.id,className:'vin-row'},
 h('input',{type:'checkbox','aria-label':'Select '+p.name,disabled:busy||!editable||!!p.archived_at,checked:checked.includes(p.id),onChange:e=>C(e.target.checked?[...checked,p.id]:checked.filter(x=>x!==p.id))}),
 h('button',{type:'button',className:'vin-name',disabled:busy,onClick:()=>open(p)},h('span',{className:'vi221-initial'},p.name.split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()),h('span',null,h('u',null,p.name),h('small',null,(p.job_role||'Participant')+' · '+p.stage+(p.appointment?' · '+stamp(p.appointment):''))),h('span',null,'›')),
 h('div',{className:'vin-method'},via(p)==='wa'?h('img',{src:'assets/contact-whatsapp197.png',width:21,height:21,alt:''}):icon('mail',20),h('select',{ref:el=>el?.style.setProperty('padding-left','46px','important'),'aria-label':'Delivery method for '+p.name,value:via(p),disabled:busy||!editable||!!p.archived_at,onChange:e=>Methods({...methods,[p.id]:e.target.value})},h('option',{value:'email',disabled:!p.email},'Email'),h('option',{value:'wa',disabled:!p.phone},'WhatsApp'))),
 h('span',{className:'vin-status',title:invitation(p)?stamp(invitation(p).date):''},invitation(p)?.state||'Not sent'));
 const blocked=!batch.length||batch.some(x=>!dest(x));
 const checkAll=h('input',{type:'checkbox','aria-label':'Select all invitees',checked:!!n&&active.every(p=>stopped(p)||checked.includes(p.id)),disabled:busy||!editable||!active.length,onChange:e=>C(e.target.checked?active.filter(p=>!stopped(p)).map(p=>p.id):[])});
 const footer=tab==='People'&&editable&&!focus?h('div',{className:'vin-foot'},h('div',null,h('b',null,n+' selected · '+emails+' email'+(emails===1?'':'s')+' · '+(n-emails)+' WhatsApp'),h('small',null,'Each person receives a separate invitation.')),btn(busy&&n?'Preparing…':title+'  →',start,true,!n)):null;
 function local(v){
  if(!v)return '';
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(v)).map(x=>[x.type,x.value]));
  return parts.year+'-'+parts.month+'-'+parts.day+'T'+parts.hour+':'+parts.minute
 }
 function clock(label,value,set){
  return h('label',null,label,h('input',{type:'datetime-local',value:local(value),onChange:e=>{
   const v=e.target.value;if(!v){set(null);return}
   const instant=[2,1].map(n=>new Date(Date.parse(v+':00Z')-n*3600000).toISOString()).find(x=>local(x)===v);
   if(!instant){E('This time does not exist in Brussels. Choose another time.');return}E('');set(instant)
  }}))
 }
 const schedule=()=>h('div',{className:'vin-dates'},clock('Individual appointment · Brussels',draft.appointment,x=>F({...draft,appointment:x})),h('small',null,draft.appointment?'Clear this field to use the job appointment.':'Job default · '+date));
 const contact222=(p,via,call=false)=>{
 const next=x=>write([x],via,call);
 if(dirty||log)return appConfirm('Save your changes and open a private message for '+p.name+'?').then(ok=>ok&&save(false,next));
 next(p)
 };
 const contactInvite222=p=>{
 const next=x=>{M(defaultMessage);T([{p:x,channel:via(x),invitation:true}]);I(0);D('compose')};
 if(dirty||log)return appConfirm('Save changes before preparing this invitation?').then(ok=>ok&&save(false,next));
 next(p)
 };
 const updateReminder=x=>F({...draft,reminder:{...draft.reminder,...x,changed:true}});
 function follow(){
  const p=draft,first=(p.name||'').split(' ')[0],privateReminder=p.reminder||{};
  return h('div',{className:'vin-split'},
   h('div',{className:'vin-list'},h('div',{className:'vi221-buttons'},h('h3',null,'People'),editable&&btn('+ Add person',()=>open())),
    btn('← Invitations',back),active.map(x=>h('button',{type:'button',className:'vin-person'+(x.id===focus?' selected':''),key:x.id,onClick:()=>open(x)},h('span',{className:'vi221-initial'},x.name.split(/\s+/).slice(0,2).map(a=>a[0]).join('').toUpperCase()),h('b',null,x.name),h('span',{className:'vin-pill','data-state':x.stage},x.stage),'›'))),
   h('div',{className:'vi221-form vin-profile'},h('h3',null,p.name+' · '+(p.job_role||'Participant')),h('div',null,p.phone&&h('img',{width:19,height:19,alt:'WhatsApp',src:'assets/contact-whatsapp197.png'}),' ',p.phone,' ',p.email),
    h('strong',null,'Follow up with '+first),editable&&btn('Review full invitation',()=>contactInvite222(p),true),
    editable&&h('div',{className:'vi221-buttons'},btn(h(React.Fragment,null,icon('mail',18),' Email'),()=>contact222(p,'email'),false,!p.email),
     btn(h(React.Fragment,null,h('img',{src:'assets/contact-whatsapp197.png',width:18,alt:''}),' WhatsApp'),()=>contact222(p,'wa'),false,!p.phone),btn(log?'Cancel log':'Log call',()=>{if(log)F({...p,log:''});Log(!log)}),btn('Request WhatsApp call',()=>contact222(p,'wa',true),false,!p.phone),btn('Join WhatsApp call',()=>Join(true))),
    log&&field('log','Telephone conversation · saved privately',true),
    h('fieldset',{disabled:busy||!editable},
     h('label',null,'Participant status',h('select',{value:p.stage,onChange:e=>F({...p,stage:e.target.value})},...stages.map(v=>h('option',{key:v},v)))),
     !stopped(p)?clock('Private follow-up · Brussels',privateReminder.follow_at,x=>updateReminder({follow_at:x})):h('small',null,'Saving stops pending reminders.'),
     schedule(),
     !stopped(p)&&h('label',null,'Private appointment reminder',h('select',{value:privateReminder.minutes_before??'',onChange:e=>updateReminder({minutes_before:e.target.value?Number(e.target.value):null})},...[[null,'Off'],[15,'15 minutes before'],[30,'30 minutes before'],[60,'1 hour before'],[120,'2 hours before'],[1440,'1 day before']].map(([n,t])=>h('option',{key:t,value:n??''},t)))),
     h('small',{style:{gridColumn:'1/-1'}},'Reminders go to your account email only. Set a timed appointment for an advance reminder.'),
     h('details',{style:{gridColumn:'1/-1'}},h('summary',null,'Edit contact details & role'),role222(p,job_role=>F({...p,job_role})),field('name','Name'),field('email','Email'),field('phone','WhatsApp number'))),
    h('div',{className:'vi221-buttons'},h('strong',null,first+'’s activity'),btn('Refresh',()=>run(load),false,dirty)),h('div',{className:'vin-events'},!p.events?.length&&'No activity yet.',p.events?.map((m,i)=>h('details',{key:i},h('summary',null,m.kind+' · '+m.state+' · '+stamp(m.date)),h('small',null,m.to),h('p',{style:{whiteSpace:'pre-wrap'}},m.body),
    m.body&&h('div',{className:'vi221-buttons'},btn('Copy message',async()=>{try{await navigator.clipboard.writeText(m.body);MRFeedback.saved('Copied to clipboard')}catch{await MRFeedback.ask('Copy this message',m.body,true)}}),
    editable&&m.state!=='Reply'&&['Email','WhatsApp'].includes(m.kind)&&btn('Edit & resend',()=>{write([p],m.kind==='Email'?'email':'wa');IncludeAccess(false);M(m.content||m.body)},false,dirty))))),
    h('fieldset',{disabled:busy||!editable},field('notes','Private note',true)),dirty&&h('small',null,'You can save changes when opening a message.'),
    editable&&h('div',{className:'vi221-buttons'},btn('Remove',()=>save(true)),btn('Save changes',()=>save(false),true,!dirty))),
   join&&h(MR4UWA204.Join,{onClose:()=>Join(false)}))
 }
 const timeline=active.flatMap(p=>p.events.map(x=>({...x,name:p.name}))).sort((a,b)=>b.date.localeCompare(a.date));
 return h(React.Fragment,null,h(window.MR4UTenants95.Dialog,{title:name221+(unit?' · Unit '+unit.unit_number:''),subtitle:where+(focus?' · '+date:''),onClose:closeView,dirty,wide:true,className:'vin221'+(focus?' vin-follow':''),busy:busy||!!dialog,footer},
 h('div',{className:'vin-main'},
 !focus&&h('div',{className:'vin-summary'},h('span',null,icon('date'),date),viewing&&h('span',null,icon('money'),money(v.rent)+' / month'),viewing&&h('span',null,icon('money'),money(v.deposit)+' deposit')),
 h('div',{className:'vin-tabs'},...['People','Details','Activity','Files'].map(t=>btn(t==='People'?'People ('+active.length+')':t,async()=>{if(await discard()){Focus('');F({});Tab(t)}},tab===t))),
 !dialog&&errorBox,
 tab==='People'?current?follow():h(React.Fragment,null,
 h('div',{className:'vi221-buttons'},h('h3',{style:{marginRight:'auto'}},'Invite people'),editable&&btn('+  Add person',()=>open(),true,!ready)),
 h('small',null,'Check the job description and terms for personal information before sending. Everyone receives the shared details privately.'),h('div',{className:'vin-scroll'},h('div',{className:'vin-grid'},h('div',{className:'vin-row vin-head'},checkAll,h('span',null,'Person & role'),h('span',null,'Delivery method'),h('span',null,'Invitation status')),active.map(row),!active.length&&h('p',{style:{padding:14}},ready?'Add people from your contacts or enter their details here.':'Loading…'))),
 list.length>active.length&&h('details',null,h('summary',null,'Removed'),list.filter(p=>p.archived_at).map(row))):
 tab==='Details'?h('div',null,h('h3',null,'Common instructions'),h('p',{style:{whiteSpace:'pre-wrap'}},job.description||'None'),terms,h('p',null,'Assigned · '+(window.team222({...job,team222:active}).join(', ')||'Unassigned')),editable&&btn(viewing?'Edit viewing':'Edit job',editView,true)):
 tab==='Activity'?h('div',null,btn('Refresh activity',()=>run(load)),timeline.map((m,i)=>h('p',{key:i},h('b',null,m.name),' · '+m.kind+' · '+m.state+' · '+stamp(m.date))),...(job.events||[]).map((e,i)=>h('p',{key:'j'+i},e.type+' · '+stamp(e.at))),!timeline.length&&!job.events?.length&&' No activity yet.'):filesPane)),
  dialog&&h(window.MR4UTenants95.Dialog,{className:'vin222-dialog',title:person?draft.name||'Add person':composing?'Private message':reviewing?(batch[0]?.invitation?'Review private invitations':'Review private message'):'Individual results',wide:reviewing,onClose:close,busy,
   footer:h('div',{className:'vi221-buttons'},btn(dialog==='results'?'Done':'Cancel',close),person&&canEdit&&draft.id&&btn('Remove',()=>save(true)),person&&canEdit&&btn('Save person',()=>save(false),true),composing&&btn('Review messages',()=>review(),true,blocked||!message.trim()),reviewing&&btn('Edit message',()=>D('compose')),reviewing&&btn('Send '+batch.length+' private '+(batch.length===1?'message':'messages'),send,true))},
  h('div',{className:'vi221-form'},errorBox,
   person?h(React.Fragment,null,
    canEdit&&!draft.id&&h(window.MR4UContacts199.Picker,{db,label:'Search saved contacts or enter details below',onSelect:p=>p&&F({...draft,job_role:p.roles?.includes('broker')?'Broker':p.roles?.includes('viewing_agent')?'Viewing agent':draft.job_role,name:p.name,email:p.email,phone:p.whatsapp_enabled201===false?'':p.phone})}),
    canEdit&&!draft.id&&job.contractor_name&&btn('Use assigned person · '+job.contractor_name,()=>F({...draft,job_role:viewing?'Viewing agent':'Contractor',name:job.contractor_name,email:job.contractor_email,phone:job.contractor_phone})),
    h('fieldset',{disabled:busy||!canEdit},role222(draft,job_role=>F({...draft,job_role})),field('name','Name'),field('email','Email'),field('phone','WhatsApp number (optional)'),h('label',null,'Follow-up status',h('select',{value:draft.stage,onChange:e=>F({...draft,stage:e.target.value})},...stages.map(v=>h('option',{key:v},v)))),schedule(),field('notes','Private notes · management only',true)),
    canEdit&&draft.id&&(draft===list.find(x=>x.id===draft.id)?actions(draft):h('small',null,'Save changes before messaging.')),
    draft.id&&h('strong',null,'Communication history'),draft.events?.map((m,i)=>h('details',{key:i},h('summary',null,m.kind+' · '+m.state+' · '+stamp(m.date)),h('small',null,m.to),h('p',{style:{whiteSpace:'pre-wrap'}},m.body))),draft.id&&!draft.events?.length&&'No messages yet.'
   ):composing?h(React.Fragment,null,
    choices?h('fieldset',{style:{border:'1px solid #d7e5df',borderRadius:9,padding:14,maxHeight:260,overflow:'auto'}},
     h('legend',null,initialChannel==='email'?'Send email to':'Send WhatsApp to'),
     hasPrimary(choices)&&btn('Open standard follow-up for '+(job.contractor_name||'primary contact')+' · '+primaryDest,onPrimary),
     choices.map(x=>h('label',{key:x.p.id,style:{display:'flex',alignItems:'center',gap:10,padding:'9px 0',borderBottom:'1px solid #edf1ef'}},
      h('input',{type:'checkbox',style:{width:17,height:17,accentColor:'#00684f'},'aria-label':'Send to '+x.p.name,checked:batch.some(y=>y.p.id===x.p.id),disabled:busy||!dest(x)||stopped(x.p),onChange:e=>T(e.target.checked?[...batch,x]:batch.filter(y=>y.p.id!==x.p.id))}),
      h('span',null,h('b',null,x.p.name),' · ',x.p.job_role||'Participant',h('small',null,dest(x)||'Missing contact details · Edit in People',stopped(x.p)?' · '+x.p.stage:'')))),
     h('small',null,batch.length+' selected · Each person receives a separate private message.')):
    batch.map(x=>h('div',{key:x.p.id},h('b',null,x.p.name),' · ',dest(x))),
    h('label',null,'Message for each recipient',h('textarea',{rows:5,maxLength:3000,value:message,disabled:busy,onChange:e=>M(e.target.value)})),
    !(choices||batch)[0]?.call&&!job.plan227?.noAccess&&(job.contact_phone193||job.tenant_id)&&h('label',{style:{display:'flex',gap:8,alignItems:'center'}},h('input',{type:'checkbox',style:{width:16,height:16},checked:includeAccess,onChange:e=>IncludeAccess(e.target.checked)}),'Include the access contact if separate from the assigned people'),
    (job.job_type197||'repair')==='repair'&&includeAccess&&(choices||batch).some(x=>x.channel==='email')&&h('label',null,'Access note for email (optional)',h('textarea',{rows:2,maxLength:2000,value:note236,disabled:busy,onChange:e=>Note236(e.target.value)})),
    h('small',null,'Check each preview. Full messages include the shared job description and all viewing terms. Call requests omit common instructions. Private notes, billing and the participant list are excluded.')):
    reviewing?h(React.Fragment,null,batch.some(x=>x.invitation&&invitation(x.p))&&h('p',{role:'alert'},'Previously invited · '+batch.filter(x=>x.invitation&&invitation(x.p)).map(x=>x.p.name).join(', ')),h('label',null,'Preview each individual copy',h('select',{value:index,onChange:e=>I(Number(e.target.value))},...batch.map((x,i)=>h('option',{key:x.p.id,value:i},x.p.name+' · '+dest(x))))),
     recipient.channel==='email'?h('iframe',{sandbox:'',title:'Email preview',srcDoc:recipient.preview.html,style:{width:'100%',height:'47vh',border:'1px solid #d7e5df'}}):window.MR4UWA204?.TextPreview?h(window.MR4UWA204.TextPreview,{text:recipient.preview.snapshot.body}):h('div',{style:{whiteSpace:'pre-wrap',background:'#e3f9d5',padding:18,borderRadius:14}},recipient.preview.snapshot.body.split(/(\*[^*\n]+\*)/g).map((s,i)=>i%2?h('strong',{key:i},s.slice(1,-1)):s))):
     batch.map(({p,status})=>h('div',{key:p.id},h('b',null,p.name),' · ',status||'Waiting…')))))
}
})();
