(function(){
'use strict'
const {createElement:h,useState:u,useEffect:e,useRef:ref}=React,S=window.Stages245,M=window.Collection245
const div=(className,...a)=>h('div',{className},...a),line=(...a)=>div('ccLine',...a),head=t=>h('h3',null,t),bold=t=>h('strong',null,t),small=t=>h('small',null,t),btn=(t,f,on=false,disabled=false)=>h('button',{type:'button',className:on?'go':'',disabled,onClick:f},t)
const money=n=>new Intl.NumberFormat('en-GB',{style:'currency',currency:'EUR',minimumFractionDigits:n%100?2:0}).format(n/100),date=s=>s?new Date(s.slice(0,10)+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})+(s.includes('T')?' · '+s.slice(11,16):''):'—'
const inp=(t,v,f,type='text',options={},extra={})=>h('label',null,type!=='checkbox'&&t,h(type==='select'?'select':'input',{type,...type==='checkbox'?{checked:!!v}:{value:v??''},onChange:a=>f(type==='checkbox'?a.target.checked:type==='number'&&a.target.value!==''?Number(a.target.value):a.target.value),...extra},type==='select'?Object.entries(options).map(([value,x])=>h('option',{key:value,value},x)):undefined),type==='checkbox'&&t)
const css=document.createElement('style')
css.textContent='.ccModal{box-sizing:border-box;border:none;padding:0;width:min(1100px,96vw);max-height:94dvh;border-radius:14px;box-shadow:0 12px 54px #002a2133}.ccModal::backdrop{background:#06140f70}.ccWrap{display:flex;flex-direction:column;max-height:93dvh}.ccMain{overflow:auto;padding:8px 22px;flex:1}.ccLine,.ccFoot,.ccHead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:9px;padding:10px 0}.ccHead,.ccFoot{padding:14px 22px;background:white;border-bottom:1px solid #dbe3de}.ccFoot{border-top:1px solid #dbe3de}.ccWrap h2,.ccWrap h3,.ccReg h2{color:#07402b;margin:2px 0;font-weight:700}.ccWrap label{min-width:0;max-width:100%}.ccWrap input[type=number]{max-width:104px}.ccWrap input[type=checkbox]{accent-color:#067039}.ccReg .ccGrid,.ccFour,.ccPanes{display:grid;gap:10px;align-items:center;grid-template-columns:minmax(165px,2fr) 1fr 1fr 1.4fr 1fr;padding:11px;border-bottom:1px solid #dce4df}.ccFour{grid-template-columns:1.5fr 1fr 1fr 1fr}.ccPanes{grid-template-columns:1.55fr 1fr;align-items:start;padding:0}.ccPanes>*{min-width:0;overflow-wrap:anywhere}.ccReg .on,.ccWrap .on{background:#e0f9eb}.ccReg .sub{padding-left:44px}.ccReg .shade,.ccWrap .shade{background:#eff2f4}.ccReg .ccLine>button,.ccReg .plain,.ccWrap .plain{border:0}.ccReg .plain,.ccWrap .plain{background:transparent;color:#075031;text-align:left}.ccReg .ccLine button.current,.ccWrap button.current{border-bottom:3px solid #087333}.ccRed{color:#a72d21}.ccAmber{background:#fff1cf;color:#985407;padding:4px 9px;border-radius:6px}.ccBlue{color:#1264c1}.rr245 .ccDoc iframe{width:100%;height:53vh;border:0}.ccWrap .ccDoc{background:#edf0f2;padding:10px}.ccWrap .ccLine+.ccLine{border-top:1px solid #eee}.ccWrap pre{white-space:pre-wrap}.ccWrap .ccLine label{flex:1 1 108px}.ccReg button,.ccWrap button{cursor:pointer}.ccWrap button:disabled{cursor:default;opacity:.55}.ccWrap a{color:#006331;text-decoration:underline}.ccWrap details{padding:7px}.ccWrap summary{cursor:pointer}.ccWrap svg,.ccReg svg{vertical-align:middle;margin-right:6px}@media(max-width:740px){.ccPanes,.ccReg .ccGrid,.ccFour{grid-template-columns:1fr 1fr}.ccPanes{display:block}.ccMain,.ccFoot,.ccHead{padding:10px}.ccReg .shade{display:none}.ccReg .sub{padding-left:16px}.ccReg .ccGrid>*:first-child{grid-column:1/-1}.ccReg .ccGrid>*{overflow-wrap:anywhere}.ccWrap .ccDoc iframe{height:42vh}}'
document.head.appendChild(css)
function icon(k,color='#097134'){
const paths={case:'M2 20V4h7l3 3h10v13zM2 10h20',notice:'M5 2h10l5 5v15H5zM9 14l2 2 5-6',plan:'M3 5h18v16H3zM3 10h18M8 2v5M16 2v5M8 15l3 3 5-6',settings:'M10 2h4l1 3 3-1 3 3-2 3 3 1v3l-3 1 2 3-3 3-3-2-1 3h-4l-1-3-3 2-3-3 2-3-3-1v-3l3-1-2-3 3-3 3 1z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 3',lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3',flag:'M4 22V3q4-2 8 0t9 0v10q-4 2-9 0t-8 0'}
return h('svg',{width:21,height:21,viewBox:'0 0 24 24',stroke:color,fill:'none',strokeWidth:1.8,strokeLinejoin:'round'},h('path',{d:paths[k]||paths.notice}))}
function modal({title,sub,close,children,foot,busy,error,k,badge}){
 const d=ref();e(()=>{if(!d.current.open)d.current.showModal()},[])
 return h('dialog',{ref:d,className:'ccModal',onCancel:a=>{a.preventDefault();if(!busy)close()}},div('rr245 ccWrap',div('ccHead',div('',h('h2',null,icon(k),title),small(sub)),badge&&div(k==='case'?'ccRed':'ccAmber',badge),btn('Close',close,false,busy)),div('ccMain',children),error&&div('error',error),div('ccFoot',busy?'Checking records…':foot)))
}
function Payment({a,close}){
 const db=window.db245,tenant=db.tenants.find(t=>String(t.id)===String(a.tenant)),initialPayment=db.payments.find(p=>String(p.id)===String(a.payment))
 return h(modal,{title:'Record payment',sub:a.month,close},tenant&&initialPayment?h(window.MR4UTenants95.Receipt95,{tenant,db,initialPayment,onClose:close,onSaved:async()=>{await window.reload245();close()}}):'Refresh the lease before recording payment.')
}
const tabs=(all,v,f)=>line(...all.map(x=>h('button',{type:'button',key:x,className:x===v?'plain current':'plain',onClick:()=>f(x)},x)))
window.CollectionCentre245=function(){
 const [z,Z]=u(),[f,F]=u({}),[g,G]=u({}),[p,P]=u(),[err,X]=u('')
 const w=window.__MR4U_WORKSPACE_INFO?.workspace?.id,call=(op,b)=>sysCall('rent245',{workspace:w,op,...b}),load=()=>call('portfolio').then(a=>{Z(a);X('')}).catch(a=>X(a.message))
 e(()=>{Z(null);load();const id=setInterval(load,90000);return()=>clearInterval(id)},[w])
 const rows=z?.items||[],a=M.register(rows,f),filter=(k,v)=>F({...f,[k]:v}),open=r=>window.rent245(r.tenant,r.id,load),go=r=>r.stage===4?'Review case':r.status==='Approval required'?'Review notice':r.status==='Scheduled'?'Preview':'Review month'
 const status=r=>r.status==='Scheduled'?div('ccBlue',icon('clock','#1264c1'),date(r.at)):r.status==='Approval required'?div('ccAmber',icon('lock','#975500'),r.status):r.status==='Deadline expired'?div('ccRed',icon('flag','#a72d21'),'Deadline passed'):r.status
 const metric=(t,v,tab,k,color)=>btn(h('span',null,icon(k,color),t+' ',bold(v)),()=>filter('tab',tab))
 return div('rr245 ccReg',h(FinanceNav85,{value:'collection'}),line(div('',h('h2',null,'Rent Collection Centre'),small((Object.values(f).some(t=>t&&t!=='All outstanding')?'Filtered · ':'')+date(z?.now)+' · Brussels time')),z?.can&&btn('Reminder settings',()=>P('global')),btn('+ Record payment',()=>P('picker'),true,!a.count)),err&&div('error',err),z&&div('box',
 line(metric('Outstanding',money(a.amount),'','plan'),metric('Tenants',a.count,'','case','#123373'),metric('Needs attention',a.attention,'Needs attention','clock','#b77504'),metric('Past deadline',a.expired,'Past deadline','flag','#aa3428')),
 tabs(['All outstanding','Needs attention','Scheduled','Paused'],f.tab||'All outstanding',v=>filter('tab',v)),
 line(inp('Search',f.search,v=>filter('search',v),'text',{}, {placeholder:'Tenant, property or unit'}),inp('Property',f.property,v=>filter('property',v),'select',{'':'All properties',...Object.fromEntries(rows.map(x=>[x.building,x.property]))}),inp('Stage',f.stage,v=>filter('stage',v),'select',{'':'All stages',0:'None',1:'First',2:'Second',3:'Third',4:'Formal notice'}),btn('Clear filters',()=>F({}))),
 div('ccGrid shade','Tenant & property','Balance','Last sent','Status','Action'),!a.count&&line('No outstanding rent matches these filters.'),
 ...a.items.map(({key,rows:v,amount})=>{
 const r=v[0],places=[...new Set(v.map(x=>x.place))],issues=v.filter(x=>M.rank(x)<4).length,toggle=()=>G({...g,[key]:!g[key]})
 return div('',div('ccGrid'+(g[key]?' on':''),div('',btn(g[key]?'⌄':'›',toggle),h('button',{className:'plain',onClick:()=>window.rent245(r.tenant,null,load)},bold(r.name),small(places.length>1?places.length+' properties':r.place))),bold(money(amount)),v.some(x=>x.stage!==r.stage)?'Mixed stages':r.stage+' of 4',div('',status(r),issues>1&&small('+'+(issues-1)+' more')),btn(v.filter(x=>go(x)===go(r)).length>1?'Choose month':go(r),()=>v.filter(x=>go(x)===go(r)).length>1?toggle():open(r),r.status==='Approval required')),
 g[key]&&v.slice().sort((a,b)=>String(a.lease).localeCompare(String(b.lease))||a.id.localeCompare(b.id)).map(x=>div('ccGrid sub',btn(x.month,()=>open(x)),money(x.balance),x.stage+' of 4',div('',x.next,small(x.status==='Scheduled'?date(x.at):x.status)),btn('Record payment',()=>P(x)),small(x.place+' · Lease '+x.lease))) )
 })),p==='global'?h(Dialog,{mode:p,z,call,close:()=>{P(null);load()}}):p==='picker'?h(modal,{title:'Choose rent period',close:()=>P(null)},...a.items.flatMap(x=>x.rows.map(r=>line(r.name+' · '+r.place+' · '+r.month,btn(money(r.balance),()=>P(r)))))):p&&h(Payment,{a:p,close:()=>{P(null);load()}}))
}

function pdfUrl(p){return URL.createObjectURL(new Blob([Uint8Array.from(atob(p),c=>c.charCodeAt(0))],{type:'application/pdf'}))}
function down(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
function Document({p}){
 const [page,Q]=u(1),[url,U]=u(''),node=ref(),n=p.pageCount||1
 e(()=>{const a=pdfUrl(p.pdf);U(a);Q(1);return()=>URL.revokeObjectURL(a)},[p])
 return h('section',{className:'ccDoc',ref:node},line(btn(p.statementPage?'Letter':'PDF',()=>Q(1)),p.statementPage&&btn('Statement',()=>Q(p.statementPage)),btn('Email',()=>Q(0)),btn('Full screen',()=>node.current.requestFullscreen?.()),h('a',{href:url,download:p.filename},'Download')),
 page?url&&h('iframe',{key:page,title:p.filename,src:url+'#page='+page+'&zoom=page-width'}):div('',small('From · '+p.from),small('Reply-To · '+p.reply),small('To · '+p.to),bold(p.subject),h('iframe',{sandbox:'',title:'Email',srcDoc:p.html}),small(p.filename),h('details',null,h('summary',null,'Plain text'),h('pre',null,p.text))),
 !!page&&line(btn('‹',()=>Q(page-1),false,page===1),'Page '+page+' of '+n,btn('›',()=>Q(page+1),false,page>=n)))
}
function Dialog({mode,z,r,config,setup,call,refresh,close,person}){
 const c=r?.control||{},plan=c.plan,def=z.defaults,day=z.now.slice(0,10),staff={'':'Choose staff',...Object.fromEntries((z.staff||[]).map(x=>[x.id,x.name]))}
 const [view,V]=u(mode),[tab,T]=u('History'),[err,X]=u(''),[busy,B]=u(false),lock=ref(false),[pkg,K]=u(null),[form,F]=u({}),[dirty,D]=u(false),[discard,W]=u(false)
 const [custom,C]=u(mode==='global'||config?.mode==='custom'),[opts,O]=u(config?.mode==='custom'?config:def.settings),[method,Y]=u(z.policy?.channel==='choice'?c.notice?.method||'':z.policy?.channel||''),[deadline,A]=u(c.notice?.deadline||''),[pay,J]=u(false)
 const [a,L]=u({...{rows:[],delay:1,time:'09:00',staff:z.me,alerts:false,brief:true},...c.draft||plan,approved:false}),[kind,G]=u('Monthly'),[count,N]=u(3),[first,H]=u(''),[show,R]=u(false)
 const change=(k,v)=>F(old=>({...old,[k]:v})),field=(t,k,type,o,extra)=>inp(t,form[k],v=>change(k,v),type,o,extra)
 const go=v=>{F({});K(null);V(v);X('');D(false);W(false)}
 const run=async fn=>{if(lock.current)return;lock.current=true;B(true);X('');try{await fn()}catch(ex){X(ex.message)}finally{lock.current=false;B(false)}}
 const save=(op,data=form,after=close)=>run(async()=>{const res=await call(op,data);if(res.state==='Accepted')setTimeout(toast,80);if(after===close)close();else{await refresh();go(after);if(after==='proposal')K(res)}})
 const back=()=>{if(dirty&&!discard){W(true);return}if(view===mode)close();else go('case')}
 const events=(z.events||[]).filter(y=>y.charge===r?.id),p=z.policy?.people?.find(y=>y.email===person)
 const frame=(title,k,children,foot,badge)=>h(modal,{title,k,sub:r?[z.display.tenant,z.display.place].join(' · '):'Portfolio defaults · Brussels time',close:back,foot:discard?line('Discard unsaved changes?',btn('Keep editing',()=>W(false)),btn('Discard',back)):foot,error:err,busy,badge},children,pay&&h(Payment,{a:{...r,tenant:z.tenant},close:()=>{J(false);close()}}))
 const upload=h('input',{type:'file',accept:'application/pdf',onChange:t=>{const file=t.target.files[0];change('pdf',null);if(!file)return;if(file.size>2000000)return X('Choose a PDF under 2 MB.');const reader=new FileReader();reader.onload=()=>change('pdf',reader.result.split(',')[1]);reader.readAsDataURL(file)}})
 e(()=>{if(view!=='notice')return;let active=true;K(null);X('');if(deadline&&['email','post','both'].includes(method))call('preview',{deadline,method,person}).then(y=>{if(active)K({...y,filename:'DRAFT-'+y.filename})}).catch(t=>{if(active)X(t.message)});return()=>{active=false}},[view,deadline,method,person,z.rev])
 if(view==='settings'||view==='global'){
 const global=view==='global',v=custom?opts:def.settings,edit=(k,i,value)=>O({...v,[k]:v[k].map((a,j)=>i===j?value:a)})
 const policy={...config,days:v.days,auto:v.auto,time:v.time,mode:custom?'custom':'inherit'}
 return frame('Reminder settings','settings',div('',line(!global&&btn('Portfolio defaults',()=>C(false),!custom),!global&&btn('Custom for this lease',()=>{if(!custom)O(def.settings);C(true)},custom),inp('Brussels time',v.time,t=>O({...v,time:t}),'time',{}, {disabled:!custom})),
 ...S.titles.map((x,i)=>div('ccFour',bold((i+1)+'  '+x),inp('',v.days[i],n=>edit('days',i,n),'number',{}, {min:0,step:1,disabled:!custom,'aria-label':x+' delay'}),i?'days after dispatch '+i:'days after due date',i===3?div('ccAmber',icon('lock','#b57200'),'Approval required'):inp('',v.auto[i]?'auto':'manual',t=>edit('auto',i,t==='auto'),'select',{auto:'Automatic',manual:'Manual review'},{disabled:!custom,'aria-label':x+' mode'}))),
 !global&&div('box on',head('Upcoming actions'),...z.rows.filter(x=>x.balance).map(x=>{
 const s=S.state(x,{...policy,book:policy.parties==='consumer',defaultsAt:z.now},x.control,x.history,z.now)
 return line(bold(x.month),x.at&&s.at!==x.at&&small('Previously '+date(x.at)),s.next,div(s.status==='Scheduled'?'ccBlue':'',s.status+' · '+date(s.at)))
 })),global?small('Applies to inherited schedules only. Overdue changes need review.'):setup),
 line(btn('Cancel',close),btn(global?'Save portfolio defaults':'Save for this lease',()=>global?save('global',{version:def.version,settings:v}):save('settings',{policy,defaultVersion:def.version}),true,!global&&(!z.admin||!config.verified))))
 }
 const facts=div('box',head(r.month),line('Rent due',money(r.original)),line('Payment received',money(-r.paid)),r.balance!==r.original-r.paid&&line('Adjustments & credits',money(r.balance-r.original+r.paid)),div('on',line(bold('Balance due'),bold(money(r.balance)))),r.deadline&&line('Deadline',date(r.deadline)))
 const archive=id=>run(async()=>K(await call('archive',{id}))),file=id=>run(async()=>{const y=await call('file',{file:id});window.open(pdfUrl(y.pdf),'_blank','noopener')})
 const history=r.history.map(x=>line('Stage '+x.stage,date(x.sent),x.person,x.state,btn('View copy',()=>archive(x.id)),...x.evidence.map(t=>small([t.when,t.tracking,t.reason].join(' · ')))))
 if(view==='notice'){
 const choices=z.policy.channel==='choice',email=['email','both'].includes(method),post=['post','both'].includes(method)
 const choose=(k,b)=>{K(null);Y(k==='email'?b?post?'both':'email':post?'post':'':b?email?'both':'post':email?'email':'');F({})}
 const info={method,deadline,person}
 return frame('Review formal notice','notice',div('ccPanes',pkg?h(Document,{p:pkg}):div('box','Select a permitted delivery method and future deadline to preview the complete package.'),div('',facts,h('details',null,h('summary',null,r.stage+' reminders sent'),...r.history.map(x=>line(date(x.sent),x.person,x.state,btn('View',()=>run(async()=>{const q=await call('archive',{id:x.id});window.open(pdfUrl(q.pdf),'_blank','noopener')}))))),
 inp('Payment deadline',deadline,v=>{A(v);K(null);F({})},'date',{}, {min:S.plus(day,z.policy.minDeadline||1)}),head('Delivery method'),
 inp('Email',email,b=>choose('email',b),'checkbox',{}, {disabled:!choices}),small(p?.email),inp('Prepare registered post',post,b=>choose('post',b),'checkbox',{}, {disabled:!choices}),small(p?.address),small('Record actual dispatch and delivery separately.'),field('I verified the complete letter, statement, deadline, authority, recipient and delivery requirements.','confirm','checkbox'))),
 line(btn('Cancel',close),btn('Save draft',()=>save('draftNotice',info)),btn(email?post?'Approve, send email & prepare post':'Approve & send email':'Approve & prepare post',()=>save('send',{...info,token:pkg.token,confirm:true}),true,!pkg||!form.confirm||!z.admin||r.at>z.now)), 'Awaiting approval')
 }

 if(view==='case'){
 const active=plan?.state==='Active',progress=active?M.progress(plan,r.activity,z.now):[]
 const links=r.activity.filter(t=>active&&t.entry&&!plan.baseline.includes(t.entry)&&!plan.links[t.entry]&&t.amount<0)
 const audit=(z.audit||[]).filter(t=>t.charge===r.id).map(t=>({time:t.at,title:t.action,detail:t.actor+' · '+t.reason}))
 const log=events.map(x=>({time:x.info.when||x.created,title:x.kind,detail:[x.actor,x.info.person,x.info.channel,x.info.note,x.info.state,x.info.balance!=null?money(x.info.balance):'',x.info.promise,x.info.promisedOn].filter(Boolean).join(' · ')}))
 const path=[{time:r.due,title:'Rent due',detail:money(r.original)},...audit,...log,...r.history.flatMap(x=>x.evidence.map(a=>({title:a.tracking?'Registered post dispatched':'Evidence recorded',time:a.when||a.now,detail:[a.tracking,a.actor,a.reason].join(' · ')}))),...r.history.map(x=>({title:'Stage '+x.stage+' · '+x.state,time:x.sent||x.created,detail:[x.person,x.channel,x.provider,x.failure].join(' · '),id:x.id})),...r.activity.map(t=>({time:t.date,title:t.label,detail:money(t.amount)}))].sort((a,b)=>String(a.time).localeCompare(String(b.time)))
 let running=r.original
 const pane=tab==='History'?path.map(t=>h('details',null,h('summary',null,(t.time||'Time unavailable')+' · '+t.title),t.detail,t.id&&btn('View message',()=>archive(t.id)))):tab==='Payments'?[line(date(r.due),'Rent due',money(r.original)),...r.activity.map(t=>line(date(t.date),t.label,money(t.amount),bold(money(running+=t.amount))))]:tab==='Messages'?[...history,...log.filter(t=>['Contact','Agreement email'].includes(t.title)).map(t=>line(t.time,t.detail))]:[...history,...events.filter(t=>t.info.file).map(t=>line(t.kind,btn('View document',()=>file(t.info.file)))),!events.some(t=>t.kind==='Registered delivery'&&t.info.file)&&small('No postal delivery proof attached.'),...[...c.versions||[],plan].filter(Boolean).map(t=>line(btn('Agreement V'+t.version,()=>file(t.file)),t.signed&&btn('Signed copy',()=>file(t.signed))))]
 return frame('Review case','case',div('',facts,div('ccPanes',div('box',tabs(['History','Payments','Messages','Documents'],tab,T),...pane,pkg&&h(Document,{p:pkg})),div('box',head('Next steps'),c.task&&div('note',staff[c.task.staff],small(date(c.task.date)+' · '+c.task.next+' · '+c.task.outcome)),plan&&line(bold(plan.state),btn('Review agreement',()=>run(async()=>{const y=await call('proposal');go('proposal');K(y)}))),
 ...progress.map(t=>line(date(t.date),t.status,money(t.remaining))),...links.map(t=>btn('Allocate '+money(-t.amount)+' · '+date(t.date),()=>{go('link');F({entry:t.entry})})),
 ...Object.entries({task:'Manage follow-up',...!active&&r.balance?{plan:'Set up payment plan'}:{},contact:'Log contact',note:'Add internal note',proof:'Record delivery evidence',export:'Download case file'}).map(([v,t])=>div('',btn(t,()=>{go(v);if(v==='task')F({...c.task,staff:c.task?.staff||z.me})}))),small('No further reminders scheduled.')))),
 line(btn('Close',close),btn('Record payment',()=>J(true),true,!r.balance)),r.status)
 }
 if(view==='plan'){
 const set=b=>{L({...a,...b,...b.rows?{approved:false}:{}});D(true);K(null)}
 const edit=(i,b)=>set({rows:a.rows.map((t,j)=>j===i?{...t,...b}:t)})
 const fieldA=(t,k,type,o,extra)=>inp(t,a[k],v=>set({[k]:v}),type,o,extra)
 let remain=r.balance,diff=remain-M.total(a.rows)
 return frame('Set up payment plan','plan',div('',div('box',line(bold(r.month), 'Outstanding '+money(remain),'Scheduled '+money(M.total(a.rows)),div(diff?'ccRed':'',diff<0?'Excess '+money(-diff):'Unallocated '+money(diff)))),
 div('ccPanes',div('box',head('Instalment schedule'),line(inp('Frequency',kind,G,'select',{Weekly:'Weekly',Monthly:'Monthly',Custom:'Custom'}),inp('Count',count,N,'number'),inp('First date',first,H,'date'),btn(a.rows.length?'Recalculate':'Build schedule',()=>run(()=>set({rows:M.generate(r.balance,count,first,kind)})))),
 ...a.rows.map((t,i)=>line(inp('Due date '+(i+1),t.date,v=>edit(i,{date:v}),'date'),inp('Amount · EUR',t.amount===null?'':t.amount/100,v=>edit(i,{amount:v===''?null:Math.round(v*100)}),'number',{}, {min:.01,step:.01}),bold(money(remain-=t.amount)),btn('Remove',()=>set({rows:a.rows.filter((_,j)=>i!==j)})))),line(btn('+ Add instalment',()=>set({rows:[...a.rows,{date:'',amount:Math.max(0,diff)}]})),bold('Total '+money(M.total(a.rows)))),
 small('Regular monthly rent remains due separately. Use the payment reference. Contact the landlord promptly about delays. Both parties must agree to changes in writing.'),fieldA('I verified the agreement terms, lease and language.','approved','checkbox'),btn('Preview PDF',()=>run(async()=>K(await call('previewPlan',{plan:a}))))),
 div('box',head('Missed payment alerts'),fieldA('Enable alerts','alerts','checkbox'),a.alerts&&div('',fieldA('Notify','staff','select',staff),line(fieldA('Days after deadline','delay','number',{}, {min:1}),fieldA('Brussels time','time','time')),fieldA(a.staff===z.me?'Email me':'Email selected manager','email','checkbox'),fieldA('Morning briefing','brief','checkbox'),a.rows[0]?.date&&Number.isInteger(a.delay)&&a.delay>0&&a.delay<366&&div('box on','First check · '+date(S.plus(a.rows[0].date,a.delay)+'T'+a.time))))),pkg&&h(Document,{p:pkg})),
 line(btn('Back to case',back),btn('Save draft',()=>save('draftPlan',{plan:a},'case')),btn('Generate agreement',()=>save('generate',{plan:a},'proposal'),true,!a.approved||!!diff)),'Draft')
 }
 if(view==='proposal')return frame('Review and Send','notice',div('ccPanes',pkg&&h(Document,{p:pkg}),div('box',facts,small('Version '+plan.version+' · '+plan.state),plan.state!=='Active'&&div('',field('I verified the version, parties, return address and attachment.','confirm','checkbox'),h('details',null,h('summary',null,'Record signed acceptance'),upload,field('Acceptance date','accepted','date'),field('Acceptance evidence reference','reason'),field('I checked the parties and signatures on this version.','signed','checkbox'),btn('Activate accepted plan',()=>save('activate',{...form,file:plan.file},'case'),true,!form.signed||!form.confirm))))),line(btn('Back to case',back),plan.state==='Proposed'&&btn('Send agreement for signature',()=>save('sendPlan',{confirm:true,file:plan.file},'case'),true,!form.confirm||!pkg)))
 const docs=[...r.history.filter(t=>t.state!=='Imported').map(t=>({id:t.id,title:'Stage '+t.stage+' · '+t.person,op:'archive'})),...events.filter(t=>t.kind==='Registered delivery'&&t.info.file).map(t=>({id:t.info.file,title:'Delivery evidence',op:'file'}))]
 const exportCase=()=>run(async()=>{
 const items=docs.filter(t=>form[t.id]),saved=[]
 for(const t of items){const y=await call(t.op,{id:t.id,file:t.id});saved.push({title:t.title,text:y.text,pdf:y.pdf})}
 const report=await call('export',{items:items.map(t=>t.id)})
 const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;')
 down(new Blob(['<!doctype html><meta charset=utf-8><title>Rent case</title><style>body{margin:4%;font:16px Arial}pre{white-space:pre-wrap}</style><h1>Rent case</h1><pre>',esc(JSON.stringify(report,null,2)),'</pre>',...saved.map((t,i)=>'<h2>'+esc(t.title)+'</h2><pre>'+esc(t.text||'')+'</pre><a download="Document-'+i+'.pdf" href="data:application/pdf;base64,'+t.pdf+'">Save PDF</a>')],{type:'text/html'}),'Rent-case-'+r.ym+'.html')
 })
 return frame(({export:'Download case file',task:'Manage follow-up',proof:'Record postal delivery',note:'Internal note',link:'Match posted payment',contact:'Log contact'})[view],'case',div('box',facts,
 view==='export'?div('',small('Timeline, ledger and delivery history. Select additional documents. Missing postal proof is flagged.'),...docs.map(t=>field(t.title,t.id,'checkbox'))):
 view==='task'?div('',field('Manager','staff','select',staff),field('Next date','date','date'),field('Next action','next'),field('Outcome','outcome'),field('Reason','reason'),field('Recorded resolution','resolved','checkbox')):
 view==='link'?div('',...plan.rows.map((t,i)=>field(date(t.date)+' · EUR','part'+i,'number',{}, {step:.01})),field('Verified allocation evidence','reason')):
 div('',view!=='note'&&div('',field('When · Brussels','when','datetime-local'),field('Channel','channel'),field('Person','person')),view==='contact'&&line(field('Promised amount','promise','number'),field('Promised date','promisedOn','date')),view==='proof'&&div('',field('Notice','dispatch','select',{'':'Choose',...Object.fromEntries(r.history.filter(t=>t.stage===4).map(t=>[t.id,t.person]))}),upload),field(view==='note'?'Private note':'Outcome','note'))),
 line(btn('Back to case',back),btn(view==='export'?'Download selected items':'Save',view==='export'?exportCase:()=>save(view,view==='link'?{...form,links:plan.rows.map((t,index)=>({index,amount:Math.round(form['part'+index]*100)})).filter(t=>t.amount)}:form,'case'),true)))
}
function toast(){const el=(Array.from(document.querySelectorAll('dialog[open]')).pop()||document.body).appendChild(document.createElement('div'));el.style='position:fixed;bottom:24px;right:24px;background:#075332;color:white;padding:12px 18px;border-radius:9px;z-index:2147483647';el.textContent='✓ Email sent';setTimeout(()=>el.remove(),2600)}
window.Toast245=toast;window.CollectDialog245=Dialog
})()

