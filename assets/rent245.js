(function(){
'use strict';
const {createElement:h,useState:use,useEffect:effect,useRef:ref}=React,S=window.Stages245;
const css=document.createElement('style');
css.textContent='.rr245{color:#17261f;font-size:14px;line-height:1.45;min-width:0;text-align:left;width:100%;background:white}.rr245 *{box-sizing:border-box}.rr245 .box{border:1px solid #d6e0db;border-radius:13px;padding:18px;margin-bottom:14px;background:white}.rr245 .flex{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.rr245 button{border:1px solid #b9cec2;border-radius:7px;padding:9px 12px;display:inline-flex;gap:7px;align-items:center;justify-content:center;font:inherit;font-weight:600;color:#005336;background:white;cursor:pointer}.rr245 .go{background:#00623e;color:white;border-color:#00623e}.rr245 button:hover{box-shadow:inset 0 0 0 1px #138052}.rr245 button:disabled{opacity:.67;cursor:default}.rr245 h2,.rr245 h3{margin:0;font-size:21px;letter-spacing:-.4px}.rr245 small{font-size:13px;color:#52645d;display:block;font-weight:400}.rr245 .metrics,.rr245 .split,.rr245 .timeline{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:16px 0}.rr245 .metrics{border:1px solid #d6e0db;padding:7px;border-radius:10px}.rr245 .metrics button{border:0;border-radius:0;color:inherit;flex-wrap:wrap}.rr245 .metrics button+button{border-left:1px solid #d6e0db}.rr245 .metrics strong{font-size:18px}.rr245 .split{grid-template-columns:repeat(2,minmax(0,1fr))}.rr245 .row{display:grid;grid-template-columns:1.2fr .9fr 1fr 1.35fr 1.1fr;gap:8px;padding:13px;width:100%;border:0;border-bottom:1px solid #dee6e2;border-radius:0;color:inherit;text-align:left;font-weight:500;overflow-wrap:anywhere}.rr245 .labels{background:#eef2f1;font-weight:700}.rr245 .selected{border-left:5px solid #008442;padding-left:8px;background:#d6fae7}.rr245 .timeline{grid-template-columns:repeat(4,1fr);position:relative;gap:0}.rr245 .timeline button{flex-direction:column;background:transparent;border:0;padding:8px 4px;color:inherit;justify-content:start}.rr245 .timeline svg{background:white;z-index:1;border-radius:50%;width:34px;height:34px}.rr245 .timeline:before{content:"";height:2px;background:#c7d4cf;position:absolute;left:12%;right:12%;top:24px}.rr245 svg{flex-shrink:0;vertical-align:middle}.rr245 .warn,.rr245 .error,.rr245 .note{background:#fff3d5;color:#825100;padding:9px;border-radius:6px;margin:9px 0;overflow-wrap:anywhere}.rr245 .error{background:#fff0ef;color:#922d23}.rr245 .note{background:#e9f8ef;color:#04573b}.rr245 input:not([type=checkbox]),.rr245 select,.rr245 textarea{display:block;width:100%;min-width:0;font:inherit;padding:9px;border:1px solid #c5d2cd;background:white;color:inherit;border-radius:7px}.rr245 label{display:block;margin:7px 0}.rr245 input[type=checkbox]{accent-color:#005e38;margin-right:7px}.rr245 summary{cursor:pointer;font-weight:650;color:#00563d;padding:9px 0}.rr245 iframe{border:1px solid #dbe5df;width:100%;height:61vh;background:white}.rr245 p{overflow-wrap:anywhere;white-space:pre-line}.dlg245{padding:14px;width:min(1120px,97vw);max-width:97vw;max-height:95dvh;border:none;border-radius:14px}.dlg245::backdrop{background:#071d2a80}.rr245 .sticky{position:sticky;top:0;background:white;padding:8px 0;z-index:4}.rr245 .tight{margin:7px 0;padding:10px;border-bottom:1px solid #dce5df}.rr245 .preview{white-space:pre-wrap;overflow-wrap:anywhere}@media(max-width:760px){.rr245 .metrics,.rr245 .split,.rr245 .timeline{grid-template-columns:1fr}.rr245 .metrics button+button{border:none;border-top:1px solid #dde5de}.rr245 .row{grid-template-columns:1fr 1fr}.rr245 .row.labels{display:none}.rr245 .timeline button{display:grid;grid-template-columns:36px 1fr;text-align:left}.rr245 .timeline svg{grid-row:span 2}.rr245 .timeline:before{width:2px;left:20px;top:20px;bottom:20px;height:auto}.rr245 .box{padding:10px}.dlg245{padding:6px}}';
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
 function select(a){Set(a.id);W('');F({});V(null);H(0);O(false);E(false);X('');scroll(detail)}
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
 function details(){
 const labels=['First reminder','Second reminder','Third reminder','Formal notice of default'];
 const eligible=r.balance&&!r.issue&&!r.control.paused&&r.stage<4&&r.at&&r.at<=z.now;
 return h('div',{className:'box',ref:detail},div('flex',title(r.month),b(fmt(r.balance)+' due'),r.balance>0&&btn(r.control.paused?'Resume':'Pause',()=>change(r.control.paused?'resume':'pause')),!!(eligible||r.balance&&r.at&&r.stage<3&&!r.issue)&&btn(r.stage===3?'Prepare formal notice':'Preview email',()=>r.stage===3?P('notice'):preview(),true),r.stage===4&&btn('Review case',()=>P('case'),true)),
 div('timeline',...labels.map((label,i)=>{const past=r.history.filter(a=>a.stage===i+1),last=past.find(a=>a.sent),ready=i===r.stage&&!r.issue&&!!r.balance&&!r.control.paused&&i<3;
 return btn(h(React.Fragment,null,icon(last?'ok':ready&&r.status==='Scheduled'?'clock':i===3&&eligible&&r.stage===3?'approval':'lock'),label,small(last?d(last.sent):i===r.stage?(i===3?'Approval required':r.status==='Scheduled'?d(r.at):r.status):'Locked')),()=>last&&last.state!=='Imported'?preview(last.id):past.length?H(i+1):i===3?P('notice'):preview(),false,!past.length&&!ready&&!(i===3&&r.stage===3&&eligible))})),
 div('flex',b(r.status),small('Due '+d(r.due)+' · Rent '+fmt(r.original)+' · Paid '+fmt(r.paid)),small('Reference · '+(r.reference||'Missing'))),
 r.issue&&r.balance>0&&div('warn',r.issue),r.control.reason&&small('Last update · '+r.control.reason),
 ...r.activity.map(a=>small(d(a.date)+' · '+a.label+' · '+fmt(a.amount))),
 people.length>0&&field('Private copy for','person','select',{person},a=>{W(a.person);F({})},Object.fromEntries(people.map(p=>[p.email,p.name+' · '+p.email]))),

 field('Reason or evidence reference','reason'),
 div('flex',field('Postpone until · Brussels','after','datetime-local'),btn('Reschedule',()=>change('postpone'),false,!form.after)),
 r.balance>0&&z.admin&&div('tight',b('Charge and history review'),small('Verify this obligation, due date, payments, reference and recipients. Check for unmatched transfers, disputes, reversals and payment plans. Pause if unresolved. Import verified earlier emails in date order before clearing. Never count an old final email as stage four.'),
 field('I verified this charge, the selected history and the absence of unresolved holds.','confirm','checkbox'),
 ...r.legacy.map(a=>div('tight',a.subject+' · '+a.status+' · '+(a.sent_at||'No dispatch date'),btn('Import verified dispatch',()=>change('import',{message:a.id,person}),false,!form.confirm||!!r.control.cleared))),
 btn('Clear after review',()=>change('clear'),false,!form.confirm||!z.policy.checked)),
 h('details',{open:!!archive},h('summary',null,'Delivery and registered post · '+r.history.length),...r.history.map(a=>div('tight',b(labels[a.stage-1]+' · '+a.person),h('p',null,a.state+' · '+(a.channel||'')+' · '+d(a.sent)+'\n'+(a.provider||'')+' '+(a.failure||'')),a.state!=='Imported'&&btn('Open copy',()=>preview(a.id)),a.state==='Failed'&&!a.sent&&btn('Review retry and pause',()=>change('retry',{id:a.id}),false,!form.confirm),
 a.stage===4&&div('',field('Tracking number','tracking'),field('Actual postal dispatch','when','datetime-local'),field('I verified the dispatch and entered its evidence reference.','confirm','checkbox'),btn('Record registered post',()=>change('post',{id:a.id}),false,!form.confirm)),...a.evidence.map(e=>small([e.tracking,e.when,e.reason].join(' · ')))))),
 h('details',null,h('summary',null,'Audit trail'),...z.audit.filter(a=>!a.charge||a.charge===r.id).reverse().map(a=>small(a.at+' · '+a.actor+' · '+a.action+' · '+a.reason))))
 }
 function overview(){
 const due=list.filter(a=>a.due<=z.now.slice(0,10)&&a.ym<=z.now.slice(0,7)),auto=due.filter(a=>a.status==='Scheduled').sort((a,b)=>a.at.localeCompare(b.at))[0],approval=due.filter(a=>a.status==='Approval required');
 return h(React.Fragment,null,div('box',div('flex',title('Rent reminders'),btn('Reminder settings',()=>E(true))),small('As of '+d(z.now)+' · Europe/Brussels'),
 div('metrics',btn([icon('money'),'Outstanding',b(fmt(due.reduce((n,a)=>n+a.balance,0)))],()=>O(false)),btn([icon('clock'),'Next email',b(auto?d(auto.at):'None')],()=>select(auto),false,!auto),btn([icon('approval'),'Awaiting approval',b(approval.length)],()=>{O(!only);if(approval[0])Set(approval[0].id)})),
 only&&btn('Show all months',()=>O(false)),div('row labels','Month / due','Balance','Last sent','Next action','Schedule / status'),
 ...(only?approval:list).map(a=>h('button',{key:a.id,type:'button',className:'row'+(a===r?' selected':''),onClick:()=>select(a)},div('',b(a.month),small('Due '+d(a.due))),div('',b(fmt(a.balance)),small('Rent '+fmt(a.original)+' · Paid '+fmt(a.paid))),div('',a.stage?a.stage+' of 4':'None',small(a.last?d(a.last):'0 of 4')),div('',a.next,small(a.status)),div('',icon(a.status==='Settled'?'ok':a.status==='Scheduled'?'clock':'approval'),' ',a.status==='Approval required'?'Approval required':a.at?d(a.at):a.status))),
 !list.length&&small('No monthly accounts.')),r&&(!only||approval.includes(r))&&details())
 }
 const content=h('div',{className:'rr245',ref:top},div('flex sticky',busy?small('Checking account…'):small(ledger?'Monthly reminder tracking':''),onClose&&btn('Close',onClose)),err&&div('error',err),msg&&div('note',icon('ok'),' ',msg),z&&(review?packageView():overview()),z&&(editor||panel)&&h(window.CollectDialog245,{key:r?.id,mode:editor?'settings':panel,z,r,call,refresh:load,close:()=>{E(false);P('');run(load)},config,person,setup:editor?setup():null}));
 return onClose?h('dialog',{className:'dlg245',ref:dialog,onCancel:onClose},content):content
}
window.Rent245=Screen;
window.rent245=(tenant,initial,done)=>{const el=document.body.appendChild(document.createElement('div')),root=ReactDOM.createRoot(el);root.render(h(Screen,{tenant,initial,onClose:()=>{root.unmount();el.remove();done?.()}}))}
})();
