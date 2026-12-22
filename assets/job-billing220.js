(function(root){
'use strict';
const server=typeof module==='object'&&module.exports;
function clean(input){
 const people=input?.people||[];
 if(!Array.isArray(people)||people.length>12)throw Error('Use up to 12 additional contacts.');
 function person(p,bill){
  if(!p||typeof p!=='object')throw Error('Check the job contacts.');
  const v={share:p.share===true};
  const read=(key,max=180)=>{
   const s=String(p[key]??'').trim();
   if(s.length>max||/[\r\n]/.test(s))throw Error('Check the '+key+' field in job contacts.');
   return s
  };
  v.name=read('name');v.email=read('email',254);v.phone=read('phone',50);
  if(v.phone&&!/^\+?[0-9 ()/.-]+$/.test(v.phone)||v.phone&& !/^\d{7,17}$/.test(v.phone.replace(/\D/g,'')))throw Error('Check the contact telephone number.');
  if(v.email&&!/^[^\s@,;<>"?]+@[^\s@,;<>"?]+\.[^\s@,;<>"?]+$/.test(v.email))throw Error('Check the contact email.');
  v.wa=!!v.phone&&p.wa===true;
  if(bill){
   v.type=p.type==='business'?'business':'private';
   if(v.type==='business'){v.company=read('company');v.vat=read('vat',40);if(!v.company)throw Error('Enter the business name for billing.')}
   else if(!v.name)throw Error('Enter the private billing name.');
   v.address=read('address',360);v.reference=read('reference');v.instructions=String(p.instructions||'').trim();
   if(v.instructions.length>800)throw Error('Keep billing instructions under 800 characters.');
   v.route=['Email','WhatsApp','Post'].includes(p.route)?p.route:'';
   if(v.route==='Email'&&!v.email||v.route==='WhatsApp'&&!v.wa||v.route==='Post'&&!v.address)throw Error('Add the matching billing email, WhatsApp number or postal address.');
  }else{
   v.role=read('role',70)||'Additional contact';
   if(!v.name||!v.phone&&!v.email)throw Error('Give each additional contact a name and phone or email.');
  }
  return v
 }
 return {billing:input?.billing?person(input.billing,true):null,people:people.map(p=>person(p,false))}
}
function shared(input){
 if(!input)return null;
 const value=clean(input);
 return {billing:value.billing?.share?value.billing:null,people:value.people.filter(p=>p.share)}
}
function sections(input){
 const a=shared(input);if(!a)return [];
 return [...a.people,...(a.billing?[a.billing]:[])].map(v=>({
  heading:v.type?'Billing details':v.role,
  rows:[['Invoice to',v.company||(v.type?v.name:'')],['Contact',v.company||!v.type?v.name:''],['VAT',v.vat],['Address',v.address],['Phone',v.phone],['Email',v.email],['Send invoice by',v.route],['Reference',v.reference],['Instructions',v.instructions]].filter(([,value])=>value),wa:v.wa
 }))
}
function plain(input){return sections(input).map(s=>s.heading+'\n'+s.rows.map(([k,v])=>k+': '+v).join('\n')).join('\n\n')}
function html(input){
 const A=server?require('./email-appearance196'):root.MR4UEmail196,esc=A.esc;
 return sections(input).map(s=>'<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#ecf6f2;border-radius:9px;margin:16px 0"><tr><td style="padding:16px;color:#003f30"><strong>'+esc(s.heading)+'</strong>'+s.rows.map(([k,v])=>{
  let body=esc(v).replace(/\n/g,'<br>');
  if(k==='Email')body=A.graphic('mail',17)+' <a style="color:#004532" href="mailto:'+esc(v)+'">'+body+'</a>';
  if(k==='Phone'){
   const n=v.replace(/\D/g,'').replace(/^00/,'').replace(/^0/,'32');
   body=A.graphic('phone',17)+' <a style="color:#004532" href="tel:'+v.replace(/[^+\d]/g,'')+'">'+body+'</a>'+(s.wa&&/^[1-9]\d{6,14}$/.test(n)?' &nbsp;<a href="https://wa.me/'+n+'">'+A.graphic('wa',20)+'</a>':'')
  }
  return '<div style="margin-top:7px;word-break:break-word"><strong>'+esc(k)+'</strong> &nbsp;'+body+'</div>'
 }).join('')+'</td></tr></table>').join('')
}
function Editor({value,change,db,guest=false}){
 const h=React.createElement,[picker,Pick]=React.useState(''),b=value?.billing,people=value?.people||[],save=(billing,peopleNew=people)=>change({billing,people:peopleNew});
 const action=(title,click)=>h('button',{type:'button',onClick:click,style:{height:'auto',padding:'7px 11px',border:'1px solid #c9ded5',background:'white',color:'#005941',borderRadius:7,fontWeight:600}},title);
 function block(v,i){
  const bill=i===-1,key=String(i),business=v.type==='business',set=patch=>bill?save({...v,...patch}):save(b,people.map((x,j)=>i===j?{...x,...patch}:x));
  function field(k,title,opts){
   const props={value:v[k]||'',onChange:e=>set({[k]:e.target.value}),style:{width:'100%',minWidth:0,boxSizing:'border-box',marginTop:4,padding:'8px',border:'1px solid #ccdbd5',borderRadius:6,color:'#162b25',background:'white'}};
   return h('label',{style:{display:'block',minWidth:0,fontSize:13,fontWeight:600,gridColumn:['address','instructions'].includes(k)?'1 / -1':undefined}},title,opts?h('select',props,...opts.map(([id,label])=>h('option',{key:id,value:id},label))):h(k==='instructions'?'textarea':'input',{...props,type:k==='phone'?'tel':k==='email'?'email':'text',maxLength:({address:360,reference:180,instructions:800,phone:50,email:254,vat:40,role:70})[k]||180}))
  }
  const toggle=(k,title)=>h('label',{style:{display:'flex',gap:7,alignItems:'center',fontSize:13}},h('input',{type:'checkbox',checked:!!v[k],onChange:e=>set({[k]:e.target.checked}),style:{width:16,height:16,accentColor:'#006548'}}),title);
  return h('div',{key,style:{display:'grid',gap:10,background:'#f4f9f7',padding:13,borderRadius:10,border:'1px solid #d8e6df'}},
   h('div',{style:{display:'flex',alignItems:'center',flexWrap:'wrap',gap:8}},h('strong',{style:{marginRight:'auto'}},bill?'Bill to':'Additional contact '+(i+1)),action(picker===key?'Close search':'Choose saved contact',()=>Pick(picker===key?'':key)),action('Remove',()=>{Pick('');bill?save(null):save(b,people.filter((_,j)=>j!==i))})),
   picker===key&&h(root.MR4UContacts199.Picker,{db:db||root.__MR4U_LIVE_DB||{buildings:[]},label:'Search contacts, owners or tenants',onSelect:p=>{if(p)set({name:p.name||'',email:p.email||'',phone:p.phone||'',wa:!!p.phone&&p.whatsapp_enabled201!==false,share:false,...(bill?{company:p.company||'',vat:'',address:'',reference:'',instructions:'',route:''}:{})});Pick('')}}),
   h('div',{style:{display:'grid',gap:10,gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,205px),1fr))'}},
    bill?field('type','Billing type',[['private','Private person'],['business','Business']]):field('role','Role or reason to call'),
    bill&&business&&field('company','Business name *'),bill&&business&&field('vat','VAT number (optional)'),
    field('name',bill&&business?'Contact name (optional)':'Full name *'),bill&&field('address','Billing address'),field('email',bill?'Invoice email':'Email'),field('phone','Telephone'),
    bill&&field('route','Send invoice by',[['','No preference'],['Email','Email'],['WhatsApp','WhatsApp'],['Post','Post']]),bill&&field('reference','Invoice reference'),bill&&field('instructions','Invoicing instructions')),
   toggle('wa','This number accepts WhatsApp'),!guest&&toggle('share',bill?'Include billing details in contractor email and WhatsApp':'Include this contact in contractor email and WhatsApp'))
 }
 return h('section',{style:{gridColumn:'1 / -1',display:'grid',gap:10,minWidth:0}},
 h('strong',null,'Contacts & billing'),h('small',null,guest?'Saved with this independent job.':'Only checked details are added to contractor messages. Review them before sending.'),
 ...people.map(block),b&&block(b,-1),h('div',{style:{display:'flex',flexWrap:'wrap',gap:8}},people.length<12&&action('+ Add contact person',()=>save(b,[...people,{role:'Management contact'}])),!b&&action('+ Add billing details',()=>save({type:'private'}))))
}
const api={clean,shared,html,plain,Editor};if(server)module.exports=api;else root.JobBilling220=api
})(globalThis);
