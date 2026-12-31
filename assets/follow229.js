(function(){
'use strict';
const {createElement:h,useState:S,useEffect:E,useRef:R}=React;
const paths={check:'M4 12l5 5L20 6',bell:'M5 16V9a7 7 0 0 1 14 0v7l2 2H3zM10 21h4',calendar:'M3 5h18v16H3zM7 2v6m10-6v6M3 11h18',eye:'M2 12q10-15 20 0-10 15-20 0M9 12a3 3 0 1 1 6 0a3 3 0 1 1-6 0',cash:'M3 11a6 3 0 1 0 12 0a6 3 0 1 0-12 0v7a6 3 0 0 0 12 0v-7M3 14a6 3 0 0 0 12 0M10 7V5a6 3 0 1 1 12 0v10q-1 2-5 2M10 5q5 5 12 0M16 12q5 0 6-2',user:'M8 7a4 4 0 1 1 8 0a4 4 0 1 1-8 0M4 21a8 7 0 0 1 16 0',filter:'M2 4h20l-8 9v7l-4-2v-5z',home:'M3 21V3h12v18M15 9h6v12H2M7 7h1m3 0h1m-5 4h1m3 0h1m-5 4h1m3 0h1',lock:'M4 10h16v11H4zM7 10V7a5 5 0 1 1 10 0v3',mail:'M2 4h20v16H2zM2 5l10 8 10-8',tool:'M14 3a6 6 0 0 0-4 8L2 19l3 3 8-8a6 6 0 0 0 8-7l-4 4-4-4 4-4z',file:'M5 2h10l5 5v15H5zM9 11h7M9 15h7',phone:'M5 3h4l2 5-3 2q2 4 6 6l2-3 5 2v4q0 4-6 2Q5 17 3 7q-1-4 2-4',search:'M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M15 15l6 6'};
const icon=(k,size=19)=>h('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:paths[k]||paths.file}));
const div=(className,...kids)=>h('div',{className},...kids),btn=(title,onClick,className='',disabled=false,props={})=>h('button',{type:'button',onClick,className,disabled,...props},title);
const field=(l,v,change,type='text',other={})=>h('label',null,l,h(type==='textarea'?'textarea':'input',{type,value:v??'','aria-label':l||other.placeholder,onChange:e=>change(e.target.value),...other}));
const sel=(l,v,change,list,placeholder)=>h('label',null,l,h('select',{'aria-label':l||placeholder,value:v??'',onChange:e=>change(e.target.value)},placeholder&&h('option',{value:''},placeholder),...list.map(x=>h('option',{key:Array.isArray(x)?x[0]:x,value:Array.isArray(x)?x[0]:x},Array.isArray(x)?x[1]:x))));
const tick=(label,on,f)=>h('label',{className:'fCheck'},h('input',{type:'checkbox',checked:!!on,onChange:e=>f(e.target.checked),'aria-label':label||'Select row'}),label);
const group=(title,color,i,...body)=>h('section',{className:'fBox'},h('h3',{className:color},icon(i),title),...body);
const cats=['Rent','Jobs','Viewings','Approvals','Contracts','Documents','Financials','Communications','Staff','Tasks'],more=[...cats.slice(5),'Snoozed','Resolved','Cancelled','All history'],priorities=['Normal','High','Urgent'],wait=['Tenant','Owner','Contractor','Viewer','Supplier','Staff','Insurer','Payment','Documents','Other'];
const quick=['My follow-ups','Assigned to others','Unassigned','Urgent','Waiting for reply','Waiting for payment','Waiting for documents','Awaiting approval','Failed communication','Missed promises','Invoices','Upcoming appointments','Yesterday’s visits'];
const euro=v=>Number.isFinite(v)?new Intl.NumberFormat('en-BE',{style:'currency',currency:'EUR',maximumFractionDigits:2,minimumFractionDigits:0}).format(v/100):'Unavailable';
const local=()=>new Date().toLocaleString('sv-SE',{timeZone:'Europe/Brussels',hourCycle:'h23'}).slice(0,16).replace(' ','T'),plus=(date,n)=>new Date(Date.parse(date.slice(0,10)+'T12:00Z')+n*864e5).toISOString().slice(0,10);
const date=(s,time=false)=>s?new Date(s.slice(0,10)+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',...(time?{year:'numeric'}:{})})+(time&&s.length>10?' · '+s.slice(11,16):''):'—';
const place=x=>[x.property,x.unit&&'Unit '+x.unit].filter(Boolean).join(' · '),label=x=>[x.title,x.type==='rent'&&euro(x.balance),x.charge245&&('Rent '+euro(x.original245)+' · Paid '+euro(x.paid)),x.person&&'· '+x.person].filter(Boolean).join(' '),byId=(arr,id)=>arr?.find(x=>String(x.id)===String(id));
const staffList=team=>team.map(x=>[x.id,x.name]),ownerName=(team,id)=>byId(team,id)?.name||(id?'Assigned staff':'Unassigned'),api=(workspace,op,p={})=>sysCall('follow229',{workspace,op,...p});
const sendBadge=(workspace,badge)=>window.dispatchEvent(new CustomEvent('f229-badge',{detail:{workspace,badge}}));
function Badge({workspace}){
 const [n,N]=S(0);
 E(()=>{let live=true;N(0);const changed=e=>{if(e.detail.workspace===workspace){live=false;N(e.detail.badge)}};
 window.addEventListener('f229-badge',changed);
 if(workspace&&canEditWorkspace())api(workspace,'badge').then(r=>{if(live)N(r.badge)}).catch(()=>{});
 return ()=>{live=false;window.removeEventListener('f229-badge',changed)}},[workspace]);
 return n?h('b',{className:'fCount'},n):null
}
const restore=k=>{try{return JSON.parse(sessionStorage.getItem(k)||'{}')}catch{return {}}};
function Centre({workspace,db,setPage,setModal,reload,lang}){
 const key=window.Follow229.key(workspace),[f,F]=S(()=>restore(key)),[data,D]=S(),[err,X]=S(''),[loading,L]=S(true),[extra,A]=S(false),[panel,P]=S(),[menu,M]=S(''),[selected,C]=S([]),[result,Result]=S(''),[bulk,Bulk]=S('Assign'),token=R(0),first=R(true);
 const set=delta=>{F({...f,page:1,...delta});M('');C([])};
 async function load(refresh=false){
  const id=++token.current;L(true);X('');
  try{const r=await api(workspace,'list',{filters:f,refresh});if(token.current===id){D(r);if(f.open230){const dest=f.open230;const info=await api(workspace,'detail',{id:dest});if(info.item?.charge245)window.rent245(info.item.tenant,info.item.charge245,()=>load(true));else P({x:{id:dest}});F({...f,open230:undefined})}sendBadge(workspace,r.badge);first.current=!!r.partial?.length}}
  catch(e){if(token.current===id){X(e.message);first.current=true;C([])}}finally{if(token.current===id)L(false)}
 }
 E(()=>{try{sessionStorage.setItem(key,JSON.stringify(f))}catch{}const t=setTimeout(()=>load(first.current),f.search?220:0);return()=>{clearTimeout(t);token.current++}},[f]);
 E(()=>{const refresh=()=>{if(!document.hidden&&!panel)load(true)};window.addEventListener('focus',refresh);const timer=setInterval(refresh,300000);return()=>{clearInterval(timer);window.removeEventListener('focus',refresh)}},[f,panel]);
 const team=data?.team||[],rows=data?.rows||[],page=data?.page||1,show=(x={},mode='')=>{if(x.charge245)return window.rent245(x.tenant,x.charge245,()=>load(true));M('');P({x,mode})};
 async function removeResolved(x){
  M('');
  if(!await MRFeedback.decide('Delete the completed follow-up for '+label(x)+'? The original job, financial records and audit log will be kept.'))return;
  try{
   await api(workspace,'remove',{id:x.id,revision:x.revision,confirmed:true});
   C([]);Result('');MRFeedback.saved('Follow-up deleted');await load(true)
  }catch(e){X(e.message)}
 }
 async function original(x){
 M('');P(null);
 if(x.job){window.followJob229={workspace,id:x.job};return setPage('maintenance')}
 if(x.tenant){const tenant=byId(db.tenants,x.tenant);if(tenant)return setModal({type:'tenantProfile',item:tenant,tab:x.category==='Contracts'?'contract':x.category==='Documents'?'documents':x.category==='Tasks'?'tasks':'payments'})}
 if(x.owner&&byId(db.owners,x.owner))return setModal({type:'ownerHub',item:byId(db.owners,x.owner)});
 if(x.type==='bank')return setPage('banking');
 if(x.building)return setModal({type:'buildingProfile',item:byId(db.buildings,x.building)});
 }
 const filter=(k,l,list)=>sel('',f[k],v=>set({[k]:v}),list,l),options=xs=>(xs||[]).map(x=>[x.id,x.name||x.address||String(x.id)]);
 const visible=['All open',...cats.slice(0,5)],chosen=f.tab||'All open',tab=t=>set({tab:t,tile:''});
 const today=local(),total=data?.total||0;
 async function apply(){
  const targets=rows.filter(x=>selected.includes(x.id));
  if(bulk==='Prepare reminders'){if(targets.some(t=>t.charge245))return Result('Open each monthly account for private review.');const ok=targets.filter(t=>t.active&&(t.type==='rent'||t.participant));if(ok.length!==targets.length)Result((targets.length-ok.length)+' unavailable for messaging.');if(ok.length)P({x:ok[0],queue:ok.slice(1),mode:'Reminder'});return}
  if(bulk==='Export'){
   const csv=[['Item','Property','Due','Status'],...targets.map(x=>[label(x),place(x),x.due,x.status])].map(r=>r.map(v=>'"'+String(v||'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(',')).join('\r\n');
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}));a.download='Follow-ups.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return
  }
  P({x:targets[0],bulk,targets})
 }
 return h('div',{className:'fc229',dir:['he','yi'].includes(lang)?'rtl':'ltr'},
 div('fTop',div('',h('h1',null,'Follow-up centre'),btn('Rent Collection Centre',()=>window.openCollection245()),new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Brussels'})),window.Auto230&&h(window.Auto230.Entry,{workspace,db,openItem:P,version:panel?.x?.id}),btn([icon('filter'),'Filter'],()=>A(!extra)),btn('+ Add follow-up',()=>show(),'fPrimary',!data)),
 div('fMetrics',...[['Overdue','Overdue','calendar','red'],['Today','Due today','calendar','mint'],['Visits','Visits to verify','eye','blue'],['Rent','Rent outstanding','cash','amber']].map(([k,l,i,c])=>btn([icon(i,36),div('',l,h('strong',null,err?'Unavailable':!data?'…':k==='Rent'?euro(data.count[k]):data.count[k]))],()=>set({tab:'All open',tile:f.tile===k?'':k}),c+(f.tile===k?' fSelected':'')))),
 div('fBoard',div('fTabs',...visible.map(t=>btn([t,h('span',null,data?.tabs[t]||0)],()=>tab(t),chosen===t&&!f.tile?'fPrimary':'')),sel('',more.includes(chosen)?chosen:'',tab,more.map(t=>[t,t+' '+(data?.tabs[t]||0)]),'More')),
 div('fFilters',field('',f.search,v=>set({search:v}),'search',{placeholder:'Search follow-ups…'}),filter('building','All properties',options(db.buildings)),filter('staff','All staff',staffList(team)),filter('date','All dates',['Overdue','Today','Tomorrow','Yesterday','This week','Next seven days','This month','Custom','No due date'])),
 f.date==='Custom'&&div('fGrid',field('From',f.from,v=>set({from:v}),'date'),field('Until',f.to,v=>set({to:v}),'date')),
 extra&&div('fFilters',filter('quick','Quick filters',quick),filter('unit','All units',[...new Set((db.units||[]).map(u=>u.unit_number).filter(Boolean))]),filter('tenant','All tenants',options(db.tenants)),filter('owner','All owners',options(db.owners)),filter('waiting','Waiting for',wait),filter('priority','All priorities',priorities),filter('module','All sources',['Management','Jobs','Banking','Tenants','Owners','Documents']),filter('status','All statuses',data?.statuses||[]),filter('team','Any team member',staffList(team)),btn('Save filters',()=>{sessionStorage.setItem(key+'-saved',JSON.stringify(f));Result('Filters saved for this session.')}),btn('Use saved filters',()=>F(restore(key+'-saved'))),btn('Refresh',()=>load(true))),
 Object.values(f).some(Boolean)&&btn('Reset filters',()=>{F({});C([]);A(false)},'fLink'),
 selected.length>0&&div('fLine',selected.length+' selected',sel('',bulk,Bulk,['Assign','Priority','Snooze','Schedule','Prepare reminders','Export','Resolve']),btn('Continue',apply,'fPrimary',loading)),
 data?.partial?.length>0&&div('fError','Incomplete results. Unavailable sources · '+data.partial.join(', '),btn('Retry',()=>load(true))),
 result&&div('fLine',result,btn('Dismiss',()=>Result(''))),
 err?div('fError',err,btn('Retry',()=>load(true))):loading?h('p',{role:'status'},'Checking follow-ups…'):!total?div('fEmpty',data?.empty&&!Object.values(f).some(Boolean)?"You’re all caught up":'No matching follow-ups',btn('Reset filters',()=>F({}))):
 h('table',null,h('thead',null,h('tr',null,h('th',null,tick('',rows.every(x=>selected.includes(x.id)),v=>C(v?rows.map(x=>x.id):[]))),...['Item','Property','Responsible','Due','Status','Next action'].map((v,i)=>{const k=['title','property','staff','due','status','action'][i];return h('th',null,btn(v+(f.sort===k?f.reverse?' ↓':' ↑':''),()=>set({sort:k,reverse:f.sort===k&&!f.reverse}),'fLink'))}),h('th'))),
 h('tbody',null,...rows.map(x=>h('tr',{key:x.id},h('td',null,tick('',selected.includes(x.id),v=>C(v?[...selected,x.id]:selected.filter(i=>i!==x.id)))),h('td',null,btn([icon(x.job?x.view?'eye':'tool':x.type==='rent'?'cash':'file',23),label(x)],()=>show(x),'fLink')),h('td',null,place(x)||'—'),h('td',null,ownerName(team,x.staff)),h('td',null,x.today?'Today':date(x.due)),h('td',null,h('span',{className:'fTag '+(x.overdue||x.missed?'red':x.verify?'blue':x.missing.length?'amber':'mint')},x.status)),h('td',null,btn(x.action,()=>x.annual244?window.annual244({id:x.tenant,name:x.person}):x.type==='direct'?window.open243('invoice',x.job,null,x.invoice):show(x),'fAction')),h('td',null,btn('•••',()=>M(menu===x.id?'':x.id),'fMore',false,{'aria-label':'Actions for '+label(x)}),menu===x.id&&div('fMenu',...['Open details',...x.closed242&&x.state==='Resolved'?['Delete follow-up']:[],...(x.job||x.building||x.tenant||x.owner||x.type==='bank'?['Open original record']:[]),'History',...x.active?['Edit','Add note','Log call',...x.participant||x.type==='rent'?['Email','WhatsApp']:[],'Reassign','Waiting for','Snooze','Escalate','Change priority','Schedule reminder',...['rent','bank','approval','deposit','direct'].includes(x.type)?[]:x.state==='Resolved'||x.state==='Cancelled'?['Reopen']:['Resolve','Cancel follow-up']]:[]].map(v=>btn(v,()=>v==='Delete follow-up'?removeResolved(x):v==='Open original record'?original(x):show(x,v))))))))),
 div('fPages',total?'Showing '+((page-1)*6+1)+'–'+Math.min(page*6,total)+' of '+total:'',btn('‹',()=>set({page:page-1}),'',page<=1),...Array.from({length:Math.min(3,Math.ceil(total/6))},(_,i)=>Math.max(1,Math.min(page-1,Math.ceil(total/6)-2))+i).map(n=>btn(n,()=>set({page:n}),n===page?'fPrimary':'')),btn('›',()=>set({page:page+1}),'',page*6>=total))),
 panel&&h(Editor,{...panel,key:panel.x.id||panel.key||'new',db,workspace,team,jobs:data.jobs,requirements:data.requirements,original,reload,dir:['he','yi'].includes(lang)?'rtl':'ltr',close:()=>P(null),done:(msg,another)=>{Result(msg);C([]);P(another?{x:{},mode:'',key:Date.now()}:panel.queue?.length?{x:panel.queue[0],queue:panel.queue.slice(1),mode:'Reminder'}:null);load(true)}}))
}
function Editor({x,mode,note,automation,workspace,team,jobs,requirements,db,original,close,done,bulk,targets,queue,reload,dir}){
 const create=!x.id,[details,D]=S({}),[focus,F]=S(x.id||'new'),[updates,U]=S({}),[error,X]=S(''),[busy,B]=S(false),[review,V]=S(),[sub,Sub]=S(),[search,Q]=S(''),[files,Files]=S([]),lock=R(false);
 const call=(op,p)=>api(workspace,op,p),load=async id=>{
  try{const r=await call('detail',{id});if(r.item.active&&r.item.type==='rent'&&['Email','WhatsApp'].includes(mode)&&r.item.balance===x.balance)Sub(mode==='Email'?'Email reminder':'WhatsApp');D(old=>({...Object.fromEntries(r.related.map(t=>[t.item.id,t])),...old,[id]:r}))}
  catch(e){X(e.message)}
 };
 E(()=>{if(!create)load(x.id)},[]);
 const ctx=details[focus],item=ctx?.item||x;
 const draft=id=>({...details[id]?.data,...updates[id]}),d=draft(focus),edit=(obj,id=focus)=>{U(old=>({...old,[id]:{...old[id],...obj}}));V(null)};
 const controls=window.MR4UTenants95,Dialog=controls.Dialog,tenant=byId(db.tenants,item.tenant);
 const render=(title,footer,body)=>h(Dialog,{title,wide:true,busy,dirty:!!Object.keys(updates).length,className:'fcDialog229',onClose:close,footer:h('div',{className:'fc229 fFoot',dir},btn('Cancel',close,'',busy),...footer)},h('div',{className:'fc229',dir},error&&div('fError',error),body));
 if(!create&&!ctx)return render('Follow-up',[],error?div('fStack','The record may have changed or access may have ended.',btn('Retry',()=>{X('');load(focus)})):'Checking current records…');
 const viewing=item.type==='viewing',repair=item.type==='visit',rent=item.type==='rent',manual=create||item.type==='manual',now=local(),yesterday=item.appointment?.startsWith(plus(now,-1)),active=create||item.active;
 const title=bulk?bulk+' · '+targets.length+' selected':create?'Add follow-up':viewing?'Viewing follow-up':repair?yesterday?'Check yesterday’s visit':'Check visit':rent?'Review payment':item.title;
 const text=(l,k,t='text',v)=>field(l,d[k]??v,val=>edit({[k]:val}),t),choose=(l,k,opts,p,v)=>sel(l,d[k]??v,val=>edit({[k]:val}),opts,p);
 const related=automation?[]:details[x.id]?.related||[],roster=related.length?related:[{item}],first=item.person?.split(' ')[0]||'there',where=item.unit?'Unit '+item.unit:item.property||'the property';
 const channel=d.via||(mode==='WhatsApp'?'wa':mode==='Log call'?'call':'email'),attendance=d.attendance||item.attendance||'Unconfirmed';
 const requested=d.required||[],received=d.received||[],missing=requested.filter(k=>!received.includes(k)&&!d.waived?.[k]);
 const payment=d.payment242||item.payment242||'';
 const canFinish=repair&&!item.nonRepair242&&(d.work||item.work)==='Completed'&&['Paid','No charge'].includes(payment)&&
  (!item.elapsed||!['Unconfirmed','Confirmed'].includes(attendance))&&
  (/^Verified by/.test(d.verification||'')||d.waived?.Verification)&&!missing.some(k=>!['Verification','Contractor payment'].includes(k));
 const wording=viewing?(attendance==='Attended'?'Are you interested in '+where+' after '+(yesterday?'yesterday’s':'the')+' viewing? Please let me know if you have any questions.':'Could you confirm whether you attended the viewing at '+where+'?'):missing.includes('Invoice')?'Please send your invoice for the '+item.title.toLowerCase()+' at '+where+'.':missing.includes('Photos')?'Please send the photographs of the work at '+where+'.':d.work==='Requires additional visit'?'When could you return to '+where+' to finish the remaining work?':attendance==='Unconfirmed'&&item.elapsed?'Could you confirm whether you attended the appointment at '+where+'?':'Could you confirm the current status of '+(item.title||'this job')+' at '+where+'?';
 const message=d.wording??(note&&focus===x.id?note:wording);
 const people=div('fLine',...roster.filter(t=>(t.item.person||'').toLowerCase().includes(search.toLowerCase())).map(t=>btn([icon('user'),(t.item.person||'Job')+' '+(t.item.appointment?.slice(11)||'')],()=>{F(t.item.id);V(null);X('');if(!details[t.item.id]?.logs)load(t.item.id)},focus===t.item.id?'fSelected':'')));
 const staff=choose('Assigned to','staff',staffList(team),'Unassigned',item.staff),priority=choose('Priority','priority',priorities,null,item.priority||'Normal');
 const history=div('fHistory',...(ctx?.logs||[]).map(l=>h('details',{key:l.created_at},h('summary',null,date(localEvent(l.created_at),true)+' · '+l.action),h('p',null,(l.actor?ownerName(team,l.actor):'System')+' · '+(l.details.reason||'')),l.details.previous?.staff!==l.details.staff&&h('p',null,ownerName(team,l.details.previous?.staff)+' → '+ownerName(team,l.details.staff)),...Object.entries(l.details.changes||{}).map(([k,v])=>h('p',{key:k},k+' · '+(typeof v==='object'?JSON.stringify(v):v))))),
 ctx?.comm===null?'Communication history unavailable':(ctx?.comm||[]).map((e,i)=>h('details',{key:i},h('summary',null,(e.kind||e.direction||'Message')+' · '+(e.state||e.subject||'')+' · '+date(localEvent(e.date||e.created_at))),e.content||e.body)));
 const extras=h('details',{open:['Reassign','Waiting for','Snooze','Escalate','Change priority','Schedule reminder','Log call'].includes(mode)||!!bulk},h('summary',null,'Staff, reminders & waiting for'),
 div('fGrid',priority,choose('Support','support',staffList(team),'None'),choose('Supervisor','supervisor',staffList(team),'None'),choose('Escalate to','escalation',staffList(team),'None'),choose('Waiting for','waiting',wait,'None'),text('Requested','requested','date'),text('Request','request'),text('Expected response','expected','datetime-local'),text('Reminder','reminder','datetime-local'),
 sel('Remind before deadline','',v=>item.original&&v&&edit({reminder:plus(item.original,-Number(v))+'T09:00'}),[90,60,30,14,7,0].map(v=>[String(v),v?v+' days':'On deadline']),'Custom'),
 sel('Snooze','',v=>{if(!v)return;const day=new Date(now.slice(0,10)).getUTCDay();edit({snooze:v==='off'?'':v==='today'?new Date(Date.parse(now+'Z')+3600000).toISOString().slice(0,16):plus(now,v==='mon'?(8-day)%7||7:Number(v))+'T09:00'})},[['off','Cancel snooze'],['today','Later today'],['1','Tomorrow morning'],['2','In two days'],['3','In three days'],['7','Next week'],['mon','Next Monday']],'Choose time'),text('Snooze until','snooze','datetime-local'),text('Log call','call','textarea'),text('Reply received','replyTime','datetime-local'),choose('Reply channel','replyChannel',['Email','WhatsApp','Telephone','Other'],'Select channel'),text('Reply summary','reply','textarea'),text('Outcome','outcome')));
 const next=group('Next follow-up','mint','bell',div('fGrid',text('Next check','next','datetime-local',create?'':item.due),staff),viewing?choose('Next action','action',['Request feedback','Arrange second viewing','Request documents','Review documents','Discuss application','Call applicant','Send information'],'Choose action'):text('Next action','action'),extras);
 const assign=group('Responsibility','mint','user',staff,extras);
 const promise=d.promise||{},arrange=group('Payment promises','amber','cash',...(item.ps||[]).map(p=>h('p',{key:p.id},date(p.date)+' · '+euro(p.amount)+' · '+(p.left?euro(p.left)+' remaining':'Fulfilled')+' · '+p.method)),
 h('details',null,h('summary',null,'Record promise or instalment'),div('fGrid',...['amount','date','method','channel','explanation'].map((k,i)=>field(['Amount (€)','Promised date','Method','Channel','Private explanation'][i],promise[k],v=>edit({promise:{...promise,[k]:v}}),i===0?'number':i===1?'date':'text'))),h('small',null,'Each instalment is recorded separately. No payment will be posted.')));
 const run=async fn=>{if(lock.current)return;lock.current=true;B(true);X('');try{await fn()}catch(e){X(e.message);document.querySelector('.fcDialog229 .n95-dialog-body')?.scrollTo(0,0)}finally{lock.current=false;B(false)}};
 function save(another=false){run(async()=>{
  const input=(id,obj)=>{
   const v={...obj};for(const k of ['via','wording','reason','attach','transition'])delete v[k];
   return {id,revision:details[id]?.item.revision,data:v,transition:obj.transition??(id===focus?trans:""),reason:obj.reason,title:obj.title||details[id]?.item.title,description:obj.description??details[id]?.item.description,category:obj.category||details[id]?.item.category||'Tasks'}
  };
  if(bulk){
   if(!await appConfirm(bulk+' for '+targets.map(label).join(', ')+'?'))return;
   const k={Assign:'staff',Priority:'priority',Snooze:'snooze',Schedule:'next'}[bulk];
   if(k&&!Object.hasOwn(updates[focus]||{},k))throw Error('Choose a new value first.');
   const r=await call('bulk',{items:targets.map(t=>({id:t.id,revision:t.revision})),data:k?{[k]:d[k]}:{},transition:bulk==='Resolve'?'Resolved':'',reason:d.reason});
   done(r.results.map((v,i)=>targets[i].title+' · '+(v.error||'Saved')).join(' / '));return
  }
  if(create){await call('create',input(focus,d));done('Follow-up created',another);return}
  let closed=0;
  const ids=Object.keys(updates);if(trans&&!ids.includes(focus))ids.push(focus);
  if(!ids.length&&canFinish)ids.push(focus);
  for(const id of ids){
   const obj=updates[id]||{};if(!(id===focus&&(trans||canFinish))&&!Object.keys(obj).some(k=>!['wording','via','attach'].includes(k)))continue;
   const inputData=input(id,obj);
   if(id===focus&&canFinish&&item.state!=='Resolved'&&!inputData.transition)inputData.transition='Resolved';
   if(!inputData.reason)inputData.reason=d.reason;
   const saved=await call('change',inputData);if(saved.resolved)closed++;U(prev=>{const next={...prev};delete next[id];return next})
  }
  if(closed){MRFeedback.saved(closed===1?'Follow-up completed':'Follow-ups completed');done('')}else done('Changes saved. No messages sent.')
 })}
 async function showTenant(kind){
  const r=await call('detail',{id:item.id});if(!r.item.active||r.item.balance!==item.balance)throw Error('The balance changed. Reopen Review payment.');
  if(kind==='Review allocation')return original(item);Sub(kind)
 }
 const rentPanel=rent&&group('Rent balance · '+euro(item.balance),'blue','cash',...item.periods.map(p=>div('fPeriod',h('b',null,p.period),date(p.due)+' · '+Math.max(0,Math.floor((Date.parse(now.slice(0,10))-Date.parse(p.due))/864e5))+' days overdue',h('span',null,'Due '+euro(p.amount)+' · Applied '+euro(p.paid)+' · Balance '+euro(p.balance)))),
 div('fLine',btn('Open tenant',()=>original(item)),...['View statement','Record payment','Review allocation','Email reminder','WhatsApp'].map(k=>btn(k,()=>run(()=>showTenant(k)),'',busy||!tenant||!item.active))));
 const editManual=manual&&group('Follow-up details','blue','file',text('Title','title','text',item.title),choose('Category','category',cats,null,item.category||'Tasks'),text('Description','description','textarea',item.description),
 create&&div('fGrid',choose('Property','building',db.buildings.map(b=>[b.id,b.name||b.address]),'Standalone'),choose('Tenant','tenant',db.tenants.filter(t=>t.active!==false).map(t=>[t.id,t.name]),'None'),choose('Job','job',[...new Map(jobs.filter(j=>String(j.building||'')===String(d.building||'')).map(j=>[j.id,[j.id,j.title]])).values()],'None'),tick('Only me',d.private,v=>edit({private:v}))),
 div('fGrid',text('Due','next','datetime-local',item.due),choose('Recurrence','recurrence',['Never','Daily','Weekly','Monthly'],null,'Never')));
 const viewPanel=viewing&&div('fStack',group('Choose participant','blue','user',roster.length>4&&field('Search people',search,Q),people),group('Viewing outcome','mint','eye',div('fGrid',choose('Attendance','attendance',['Unconfirmed','Confirmed','Attended','Did not attend','Cancelled','Reschedule requested'],null,attendance),choose('Interest','interest',['Awaiting feedback','Interested','Very interested','Not interested','More information requested','Second viewing requested','Application requested','Documents requested','Documents received','Application submitted','Withdrawn'],null,item.interest||'Awaiting feedback')),h('details',null,h('summary',null,'Documents & outcome'),text('Documents','documents'),text('Outcome','outcome'))));
 const repairPanel=repair&&div('fStack',group('Contractor attendance','blue','user',...roster.map(({item:t})=>div('fGrid',btn([icon('user'),t.person||'Job',t.role?' · '+t.role:''],()=>{F(t.id);V(null);if(!details[t.id]?.logs)load(t.id)},t.id===focus?'fSelected':'fLink'),sel('',draft(t.id).attendance||t.attendance||'Unconfirmed',v=>edit({attendance:v},t.id),['Attended','Unconfirmed','Did not attend','Cancelled','Rescheduled','Unable to access property']))),
 h('details',null,h('summary',null,'Attendance details · '+first),div('fGrid',text('Arrival','arrival','time'),text('Departure','departure','time'),text('Confirmed by','confirmation'),text('Explanation','explanation')))),
 group('Repair outcome · '+first,'mint','tool',div('fGrid',choose('Work status','work',['Not started','In progress','Partially completed','Completed','Unable to complete','Requires additional visit','Cancelled'],null,item.work||'Not started'),choose('Verification','verification',['Pending','Verified by management','Verified by tenant','Verified by owner','Rejected','Requires inspection'],null,'Pending')),
 !item.nonRepair242&&sel('Contractor payment',payment,v=>edit({payment242:v}),['Unpaid','Paid','No charge'],payment?null:'Choose payment status'),
 !item.nonRepair242&&h('small',null,canFinish?'Saving closes this follow-up. The original job stays in Jobs & visits.':'Unpaid work stays open. This records payment status only.'),
 h('details',null,h('summary',null,'Materials & remaining work'),div('fGrid',text('Work completed','completedWork'),text('Materials','materials'),text('Remaining work','remaining'),text('Next appointment','appointmentNext','datetime-local'),text('Estimated finish','finish','date')))),
 group('Outstanding items','amber','cash',div('fGrid',...requested.filter(k=>item.nonRepair242||k!=='Contractor payment').map(k=>tick(k+' received',received.includes(k),v=>edit({received:v?[...received,k]:received.filter(l=>l!==k),required:requested})))),
 h('details',{open:!requested.length},h('summary',null,'Required for '+first),div('fGrid',...requirements.filter(k=>item.nonRepair242||k!=='Contractor payment').map(k=>tick(k,requested.includes(k),v=>edit({required:v?[...requested,k]:requested.filter(l=>l!==k),received})))),choose('Waive with reason','waive',item.missing||[],'None'))));
 const contact=item.participant&&group('Contact '+first,'purple','mail',div('fLine',...['Email','WhatsApp','Log call'].map((l,i)=>btn([icon(['mail','phone','phone'][i]),l],()=>edit({via:['email','wa','call'][i]}),channel===['email','wa','call'][i]?'fSelected':''))),
 channel==='call'?text('Telephone conversation','call','textarea'):field('Message',message,v=>edit({wording:v}),'textarea'),
 channel==='email'&&h('details',{onToggle:e=>{if(e.target.open)run(async()=>Files((await sysCall('repair_files77',{id:item.job})).files))}},h('summary',null,'Choose attachments'),...files.map(f=>tick(f.file_name,d.attach?.includes(f.id),v=>edit({attach:v?[...(d.attach||[]),f.id]:d.attach.filter(k=>k!==f.id)})))));
 const prepare=()=>run(async()=>{
  const params={automation:focus===x.id?automation:undefined,workspace,id:item.job,person_id:item.participant,job_revision:ctx.jobRevision,revision:ctx.personRevision,channel,wizard227:true,follow229:true,files:channel==='email'?d.attach||[]:[],options:{subject:item.title+' · Follow-up',personal:message,description:false,rent:false,deposit:false,utilities:false,other:false}};
  const p=await sysCall('view221_preview',params);V({params,p,key:crypto.randomUUID()})
 });
 const submit=()=>run(async()=>{const {p,params,key}=review;V(null);const r=await sysCall('view221_send',{...params,request_id:key,snapshot:p.snapshot,preview_token:p.preview_token,confirmed:true});const ok=MRFeedback.sent(r.status);await load(focus);if(!ok)throw Error(r.status||'Check delivery status before retrying.');if(automation)close()});
 const reviewBox=review&&group('Private preview · '+item.person,'purple','mail',review.p.html?h('iframe',{title:'Email preview',sandbox:'',srcDoc:review.p.html}):h('p',{style:{whiteSpace:'pre-wrap'}},review.p.snapshot.body));
 const trans=mode==='Reopen'?'Open':mode==='Resolve'?'Resolved':mode==='Cancel follow-up'?'Cancelled':'';

 const notes=group('Private management','grey','lock',text('Private note','note','textarea'),!bulk&&!create&&!['rent','approval','bank','deposit','direct'].includes(item.type)&&choose('Change status','transition',[['Open','Reopen'],['Resolved','Resolve'],['Cancelled','Cancel follow-up']],'Keep current status',trans),text('Reason for changes','reason'));
 const summary=h('details',{className:'fSummary',open:typeof matchMedia==='undefined'||!matchMedia('(max-width:760px)').matches},h('summary',null,h('h2',null,viewing?'Viewing summary':repair?'Job summary':rent?'Financial summary':'Summary')),...[item.person,item.role,item.title||d.title,place(item),item.appointment&&date(item.appointment,true),attendance&&(repair||viewing)&&attendance,d.work||item.work||item.status,repair&&d.verification,repair&&!item.nonRepair242&&payment&&'Contractor payment · '+payment,d.interest||item.interest,d.action,...missing.filter(k=>!(k==='Contractor payment'&&['Paid','No charge'].includes(payment))&&!(k==='Verification'&&/^Verified by/.test(d.verification||''))).map(k=>k+' pending'),rent&&euro(item.balance),item.email,item.phone].filter(Boolean).map((v,i)=>div('fFact',icon(['user','file','home','calendar'][i]||'file'),v)),rent&&item.receipts.map(r=>div('fFact',date(r.date),euro(Math.round(100*r.amount)))),h('h3',null,'Activity'),history,repair&&h('small',null,item.state==='Resolved'?'Follow-up closed.':'Verify work, check payment and clear outstanding items before closing.'),!create&&(item.tenant||item.job||item.owner||item.building||item.type==='bank')&&btn('Open original record',()=>original(item),'fAction'));
 const footer=review?[btn('Back to edit',()=>V(null)),btn(automation?'Approve and send':'Confirm send',submit,'fPrimary',busy)]:active?[create&&btn('Save and add another',()=>save(true),'',busy),btn(bulk?'Confirm '+bulk:repair?canFinish&&item.state!=='Resolved'&&(!trans||trans==='Resolved')&&(!d.transition||d.transition==='Resolved')?'Complete follow-up':'Save update':'Save follow-up',()=>save(),item.participant&&!canFinish?'':'fPrimary',busy),!bulk&&item.participant&&channel!=='call'&&btn(channel==='wa'?'Review WhatsApp':'Review email',prepare,'fPrimary',busy||!message.trim()||ctx.personRevision==null),queue?.length>0&&btn('Next recipient',()=>done('Review next recipient'))]:[];
 const props={tenant,db,onClose:()=>Sub(null)};
 const secondary=sub&&ctx&&item.active&&tenant&&h(sub==='Record payment'?controls.Receipt95:sub==='View statement'?controls.Statement95:sub==='Email reminder'?controls.Reminder95:sub==='WhatsApp'?window.MR4UWA204.Compose:controls.Payments95,{...props,payment:byId(db.payments,item.periods[0]?.id),initialPayment:byId(db.payments,item.periods[0]?.id),text:'Hello '+item.person+',\n\nYour outstanding balance is '+euro(item.balance)+'. Please confirm when payment will be made.',target:{type:'tenant',id:item.tenant},entity:tenant,reload,onSaved:async()=>{await reload();done('Payment recorded')}});
 return h(React.Fragment,null,render(title,footer,div('fSplit',div('fStack',reviewBox|| (bulk?div('fStack',targets.map(t=>label(t)).join(' · '),bulk==='Schedule'?next:assign,text('Reason','reason')):h(React.Fragment,null,editManual,viewPanel,repairPanel,rentPanel,rent&&arrange,contact,manual?assign:next,notes))),summary)),secondary)
}
function localEvent(s){return s?new Date(s).toLocaleString('sv-SE',{timeZone:'Europe/Brussels'}).replace(' ','T'):''}
window.Follow229={Centre,Badge,icon,key:workspace=>'fc229-'+workspace+'-'+(window.followUser229||'session'),link:filters=>canEditWorkspace()&&btn('Open in Follow-up centre',()=>window.openFollow229(filters),'fOpen229')}
})();
