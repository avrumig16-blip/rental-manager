(function(){
'use strict';
const {createElement:h,useState:use,useEffect:effect,useRef:ref}=React,S=window.Stages245;
const css=document.createElement('style');
css.textContent='.rr245{color:#17261f;font-size:14px;line-height:1.45;min-width:0;text-align:left;width:100%;background:white}.rr245 *{box-sizing:border-box}.rr245 .box{border:1px solid #d6e0db;border-radius:13px;padding:18px;margin-bottom:14px;background:white}.rr245 .flex{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.rr245 button{border:1px solid #b9cec2;border-radius:7px;padding:9px 12px;display:inline-flex;gap:7px;align-items:center;justify-content:center;font:inherit;font-weight:600;color:#005336;background:white;cursor:pointer}.rr245 .go{background:#00623e;color:white;border-color:#00623e}.rr245 button:hover{box-shadow:inset 0 0 0 1px #138052}.rr245 button:disabled{opacity:.67;cursor:default}.rr245 h2,.rr245 h3{margin:0;font-size:21px;letter-spacing:-.4px}.rr245 small{font-size:13px;color:#52645d;display:block;font-weight:400}.rr245 .metrics,.rr245 .split,.rr245 .timeline{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:16px 0}.rr245 .metrics{border:1px solid #d6e0db;padding:7px;border-radius:10px}.rr245 .metrics button{border:0;border-radius:0;color:inherit;flex-wrap:wrap}.rr245 .metrics button+button{border-left:1px solid #d6e0db}.rr245 .metrics strong{font-size:18px}.rr245 .split{grid-template-columns:repeat(2,minmax(0,1fr))}.rr245 .row{display:grid;grid-template-columns:1.2fr .9fr 1fr 1.35fr 1.1fr;gap:8px;padding:13px;width:100%;border:0;border-bottom:1px solid #dee6e2;border-radius:0;color:inherit;text-align:left;font-weight:500;overflow-wrap:anywhere}.rr245 .labels{background:#eef2f1;font-weight:700}.rr245 .selected{border-left:5px solid #008442;padding-left:8px;background:#d6fae7}.rr245 .timeline{grid-template-columns:repeat(4,1fr);position:relative;gap:0}.rr245 .timeline button{flex-direction:column;background:transparent;border:0;padding:8px 4px;color:inherit;justify-content:start}.rr245 .timeline svg{background:white;z-index:1;border-radius:50%;width:34px;height:34px}.rr245 .timeline:before{content:"";height:2px;background:#c7d4cf;position:absolute;left:12%;right:12%;top:24px}.rr245 svg{flex-shrink:0;vertical-align:middle}.rr245 .warn,.rr245 .error,.rr245 .note{background:#fff3d5;color:#825100;padding:9px;border-radius:6px;margin:9px 0;overflow-wrap:anywhere}.rr245 .error{background:#fff0ef;color:#922d23}.rr245 .note{background:#e9f8ef;color:#04573b}.rr245 input:not([type=checkbox]),.rr245 select,.rr245 textarea{display:block;width:100%;min-width:0;font:inherit;padding:9px;border:1px solid #c5d2cd;background:white;color:inherit;border-radius:7px}.rr245 label{display:block;margin:7px 0}.rr245 input[type=checkbox]{accent-color:#005e38;margin-right:7px}.rr245 summary{cursor:pointer;font-weight:650;color:#00563d;padding:9px 0}.rr245 iframe{border:1px solid #dbe5df;width:100%;height:61vh;background:white}.rr245 p{overflow-wrap:anywhere;white-space:pre-line}.dlg245{padding:14px;width:min(1120px,97vw);max-width:97vw;max-height:95dvh;border:none;border-radius:14px}.dlg245::backdrop{background:#071d2a80}.rr245 .sticky{position:sticky;top:0;background:white;padding:8px 0;z-index:4}.rr245 .tight{margin:7px 0;padding:10px;border-bottom:1px solid #dce5df}.rr245 .preview{white-space:pre-wrap;overflow-wrap:anywhere}@media(max-width:760px){.rr245 .metrics,.rr245 .split,.rr245 .timeline{grid-template-columns:1fr}.rr245 .metrics button+button{border:none;border-top:1px solid #dde5de}.rr245 .row{grid-template-columns:1fr 1fr}.rr245 .row.labels{display:none}.rr245 .timeline button{display:grid;grid-template-columns:36px 1fr;text-align:left}.rr245 .timeline svg{grid-row:span 2}.rr245 .timeline:before{width:2px;left:20px;top:20px;bottom:20px;height:auto}.rr245 .box{padding:10px}.dlg245{padding:6px}}';
css.textContent+=`.rr245 .rent246{background:white;color:#13241e;border:1px solid #d7e1dc;border-radius:14px;padding:22px;font-size:16px;line-height:1.38;container-type:inline-size;font-variant-numeric:tabular-nums}
.rr245 .rent246 h2{line-height:1.22;font-size:25px;font-weight:700;letter-spacing:-.55px;color:#10221c;margin:0}
.rr245 .rent246 small{font-size:14px;color:#53635d;margin-top:4px}
.rr245 .rent246 .rHead{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:0 3px}
.rr245 .rent246 .rHead button{padding:9px 16px;font-size:15px;border:1px solid #086743;min-height:40px;border-radius:8px}
.rr245 .rent246 .rStats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:15px 0;margin:19px 0 22px;border:1px solid #d3dfda;border-radius:11px}
.rr245 .rStats button.rMetric{justify-content:center;display:flex;align-items:center;flex-wrap:wrap;gap:9px;opacity:1;border:0;border-radius:0;background:transparent;color:#17251e;font-size:16px;font-weight:500;padding:4px 12px;white-space:normal}
.rr245 .rStats button.rMetric+button.rMetric{border-left:1px solid #d6dedb}
.rr245 .rStats button.rMetric strong{font-size:20px;font-weight:700}
.rr245 .rent246 svg{flex:none;vertical-align:middle}
.rr245 .rent246 button:focus-visible,.rr245 .rent246 tr:focus-visible{outline:2px solid #087752;outline-offset:-2px}
.rr245 .rent246 .rMetric:enabled:hover,.rr245 .rent246 tr.rMonth:hover>td{background:#effbf5}
.rr245 table.rTable{display:table;width:100%;table-layout:fixed;background:white;border:0;border-collapse:separate;border-spacing:0;margin:0;overflow:visible}
.rr245 .rTable tr{display:table-row;background:none;cursor:pointer}
.rr245 .rTable tr>*{display:table-cell;white-space:normal;padding:13px 14px;border:0;border-bottom:1px solid #e1e7e4;text-align:left;color:#13241e;font:inherit;vertical-align:middle;overflow-wrap:anywhere;background:white;text-transform:none;letter-spacing:normal}
.rr245 .rTable tr>th{background:#eef1f3;font-weight:650;padding-block:10px;cursor:default}
.rr245 .rTable tr>:first-child{width:19%;border-radius:7px 0 0 7px}
.rr245 .rTable tr>:nth-child(2){width:14%}
.rr245 .rTable tr>:nth-child(3){width:21%}
.rr245 .rTable tr>:nth-child(4){width:22%}
.rr245 .rTable tr>:last-child{border-radius:0 7px 7px 0}
.rr245 .rTable tr[aria-selected=true]>td{background:#d3f9e7!important;font-weight:600;border-color:transparent}
.rr245 .rTable tr[aria-selected=true]>td:first-child{box-shadow:inset 5px 0 #078541}
.rr245 .rGreen,.rr245 .rBlue,.rr245 .rAmber{display:inline-flex;align-items:center;gap:7px;color:#08733d;font-weight:650}
.rr245 .rBlue{color:#1164bc;font-weight:500}.rr245 .rAmber{color:#8b5505;background:#fff1ce;padding:4px 10px;border-radius:6px;font-size:14px}
.rr245 .rDetail{border:1px solid #d4dfda;border-radius:12px;padding:20px;margin-top:22px}
.rr245 .rTrack{display:grid;grid-template-columns:repeat(4,1fr);margin:22px 0 4px}
.rr245 .rTrack button.rStep{position:relative;display:flex;flex-direction:column;justify-content:flex-start;border:0;background:none;gap:2px;border-radius:0;padding:0 3px;white-space:normal;color:#192820;opacity:1;font-size:15px}
.rr245 .rStep:not(:last-child):after{content:"";position:absolute;left:50%;top:18px;height:3px;width:100%;background:#b7c2bc}
.rr245 .rStep.rDone:after{background:#0a8441}
.rr245 .rStep i{display:grid;place-items:center;position:relative;z-index:1;width:39px;height:39px;border-radius:50%;border:2px solid #a6b4ad;background:white;color:#697872;margin-bottom:7px}
.rr245 .rDone i{background:#07833b;border-color:#07833b;color:white}
.rr245 .rSoon i{border-color:#1273db;color:#1273db}.rr245 .rWait i{border-color:#bc7b0c;color:#985800}
.rr245 .rDetail details{margin-top:14px;border-top:1px solid #e0e9e5;padding-top:12px;font-size:14px}
.rr245 .rDetail summary{color:#006142;cursor:pointer;font-weight:600}
.rr245 .rDetail .rHead h2{font-size:21px}
.rr245 .rDetail .rHead .flex{justify-content:flex-end;gap:8px}
.rr245 .rHead button.go{background:#006745;color:white}
.rr245 .rent246 .rEmpty{padding:26px 0;text-align:center;color:#52665c}
@container(max-width:820px){
 .rr245 .rent246 .rStats{grid-template-columns:1fr;padding:3px 12px}
 .rr245 .rStats button.rMetric{justify-content:flex-start;gap:8px;padding:10px 0;font-size:14px}
 .rr245 .rStats button.rMetric strong{margin-left:auto;font-size:16px}
 .rr245 .rStats button.rMetric+button.rMetric{border-left:0;border-top:1px solid #e2ebe7}
 .rr245 table.rTable,.rr245 .rTable tbody{display:block}
 .rr245 .rTable thead{display:none}
 .rr245 .rTable tr.rMonth{display:block;padding:10px 12px;border-bottom:1px solid #dae6df}
 .rr245 .rTable tr.rMonth[aria-selected=true]{background:#d3f9e7;box-shadow:inset 4px 0 #078541}
 .rr245 .rTable tr.rMonth>td:nth-child(n){display:flex;align-items:center;justify-content:space-between;text-align:right;gap:9px;width:100%;font-size:14px;padding:4px 0;border:0;background:transparent!important;box-shadow:none}
 .rr245 .rTable td:before{content:attr(data-title);font-size:13px;font-weight:400;color:#52655c;text-align:left}
 .rr245 .rTrack{grid-template-columns:1fr;gap:0}
 .rr245 .rTrack button.rStep{display:grid;grid-template-columns:44px 1fr;grid-template-rows:auto auto;min-height:74px;text-align:left;justify-items:start;padding:0 0 15px}
 .rr245 .rStep i{grid-row:1/3;margin:0}
 .rr245 .rStep:not(:last-child):after{left:18px;top:28px;width:3px;height:100%}
 .rr245 .rDetail{padding:13px}
}
@media(max-width:700px){.rr245 .rent246{padding:12px;font-size:15px}.rr245 .rent246 .rHead button{padding:8px 10px}}
`;
document.head.appendChild(css);
const fmt=n=>(n/100).toLocaleString('en-GB',{style:'currency',currency:'EUR',minimumFractionDigits:n%100?2:0}),d=v=>v?new Date(v.slice(0,10)+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'medium',timeZone:'UTC'})+(v.length>10?' · '+v.slice(11,16):''):'—';
const div=(className,...kids)=>h('div',{className},...kids),small=v=>h('small',null,v),b=v=>h('strong',null,v),title=v=>h('h2',null,v);
function icon(k){
 const [color,path]=({ok:['#078041','M6 12l4 4 8-9'],clock:['#146acc','M12 6v6l4 3'],lock:['#68736e','M8 11V9a4 4 0 0 1 8 0v2M7 11h10v7H7z'],approval:['#b77a00','M12 6v7m0 4h.1'],money:['#b53b28','M16 7a6 6 0 1 0 0 10M5 11h9M5 14h8']})[k];
 return h('svg',{width:23,height:23,viewBox:'0 0 24 24',stroke:color,strokeWidth:1.8,fill:'none','aria-hidden':true},h('circle',{cx:12,cy:12,r:10}),h('path',{d:path}))
}
function Screen({tenant,initial,onClose,settings,db,ledger}){
 const [z,Z]=use(),[selected,Set]=use(''),[only,O]=use(false),[busy,B]=use(false),[err,X]=use(''),[msg,M]=use(''),[config,C]=use(),[form,F]=use({}),[review,V]=use(),[editor,E]=use(!!settings),[who,W]=use(''),[archive,H]=use(0);const [panel,P]=use(''),opened=ref(false);
 effect(()=>{if(z&&initial&&!opened.current){opened.current=true;if(r?.status==='Approval required')P('notice');else if(r?.stage===4)P('case')}},[z]);
 const lock=ref(false),workspace=ref(window.__MR4U_WORKSPACE_INFO?.workspace?.id),dialog=ref(),top=ref(),detail=ref();
 const list=z?.rows||[],r=list.find(a=>a.id===selected)||list.find(a=>a.id===initial||String(a.payment)===String(initial))||list.find(a=>a.balance&&a.due<=z.now.slice(0,10))||list[0];
 const call=(op,data={})=>sysCall('rent245',{op,tenant,workspace:workspace.current,identity:z?.identity,rev:z?.rev,charge:r?.id,...data});
 const btn=(text,fn,go=false,disabled=false)=>h('button',{type:'button',className:go?'go':'',onClick:fn,disabled:busy||disabled},text);
 const scroll=el=>requestAnimationFrame(()=>el.current?.scrollIntoView({block:'start'}));
 async function load(){
 const a=await call('list');Z(a);C({...S.defaults,minDeadline:1,people:[{name:a.display.tenant,email:a.display.email,address:''}],...a.policy,verified:false});
 }
 async function run(fn){if(lock.current)return;lock.current=true;B(true);X('');M('');try{await fn()}catch(e){X(e.message);V(null);scroll(top)}finally{lock.current=false;B(false)}}
 const fingerprint=JSON.stringify([db?.payments?.filter(p=>String(p.tenant_id)===String(tenant)),db?.payment_entries?.map(a=>[a.id,a.amount,a.status]),db?.tenant_adjustments]);
 effect(()=>{if(onClose&&!dialog.current.open)dialog.current.showModal();run(load)},[tenant,fingerprint]);
 effect(()=>{const refresh=()=>{if(!document.hidden&&!panel&&!editor&&!review&&!Object.keys(form).length)run(load)};const id=setInterval(refresh,90000);window.addEventListener('focus',refresh);return()=>{clearInterval(id);window.removeEventListener('focus',refresh)}},[panel,editor,review,form,tenant]);
 function select(a){Act('');Set(a.id);W('');F({});V(null);H(0);E(false);X('');}
 const change=(op,data={})=>run(async()=>{
 const res=await call(op,{...form,...data});V(null);F({});H(0);E(false);await load();if(res.state==='Accepted')window.Toast245();else M(res.state==='Print ready'?'Approved for print. Record actual dispatch separately.':'Saved');scroll(top);setTimeout(()=>M(''),3500)
 });
 function field(label,key,type='text',obj=form,set=F,choices){
 return h('label',null,type!=='checkbox'&&label,h(choices?'select':'input',{type,checked:type==='checkbox'?!!obj[key]:undefined,value:type==='checkbox'?undefined:obj[key]??'',onChange:e=>set({...obj,[key]:type==='checkbox'?e.target.checked:type==='number'?Number(e.target.value):e.target.value})},choices&&Object.entries(choices).map(([value,t])=>h('option',{key:value,value},t))),type==='checkbox'&&label)
 }
 const cf=(label,key,type,choices)=>field(label,key,type,config,C,choices);
 function setup(){
 const update=(k,i,v)=>C({...config,[k]:config[k].map((a,j)=>i===j?v:a)});
 return div('box',b('Lease verification'),
 div('note',z.display.name,' · ',z.display.address,h('br'),z.display.from,' · Reply-To ',z.display.reply,h('br'),z.display.holder,' · ',z.display.iban,h('br'),small('Identity key · '+z.display.code)),


 div('split',cf('Lease reference','lease'),cf('Approved earliest dispatch','notBefore','date'),cf('Verification valid through','until','date'),cf('Minimum days to deadline','minDeadline','number'),cf('Stage 4 delivery','channel','select',{'':'Choose',choice:'Per notice · either or both',email:'Email permitted',both:'Email and registered post',post:'Registered post only'})),
 b('Authorised recipients · private copies'),...config.people.map((p,i)=>div('tight',div('split',field('Legal name','name','text',p,v=>update('people',i,v)),field('Email','email','email',p,v=>update('people',i,v))),field('Postal address','address','text',p,v=>update('people',i,v)),i>0&&btn('Remove',()=>C({...config,people:config.people.filter((_,j)=>j!==i)})))),
 btn('+ Joint tenant',()=>C({...config,people:[...config.people,{}]})),
 div('split',cf('Landlord and tenant','parties','select',{'':'Check applicability',private:'Private lease · Book XIX excluded after review',consumer:'Enterprise to consumer · Book XIX applies'}),config.parties==='consumer'&&cf('Enterprise number · ten digits','enterprise')),
 cf('Approved first-reminder wording and disclosures','disclosure'),cf('Landlord signature and authority record','authority'),cf('Applicable rules, legal review and service evidence reference','rules'),
 div('warn','Only use for verified Flemish leases where English is approved, stages 1–3 may go by email and no fees are claimed. Keep unresolved cases on hold. Verify the lease, parties, terms, disclosures, language, timing, address, signature, bank and delivery method.'),
 cf('I verified all requirements and have authority for the selected delivery settings.','verified','checkbox'),

 null)
 }
 function preview(id){run(async()=>{const a=await call(id?'archive':'preview',id?{id}:{person,deadline:form.deadline});V({...a,id});F({...form,confirm:false});scroll(top)})}
 const people=z?.policy.people||[],person=who||people.find(p=>!r?.history.some(l=>l.person===p.email&&l.stage===r.stage+1&&l.state!=='Retry'))?.email||people[0]?.email;
 function packageView(){
 const url='data:application/pdf;base64,'+review.pdf;
 return div('box',div('flex',title(review.subject),btn('Back to timeline',()=>V(null))),
 h('p',null,'From · '+review.from+'\nReply-To · '+review.reply+'\nPrivate recipient · '+review.to),
 div('split',h('iframe',{title:'Formal email',sandbox:'allow-popups',srcDoc:review.html}),h('iframe',{title:'Attached PDF',src:url})),
 h('a',{download:review.filename,href:url},'Download / print · '+review.filename),h('details',null,h('summary',null,'Plain text'),div('preview',review.text)),
 review.id?small('Archived copy · Dispatch does not establish legal service.'):div('',field(review.stage===4?'I approve the landlord’s signed notice, deadline, statement and service method.':'I approve this private reminder and statement.','confirm','checkbox'),btn(review.stage===4&&z.policy.channel==='post'?'Approve for registered post':'Approve and send email',()=>change('send',{token:review.token,person}),true,!form.confirm||!z.admin||!r.at||r.at>z.now),small('Printing is not service. Record registered post separately.')))
 }

 const paths={coins:'M14 6a7 3 0 1 1 .01 .2 M7 9V6 M21 6v9q0 2-5 3 M21 10q-1 2-5 2 M2 13a6 2.5 0 1 0 12 0a6 2.5 0 1 0-12 0 M2 13v6a6 2.5 0 0 0 12 0v-6 M2 16a6 2.5 0 0 0 12 0',calendar:'M3 5h18v16H3z M7 3v4M17 3v4M3 10h18',approval:'M15 7a4.5 4.5 0 1 1-9 0a4.5 4.5 0 1 1 9 0M2 21v-2a7 6 0 0 1 10-5M13 18l3 3 6-7',gear:'M10 2h4l.8 3 3-1.2 2.6 2.8-1.3 2.8 3 .8V14l-3 .8 1.3 2.8-2.6 2.8-3-1.2-.8 3h-4l-.8-3-3 1.2-2.6-2.8 1.3-2.8-3-.8v-3.8l3-.8-1.3-2.8 2.6-2.8 3 1.2z M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0',clock:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6v6l5 3',tick:'M5 12l5 5 9-10',pause:'M8 5v14M16 5v14',email:'M2 5h20v14H2zM2 6l10 7 10-7',lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3'}
 const pic=(k,size=21,color='currentColor')=>h('svg',{width:size,height:size,stroke:color,strokeWidth:k==='tick'||k==='pause'?2.7:1.85,strokeLinejoin:'round',strokeLinecap:'round',fill:'none',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:paths[k]}))
 const pair=(k,t)=>h(React.Fragment,null,pic(k),t)
 const [action,Act]=use('')
 const settle=()=>div('rGreen',pic('tick'),r.paid===r.original?'Paid in full':'Settled')
 function details(){
 const labels=['First reminder','Second reminder','Third reminder','Formal notice of default'];
 const eligible=r.balance&&!r.issue&&!r.control.paused&&r.stage<4&&r.at&&r.at<=z.now;
 const open=r.balance>0,paused=r.control.paused,canPreview=open&&!r.issue&&!paused&&r.stage<3&&r.at
 const more=action&&open&&r.stage<4
 return h('section',{className:'rDetail',ref:detail},
 div('rHead',title(r.month),div('flex',!open&&settle(),
 open&&r.stage<4&&btn(paused?'Resume':pair('pause','Pause'),()=>Act(paused?'resume':'pause')),
 open&&r.stage<4&&!paused&&btn('Reschedule',()=>Act('postpone')),
 !!canPreview&&btn(pair('email','Preview email'),()=>preview(),true),
 r.stage===3&&!!eligible&&btn('Review notice',()=>P('notice'),true),
 r.stage===4&&btn('Review case',()=>P('case'),true))),
 more&&div('box',action==='postpone'&&field('Postpone until · Brussels','after','datetime-local'),field('Reason','reason'),div('flex',btn('Cancel',()=>{Act('');F({})}),btn('Save change',()=>{change(action);Act('')},true,!form.reason?.trim()||action==='postpone'&&!form.after))),
 open&&div('rTrack',...labels.map((label,i)=>{
 const past=r.history.filter(a=>a.stage===i+1),last=past.find(a=>a.sent),current=i===r.stage&&open,scheduled=current&&r.status==='Scheduled',approval=current&&r.status==='Approval required'
 const enabled=past.length||current&&(i<3&&canPreview||approval)
 return h('button',{className:'rStep '+(last?'rDone':scheduled?'rSoon':approval?'rWait':''),key:i,type:'button',disabled:busy||!enabled,onClick:()=>last&&last.state!=='Imported'?preview(last.id):past.length?H(i+1):i===3?P('notice'):preview()},
 h('i',null,pic(last?'tick':scheduled?'clock':'lock')),label,small(last?d(last.sent):!open?'Closed':scheduled?d(r.at):current?r.status:i===3?'Approval required':'Locked'))
 })),
 open&&r.issue&&div('warn',r.issue),
 open&&z.admin&&r.issue&&btn('Review requirements',()=>H(-1)),
 h('details',{key:r.id,open:!!archive||undefined},h('summary',null,'Payment details & reminder history'),
 div('flex',b(r.status),small('Due '+d(r.due)+' · Rent '+fmt(r.original)+' · Paid '+fmt(r.paid)),small('Reference · '+(r.reference||'Missing'))),
 r.control.reason&&small('Last update · '+r.control.reason),
 ...r.activity.map(a=>small(d(a.date)+' · '+a.label+' · '+fmt(a.amount))),
 open&&people.length>0&&field('Private copy for','person','select',{person},a=>{W(a.person);F({})},Object.fromEntries(people.map(p=>[p.email,p.name+' · '+p.email]))),

 open&&field('Reason or evidence reference','reason'),
 r.balance>0&&z.admin&&div('tight',b('Charge and history review'),small('Verify this obligation, due date, payments, reference and recipients. Check for unmatched transfers, disputes, reversals and payment plans. Pause if unresolved. Import verified earlier emails in date order before clearing. Never count an old final email as stage four.'),
 field('I verified this charge, the selected history and the absence of unresolved holds.','confirm','checkbox'),
 ...r.legacy.map(a=>div('tight',a.subject+' · '+a.status+' · '+(a.sent_at||'No dispatch date'),btn('Import verified dispatch',()=>change('import',{message:a.id,person}),false,!form.confirm||!!r.control.cleared))),
 btn('Clear after review',()=>change('clear'),false,!form.confirm||!z.policy.checked)),
 h('details',{open:!!archive},h('summary',null,'Delivery and registered post · '+r.history.length),...r.history.map(a=>div('tight',b(labels[a.stage-1]+' · '+a.person),h('p',null,a.state+' · '+(a.channel||'')+' · '+d(a.sent)+'\n'+(a.provider||'')+' '+(a.failure||'')),a.state!=='Imported'&&btn('Open copy',()=>preview(a.id)),open&&a.state==='Failed'&&!a.sent&&btn('Review retry and pause',()=>change('retry',{id:a.id}),false,!form.confirm),
 open&&a.stage===4&&div('',field('Tracking number','tracking'),field('Actual postal dispatch','when','datetime-local'),field('I verified the dispatch and entered its evidence reference.','confirm','checkbox'),btn('Record registered post',()=>change('post',{id:a.id}),false,!form.confirm)),...a.evidence.map(e=>small([e.tracking,e.when,e.reason].join(' · ')))))),
 h('details',null,h('summary',null,'Audit trail'),...z.audit.filter(a=>!a.charge||a.charge===r.id).reverse().map(a=>small(a.at+' · '+a.actor+' · '+a.action+' · '+a.reason))))
 )}
 function overview(){
 const due=list.filter(a=>a.due<=z.now.slice(0,10)&&a.ym<=z.now.slice(0,7)),auto=due.filter(a=>a.status==='Scheduled').sort((a,b)=>a.at.localeCompare(b.at))[0],approval=due.filter(a=>a.status==='Approval required');

 const labels246=['First reminder','Second reminder','Third reminder','Formal notice'],fields=['Month','Balance','Last sent','Next action','Scheduled for']
 const metric=(k,color,label,value,fn,disabled)=>h('button',{type:'button',className:'rMetric',onClick:fn,disabled},pic(k,29,color),label,b(value))
 const months=only?approval:list
 return div('rent246',div('rHead',div('',title('Rent reminders'),small('As of '+d(z.now)+' · Brussels time')),btn(pair('gear','Reminder settings'),()=>E(true))),
 div('rStats',metric('coins','#c83f2f','Outstanding',fmt(due.reduce((sum,x)=>sum+x.balance,0)),()=>O(false)),
 metric('calendar','#1479dc','Next email',auto?d(auto.at):'None',()=>{O(false);select(auto)},!auto),
 metric('approval','#b47700','Awaiting approval',approval.length,()=>{O(!only);if(approval.length)select(approval[0])},!approval.length&&!only)),
 only&&btn('Show all months',()=>O(false)),
 months.length?h('table',{className:'rTable','aria-label':'Monthly rent reminders'},h('thead',null,h('tr',null,...fields.map(t=>h('th',{scope:'col',key:t},t)))),h('tbody',null,...months.map(x=>{
 const paid=!x.balance,scheduled=x.status==='Scheduled',waiting=x.status==='Approval required'
 const cells=[b(d(x.ym+'-01').replace(/^1 /,'')),fmt(x.balance),x.stage?x.stage+' of 4'+(x.last?' · '+d(x.last).split(' · ')[0]:''):'None',
 paid?div('rGreen',pic('tick'),x.paid===x.original?'Paid in full':'Settled'):waiting?'Formal notice':scheduled?labels246[x.stage]:x.next||x.status,
 paid?'—':scheduled?div('rBlue',pic('clock'),d(x.at)):waiting?div('rAmber',pic('lock'),'Approval required'):div('',x.status,x.at&&small(d(x.at)))]
 return h('tr',{key:x.id,className:'rMonth',tabIndex:0,'aria-selected':x===r,onClick:()=>select(x),onKeyDown:v=>{if(['Enter',' '].includes(v.key)){v.preventDefault();select(x)}}},...cells.map((v,i)=>h('td',{key:i,'data-title':fields[i]},v)))
 }))):div('rEmpty',only?'No notices waiting for approval.':'No monthly accounts.'),
 r&&months.includes(r)&&details())
 }
 const content=h('div',{className:'rr245',ref:top},(onClose||busy)&&div('flex sticky',busy?small('Checking account…'):null,onClose&&btn('Close',onClose)),err&&div('error',err),msg&&div('note',icon('ok'),' ',msg),z&&(review?packageView():overview()),z&&(editor||panel)&&ReactDOM.createPortal(h(window.CollectDialog245,{key:r?.id,mode:editor?'settings':panel,z,r,call,refresh:load,close:()=>{E(false);P('');run(load)},config,person,setup:editor?setup():null}),document.body));
 return onClose?h('dialog',{className:'dlg245',ref:dialog,onCancel:onClose},content):content
}
// Keep the legacy tenant editor's global !important table and button rules
// outside the reminder dashboard, including its mobile breakpoints.
window.Rent245=function ReminderProfile246(props){
 const host=ref(null),[root,setRoot]=use(null)
 React.useLayoutEffect(()=>{
  const node=host.current
  if(node)setRoot(node.shadowRoot||node.attachShadow({mode:'open'}))
 },[])
 if(props.onClose)return h(Screen,props)
 return h('div',{ref:host,style:{minWidth:0,width:'100%'}},root&&ReactDOM.createPortal(h(React.Fragment,null,h('style',null,css.textContent+'\n:host{font-family:MR95,Arial,sans-serif}.rr245 button{font-family:inherit}'),h(Screen,props)),root))
};
window.rent245=(tenant,initial,done)=>{const el=document.body.appendChild(document.createElement('div')),root=ReactDOM.createRoot(el);root.render(h(Screen,{tenant,initial,onClose:()=>{root.unmount();el.remove();done?.()}}))}
})();