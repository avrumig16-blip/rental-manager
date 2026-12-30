/* ManageRent4U V214 – combined history, email and plain-text WhatsApp composition. */
(function(){'use strict';
const h=React.createElement,{useState:use,useEffect:effect,useCallback:callback}=React;
const paths={mail:'M3 5h18v14H3ZM3 6l9 7 9-7',pen:'m15 4 5 5M4 20l5-1L21 7l-5-5L4 14v6Z',search:'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',info:'M12 10v7M12 7v.2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',template:'M5 3h14v18H5ZM8 7h8M8 11h8M8 15h5',reply:'M10 5 3 12l7 7M3 12h10a7 7 0 0 1 7 7',arrow:'M4 12h16m-6-6 6 6-6 6',check:'m5 12 4 4L19 6',people:'M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-3a6 6 0 0 1 12 0v3M17 4a4 4 0 0 1 0 8m0 3a6 6 0 0 1 5 6'};
function Icon({name,size=18}){return h('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:paths[name]||paths.mail}))}
function Header({title='Messages',subtitle,actions}){return h('header',{className:'m135-page-head'},h('div',null,h('h2',null,h(Icon,{name:'mail',size:23}),title),subtitle&&h('p',null,subtitle)),h('div',{className:'m135-actions'},actions))}
function Search({label='Search conversations',value,onChange}){return h('label',{className:'m135-search'},h(Icon,{name:'search'}),h('input',{'aria-label':label,value,onChange:e=>onChange(e.target.value),placeholder:label+'…',type:'search'}))}
function Tabs({label,value,onChange,options}){return h('nav',{className:'m135-tabs','aria-label':label},...options.map(([v,l])=>h('button',{key:v,type:'button','aria-current':v===value?'page':undefined,onClick:()=>onChange(v)},l)))}
function Empty({title='Choose a conversation',text='Messages and replies stay together here.',onCompose}){return h('div',{className:'m135-empty'},h('span',{className:'m135-empty-icon'},h(Icon,{name:'mail',size:30})),h('h3',null,title),h('p',null,text),onCompose&&h('button',{type:'button',className:'primary',onClick:onCompose},h(Icon,{name:'pen'}),'New message'))}
function Body({text='',incoming=false}){return h('div',{className:'m135-paper'+(incoming?' incoming':'')},h('div',{className:'m135-paper-brand'},h('img',{className:'m135-monogram b154-mark',src:'assets/workspace-brand72.svg?v=168',alt:'','aria-hidden':true}),h('b',null,'ManageRent4U')),String(text).trim()?h('div',{className:'m135-paper-text'},...String(text).replace(/\r\n/g,'\n').split(/\n[ \t]*\n/).map((line,i)=>{const lines=line.split('\n').filter(x=>x.trim());if(/^(Outstanding monthly accounts|Openstaande maandrekeningen|Comptes mensuels impayés):$/i.test(lines[0]||''))lines.shift();const month=/^((?:January|February|March|April|May|June|July|August|September|October|November|December) \d{4}):\s*((?:€|EUR|£|GBP|\$|USD)\s*[\d.,]+)$/i,rows=lines.map(x=>x.match(month)),total=lines.at(-1)?.match(/^(Total outstanding|Totaal openstaand|Total restant dû):\s*((?:€|EUR|£|GBP|\$|USD)\s*[\d.,]+)$/i);if(total&&rows.slice(0,-1).length>=2&&rows.slice(0,-1).every(Boolean))return h('table',{className:'m142-balance-table '+(/[1-9]/.test(total[2])?'m152-outstanding':'m152-settled'),key:i},h('thead',null,h('tr',null,h('th',{scope:'col'},'Month'),h('th',{scope:'col'},'Outstanding'))),h('tbody',null,...rows.slice(0,-1).map((r,j)=>h('tr',{key:j},h('td',null,r[1]),h('td',null,r[2])))),h('tfoot',null,h('tr',null,h('th',{scope:'row'},total[1]),h('td',null,total[2]))));return h('p',{key:i},line)})):h('p',{className:'m135-muted'},'No message text.'))}
function Steps({review=false}){return h('ol',{className:'m135-steps','aria-label':'Message progress'},...['Write','Review','Send'].map((label,i)=>h('li',{key:label,className:(review?i===1:i===0)?'active':i<Number(review)?'complete':'','aria-current':(review?i===1:i===0)?'step':undefined},h('span',null,i<Number(review)?h(Icon,{name:'check',size:12}):i+1),label)))}
function AdvancedDelivery({tenant,db,reload}){const [request,R]=use(0);effect(()=>{R(1)},[]);return h(TenantCommunication,{tenant,db,reload,composeRequest:request})}
paths.chat='M21 11.5a9 9 0 0 1-13.5 7.8L3 21l1.4-4.8A9 9 0 1 1 21 11.5ZM8 12h.2m3.7 0h.2m3.7 0h.2';
paths.archive='M3 4h18v4H3zM5 8v12h14V8M10 12h4';
const box=(cls,...children)=>h('div',{className:'hub-'+cls},...children),
 action=(label,onClick,cls='',disabled=false)=>h('button',{type:'button',className:cls,onClick,disabled},label),
 waIcon=()=>h('img',{src:'assets/contact-whatsapp197.png',width:21,height:21,alt:''}),
 option=(value,text)=>h('option',{key:value,value},text),
 euro=n=>new Intl.NumberFormat('nl-BE',{currency:'EUR',style:'currency'}).format(n);
function filters(kind,K,team){
 return box('filters',...[['all','All'],['tenant','Tenants'],['owner','Owners'],...(team?[['contact','Team']]:[])].map(([v,l])=>h('button',{key:v,type:'button','aria-pressed':v===kind,onClick:()=>K(v)},l)));
}
function Global(props){
 const WA=MR4UWA204,[list,List]=use(null),[error,X]=use(''),scope=WA.cacheKey();
 effect(()=>{let live=true;List(null);X('');sysCall('contacts199_list').then(r=>{if(live)List(MR4UAlpha201.sorted(r.contacts))}).catch(e=>live&&X(e.message));return()=>{live=false}},[scope]);
 return h('section',{className:'hub206 m135-scope',key:scope},
 h('div',{className:'hub-title'},h(Icon,{name:'chat',size:29}),h('h2',null,'Messages')),error&&h('p',{role:'alert'},error),
 h(EmailDesk,{...props,team:(list||[]).filter(x=>x.source==='contact')}));
}
function useHistory214(type,id,onRows){
 const scope=MR4UWA204.cacheKey()+':'+type+':'+id,[state,set]=use({}),[tick,refresh]=use(0);
 const receive=React.useRef(onRows);receive.current=onRows;
 effect(()=>{
  let live=true;
  function reload(){refresh(n=>n+1)}
  window.addEventListener('mr4u-wa204-sent',reload);
  sysCall('wa204_history',{target:{type,id}}).then(r=>{
   if(!live)return;
   const rows=r.messages.map(m=>({...m,id:'wa:'+m.id,wa214:true,direction:'outgoing',status:m.state,subject:m.body.split('\n')[0].replace(/\*/g,'').replace(/^.*?ManageRent4U\s*\|\s*/,'')||'WhatsApp'}));
   set({scope,rows}); receive.current?.(rows)
  }).catch(e=>{if(live)set({scope,error:e.message})});
  return()=>{live=false;window.removeEventListener('mr4u-wa204-sent',reload)}
 },[scope,tick]);
 return {rows:scope===state.scope?state.rows||[]:[],warning:scope===state.scope&&state.error?h('div',{role:'alert'},'WhatsApp history unavailable. ',action('Retry',()=>refresh(n=>n+1))):null}
}
function Recent214({rows,current,choose}){
 return rows.length>1?h('select',{className:'recent214','aria-label':'Message history',value:current?.id||'',onChange:e=>choose(e.target.value)},...rows.map(m=>option(m.id,[fmtDate(m.created_at),m.wa214?'WhatsApp':'Email',m.subject||'Message'].join(' · ')))):null
}
function Bubble214({m}){
 return h('div',{className:'bubble214'},h('article',null,h('strong',null,waIcon(),' WhatsApp'),h(MR4UWA204.TextPreview,{text:m.body}),h('small',null,[m.sender,m.phone,m.property,new Date(m.submitted_at||m.created_at).toLocaleString('en-GB'),MR4UWAModel204.labels[m.state]||'Unknown status'].filter(Boolean).join(' · ')),m.error&&h('p',{role:'alert'},m.error)))
}
function Team214({contact,folder,onRows}){
 const history=useHistory214('contact',contact.id,onRows);
 return h('div',null,history.warning,contact.email&&h('a',{href:'mailto:'+contact.email},'Open email app · '+contact.email),...history.rows.filter(m=>folder==='all'||folder==='sent'&&m.state==='submitted').map(m=>h(Bubble214,{key:m.id,m})))
}
function New214({person,db,email,close}){
 const [wa,set]=use(false),scope=MR4UWA204.cacheKey(),source=person.kind;
 const p={...person,source,key:source+':'+person.id,phone:person.whatsapp_number||person.phone,building_ids:source==='owner'?db.buildings.filter(b=>String(b.owner_id)===String(person.id)).map(b=>b.id):source==='tenant'?unitsForTenant(db,person.id).map(u=>u.building_id):person.building_ids};
 if(wa==='mail')return h(MR4UContacts199.Mail219,{person:p,close});
 if(wa)return h(Chat,{key:scope+p.key,person:p,db,scope,list:[p],select:()=>{},start:0,menu:false,Menu:()=>{},profile:true,close});
 return h(MR4UTenants95.Dialog,{title:'New message',subtitle:person.name,onClose:close},h('div',{className:'choose214'},
 source==='owner'&&h('button',{type:'button',onClick:()=>{close();window.open243('statement',null,person)}},h(Icon,{name:'mail',size:23}),'Monthly owner statement'),...[[h(Icon,{name:'mail',size:23}),'Email',person.email||'No email saved',()=>{if(source==='contact')return set('mail');close();email()},!person.email],
 [waIcon(),'WhatsApp',p.phone||'No phone saved',()=>set(true),!p.phone||p.whatsapp_enabled201===false]].map(([icon,title,value,fn,disabled])=>h('button',{key:title,type:'button',disabled,onClick:fn},icon,h('span',null,h('b',null,title),h('small',null,value))))))
}
function template214(v,p,property,r){
 const hello='Hello '+p.name+',',place=property?'📍 *Property*\n'+property:'';
 const parts={
  monthly:['🏠','Rent Reminder','This is a friendly reminder that your rent for [month] is due.',place,'💶 *Payment details*\nRent amount: [amount]\nDue date: [date]\nPayment reference: [reference]','Thank you.'],
  rent:['🔔','Payment Reminder','According to our records, the following balance remains outstanding.',place,r&&('*Outstanding balance: '+euro(r.total)+'*\n'+r.rows.map(x=>'• '+x.month+': '+euro(x.bal)).join('\n')),'Please arrange payment at your earliest convenience. If you have already paid, please disregard this reminder.'],
  visit:['🔧','Appointment Reminder','A reminder of your upcoming maintenance appointment.','📅 [date]\n🕒 [time]\n👷 [technician]',place,'Please ensure access to the property during this time. Thank you.'],
  notice:['📢','Building Notice','⚠️ *[notice title]*','[notice details]','📅 [date]\n🕒 [time]',place,'Thank you for your understanding.'],
  meters:['💧','Meter Readings','Please provide the latest meter readings by [date].','⚡ Electricity\n🔥 Gas\n💧 Water',place,'Please email photographs of the meters to the address below. Thank you.'],
  owner:['📊','Monthly Owner Statement','Here is your financial summary for *[month]*.',place,'• Rental income: [income]\n• Expenses: [expenses]\n• *Net income: [net income]*'],
  thanks:['✅','Payment Received','Thank you for your payment. We appreciate it.',place]
 }[v];
 if(!parts)return '';
 const [icon,title,...lines]=parts;
 return [icon+' *ManageRent4U | '+title+'*',hello,...lines].filter(Boolean).join('\n\n')
}
function Chat({close,profile=false,person:p,db,scope,list,select,start,menu,Menu}){
 const W=MR4UWA204,M=MR4UWAModel204,status=W.useStatus(),target={type:p.source,id:p.id},key='mr4u206:'+scope+':'+p.key,
 valid=scope.split(':').every(Boolean),
 [body,B]=use(()=>{try{return valid&&sessionStorage.getItem(key)||'Hello '+p.name+',\n\n'}catch{return 'Hello '+p.name+',\n\n'}}),[tpl,T]=use(''),[review,V]=use(null),[error,X]=use(''),[saved,Saved]=use(''),[busy,Busy]=use(false),[setup,Setup]=use(false),[join,J]=use(false),
 [building,P]=use(''),prev=React.useRef(start),area=React.useRef(null),stream=React.useRef(null),
 buildings=(db.buildings||[]).filter(b=>p.building_ids?.some(id=>String(b.id)===String(id))).sort((a,b)=>MR4UAlpha201.compare(MR4UAddress.short(a),MR4UAddress.short(b)));
 const [dirty,Dirty]=use(false);
 const choices=[['','Blank message'],['call','Request WhatsApp call'],...(p.source==='tenant'?[['monthly','Monthly rent reminder'],['rent','Outstanding rent reminder'],['meters','Meter readings'],['notice','Building notice']]:[]),...(p.source==='owner'?[['owner','Monthly owner statement']]:[]),['visit','Maintenance appointment'],['thanks','Payment received']];
 function rent(){return MR4UReminder131.fromTenant({...(db.tenants||[]).find(t=>String(t.id)===String(p.id)),id:p.id},db)}
 const balance=tpl==='rent'?rent():null;
 function change(v){
  Menu(false);T(v);Saved('');X('');
  Dirty(!!v);
  const b=buildings.find(x=>String(x.id)===String(building))||(buildings.length===1?buildings[0]:null);
  const units=b&&p.source==='tenant'?unitsForTenant(db,p.id).filter(u=>String(u.building_id)===String(b.id)):[];
  const unit=units.length===1&&(units[0].number||units[0].unit_number||units[0].label);
  const place=b?MR4UAddress.short(b)+(unit?' · Unit '+unit:''):'';
  const r=v==='rent'?rent():null;
  if(r&&!r.rows.length){X('No outstanding rent found.');B('');return}
  B(v==='call'?M.request(status.call_template||'',{name:p.name,property:place,return_channel:status.return_channel}):template214(v,p,place,r));
 }
 function save(){try{if(!valid)throw Error();sessionStorage.setItem(key,body);Dirty(false);Saved('Draft saved in this tab.')}catch{X('Draft storage is unavailable in this session.')}}
 async function prepare(){if(/\[(month|amount|date|reference|time|technician|notice title|notice details|income|expenses|net income)\]/i.test(body)){X('Complete the fields in square brackets before reviewing.');return}Busy(true);X('');try{V(await sysCall('wa204_preview',{target:{...target,building_id:building},phone:p.phone,body,kind:tpl==='call'?'call_request':'message'}))}catch(e){X(e.message)}finally{Busy(false)}}
 const reason=status.error||status.closure?.reason||(p.whatsapp_enabled201===false?'This contact does not use WhatsApp.':!p.phone?'Add a phone number in Contacts.':status.loading?'Loading settings…':!status.enabled?'Gateway sending is disabled.':!status.can_send?'Sending requires permission and provider approval.':!status.reply_address?'Set a reply email in Messages & letters.':'');
 return h(MR4UTenants95.Dialog,{title:'New WhatsApp message',subtitle:p.name,onClose:close,busy,dirty,wide:true},h('div',{className:'hub206 t208 form214'},
 box('compose',box('person',waIcon(),h('b',null,p.name),action('Join call',()=>J(true))),
 box('fields',h('label',null,'To',h('select',{value:p.key,onChange:e=>select(e.target.value)},...list.map(x=>option(x.key,x.name+' · '+(x.phone||x.source))))),
 buildings.length>1&&h('label',null,'Property',h('select',{value:building,onChange:async e=>{const chosen=e.target.value;if(!body||await MRFeedback.decide('Clear the message and select this property?')){P(chosen);change('')}}},option('','General message'),...buildings.map(b=>option(b.id,MR4UAddress.short(b))))),
 h('label',null,'Template',h('select',{value:tpl,onChange:async e=>{const chosen=e.target.value;if(!body.trim()||await MRFeedback.decide('Replace this message with the selected template?'))change(chosen)}},...choices.map(([v,l])=>option(v,l)))),
 menu&&box('choices',...choices.map(([v,l])=>action(l,()=>change(v)))),
 balance&&box('balance',h('b',null,'Outstanding rent'),...balance.rows.map(r=>box('line',r.month,euro(r.bal))),box('line','Total due',h('b',null,euro(balance.total)))),
 h('label',null,'Message',h('textarea',{ref:area,rows:8,value:body,maxLength:8000,onChange:e=>{B(e.target.value);Dirty(true);Saved('')}})),
 body.trim()?h('div',{className:'bubble214'},h('article',null,h(W.TextPreview,{text:M.signed215(body,status.reply_address,window.__MR4U_WORKSPACE_INFO?.email_settings?.signature)}))):status.reply_address&&box('foot','This WhatsApp number is used for outgoing notifications only.',h('br'),'✉ For any questions or replies, please email: ',h('a',{href:'mailto:'+status.reply_address},status.reply_address)),
 reason&&box('warning',reason,status.admin&&action('Settings',()=>Setup(!setup))),setup&&h(W.Settings,{onSaved:()=>Setup(false)}),error&&h('p',{role:'alert'},error),saved&&h('small',{role:'status'},saved)),
 box('bottom',action('Save draft',save,'',!body.trim()),action(busy?'Preparing…':'Review WhatsApp message →',prepare,'primary',busy||!!reason||!body.trim())))),
 join&&h(W.Join,{onClose:()=>J(false)}),
 review&&h(W.Compose,{initialReview:review,target,entity:p,text:body,onClose:()=>V(null),onSubmitted:m=>{if(m.state==='submitted'){change('');try{if(valid)sessionStorage.removeItem(key)}catch{}}}}));
}
function Sent(){
 const [messages,L]=use([]),[cursor,C]=use(''),[q,Q]=use(''),[busy,B]=use(false),[error,X]=use('');
 async function load(before){B(true);X('');try{const r=await sysCall('wa204_sent',{before});L(old=>before?[...old,...r.messages]:r.messages);C(r.next)}catch(e){X(e.message)}finally{B(false)}}
 effect(()=>{load()},[]);
 return box('sent',box('person',h('h3',null,'WhatsApp sent history'),h(Search,{label:'Search loaded messages',value:q,onChange:Q}),action('Refresh',()=>load(),'',busy)),
 h('p',null,'Sent to gateway means the email service accepted the submission. WhatsApp delivery and reading are not confirmed.'),
 error&&h('p',{role:'alert'},error),!busy&&!error&&!messages.length&&h('p',null,'No submissions found.'),
 ...messages.filter(m=>[m.body,m.recipient,m.property,m.sender,m.phone].join(' ').toLowerCase().includes(q.toLowerCase())).map(m=>h('details',{key:m.id},h('summary',null,h('strong',null,m.recipient+' · '+m.phone),h('span',null,new Date(m.submitted_at||m.created_at).toLocaleString('en-GB')),h('b',null,MR4UWAModel204.labels[m.state]||'Unknown status'),h('small',null,m.body.slice(0,95))),h('p',null,'From: '+m.sender+(m.property?' · '+m.property:'')),h(MR4UWA204.TextPreview,{text:m.body}),m.error&&h('p',null,m.error))),
 busy?'Loading…':cursor&&action('Load older messages',()=>load(cursor)));
}

function EmailDesk({db,setModal,reload,team}){const [newMsg,New]=use(null),[sent214,Sent214]=use(false),[waCache,WC]=use({});const [chosen,C]=use(''),[query,Q]=use(''),[kind,K]=use('all'),[folder,F]=use('all'),[request,R]=use({key:'',count:0}),[templates,T]=use(false),[advanced,Advanced]=use(false),[cache,Cache]=use({}),[mobile,Mobile]=use(false);const contacts=[...team.map(p=>({...p,kind:"contact"})),...(db.owners||[]).map(o=>({...o,kind:'owner',key:'owner:'+o.id})),...(db.tenants||[]).map(t=>({...t,kind:'tenant',key:'tenant:'+t.id}))].sort((a,b)=>MR4UAlpha201.compare(a.name,b.name)),visible=contacts.filter(c=>(kind==='all'||c.kind===kind)&&[c.name,c.email,c.phone,...(waCache[c.key]||[]).map(m=>m.body),...(cache[c.key]?.messages||[]).flatMap(m=>[m.subject,m.body])].join(' ').toLowerCase().includes(query.toLowerCase())&&(['draft','archive'].includes(folder)?c.kind==='tenant'&&(cache[c.key]?.messages||(db.tenant_messages||[]).filter(m=>String(m.tenant_id)===String(c.id))).some(m=>folder==='draft'?m.status==='draft'&&!m.archived95:m.archived95):true)),contact=visible.find(c=>c.key===chosen)||visible[0];const incoming=callback(rows=>WC(old=>({...old,[contact.key]:rows})),[contact?.key]);const receive=callback(data=>{const latest=[...(data?.messages||[])].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))[0];if(contact)Cache(c=>({...c,[contact.key]:{latest,messages:data?.messages||[]}}))},[contact?.key]);async function choose(c){if(c.key!==contact?.key&&document.querySelector('.m138-composer')&&!await appConfirm('Close this message and switch conversations? Unsaved text will be discarded.',{confirmText:'Switch conversation'}))return;C(c.key);Mobile(true)}const edit=typeof canEditWorkspace==='function'&&canEditWorkspace();return h('section',{className:'hub-email'+(mobile?' m135-mobile-conversation':'')},
 newMsg&&h(New214,{person:newMsg,db,close:()=>New(null),email:()=>{R(x=>({key:newMsg.key,count:x.count+1}));Mobile(true)}}),
 sent214&&h(MR4UTenants95.Dialog,{title:'Gateway submissions',wide:true,onClose:()=>Sent214(false)},h('div',{className:'hub206'},h(Sent))),
 box('actions',action('Gateway history',()=>Sent214(true)),action('Email templates',()=>T(true)),action('+ New message',()=>New(contact),'primary',!contact||!edit)),
 box('folders',...[['all','All messages','mail'],['inbox','Inbox','reply'],['sent','Sent','arrow'],['draft','Drafts','pen'],['archive','Archive','archive']].map(([v,l,i])=>h('button',{type:'button',key:v,'aria-pressed':folder===v,onClick:()=>{F(v);Mobile(false);if(['draft','archive'].includes(v))K('all')}},h(Icon,{name:i}),l)),action('Templates',()=>T(true)),contact?.kind==='tenant'&&action('Scheduled messages',()=>Advanced(true))),
 h('aside',{className:'m135-global-inbox'},h(Search,{label:'Search messages',value:query,onChange:Q}),filters(kind,K,true),h('div',{className:'m135-contacts'},...visible.map(c=>{const mail=cache[c.key]?.latest||(db.tenant_messages||[]).filter(m=>c.kind==='tenant'&&String(m.tenant_id)===String(c.id)).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))[0],latest=[mail,waCache[c.key]?.[0]].filter(Boolean).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))[0];return h('button',{key:c.key,type:'button',className:contact?.key===c.key?'selected':'','aria-pressed':contact?.key===c.key,onClick:()=>choose(c)},h('span',{className:'m135-avatar'},initials(c.name)),h('span',{className:'m135-list-copy'},h('b',null,c.name),h('span',null,latest?.subject||c.email||'No email saved'),h('small',null,latest?(latest.wa214?'WhatsApp · ':'Email · ')+cleanMessageBody(latest.body||'').slice(0,65):(c.kind==='owner'?'Owner':c.kind==='contact'?'Team':'Tenant'))),latest?.created_at&&h('time',null,fmtDate(latest.created_at)))}),!visible.length&&h(Empty,{title:'No matching contacts',text:'Try another name or email address.'}))),h('section',{className:'m135-global-reader'},contact?h(React.Fragment,null,h('div',{className:'m135-global-bar'},h('button',{type:'button',className:'m135-back',onClick:()=>Mobile(false)},'← Conversations'),h('span',null,contact.name),contact.kind!=='contact'&&action('Open profile',()=>setModal({type:contact.kind==='owner'?'ownerHub':'tenantProfile',item:contact,tab:'messages'}))),contact.kind==='contact'?h(Team214,{key:contact.key,contact,folder,onRows:incoming}): contact.kind==='owner'?h(MR4U92.OwnerMessages94,{key:contact.key,owner:contact,db,embedded:true,composeRequest:request.key===contact.key?request.count:0,onComposeHandled:()=>R(x=>({...x,key:''})),messageFolder:folder,onData:receive,onWA:incoming,onFinancials:()=>setModal({type:'ownerHub',item:contact,tab:'financials'})}):h(MR4UTenants95.TenantMessages135,{key:contact.key,tenant:contact,db,composeRequest:request.key===contact.key?request.count:0,onComposeHandled:()=>R(x=>({...x,key:''})),messageFolder:folder,onData:receive,onWA:incoming})):h(Empty,{title:'Your conversations start here',text:'Choose another folder or contact.'})),advanced&&contact?.kind==='tenant'&&h(MR4U69.Dialog69,{title:'Scheduled messages & delivery options',onClose:()=>Advanced(false)},h('div',{className:'m135-legacy m135-scope'},h(AdvancedDelivery,{tenant:contact,db,reload:reload||(()=>Promise.resolve())}))),templates&&h(MR4U69.Dialog69,{title:'Email templates',onClose:()=>T(false)},h(MessageTemplateSettings)))}
window.MR4UMessages135={New214,useHistory214,Bubble214,Recent214,Icon,Header,Search,Tabs,Empty,Body,Steps,Global};
const prior=Workspace65.Collaboration;Workspace65.Collaboration=p=>p.view==='messages'?h(Global,p):h(prior,p);
})();
