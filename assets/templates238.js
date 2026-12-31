(function(){
'use strict';
const h=React.createElement,S=React.useState,M=Mail237;
const date=v=>new Date(v).toLocaleString('en-GB',{timeZone:'Europe/Brussels',dateStyle:'medium',timeStyle:'short'});
function Library({save,use,disabled=false}){
 const ref=React.useRef(null),[tab,Tab]=S(''),[data,Data]=S({list:[],schedules:[]}),[busy,Busy]=S(false),[error,ErrorText]=S(''),[name,Name]=S(''),[chosen,Choose]=S(''),[people,People]=S([]),[filter,Filter]=S(''),[keys,Keys]=S([]),[day,Day]=S(''),[time,Time]=S('00:00'),[repeat,Repeat]=S('once'),[review,Review]=S(null),[pick,Pick]=S(0),[notice,Notice]=S('');
 const workspace=window.__MR4U_WORKSPACE_INFO?.workspace?.id;
 const call=(op,params={})=>sysCall('templates238',{op,workspace,...params});
 const current=data.list.find(t=>t.id===chosen);
 async function run(fn){
  if(busy)return;
  Busy(true);ErrorText('');Notice('');
  try{await fn()}catch(e){ErrorText(/schema cache|mail_templates238|mail_schedules238/i.test(e.message)?/duplicate/i.test(e.message)?'This name or delivery already exists. Check your templates and schedules.':'Install V238.sql in Supabase before using saved templates.':e.message)}
  finally{Busy(false)}
 }
 async function reload(){const r=await call('list');Data(r);return r}
 function open(page){
  Tab(page);Name('');Review(null);Choose('');Data({list:[],schedules:[]});ref.current.showModal();
  run(async()=>{const r=await reload();Choose(r.list[0]?.id||'')});
 }
 const button=(label,fn,primary=false,off=false)=>h('button',{type:'button',className:primary?'primary':'',disabled:busy||off,onClick:fn},label);
 const row=(...x)=>h('div',{className:'t238row'},...x);
 const field=(label,child)=>h('label',null,h('span',null,label),child);
 const input=(value,set,type='text',more={})=>h('input',{value,type,onChange:e=>set(e.target.value),...more});
 const select=(v,set,opts)=>h('select',{value:v,onChange:e=>set(e.target.value)},...opts.map(([value,label])=>h('option',{key:value,value},label)));
 const preview=t=>t&&h('iframe',{title:'Template preview',sandbox:'',referrerPolicy:'no-referrer',srcDoc:M.render(t.body,t.subject,t.tone)?.html});
 function schedule(){
  run(async()=>{const result=await call('people');People(result.people);Keys([]);Filter('');Day('');Repeat('once');Time('00:00');Tab('schedule')});
 }
 const params=()=>({id:chosen,people:keys.map(key=>({key,date:day})),time,yearly:repeat!=='once',source:repeat==='saved'?'saved':'manual'});
 const hint=h('small',null,'Use {{first_name}} or {{name}} in the subject or body for a personal greeting. Each recipient gets a private email.');
 let panel=null;
 if(tab==='save')panel=h(React.Fragment,null,field('Template name',input(name,Name,'text',{maxLength:100,placeholder:'Give this email a name'})),hint,
  h('p',null,'Saves the subject, content, design and signature in your workspace. Recipients and file attachments are excluded. Check for personal details first.'),
  button('Save template',()=>run(async()=>{
   const draft=save();const r=await call('save',{name,...draft});Choose(r.template.id);Tab('library');await reload();Notice('Template saved. Nothing has been scheduled.');
  }),true,!name.trim()));
 if(tab==='library')panel=!current?h('p',null,busy?'Loading…':'No saved emails yet. Use Save as template in a new message.'):h(React.Fragment,null,
  field('Saved email',select(chosen,Choose,data.list.map(t=>[t.id,t.name]))),
  row(h('strong',null,current.subject),h('small',null,M.read(current.body).original?'Original design':'ManageRent4U branding')),
  preview(current),hint,row(use&&button('Use in this email',()=>run(async()=>{if(await use(current))ref.current.close()}),true),
  button('Schedule email',schedule,!use),button('Copy HTML',()=>run(async()=>{await navigator.clipboard.writeText(M.read(current.body).html);Notice('HTML copied.')}))));
 if(tab==='schedule')panel=h(React.Fragment,null,h('strong',null,current.name),
  row(field('Send',select(repeat,x=>{Repeat(x);Keys([])},[['once','Once'],['annual','Every year on this date'],['saved','Every year on each tenant’s saved date of birth']])),
   repeat!=='saved'&&field(repeat==='once'?'Delivery date':'Month and day · year ignored',input(day,Day,'date')),
   field('Time · Brussels',input(time,Time,'time'))),
  h('small',null,'00:00 is the start of the selected date. February 29 runs only in leap years.'),
  field('Recipients · '+keys.length+' selected',input(filter,Filter,'search',{placeholder:'Search by name or email'})),
  h('div',{className:'t238people'},...people.filter(p=>(repeat!=='saved'||p.key.startsWith('tenant:'))&&(p.name+' '+p.email).toLowerCase().includes(filter.toLowerCase())).map(p=>
   h('label',{key:p.key},h('input',{type:'checkbox',checked:keys.includes(p.key),onChange:e=>Keys(e.target.checked?[...keys,p.key]:keys.filter(k=>k!==p.key))}),p.name+' · '+p.email))),
  hint,button('Review schedule',()=>run(async()=>{const r=await call('review',params());Review(r);Pick(0);Tab('review')}),true,!time||!keys.length||repeat!=='saved'&&!day));
 if(tab==='review'&&review){
  const p=review.review[pick],copy=Template238.apply(current,p);
  panel=h(React.Fragment,null,h('strong',null,(repeat==='once'?'One-time':'Yearly')+' · '+keys.length+' private emails · Europe/Brussels'),
   field('Preview for',select(String(pick),v=>Pick(+v),review.review.map((q,i)=>[String(i),q.name+' · '+q.email+' · '+date(q.next_at)]))),
   h('div',{className:'t238people'},...review.review.map(q=>h('div',{key:q.key},q.email+' · '+date(q.next_at)))),
   h('strong',null,copy.subject),preview(copy),h('small',null,'Activation authorises automatic delivery. Requires the V238 scheduler.'),
   row(button('Back',()=>Tab('schedule')),button('Activate schedule',()=>run(async()=>{
    await call('activate',{...params(),token:review.token,confirmed:true});Tab('history');await reload();Notice('Schedule activated.');
   }),true)));
 }
 if(tab==='history')panel=h(React.Fragment,null,h('small',null,'Times shown in Europe/Brussels. Automatic sending requires V240-EMAIL-SCHEDULER.sql.'),
  !data.schedules.length&&h('p',null,'No scheduled emails.'),
  ...data.schedules.map(q=>{
   const change=op=>run(async()=>{if(op==='cancel'&&!await MRFeedback.decide('Cancel future emails for '+q.email+'?'))return;await call(op,{id:q.id});await reload()});
   return h('section',{className:'t238item',key:q.id},
    row(h('strong',null,data.list.find(t=>t.id===q.template)?.name),q.status),
    h('div',null,q.email+' · '+(q.repeat_yearly?'Yearly':'Once')+' · '+date(q.next_at)),
    q.last_sent&&h('small',null,'Last submitted '+date(q.last_sent)),q.problem&&h('p',null,q.problem),
    row(q.status==='Active'&&button('Pause',()=>change('pause')),q.status==='Paused'&&button('Resume',()=>change('resume')),
    ['Paused','Active','Check'].includes(q.status)&&button('Cancel schedule',()=>change('cancel'))));
  }));
 return h('div',{className:'t238'},row(save&&button('Save as template',()=>open('save'),false,disabled),button('Saved emails',()=>open('library'),false,disabled)),
  h('dialog',{className:'t238dialog','aria-modal':tab?'true':undefined,'aria-label':'Saved emails',ref,onClose:()=>Tab(''),onCancel:e=>{if(busy)e.preventDefault()}},
  row(h('h2',null,({save:'Save as template',library:'Saved emails',schedule:'Schedule email',review:'Review automatic delivery',history:'Email schedules'})[tab]),button('Close',()=>ref.current.close())),
  row(button('Templates',()=>Tab('library')),button('Schedules',()=>Tab('history'))),
  error&&h('p',{role:'alert'},error),notice&&h('p',{role:'status'},notice),h('fieldset',{disabled:busy},panel)));
}
window.SavedEmails238=Library;
})();
