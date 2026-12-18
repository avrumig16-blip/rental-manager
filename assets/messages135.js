/* Website presentation only. No email rendering, message payload, or delivery API is changed. */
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
 const WA=MR4UWA204,[channel,Channel]=use('Email'),[list,List]=use(null),[error,X]=use(''),scope=WA.cacheKey();
 effect(()=>{let live=true;List(null);X('');sysCall('contacts199_list').then(r=>{if(live)List(MR4UAlpha201.sorted(r.contacts))}).catch(e=>live&&X(e.message));return()=>{live=false}},[scope]);
 const wa=channel==='WhatsApp';
 return h('section',{className:'hub206 m135-scope',key:scope},
 h('div',{className:'hub-title'},h(Icon,{name:'chat',size:29}),h('h2',null,'Messages')),
 box('tabs',...['WhatsApp','Email'].map(v=>h('button',{key:v,type:'button','aria-pressed':channel===v,onClick:()=>Channel(v)},v==='Email'?h(Icon,{name:'mail'}):waIcon(),v))),
 h('div',{hidden:wa},h(EmailDesk,{...props,team:(list||[]).filter(x=>x.source==='contact')})),
 wa&&(error?h('p',{role:'alert'},error):!list?h('p',null,'Loading contacts…'):h(WhatsDesk,{...props,list,scope})));
}
function WhatsDesk({list,db,scope}){
 const [sent,Show]=use(false),[chosen,C]=use(''),[q,Q]=use(''),[kind,K]=use('all'),[start,Start]=use(0),[menu,Menu]=use(false);
 const rows=list.filter(p=>(kind==='all'||p.source===kind)&&[p.name,p.phone,p.company,p.email].join(' ').toLowerCase().includes(q.toLowerCase().trim())),person=rows.find(p=>p.key===chosen)||rows[0];
 function select(key){K('all');Q('');C(key)}
 return box('work',box('actions',action(sent?'Conversations':'Sent history',()=>Show(!sent)),!sent&&action('Message templates',()=>Menu(!menu),'',!person),!sent&&action('+ New message',()=>{Start(n=>n+1);Menu(false)},'primary',!person)),
 sent?h(Sent):box('grid',box('directory',h(Search,{label:'Search conversations',value:q,onChange:Q}),filters(kind,K,true),
 box('scroll',...rows.map(p=>h('button',{type:'button',key:p.key,'aria-pressed':person?.key===p.key,onClick:()=>C(p.key)},waIcon(),box('copy',h('b',null,p.name),h('small',null,p.company||p.phone||'No phone saved')))))),
 person?h(Chat,{key:person.key,person,db,scope,list,select,start,menu,Menu}):h('p',null,'No matching contacts.')));
}
function TenantChat({tenant,db}){
 const [menu,Menu]=use(false),scope=MR4UWA204.cacheKey();
 const person={...tenant,key:'tenant:'+tenant.id,source:'tenant',building_ids:unitsForTenant(db,tenant.id).map(u=>u.building_id)};
 return h('div',{className:'t208-chat'},h(Chat,{key:scope+person.key,person,db,scope,list:[person],select:()=>{},start:0,menu,Menu,profile:true}));
}
function Chat({profile=false,person:p,db,scope,list,select,start,menu,Menu}){
 const W=MR4UWA204,M=MR4UWAModel204,status=W.useStatus(),target={type:p.source,id:p.id},key='mr4u206:'+scope+':'+p.key,
 valid=scope.split(':').every(Boolean),[rows,Rows]=use([]),[historyError,H]=use(''),[revision,Refresh]=use(0),
 [body,B]=use(()=>{try{return valid&&sessionStorage.getItem(key)||''}catch{return ''}}),[tpl,T]=use(''),[review,V]=use(null),[error,X]=use(''),[saved,Saved]=use(''),[busy,Busy]=use(false),[setup,Setup]=use(false),[join,J]=use(false),
 [building,P]=use(''),prev=React.useRef(start),area=React.useRef(null),stream=React.useRef(null),
 buildings=(db.buildings||[]).filter(b=>p.building_ids?.some(id=>String(b.id)===String(id))).sort((a,b)=>MR4UAlpha201.compare(MR4UAddress.short(a),MR4UAddress.short(b)));
 effect(()=>{let alive=true;sysCall('wa204_history',{target}).then(r=>{if(alive){Rows([...r.messages].reverse());H('')}}).catch(e=>alive&&H(e.message));return()=>{alive=false}},[revision]);
 effect(()=>{if(stream.current)stream.current.scrollTop=stream.current.scrollHeight},[rows,body]);
 effect(()=>{if(prev.current!==start){prev.current=start;if(!body||window.confirm('Clear this message and start a new one?')){change('');area.current?.focus()}}},[start]);
 const choices=[['','Blank message'],['call','Request WhatsApp call'],...(p.source==='tenant'?[['rent','Late rent reminder']]:[]),['thanks','Thank you for your payment']];
 function rent(){return MR4UReminder131.fromTenant({...(db.tenants||[]).find(t=>String(t.id)===String(p.id)),id:p.id},db)}
 const balance=tpl==='rent'?rent():null;
 function change(v){
  Menu(false);T(v);Saved('');X('');
  const hello='Hello '+p.name+',\n\n';
  if(v==='rent'){const r=rent();B(r.rows.length?hello+'This is a friendly reminder that the following rent is still outstanding.\n\n'+MR4UReminder131.block(r)+'\n\nPlease arrange payment at your earliest convenience. Thank you.':'')}
  else B(v==='thanks'?hello+'Thank you for your payment. We appreciate it.':v==='call'?M.request(status.call_template||'',{name:p.name,property:buildings.length===1?MR4UAddress.short(buildings[0]):'',return_channel:status.return_channel}):'');
 }
 function save(){try{if(!valid)throw Error();sessionStorage.setItem(key,body);Saved('Draft saved in this tab.')}catch{X('Draft storage is unavailable in this session.')}}
 async function prepare(){Busy(true);X('');try{V(await sysCall('wa204_preview',{target:{...target,building_id:building},phone:p.phone,body,kind:tpl==='call'?'call_request':'message'}))}catch(e){X(e.message)}finally{Busy(false)}}
 const reason=status.error||status.closure?.reason||(p.whatsapp_enabled201===false?'This contact does not use WhatsApp.':!p.phone?'Add a phone number in Contacts.':status.loading?'Loading settings…':!status.enabled?'Gateway sending is disabled.':!status.can_send?'Sending requires permission and provider approval.':!status.reply_address?'Set a reply email in Messages & letters.':'');
 return h(React.Fragment,null,box('chat',box('person',h('span',{className:'m135-avatar'},initials(p.name)),box('copy',h('b',null,p.name),h('small',null,[p.source==='contact'?p.company:p.source,p.phone].filter(Boolean).join(' · '))),action('Join call',()=>J(true))),
 h('div',{className:'hub-stream',ref:stream},historyError||(!rows.length&&'No WhatsApp submissions yet.'),...rows.map(m=>h('article',{key:m.id},h(W.TextPreview,{text:m.body}),h('small',null,[m.sender,m.phone,m.property,new Date(m.submitted_at||m.created_at).toLocaleString('en-GB'),M.labels[m.state]||'Unknown status'].join(' · ')),m.error&&h('p',null,m.error))),profile&&body.trim()&&h('article',{className:'t208-draft'},h('b',null,'Draft preview'),h(W.TextPreview,{text:status.reply_address?M.withReply(body,status.reply_address):body}))),
 box('notice',M.notice,action('Refresh',()=>Refresh(n=>n+1)))),
 box('compose',box('person',waIcon(),h('h3',null,'New WhatsApp message')),
 box('fields',h('label',null,'To',h('select',{value:p.key,onChange:e=>select(e.target.value)},...list.map(x=>option(x.key,x.name+' · '+(x.phone||x.source))))),
 buildings.length>1&&h('label',null,'Property',h('select',{value:building,onChange:e=>P(e.target.value)},option('','General message'),...buildings.map(b=>option(b.id,MR4UAddress.short(b))))),
 h('label',null,'Template',h('select',{value:tpl,onChange:e=>change(e.target.value)},...choices.map(([v,l])=>option(v,l)))),
 menu&&box('choices',...choices.map(([v,l])=>action(l,()=>change(v)))),
 balance&&box('balance',h('b',null,'Outstanding rent'),...balance.rows.map(r=>box('line',r.month,euro(r.bal))),box('line','Total due',h('b',null,euro(balance.total)))),
 h('label',null,'Message',h('textarea',{ref:area,rows:8,value:body,maxLength:8000,onChange:e=>{B(e.target.value);Saved('')}})),
 status.reply_address&&box('foot','This WhatsApp number is used for outgoing notifications only.',h('br'),'✉ For any questions or replies, please email: ',h('a',{href:'mailto:'+status.reply_address},status.reply_address)),
 reason&&box('warning',reason,status.admin&&action('Settings',()=>Setup(!setup))),setup&&h(W.Settings,{onSaved:()=>Setup(false)}),error&&h('p',{role:'alert'},error),saved&&h('small',{role:'status'},saved)),
 box('bottom',action('Save draft',save,'',!body.trim()),action(busy?'Preparing…':'Review WhatsApp message →',prepare,'primary',busy||!!reason||!body.trim()))),
 join&&h(W.Join,{onClose:()=>J(false)}),
 review&&h(W.Compose,{initialReview:review,target,entity:p,text:body,onClose:()=>V(null),onSubmitted:m=>{Refresh(n=>n+1);if(m.state==='submitted'){change('');try{if(valid)sessionStorage.removeItem(key)}catch{}}}}));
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

function EmailDesk({db,setModal,reload,team}){const [chosen,C]=use(''),[query,Q]=use(''),[kind,K]=use('all'),[folder,F]=use('all'),[request,R]=use({key:'',count:0}),[templates,T]=use(false),[advanced,Advanced]=use(false),[cache,Cache]=use({}),[mobile,Mobile]=use(false);const contacts=[...team.map(p=>({...p,kind:"contact"})),...(db.owners||[]).map(o=>({...o,kind:'owner',key:'owner:'+o.id})),...(db.tenants||[]).map(t=>({...t,kind:'tenant',key:'tenant:'+t.id}))].sort((a,b)=>MR4UAlpha201.compare(a.name,b.name)),visible=contacts.filter(c=>(kind==='all'||c.kind===kind)&&[c.name,c.email,...(cache[c.key]?.messages||[]).flatMap(m=>[m.subject,m.body])].join(' ').toLowerCase().includes(query.toLowerCase())&&(['draft','archive'].includes(folder)?c.kind==='tenant'&&(cache[c.key]?.messages||(db.tenant_messages||[]).filter(m=>String(m.tenant_id)===String(c.id))).some(m=>folder==='draft'?m.status==='draft'&&!m.archived95:m.archived95):true)),contact=visible.find(c=>c.key===chosen)||visible[0];const receive=callback(data=>{const latest=[...(data?.messages||[])].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))[0];if(contact)Cache(c=>({...c,[contact.key]:{latest,messages:data?.messages||[]}}))},[contact?.key]);async function choose(c){if(c.key!==contact?.key&&document.querySelector('.m138-composer')&&!await appConfirm('Close this message and switch conversations? Unsaved text will be discarded.',{confirmText:'Switch conversation'}))return;C(c.key);Mobile(true)}const edit=typeof canEditWorkspace==='function'&&canEditWorkspace();return h('section',{className:'hub-email'+(mobile?' m135-mobile-conversation':'')},
 box('actions',action('Message templates',()=>T(true)),action('+ New email',()=>{if(contact.kind==='contact'){location.href='mailto:'+contact.email;return}R(x=>({key:contact.key,count:x.count+1}));Mobile(true)},'primary',!contact||!edit||!contact.email)),
 box('folders',...[['all','All mail','mail'],['inbox','Inbox','reply'],['sent','Sent','arrow'],['draft','Drafts','pen'],['archive','Archive','archive']].map(([v,l,i])=>h('button',{type:'button',key:v,'aria-pressed':folder===v,onClick:()=>{F(v);Mobile(false);if(['draft','archive'].includes(v))K('all')}},h(Icon,{name:i}),l)),action('Templates',()=>T(true)),contact?.kind==='tenant'&&action('Scheduled messages',()=>Advanced(true))),
 h('aside',{className:'m135-global-inbox'},h(Search,{label:'Search emails',value:query,onChange:Q}),filters(kind,K,true),h('div',{className:'m135-contacts'},...visible.map(c=>{const latest=cache[c.key]?.latest||(db.tenant_messages||[]).filter(m=>c.kind==='tenant'&&String(m.tenant_id)===String(c.id)).sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at)))[0];return h('button',{key:c.key,type:'button',className:contact?.key===c.key?'selected':'','aria-pressed':contact?.key===c.key,onClick:()=>choose(c)},h('span',{className:'m135-avatar'},initials(c.name)),h('span',{className:'m135-list-copy'},h('b',null,c.name),h('span',null,latest?.subject||c.email||'No email saved'),h('small',null,latest?'Email · '+cleanMessageBody(latest.body||'').slice(0,65):(c.kind==='owner'?'Owner':c.kind==='contact'?'Team':'Tenant'))),latest?.created_at&&h('time',null,fmtDate(latest.created_at)))}),!visible.length&&h(Empty,{title:'No matching contacts',text:'Try another name or email address.'}))),h('section',{className:'m135-global-reader'},contact?h(React.Fragment,null,h('div',{className:'m135-global-bar'},h('button',{type:'button',className:'m135-back',onClick:()=>Mobile(false)},'← Conversations'),h('span',null,contact.name),contact.kind!=='contact'&&action('Open profile',()=>setModal({type:contact.kind==='owner'?'ownerHub':'tenantProfile',item:contact,tab:'messages'}))),contact.kind==='contact'?box('fields',contact.email?h('a',{href:'mailto:'+contact.email},'Open email app · '+contact.email):'No email saved.'): contact.kind==='owner'?h(MR4U92.OwnerMessages94,{key:contact.key,owner:contact,db,embedded:true,composeRequest:request.key===contact.key?request.count:0,onComposeHandled:()=>R(x=>({...x,key:''})),messageFolder:folder,onData:receive,onFinancials:()=>setModal({type:'ownerHub',item:contact,tab:'financials'})}):h(MR4UTenants95.TenantMessages135,{key:contact.key,tenant:contact,db,composeRequest:request.key===contact.key?request.count:0,onComposeHandled:()=>R(x=>({...x,key:''})),messageFolder:folder,onData:receive})):h(Empty,{title:'Your conversations start here',text:'Choose another folder or contact.'})),advanced&&contact?.kind==='tenant'&&h(MR4U69.Dialog69,{title:'Scheduled messages & delivery options',onClose:()=>Advanced(false)},h('div',{className:'m135-legacy m135-scope'},h(AdvancedDelivery,{tenant:contact,db,reload:reload||(()=>Promise.resolve())}))),templates&&h(MR4U69.Dialog69,{title:'Email templates',onClose:()=>T(false)},h(MessageTemplateSettings)))}
window.MR4UMessages135={TenantChat,Icon,Header,Search,Tabs,Empty,Body,Steps,Global};
const prior=Workspace65.Collaboration;Workspace65.Collaboration=p=>p.view==='messages'?h(Global,p):h(prior,p);
})();
