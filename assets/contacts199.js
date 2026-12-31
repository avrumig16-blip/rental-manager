(function(){'use strict';
const h=React.createElement,{useState:S,useEffect:E,useRef:R}=React,call=(action,b={})=>sysCall('contacts199_'+action,b),same=(a,b)=>String(a)===String(b),Dialog=()=>window.MR4UTenants95.Dialog,tagNames={contractor:'Contractor',viewing_agent:'Viewing agent',broker:'Broker',helper:'Helper',guarantor:'Guarantor',owner:'Owner',tenant:'Tenant',other:'Other'},tags=['broker','contractor','guarantor','helper','other','viewing_agent'],allTags=['all','broker','contractor','guarantor','helper','other','owner','tenant','viewing_agent'];
const btn=(label,fn,primary=false,disabled=false)=>h('button',{type:'button',onClick:fn,className:primary?'primary':'',disabled},label),err=e=>e&&h('p',{role:'alert',className:'security-error'},e),field=(name,value,onChange,type='text',maxLength=180)=>h('label',null,h('span',null,name),h(type==='textarea'?'textarea':'input',{'aria-label':name,type:type==='textarea'?undefined:type,value:value??'',maxLength,onChange:e=>onChange(e.target.value)})),initials=p=>p.name.split(/\s+/).slice(0,2).map(s=>s[0]).join('').toUpperCase(),pills=p=>h('div',{className:'c199-tags'},...p.roles.map(r=>h('span',{key:r},tagNames[r]||r))),date=v=>v?new Date(v).toLocaleString('en-GB',{timeZone:'Europe/Brussels',dateStyle:'medium',timeStyle:'short'}):'Not scheduled';
function Mail219({person,close}){
 const [loaded238,Load238]=S(null),[subject,T]=S(''),[message,M]=S('Hello '+person.name+',\n\n'),[busy,B]=S(false),[error,X]=S(''),[preview,V]=S(''),[done,D]=S(false),[id,I]=S(()=>crypto.randomUUID()),lock=R(false);
 const to=String(person.email||'').trim();
 async function submit(){
  if(lock.current||done)return;
  lock.current=true;B(true);X('');
  try{
   const r=await call('mail',{key:person.key||((person.source||'contact')+':'+person.id),to,subject,message,templateTone238:loaded238?.tone,templateSignature238:loaded238?.signature,workspace:window.__MR4U_WORKSPACE_INFO?.workspace?.id,request_id:id,confirmed:!!preview,reviewed:preview});
   if(r.body)V(r.body);else if(r.state==='submitted'){D(true);MRFeedback.saved('Email sent');close()}else X('Submission unconfirmed. Check before resending.')
  }catch(e){X(e.message)}finally{lock.current=false;B(false)}
 }
 return h(Dialog(),{title:done?'Email submitted':'New email',busy,onClose:close,footer:div('c199-actions',btn(done?'Done':preview?'Back and edit':'Cancel',()=>{if(done||!preview)return close();V('');X('');I(crypto.randomUUID())},false,busy),!done&&btn(busy?'Please wait…':preview?'Send email':'Review email',submit,true,busy||!subject.trim()||!message.trim()))},
 h('div',{style:{display:'grid',gap:14}},h('b',null,'To · '+person.name+' · '+to),err(error),done?'Submitted to the email provider.':preview?h(React.Fragment,null,h('strong',null,subject),h('iframe',{title:'Email preview',sandbox:'',srcDoc:preview,style:{width:'100%',height:'42vh',border:'1px solid #dae5df'}})):h('fieldset',{disabled:busy,style:{display:'grid',gap:12,border:0,padding:0}},field('Subject',subject,T),window.Mail237?.Editor?h(Mail237.Editor,{recipient:person,onTemplate:x=>{Load238(x);T(x.subject);M(x.body)},contact:true,subject,value:message,tone:loaded238?.tone,signature:loaded238?loaded238.signature:window.__MR4U_WORKSPACE_INFO?.email_settings?.signature||'',onChange:M,disabled:busy}):h('textarea',{value:message,maxLength:8000,onChange:e=>M(e.target.value)}),!window.Mail237?.read(message)?.original&&h('small',null,'Your saved signature will appear in the preview.'))))
}
function Actions({person}){const [mail,Mail]=S(false);const links=window.MR4UContractorEmail191.phone(person.phone,'Belgium');return h('div',{className:'c199-actions'},...links.tel?[['Call',links.tel,'contact-call197.png'],...person.whatsapp_enabled201===false?[]:[['WhatsApp',links.whatsapp,'contact-whatsapp197.png']]].map(([label,href,file])=>h('a',{key:label,href,target:label==='WhatsApp'?'_blank':undefined,rel:'noopener noreferrer'},h('img',{src:'assets/'+file,width:18,height:18,alt:''}),label)):[],person.email&&btn('Email',()=>Mail(true),false,!canEditWorkspace()),mail&&h(Mail219,{person,close:()=>Mail(false)}),window.MR4UWA204&&h(MR4UWA204.Button,{entity:person,type:person.source||'contact'}))}
function icon(name,size=17){
 if(name==='share')return h('svg',{width:size,height:size,viewBox:'0 0 24 24',stroke:'currentColor',strokeWidth:1.8,fill:'none'},h('path',{d:'M8 11l8-5M8 13l8 5'}),...[[5,12],[19,5],[19,19]].map(([cx,cy])=>h('circle',{key:cy,cx,cy,r:3})));
 if(name==='wa')return h('img',{src:'assets/contact-whatsapp197.png',alt:'',width:size,height:size});
 const paths={search:'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',mail:'M2 5h20v14H2ZM2 6l10 7 10-7',phone:'M6 3H3C2 12 12 22 21 21v-5l-5-2-2 2a18 18 0 0 1-6-6l2-2-2-5Z',building:'M2 21h20M4 21V3h10v18M14 9h6v12M7 7h1m3 0h.1M7 11h1m3 0h.1M7 15h1m3 0h.1',edit:'M4 16 17 3l4 4L8 20l-5 1ZM14 6l4 4',date:'M3 5h18v16H3ZM3 10h18M7 3v4m10-4v4',note:'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 4h5',next:'m9 6 6 6-6 6',sort:'m8 9 4-4 4 4m-8 6 4 4 4-4',job:'M5 3a6 6 0 0 0 7 8l8 8-2 2-8-8a6 6 0 0 1-7-7l4 4 3-3Z',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2'};
 return h('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinejoin:'round',strokeLinecap:'round','aria-hidden':true},h('path',{d:paths[name]}))
}
const div=(className,...kids)=>h('div',{className},...kids),label=b=>MR4UAddress.short(b)||b.name,search=(value,set,placeholder)=>div('cs-search',icon('search',19),h('input',{type:'search',value,placeholder,'aria-label':placeholder,onChange:e=>set(e.target.value)})),check=(text,v,fn,key)=>h('label',{className:'cs-check'+(v?' picked':''),key},h('input',{type:'checkbox',checked:v,onChange:e=>fn(e.target.checked)}),text);
function EditorBody({draft,set,db,error}){
 const [q,Q]=S(''),ids=draft.building_ids||[],selected=b=>ids.some(id=>same(id,b.id)),toggle=(b,on)=>set('building_ids',on?[...ids,String(b.id)]:ids.filter(id=>!same(id,b.id))),buildings=[...db.buildings].sort((a,b)=>MR4UAlpha201.compare(label(a),label(b)));
 return h(React.Fragment,null,err(error),div('cs-editor',
 div('cs-stack',div('cs-card',h('h3',null,'Contact details'),div('cs-fields',field('Name',draft.name,v=>set('name',v)),field('Company',draft.company,v=>set('company',v)),field('Email',draft.email,v=>set('email',v),'email',320),field('Phone',draft.phone,v=>set('phone',v),'tel',80)),field('Address',draft.address224,v=>set('address224',v),'text',500),div('cs-wa',icon('wa',25),check('Enable WhatsApp',draft.whatsapp_enabled201!==false,v=>set('whatsapp_enabled201',v)))),
 div('cs-card',h('h3',null,'Roles'),div('cs-roles',...tags.map(t=>check(tagNames[t],draft.roles.includes(t),on=>set('roles',on?[...draft.roles,t]:draft.roles.filter(x=>x!==t)),t))),field('Trade or specialty',draft.specialty,v=>set('specialty',v),'text',300))),
 div('cs-card cs-right',h('h3',null,'Linked properties',h('small',null,ids.length+' selected')),search(q,Q,'Search properties…'),
 div('cs-choices',...buildings.filter(b=>label(b).toLowerCase().includes(q.toLowerCase())).map(b=>check(label(b),selected(b),v=>toggle(b,v),b.id)),!buildings.some(b=>label(b).toLowerCase().includes(q.toLowerCase()))&&h('small',null,'No matching properties')),
 div('cs-chips',...buildings.filter(selected).map(b=>h('button',{type:'button',key:b.id,'aria-label':'Remove '+label(b),onClick:()=>toggle(b,false)},label(b),' ×'))),
 field('Notes · management only',draft.notes,v=>set('notes',v),'textarea',4000),h('small',null,'ⓘ  This note is for internal use only and is not shared with the contact.'))))
}
function ContactEditor({person,db,onClose,onSaved,initial={}}){const [draft,D]=S(person?{...person}:{name:'',company:'',email:'',phone:'',whatsapp_enabled201:true,roles:[],specialty:'',notes:'',building_ids:[],...initial}),[error,Error]=S(''),[busy,Busy]=S(false),request=R(crypto.randomUUID()),lock=R(false),set=(k,v)=>D(d=>({...d,[k]:v}));async function save(){if(lock.current)return;lock.current=true;Busy(true);Error('');try{const r=await call('save',{id:person?.id,revision:person?.revision,request_id:request.current,contact:{...draft,roles:draft.roles.length?draft.roles:['other']}});onSaved(r.contact);showSaved('Contact saved')}catch(e){Error(e.message)}finally{lock.current=false;Busy(false)}}return h(Dialog(),{title:person?'Edit contact':'Add contact',wide:true,className:'cs-modal',busy,dirty:false,onClose:()=>!busy&&onClose(),footer:h('div',{className:'c199-actions'},btn('Cancel',onClose,false,busy),btn(busy?'Saving…':'Save contact',save,true,busy))},h(EditorBody,{draft,set,db,error}))}
const glyph224=k=>h('svg',{width:22,height:22,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:k==='paste'?'M9 5H5v16h14V5h-4M9 3h6v4H9z':k==='file'?'M14 2H4v20h16V8l-6-6v6h6M12 19v-8m-3 3 3-3 3 3':'M3 15v6h18v-6M12 16V3m-5 5 5-5 5 5'}));
const importButton224=(text,fn,disabled)=>btn(h(React.Fragment,null,glyph224('upload'),text),fn,false,disabled);
function ImportContacts224({people,db,close,commit,buildingId,role,picker=false}){
 const M=window.Import224,[tab,Tab]=S('paste'),[raw,Raw]=S(''),[file,FileName]=S(''),[rows,Rows]=S([]),[i,Index]=S(0),[error,X]=S(''),[busy,B]=S(false),[report,Report]=S(null),[drag,Drag]=S(false),input=R(null),lock=R(false),workspace=R(window.__MR4U_WORKSPACE_INFO?.workspace?.id);
 const names={name:'Name',company:'Company',phone:'Phone',email:'Email',specialty:'Trade or specialty',address224:'Address',roles:'Role',building_ids:'Linked properties',whatsapp_enabled201:'WhatsApp'};
 const index=React.useMemo(()=>people.map(x=>[x,M.signature(x)]),[people]);
 const reviewed=React.useMemo(()=>{
  const local=rows.map((r,j)=>[{...r.p,key:'row:'+j,peer:j},M.signature(r.p)]);
  return rows.map((r,j)=>{
   const hits=M.matches(r.p,index),peers=M.matches(r.p,local).filter(x=>x.person.peer!==j&&rows[x.person.peer].selected);
   const existing=hits.find(m=>m.person.key===r.key)?.person||hits[0]?.person;
   const invalid=M.issue(r.p),status=invalid||(hits.length||peers.length?'Possible duplicate':'Ready to import');
   const ready=r.mode==='use'?!!existing:!invalid&&(r.mode==='update'?existing?.source==='contact'&&r.keys.length>0&&(!r.keys.includes('whatsapp_enabled201')||!r.p.whatsapp_enabled201||M.phone(r.p.phone)===M.phone(existing.phone)||r.keys.includes('phone')):(!hits.length||r.mode==='separate'&&!hits.some(x=>x.exact))&&!peers.some(x=>x.person.peer<j&&x.exact)&&(!peers.length||r.mode==='separate'||peers.every(x=>x.person.peer>j)));
   return {...r,hits,peers,existing,invalid,status,ready}
  })
 },[rows,index]);
 const r=reviewed[i],p=r?.p,old=r?.existing,multi=rows.length>1,chosen=reviewed.filter(a=>a.selected),blocked=!chosen.length||chosen.some(a=>!a.ready);
 function replace(j,patch){Rows(xs=>xs.map((x,n)=>n===j?{...x,...patch}:x));X('')}
 function set(k,v){replace(i,{keys:r.keys.filter(x=>x!==k),p:{...p,[k]:v,...k==='phone'?{whatsapp_enabled201:false}:{}},...['phone','name','email'].includes(k)?{mode:'',keys:[],key:''}:{}})}
 function start(text,vc=false,filename=''){
  Raw(vc?'':text);FileName(filename);Index(0);X('');Rows([]);
  try{
   const values=M.parse(text,vc);
   if(!values.length&&!text.trim())return;
   if(!values.length)X('No clear details detected. Enter the contact on the right.');
   Rows((values.length?values:[{}]).map((v,j)=>({id:crypto.randomUUID(),p:M.record(v,role,buildingId?[String(buildingId)]:[]),keys:[],mode:'',selected:!picker||j===0})))
  }catch(e){X(e.message)}
 }
 async function read(files){
  if(!files?.length||busy)return;
  if([...files].some(f=>!f.name.toLowerCase().endsWith('.vcf'))||[...files].reduce((s,f)=>s+f.size,0)>2000000)return X('Choose .vcf files up to 2 MB in total.');
  B(true);try{const content=await Promise.all([...files].map(f=>f.text()));Tab('file');start(content.join('\n'),true,[...files].map(f=>f.name).join(', '))}catch(e){X('Could not read the selected file.')}finally{B(false)}
 }
 function select(j,selected){
  Rows(xs=>xs.map((x,n)=>n===j?{...x,selected}:picker&&selected?{...x,selected:false}:x))
 }
 function finish(results){
  const saved=results.map(x=>x.contact).filter(Boolean);commit(saved,saved[0]);
 }
 async function save(){
  if(lock.current||blocked)return;
  lock.current=true;B(true);X('');
  try{
   const results=[],queue=[];
   for(const [n,a] of reviewed.entries()){
    if(!a.selected||a.mode==='use'){results.push({status:'Skipped',name:a.p.name,...a.selected?{contact:a.existing}: {}});continue}
    const update=a.mode==='update',values=Object.fromEntries((update?a.keys:M.fields).map(k=>[k,a.p[k]]));
    results.push({name:a.p.name});
    queue.push({n,item:{id:a.id,mode:a.mode||'create',key:update?a.existing.key:null,revision:update?a.existing.revision:null,values,reviewed:[...a.hits.map(x=>x.person.key),...a.peers.filter(x=>x.person.peer<n).map(x=>'contact:'+reviewed[x.person.peer].id)]}})
   }
   for(let off=0;off<queue.length;off+=15){
    const part=queue.slice(off,off+15);
    try{
     const answer=await call('import',{workspace:workspace.current,confirmed:true,items:part.map(x=>x.item)});
     part.forEach(({n},a)=>Object.assign(results[n],answer.results[a]))
    }catch(e){for(const {n} of queue.slice(off))Object.assign(results[n],{status:'Unsuccessful',error:'Check the directory before retrying. '+e.message});break}
   }
   if(!multi||picker){const a=results[reviewed.findIndex(x=>x.selected)];if(a.error)return X(a.error);finish(results);showSaved(a.status==='Skipped'?'Existing contact selected':'Contact '+a.status.toLowerCase());return}
   Report(results)
  }finally{B(false);lock.current=false}
 }
 const done=()=>report?finish(report):close();
 const action=multi?(picker?'Use selected contact':'Confirm selection ('+chosen.length+')'):r?.mode==='use'?'Use existing contact':r?.mode==='update'?'Confirm update':r?.mode==='separate'?'Create separate contact':'Save contact';
 const dialog=(body,footer)=>h(Dialog(),{title:picker?'Import contact':'Import contacts',wide:true,className:'cs-modal share217 imp224',busy,onClose:done,footer},body);
 if(report)return dialog(div('im-summary',h('h3',null,'Import summary'),...['Imported','Updated','Skipped','Unsuccessful'].map(s=>h('p',{key:s},s+' · '+report.filter(x=>x.status===s).length)),...report.filter(x=>x.error).map((x,n)=>h('p',{key:n,role:'alert'},x.name+' · '+x.error))),btn('Done',done,true));
 const toggle=(title,on,fn)=>h('label',{className:'im-check'},h('input',{type:'checkbox',checked:on,onChange:e=>fn(e.target.checked)}),title);
 const format=(d,k)=>k==='roles'?d.roles.map(a=>tagNames[a]).join(', '):k==='building_ids'?db.buildings.filter(b=>d.building_ids.map(String).includes(String(b.id))).map(label).join(', '):k==='whatsapp_enabled201'?(d[k]?'Enabled':'Off'):d[k]||'—';
 const field224=k=>h('div',{className:'im-field',key:k},h('label',{htmlFor:'imp-'+k},names[k]),k==='roles'?h('select',{id:'imp-roles',value:p.roles[0],onChange:e=>set(k,[e.target.value])},...tags.map(t=>h('option',{key:t,value:t},tagNames[t]))):
 k==='building_ids'?h('details',null,h('summary',null,format(p,k)||'Select properties (optional)'),...db.buildings.map(b=>{const id=String(b.id);return h('div',{key:id},toggle(label(b),p.building_ids.includes(id),on=>set(k,on?[...p.building_ids,id]:p.building_ids.filter(x=>x!==id))))}),!db.buildings.length&&'No properties in this workspace'):
 div('im-input',h('input',{type:k==='email'?'email':k==='phone'?'tel':'text',id:'imp-'+k,value:p[k],onChange:e=>set(k,e.target.value)}),k==='phone'&&h('label',{className:'im-check',title:'Enable WhatsApp for this number'},h('input',{type:'checkbox','aria-label':'Enable WhatsApp',checked:!!p.whatsapp_enabled201,disabled:!p.phone,onChange:e=>set('whatsapp_enabled201',e.target.checked)}),icon('wa',24))));
 const duplicate=old&&div('im-duplicate',h('strong',null,'Possible duplicate'),
 h('select',{'aria-label':'Compare existing record',value:old.key,onChange:e=>replace(i,{key:e.target.value,mode:'',keys:[]})},...r.hits.map(({person:x,reasons})=>h('option',{key:x.key,value:x.key},x.name+' · '+x.source+' · '+reasons.join(', ')))),
 h('p',null,[old.name,old.company,old.phone,old.email,old.address224,old.specialty,format(old,'roles'),format(old,'building_ids')].filter(Boolean).join(' · ')),
 div('im-actions',btn('Use existing contact',()=>replace(i,{mode:'use'}),r.mode==='use'),old.source==='contact'&&btn('Update selected information',()=>replace(i,{mode:'update'}),r.mode==='update'),!r.hits.some(x=>x.exact)&&btn('Create separate contact',()=>replace(i,{mode:'separate'}),r.mode==='separate'),btn('Cancel',()=>multi?select(i,false):close())),
 old.source!=='contact'&&h('small',null,'Edit this '+old.source+' from its own profile.'),
 r.mode==='update'&&div('im-diff',h('b',null,'Select changes. Roles and properties are added.'),...M.fields.filter(k=>(format(p,k)!==format(old,k)||k==='whatsapp_enabled201'&&p.phone!==old.phone)&&format(p,k)!=='—'&&format(p,k)!=='').map(k=>h('div',{key:k},toggle(names[k]+' · '+format(old,k)+' → '+format(p,k),r.keys.includes(k),on=>replace(i,{keys:on?[...r.keys,k]:r.keys.filter(x=>x!==k)})))),r.keys.includes('whatsapp_enabled201')&&p.whatsapp_enabled201&&M.phone(p.phone)!==M.phone(old.phone)&&!r.keys.includes('phone')&&h('small',null,'Select Phone too to enable WhatsApp on this number.'),r.keys.includes('phone')&&h('small',null,'Changing the number switches WhatsApp off unless explicitly enabled.')));
 const table=multi&&div('im-table',h('table',null,h('thead',null,h('tr',null,h('th',null,picker?'Use':toggle('All',rows.every(x=>x.selected),selected=>Rows(xs=>xs.map(x=>({...x,selected}))))),h('th',null,'Review contact'),h('th',null,'Status'))),
 h('tbody',null,...reviewed.map((a,n)=>h('tr',{key:a.id,'aria-selected':n===i,onClick:()=>Index(n)},h('td',null,h('input',{type:picker?'radio':'checkbox','aria-label':'Select contact '+(n+1),checked:a.selected,onChange:e=>select(n,e.target.checked)})),h('td',null,btn(a.p.name||a.p.email||'Contact '+(n+1),()=>Index(n))),h('td',null,a.status,a.mode&&' · '+({use:'Use existing',update:'Update',separate:'Separate'})[a.mode]))))));
 const drop=h('div',{className:'im-drop'+(drag?' over':''),onDragOver:e=>{e.preventDefault();Drag(true)},onDragLeave:()=>Drag(false),onDrop:e=>{e.preventDefault();Drag(false);read(e.dataTransfer.files)}},glyph224('file'),h('div',null,'Drop a .vcf file here or ',btn('browse',()=>input.current.click())),h('input',{type:'file',style:{display:'none'},accept:'.vcf,text/vcard,text/x-vcard',multiple:true,ref:input,onChange:e=>{read(e.target.files);e.target.value=''}}));
 const paste=e=>{if(e.clipboardData.files?.length){e.preventDefault();read(e.clipboardData.files)}else if(tab==='file'&&e.clipboardData.getData('text/plain')){e.preventDefault();Tab('paste');start(e.clipboardData.getData('text/plain'))}};
 return dialog(h('fieldset',{disabled:busy,className:'im-body'},div('cx-tabs',...[['paste','Paste details'],['file','Upload vCard (.vcf)']].map(([k,t])=>h('button',{type:'button',key:k,'aria-pressed':tab===k,onClick:()=>{Tab(k);X('');if(k==='paste')requestAnimationFrame(()=>document.querySelector('.imp224 textarea')?.focus())}},glyph224(k),t))),
 table,h('div',{className:'im-grid'},h('section',{onPaste:paste,tabIndex:0},h('h3',null,tab==='paste'?'Original message':'Selected files'),
 tab==='paste'?h(React.Fragment,null,h('p',null,h('kbd',null,'Ctrl'),' + ',h('kbd',null,'V'),' to paste the contact details.'),h('textarea',{'aria-label':'Original message',autoFocus:true,value:raw,placeholder:'Paste a message or email signature…',onChange:e=>start(e.target.value)})):h('p',{tabIndex:0,ref:el=>{if(el&&!file)el.focus()}},file||'Choose a vCard from Downloads or paste a copied file here.'),drop,
 file&&h('small',null,file+' · '+rows.length+' contact(s)'),duplicate),
 h('section',null,h('h3',null,'Review contact'),r?h(React.Fragment,null,...['name','company','phone','email','roles','specialty','address224','building_ids'].map(field224),
 r.peers.length>0&&div('im-duplicate','Similar to row '+r.peers.map(x=>x.person.peer+1).join(', ')+'. ',r.peers.some(x=>x.exact)?'Select only one matching row.':btn('Create separate contact',()=>replace(i,{mode:'separate'}),r.mode==='separate')),
 h('p',{className:r.ready?'im-ok':'im-warning'},r.invalid?(r.invalid==='Missing information'?'Enter a name and phone or email.':'Check number, email and field lengths.'):!old&&!r.peers.length?'✓ No duplicate found':r.ready?'✓ Reviewed':'Resolve the possible duplicate.')):h('p',null,'Paste details or browse for a vCard to begin.'))),err(error)),
 div('im-foot',h('small',null,'Only reviewed fields will be saved.'),btn('Cancel',close,false,busy),btn(busy?'Saving…':action,save,true,busy||blocked)))
}

function ContactPicker({multiple227=false,value,onSelect,db,buildingId,role,initial={},disabled=false,label='Saved contact'}){const [people,P]=S([]),[loading,L]=S(true),[error,Error]=S(''),[query,Q]=S(''),[filter,F]=S('all'),[open,O]=S(false),[adding,A]=S(false),[importing,Import]=S(false),[limit,Limit]=S(10),[canEdit,C]=S(false),generation=R(0);async function load(){const n=++generation.current;L(true);try{const r=await call('list');if(n===generation.current){P(MR4UAlpha201.sorted(r.contacts));C(r.can_edit);Error('')}}catch(e){if(n===generation.current)Error(e.message)}finally{if(n===generation.current)L(false)}}E(()=>{load();return()=>{generation.current++}},[]);const selected=people.find(p=>p.key===value),rows=people.filter(p=>(filter==='all'||p.roles.includes(filter))&&[p.name,p.company,p.email,p.phone,p.specialty].join(' ').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>MR4UAlpha201.compare(a.name,b.name));function choose(p){onSelect(p);O(multiple227);Q('')}
 return h('section',{className:'c199-picker'},h('div',{className:'c199-picker-head'},h('b',null,label),btn(selected?selected.name:value?'Saved contact selected':'Choose contact',()=>O(v=>!v),false,disabled),value&&btn('Unlink',()=>onSelect(null),false,disabled)),open&&h('div',{className:'c199-pick-body'},h('div',{className:'c199-pick-search'},h('input',{'aria-label':'Search saved contacts',placeholder:'Search name, email or specialty…',value:query,onChange:e=>{Q(e.target.value);Limit(10)}}),h('select',{'aria-label':'Contact role',value:filter,onChange:e=>{F(e.target.value);Limit(10)}},...allTags.map(t=>h('option',{key:t,value:t},t==='all'?'All roles':tagNames[t])))),err(error),loading?h('p',{role:'status'},'Loading contacts…'):h('div',{className:'c199-pick-results'},...rows.slice(0,limit).map(p=>h('button',{type:'button',key:p.key,onClick:()=>choose(p),className:'c199-pick-person'},h('span',{className:'c199-avatar'},initials(p)),h('span',null,h('b',null,p.name),h('small',null,[p.company,p.email||p.phone,p.roles.map(r=>tagNames[r]).join(', ')].filter(Boolean).join(' · ')))))),!loading&&!rows.length&&h('p',null,'No matching contacts.'),rows.length>limit&&btn('Show more contacts',()=>Limit(v=>v+20)),h('div',{className:'c199-actions'},btn('Refresh',load,false,loading),canEdit&&btn('+ Add contact',()=>A(true),false,disabled))),canEdit&&importButton224('Import contact',()=>Import(true),disabled||loading),importing&&h(ImportContacts224,{picker:true,role,buildingId,db,people,close:()=>Import(false),commit:(saved,first)=>{Import(false);if(first){P(xs=>MR4UAlpha201.sorted([...xs.filter(x=>x.key!==first.key),first]));choose(first)}}}),!open&&canEdit&&btn('+ Add contact',()=>A(true),false,disabled),adding&&h(ContactEditor,{db,initial:{...initial,...role?{roles:[role]}:{},building_ids:buildingId?[String(buildingId)]:initial.building_ids||[]},onClose:()=>A(false),onSaved:p=>{P(xs=>MR4UAlpha201.sorted([...xs.filter(x=>x.key!==p.key),p]));A(false);choose(p)}}))}
function place218(x,db){
 const ids=new Set((x.building_ids||[]).map(String)),units=db.units||[];
 const tenant=x.source==='tenant'&&(db.tenants||[]).find(t=>same(t.id,x.id));
 const assigned=new Set(tenant?[tenant.unit_id,...(db.tenant_units||[]).filter(l=>same(l.tenant_id,x.id)).map(l=>l.unit_id)].filter(Boolean).map(String):[]);
 const props=(db.buildings||[]).filter(b=>ids.has(String(b.id)));
 const related=b=>units.filter(u=>same(u.building_id,b.id)&&(!tenant||assigned.has(String(u.id)))).map(u=>u.unit_number||u.number||u.label||u.name).filter(Boolean);
 const lines=props.map(b=>{const names=related(b);return label(b)+(names.length?' · '+(names.length>1?'Units ':'Unit ')+names.join(', '):'')});
 return {lines,index:props.map(b=>[b.name,b.address,b.city,b.postal_code,MR4UAddress.format?.(b)].join(' ')).join(' ')+' '+lines.join(' ')}
}
const normal218=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function state218(state,wa){
 return ({pending:'Submission pending',submitted:wa?'Submitted to gateway':'Submitted to email service',failed:'Not submitted',unknown:'Submission unconfirmed',queued:'Waiting',sending:'Submitting…'})[state]||'Check status'
}
function History218({person}){
 const [rows,L]=S([]),[cursor,C]=S(null),[busy,B]=S(false),[error,X]=S('');
 async function load(before){B(true);X('');try{const r=await call('share_history',{key:person.key,before});L(old=>before?[...old,...r.rows]:r.rows);C(r.next)}catch(e){X(e.message)}finally{B(false)}}
 E(()=>{load()},[]);
 return div('cs-card cs-jobs',h('h3',null,'Sharing history',btn('Refresh',()=>load(),false,busy)),err(error),
 ...rows.map(r=>h('div',{className:'history218',key:r.id},icon(r.channel==='email'?'mail':'wa',21),div('cs-copy',h('b',null,r.contact_name+' → '+r.recipient_name),h('small',null,r.destination),h('small',null,date(r.created_at)+' · '+(r.channel==='email'?'Email':'WhatsApp'))),h('span',null,state218(r.state,r.channel==='whatsapp')))),
 busy?h('small',null,'Loading…'):!error&&!rows.length?h('small',null,'No shares recorded for this contact.'):cursor&&btn('Load older shares',()=>load(cursor)),h('small',null,'Submission does not confirm delivery or reading.'))
}
function Share217({p,people,db,close}){
 const [local,Local]=S(false),M=window.ContactCard217,W=window.MR4UWA204,status=W.useStatus(),[wa,WA]=S(false),[list,L]=S([]),[open,Open]=S(false),[query,Q]=S(''),[note,N]=S(''),[keys,K]=S(()=>Object.keys(M.values(p))),[error,X]=S(''),[busy,B]=S(false),[review,V]=S(null),[results,Done]=S(null),lock=R(false),wrap=R(null),[manual,Manual]=S(false),[external,External]=S('');
 const signature=window.__MR4U_WORKSPACE_INFO?.email_settings?.signature||'',details=M.card(p,keys),address=x=>String(wa?x.phone||'':x.email||'').trim();
 const directory=React.useMemo(()=>people.map(x=>{
  const place=place218(x,db),role=x.roles.map(t=>tagNames[t]).join(', '),number=String(x.phone||'').replace(/\D/g,'');
  return {x,role,place,index:normal218([x.name,x.company,role,x.phone,x.email,place.index,number.startsWith('32')?'0'+number.slice(2):number].join(' '))}
 }),[people,db]);
 const candidates=directory.filter(({x,index})=>address(x)&&(!wa||x.whatsapp_enabled201!==false)&&query.split(/\s+/).every(term=>index.includes(normal218(term))));
 E(()=>{function hide(e){if(!wrap.current?.contains(e.target))Open(false)}document.addEventListener('pointerdown',hide);return()=>document.removeEventListener('pointerdown',hide)},[]);
 function channel(v){if(v===wa)return;WA(v);L([]);Q('');Open(false);X('');Manual(false);External('')}
 const id=to=>wa?to.replace(/\D/g,'').replace(/^00/,''):to.toLowerCase();
 function toggle(x){
  const to=x?address(x):external.trim();
  if(!to||(!wa&&!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(to))||(wa&&(!/^[+\d\s()./-]+$/.test(to)||id(to).length<7))){X('Check the recipient '+(wa?'phone number.':'email address.'));return}
  X('');
  if(x&&list.some(r=>r.key===x.key))return L(list.filter(r=>r.key!==x.key));
  if(list.some(r=>id(r.to)===id(to)))return X('That destination is already selected.');
  L([...list,{name:x?.name||'External recipient',key:x?.key||'',to,request_id:crypto.randomUUID()}]);External('');if(!x)Manual(false)
 }
 const unavailable=wa&&(status.error||status.closure?.reason||(status.loading?'Loading WhatsApp settings…':!status.can_send?'WhatsApp sending is unavailable for this account.':!status.reply_address?'Save a reply email first.':''));
 const [vcf,Vcf]=S(false),[includePhoto,UsePhoto]=S(false),[photo,Photo]=S(''),[loadingPhoto,LoadingPhoto]=S(false),generation=React.useRef(0);
 async function crop243(src){
  const version=++generation.current;Photo('');LoadingPhoto(true);
  try{const img=new Image();img.crossOrigin='anonymous';img.src=src;await img.decode();
   const c=document.createElement('canvas');c.width=c.height=160;const size=Math.min(img.width,img.height);
   c.getContext('2d').drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,160,160);
   if(generation.current===version)Photo(c.toDataURL('image/jpeg',.86))
  }catch{}finally{if(version===generation.current)LoadingPhoto(false)}
 }
 const options={vcf:!wa&&vcf,includePhoto:!wa&&includePhoto,photo:!wa&&includePhoto?photo:''};
 const data={...options,workspace:window.__MR4U_WORKSPACE_INFO?.workspace?.id,key:p.key,fields:keys,details,note,channel:wa?'whatsapp':'email'};
 async function submit(){
  if(lock.current||results||loadingPhoto)return;
  lock.current=true;B(true);X('');Open(false);
  try{
   if(!review){V(await call('share_review',{...data,recipients:list}));return}
   const states=review.recipients.map(()=>({state:'queued'}));
   const put=(i,value)=>{states[i]=value;Done([...states])};
   for(const [i,r] of review.recipients.entries()){
    put(i,{state:'sending'});
    try{put(i,await call('share_send',{...data,recipient:r,reviewed:r.body||review.body,confirmed:true}))}
    catch(e){put(i,{state:'unknown',warning:e.message})}
   }
   if(wa)window.dispatchEvent(new Event('mr4u-wa204-sent'))
  }catch(e){X(e.message)}finally{lock.current=false;B(false)}
 }
 const button=(value,title)=>h('button',{type:'button','aria-pressed':!local&&wa===value,onClick:()=>{Local(false);channel(value)}},icon(value?'wa':'mail',20),title);
 const displayed=review?.recipients||list,[selected,Select]=S(''),target=displayed.find(r=>r.request_id===selected)||displayed[0],recipientName=target?.key?target.name:'';
 const selector=h('div',{ref:wrap,className:'sh-to'},
 h('b',null,'Send to'),h('button',{type:'button',className:'pick218','aria-expanded':open,onClick:()=>{Open(!open);Manual(false);Q('')}},icon('search'),list.length?list.length+' selected · Add or remove':'Search or select a recipient…',' ▾'),
 open&&div('sh-dropdown',h('input',{autoFocus:true,type:'search',placeholder:'Name, role, phone, email, property or unit…','aria-label':'Search recipients',value:query,onChange:e=>Q(e.target.value)}),
 div('sh-results',...candidates.map(({x,role,place})=>h('button',{type:'button',key:x.key,'aria-pressed':list.some(r=>r.key===x.key),onClick:()=>toggle(x)},div('cs-avatar',initials(x)),div('cs-copy',h('b',null,x.name),h('small',null,[role,x.company,...place.lines].filter(Boolean).join(' · '))),h('small',null,address(x)),list.some(r=>r.key===x.key)&&'✓')),!candidates.length&&h('small',null,'No matching recipients.')),
 div('sh-foot218',btn('＋ External recipient',()=>{Manual(true);Open(false);External('')}),btn('Done',()=>Open(false)))),
 !open&&!manual&&btn(wa?'+ Enter a number manually':'+ Enter an email manually',()=>{Manual(true);External('')}),
 manual&&div('sh-input',h('input',{autoFocus:true,type:wa?'tel':'email','aria-label':'External recipient',placeholder:wa?'Telephone with country code':'Email address',value:external,onChange:e=>External(e.target.value),onKeyDown:e=>{if(e.key==='Enter'){e.preventDefault();toggle(null)}}}),btn('Add',()=>toggle(null)),btn('×',()=>{External('');Manual(false);X('')})),
 list.length>0&&div('chips218',...list.map(r=>h('button',{key:r.request_id,type:'button',title:r.to,'aria-label':'Remove '+r.to,onClick:()=>{L(list.filter(x=>x!==r));X('')}},r.key?r.name:r.to,' ×'))));
 const preview=target?.body||review?.body||(wa?MR4UWAModel204.signed215(M.whatsapp(details,note,recipientName),status.reply_address,signature):M.email(details,note,signature,recipientName,false,options));
 const rows=div('review218',h('h3',null,results?'Submission status':'Review recipients'),h('small',null,'Each recipient gets a separate message.'),
 ...displayed.map((r,i)=>h('div',{key:r.request_id,className:'result218'},h('b',null,r.name),h('small',null,r.destination||r.to),results&&h('strong',{'data-state':results[i].state},state218(results[i].state,wa)),results?.[i].warning&&err(results[i].warning))),
 wa&&h('small',null,'Gateway submission does not confirm WhatsApp delivery.'),results&&results.some(r=>r.state==='unknown')&&h('small',null,'Check history before resending an unconfirmed message.'));
 const tabs=!review&&div('cx-tabs',button(false,'Email'),button(true,'WhatsApp'),h('button',{type:'button','aria-pressed':local,onClick:()=>{Open(false);Local(true)}},window.Export223.icon('copy'),'Copy & Download'));
 if(local)return h(Dialog(),{title:'Share contact',wide:true,className:'cs-modal share217 export223',onClose:close},tabs,h(window.Export223.Panel,{details,checks:[...M.fields.filter(([k])=>M.values(p)[k]&&(k!=='wa'||keys.includes('phone'))).map(([k,title])=>check(title,keys.includes(k),on=>K(xs=>on?[...xs,k]:xs.filter(x=>x!==k)),k))]}));
 return h(Dialog(),{title:'Share contact',wide:true,className:'cs-modal share217',busy,onClose:close,footer:div('c199-actions',
 !results&&btn(review?'Back and edit':'Cancel',()=>review?V(null):close(),false,busy),
 results?btn(busy?'Submitting…':'Done',close,true,busy):btn(busy?'Preparing…':review?'Confirm & send ('+list.length+')':wa?h(React.Fragment,null,icon('wa',19),'Review WhatsApp message'):'Review email',submit,true,busy||loadingPhoto||!!unavailable||!list.length||!Object.keys(details).length||!!external.trim()))},
 tabs,div('cs-name',div('cs-avatar',initials(p)),div('cs-copy',h('small',null,'Contact being shared'),h('b',null,p.name),p.company&&' · '+p.company)),
 div('sh-layout',review?rows:h('fieldset',{className:'sh-edit',disabled:busy},selector,
 field('Message (optional)',note,N,'textarea',1500),h('h3',null,'Include contact details'),div('sh-options',...M.fields.filter(([k])=>M.values(p)[k]&&(k!=='wa'||keys.includes('phone'))).map(([k,title])=>check(title,keys.includes(k),on=>K(xs=>on?[...xs,k]:xs.filter(x=>x!==k)),k))),
 !wa&&div('sh-options',check('Attach vCard (.vcf)',vcf,Vcf,'vcf'),check('Share photo',includePhoto,on=>{UsePhoto(on);if(on&&p.photo_url)crop243(p.photo_url);else{generation.current++;Photo('');LoadingPhoto(false)}},'photo')),
 !wa&&includePhoto&&div('',h('input',{type:'file',accept:'image/jpeg,image/png,image/webp',onChange:e=>{const f=e.target.files[0];if(f){const url=URL.createObjectURL(f);crop243(url).finally(()=>URL.revokeObjectURL(url))}}}),!photo&&h('small',null,loadingPhoto?'Loading photo…':'No portrait loaded. Shared initials will be used when available.')),
 h('small',null,'ⓘ  Private notes are never included.'),!Object.keys(details).length&&err('Select at least one detail.'),err(error||unavailable)),
 div('sh-preview'+(wa?' sh-wa':''),h('h3',null,icon(wa?'wa':'mail',21),wa?'WhatsApp preview':'Email preview'),
 displayed.length>1?h('select',{'aria-label':'Preview for recipient',value:target.request_id,onChange:e=>Select(e.target.value)},...displayed.map(r=>h('option',{key:r.request_id,value:r.request_id},'To · '+(r.key?r.name+' · ':'')+r.to))):!review&&div('sh-dest',displayed.length?'To: '+displayed.map(r=>r.key?r.name:r.to).join(', '):'Select one or more recipients'),
 wa?div('sh-paper',h(W.TextPreview,{text:preview})):h('iframe',{title:'Shared contact email preview',sandbox:'',srcDoc:preview}))))
}
window.Contacts199=function({db,setModal}){const [importing,Import]=S(false);const [people,P]=S([]),[key,K]=S(''),[query,Q]=S(''),[filter,F]=S('all'),[loading,L]=S(true),[busy,B]=S(false),[error,Error]=S(''),[detail,D]=S(null),[detailError,DE]=S(''),[detailLoading,DL]=S(false),[tab,T]=S('details'),[edit,Edit]=S(null),[canEdit,C]=S(false),[job,Job]=S(null),[sharing,Share]=S(null),[desc,Sort]=S(false),[more,More]=S(false),[wa,WA]=S(''),[refresh,Refresh]=S(0),seq=R(0),detailSeq=R(0);async function load(){const n=++seq.current;L(true);try{const r=await call('list');if(n===seq.current){P(MR4UAlpha201.sorted(r.contacts));C(r.can_edit);Error('')}}catch(e){if(n===seq.current)Error(e.message)}finally{if(n===seq.current)L(false)}}E(()=>{load();return()=>{seq.current++;detailSeq.current++}},[]);const rows=people.filter(p=>(filter==='all'||p.roles.includes(filter))&&[p.name,p.company,p.email,p.phone,p.specialty].join(' ').toLowerCase().includes(query.toLowerCase())),person=rows.find(p=>p.key===key)||(desc?rows.at(-1):rows[0]);if(desc)rows.reverse();E(()=>{const n=++detailSeq.current;D(null);DE('');if(!person){DL(false);return}DL(true);const timer=setTimeout(()=>call('detail',{key:person.key}).then(d=>{if(n===detailSeq.current)D({...d,forKey:person.key})}).catch(e=>{if(n===detailSeq.current)DE(e.message)}).finally(()=>{if(n===detailSeq.current)DL(false)}),140);return()=>{clearTimeout(timer);detailSeq.current++}},[person?.key,person?.revision,refresh]);function open(p){K(p.key);T('details');More(false)}function saved(p){P(xs=>[...xs.filter(x=>x.key!==p.key),p].sort((a,b)=>MR4UAlpha201.compare(a.name,b.name)));Q('');F('all');open(p);Edit(null)}function original(){if(!person||person.source==='contact')return;const item=db[person.source==='owner'?'owners':'tenants'].find(p=>same(p.id,person.id));if(item)setModal({type:person.source==='owner'?'ownerHub':'tenantProfile',item});else DE('Refresh the app to open the latest record.')}
 async function archive(person){if(busy||!await appConfirm('Archive '+person.name+'? Saved jobs and messages will stay available.'))return;B(true);try{await call('archive',{id:person.id,revision:person.revision,confirmed:true});P(xs=>xs.filter(p=>p.key!==person.key));K('');showSaved('Contact archived')}catch(e){DE(e.message)}finally{B(false)}}
 const map=new Map(db.buildings.map(b=>[String(b.id),b])),linked=p=>p.building_ids.map(id=>map.get(String(id))).filter(Boolean),active=detail?.forKey===person?.key?detail:null;
 E(()=>{if(!more)return;const outside=e=>{if(!e.target.closest('.cs-menu,.cs-dots'))More(false)},escape=e=>{if(e.key==='Escape')More(false)};document.addEventListener('click',outside);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('click',outside);document.removeEventListener('keydown',escape)}},[more]);
 function row(p){
 const props=linked(p);
 return h('div',{className:'cs-row'+(person?.key===p.key?' chosen':''),key:p.key},
 h('button',{type:'button',className:'cs-cols','aria-pressed':person?.key===p.key,onClick:()=>open(p)},div('cs-name',div('cs-avatar',initials(p)),div('cs-copy',h('b',null,p.name),h('small',null,p.company))),div('cs-role',pills(p),h('small',null,p.specialty)),
 div('cs-info',p.phone&&div('cs-line',icon('phone',15),p.phone),p.email&&div('cs-line',icon('mail',16),p.email)),
 div('cs-links',...props.slice(0,2).map(b=>h('span',{key:b.id},icon('building',14),label(b))),props.length>2&&h('small',null,'+'+(props.length-2)))),
 h('button',{type:'button',className:'cs-dots','aria-label':'Actions for '+p.name,'aria-expanded':more===p.key,onClick:()=>{open(p);More(more===p.key?false:p.key)}},'⋮'),
 more===p.key&&div('cs-menu',btn('Messages',()=>{T('messages');More(false)}),btn('Upcoming visits',()=>{T('visits');More(false)}),btn('Tenant links',()=>{T('links');More(false)}),canEdit&&p.source==='contact'&&btn('Edit contact',()=>{Edit(p);More(false)}),canEdit&&p.source==='contact'&&btn('Archive',()=>{More(false);archive(p)},false,busy)))
 }
 function profile(p){
 const props=linked(p),links=MR4UContractorEmail191.phone(p.phone||'','Belgium'),available=p.whatsapp_enabled201!==false&&!!p.phone;
 const jobs=(active?.jobs||[]).filter(j=>tab!=='visits'||(j.visit_date213?j.visit_date213>=new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Brussels'}):Date.parse(j.visit_start)>=Date.now())&&!['completed','cancelled'].includes(j.status));
 const jobCard=div('cs-card cs-jobs',h('h3',null,tab==='visits'?'Upcoming visits':'Jobs & visits',btn(tab==='details'?'View all →':tab==='jobs'?'Upcoming visits':'All jobs',()=>T(tab==='jobs'?'visits':'jobs'))),
 ...(tab==='details'?jobs.slice(0,2):jobs).map(j=>{
 const building=map.get(String(j.building_id)),when=j.visit_date213?new Date(j.visit_date213+'T00:00Z').toLocaleDateString('en-GB',{dateStyle:'medium',timeZone:'UTC'})+' · Time to confirm':date(j.visit_start);
 return h('button',{type:'button',className:'cs-job',key:j.id,onClick:()=>Job({id:j.id})},icon(j.job_type197==='viewing'?'date':'job',21),div('cs-copy',h('b',null,j.title),h('small',null,building&&label(building))),div('cs-copy',h('span',{className:'cs-status '+j.status},icon(j.status==='scheduled'?'date':'clock',14),j.status.replace(/_/g,' ')),h('small',null,when)))
 }),!jobs.length&&!detailLoading&&h('small',null,tab==='visits'?'No upcoming visits.':'No linked jobs yet.'));
 return h('section',{className:'cs-profile',key:p.key},
 h('button',{className:'cs-back',onClick:()=>K('')},'← Contacts'),
 div('cs-head',div('cs-avatar',initials(p)),div('cs-copy',h('h2',null,p.name),p.company,div('cs-line',pills(p),p.specialty)),p.source==='contact'?canEdit&&btn(h(React.Fragment,null,icon('edit'),'Edit contact'),()=>Edit(p)):btn('Open '+p.source,original)),
 div('cs-actions',btn(h(React.Fragment,null,icon('mail',20),'Email'),()=>WA('email'),false,!p.email||!canEdit),btn(h(React.Fragment,null,icon('wa',19),'WhatsApp'),()=>WA('message'),false,!canEdit||!available),window.Follow229.link({contact:p.key}),canEdit&&btn(h(React.Fragment,null,icon('date',20),'New job'),()=>Job({contact:p})),canEdit&&h('button',{type:'button',className:'sh-button',title:'Share these contact details with someone else',onClick:()=>Share(p)},icon('share',18),'Share contact')),
 h('nav',{'aria-label':'Contact details'},...[['details','Details'],['jobs','Jobs & visits'],...(canEdit?[['history','Sharing history']]:[]),...['messages','links','visits'].includes(tab)?[[tab,({messages:'Messages',links:'Tenant links',visits:'Upcoming visits'})[tab]]]:[]].map(([id,title])=>h('button',{key:id,'aria-pressed':tab===id,onClick:()=>T(id)},title))),
 err(detailError),detailLoading&&h('small',{role:'status'},'Loading contact history…'),
 tab==='details'?div('cs-stack',div('cs-pair',div('cs-card',h('h3',null,'Contact details'),div('cs-line',icon('mail'),p.email||'No email saved'),div('cs-line',icon('phone'),links.tel?h('a',{href:links.tel},p.phone):p.phone||'No phone saved',available&&icon('wa',18)),p.address224&&div('cs-line',icon('building'),p.address224)),
 div('cs-card cs-props',h('h3',null,'Linked properties ('+props.length+')'),...props.map(b=>h('button',{key:b.id,onClick:()=>setModal({type:'buildingProfile',item:b,tab:'overview'})},icon('building'),label(b),icon('next'))),!props.length&&h('small',null,'No linked properties'))),jobCard,
 p.source==='contact'&&div('cs-card',h('h3',null,icon('note'),'Management notes (private)'),div('cs-note',p.notes||'No management notes.'))):
 tab==='history'&&canEdit?h(History218,{person:p}):tab==='links'?h(MR4UTenantContacts203.Panel,{db,setModal,...p.source==='tenant'?{tenant:db.tenants.find(t=>same(t.id,p.id))||p}:{person:p}}):
 tab==='messages'?div('cs-stack',h(Actions,{person:p}),h('div',{className:'c199-job-list'},h(MR4UWA204.History,{target:{type:person.source||'contact',id:person.id}}),...(active?.messages||[]).map(m=>{const j=active.jobs.find(j=>j.id===m.job_id);return h('button',{key:m.id,onClick:()=>Job({id:m.job_id})},h('b',null,j?.title||'Job conversation'),h('small',null,(m.direction==='incoming'?'Received':'Follow-up')+' · '+m.state+' · '+date(m.sent_at||m.created_at)))}),!detailLoading&&!active?.messages?.length&&h('p',null,'No linked job messages yet.'),person.source!=='contact'&&btn('Open '+person.source+' messages',()=>{const item=db[person.source==='owner'?'owners':'tenants'].find(x=>same(x.id,person.id));if(item)setModal({type:person.source==='owner'?'ownerHub':'tenantProfile',item,tab:'messages'})}))):jobCard,
 wa==='email'?h(Mail219,{person:p,close:()=>WA('')}):wa&&h(MR4UWA204.Compose,{entity:p,target:{type:p.source,id:p.id},properties:props,onClose:()=>WA('')}))
 }
 return job?h('div',{className:'c199-job-page'},h('div',{className:'c199-actions',style:{padding:'16px 24px'}},btn('Back to contacts',()=>{Job(null);Refresh(x=>x+1)})),h(window.MaintenanceWorkspace77,{key:job.id||job.contact?.key,db,initialJob199:job.id,initialContact199:job.contact})):h('section',{className:'cs216'+(key&&person?' cs-open':'')},
 h('header',null,div('cs-copy',h('h1',null,'Contacts'),h('small',null,'People you work with, in one place.')),btn('Refresh',()=>{load();Refresh(x=>x+1)},false,loading),canEdit&&importButton224('Import contacts',()=>Import(true),loading||busy),canEdit&&btn('+ Add contact',()=>Edit({}),true)),
 err(error),h('nav',{'aria-label':'Contact roles'},...allTags.map(t=>h('button',{key:t,'aria-pressed':filter===t,onClick:()=>{F(t);K('');T('details')}},t==='all'?'All contacts ('+people.length+')':tagNames[t]))),
 div('cs-layout',div('cs-list',search(query,v=>{Q(v);K('');T('details')},'Search people, company or specialty…'),div('cs-cols cs-labels',btn(h(React.Fragment,null,'Contact (name & company)',icon('sort',14)),()=>Sort(!desc)),h('span',null,'Role'),h('span',null,'Phone & email'),h('span',null,'Linked properties')),
 loading&&h('p',{role:'status'},'Loading contacts…'),...rows.map(row),!loading&&!rows.length&&h('p',null,'No contacts in this view.')),person&&profile(person)),
 importing&&h(ImportContacts224,{db,people,close:()=>Import(false),commit:(records,first)=>{Import(false);if(first){const map=new Map(records.map(x=>[x.key,x]));P(xs=>MR4UAlpha201.sorted([...xs.filter(x=>!map.has(x.key)),...map.values()]));F('all');Q('');open(first)}}}),sharing&&h(Share217,{p:sharing,db,people,close:()=>Share(null)}),edit&&h(ContactEditor,{person:edit.id?edit:null,db,onClose:()=>Edit(null),onSaved:saved}))
};window.MR4UContacts199={Mail219,Editor:ContactEditor,Picker:ContactPicker,Actions};
})();
