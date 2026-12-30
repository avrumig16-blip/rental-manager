(function(){
'use strict';
const {createElement:h,useState:S,useEffect:E}=React;
const api=(op,b)=>sysCall('letters243',{...b,op,workspace:window.__MR4U_WORKSPACE_INFO?.workspace?.id});
window.route243=api;
const eq=(a,b)=>String(a)===String(b);
window.open243=(kind,job,owner,key)=>{
 const el=document.body.appendChild(document.createElement('div')),root=ReactDOM.createRoot(el);
 root.render(h(window.Letters243,{kind,job,owner,key243:key,onClose(){root.unmount();el.remove()}}))
};
const css=`
.l243{border:0;border-radius:14px;color:#162621;width:min(960px,96vw);max-width:96vw;max-height:94dvh;background:white;box-shadow:0 12px 48px #001c2240;padding:0;font:15px/1.45 Arial,sans-serif}
.l243::backdrop{background:#102b3b66}.l243 header,.l243 footer{background:white;padding:16px 22px;display:flex;align-items:center;gap:12px;position:sticky;z-index:2}
.l243 header{top:0;border-bottom:1px solid #dce5df}.l243 footer{bottom:0;border-top:1px solid #dce5df;flex-wrap:wrap}.l243 h2{margin:0 auto 0 0;font-size:22px}
.l243 button{cursor:pointer;border:1px solid #067351;border-radius:7px;background:white;color:#075944;padding:9px 14px;font-weight:600}.l243 button.primary{color:white;background:#006246}.l243 button:disabled{opacity:.5}
.l243 .inside{padding:20px 24px;display:grid;gap:14px}.l243 .pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:12px}.l243 label{display:block;font-size:14px;color:#394f48}
.l243 :is(select,input:not([type=checkbox]),textarea){display:block;font:inherit;width:100%;box-sizing:border-box;padding:10px;border:1px solid #bdcfc7;border-radius:6px;background:white;color:#102524;margin-top:4px}
.l243 input[type=checkbox]{accent-color:#00664d;margin-right:8px}.l243 aside{background:#edf8f3;border-radius:10px;padding:16px;white-space:pre-line;overflow-wrap:anywhere}
.l243 iframe{border:1px solid #d6e4de;width:100%;height:55vh}.l243 .steps{display:flex;justify-content:space-evenly;border-bottom:2px solid #e4ede8;color:#63716b;padding-bottom:10px}.l243 strong{color:#005c35}.l243 fieldset{display:grid;gap:10px;min-width:0;border:1px solid #d7e5dd;border-radius:8px;padding:14px}.l243 pre{white-space:pre-wrap;overflow-wrap:anywhere}`;
window.Letters243=function({kind,job,owner,period,key243,onClose}){
 const notice=kind==='notice',stmt=kind==='statement',inv=kind==='invoice';
 const [d,D]=S({kind,job:job?.id||job,owner:owner?.id||owner||'',period:period||new Date().toISOString().slice(0,7),style:notice?'B':'A',currency:'EUR',properties:[],adjustments:{},accessNeeded:true,transfer:'Unknown',lead:notice?'We’ve arranged a visit to your property.':''});
 const [ctx,C]=S(null),[opts,O]=S(null),[busy,B]=S(false),[err,X]=S(''),[review,V]=S(null),[step,T]=S(0),[ok,K]=S(false),[pdf,P]=S(''),[action,A]=S(kind);
 const ref=React.useRef(),active=React.useRef(false);
 const edit=o=>{D(x=>({...x,...o}));V(null);K(false);X('')};
 const run=async f=>{if(active.current)return;active.current=true;B(true);X('');try{await f()}catch(e){X(e.message||'Could not finish.');ref.current?.scrollTo(0,0)}finally{active.current=false;B(false)}};
 const btn=(name,fn,primary=false,off=false)=>h('button',{type:'button',onClick:fn,disabled:busy||off,className:primary?'primary':''},name);
 function field(label,k,type='text',choices,change=v=>edit({[k]:v}),value=d[k]){
 return h('label',null,type!=='checkbox'&&label,h(choices?'select':type==='textarea'?'textarea':'input',{type,disabled:busy,...type==='checkbox'?{checked:!!value}:{value:value??''},onChange:e=>change(type==='checkbox'?e.target.checked:e.target.value)},choices?.map(x=>h('option',{key:x.id??x,value:x.id??x},x.name??x))),type==='checkbox'&&label)}
 const sel=(l,k,a,f,v)=>field(l,k,'select',a,f,v),tick=(l,k)=>field(l,k,'checkbox'),pair=(...els)=>h('div',{className:'pair'},...els),box=(...els)=>h('fieldset',null,...els);
 const list=(l,arr)=>[{id:'',name:l},...arr],styles=sel('Email style','style',[{id:'A',name:'A · Formal'},{id:'B',name:'B · Friendly'}]);
 const showPDF=(src,name)=>h('div',null,h('a',{href:src,download:name},name),h('iframe',{title:'PDF preview',src}));
 E(()=>{ref.current.showModal();return ()=>ref.current?.close()},[]);
 E(()=>{run(async()=>{
 if(stmt||!d.job){O(await api('options',d));return}
 const z=await api('context',d);C(z);
 setParticipant(z,z.members.find(p=>eq(p.id,z.participant)));
 edit({route:z.route,destination:z.owner?.email,billingAddress:z.owner?.address,company:z.owner?.company,tenant:z.tenants.length===1?z.tenants[0].id:'',title:z.title,...inv?{lead:'Please find the contractor’s invoice for '+z.title+' attached.'}:{}});
 if(key243)await loadInvoice(z.invs.find(i=>i.key===key243),z);
 })},[d.job]);
 function setParticipant(z,p){
 const when=p?.when??z.when;
 C({...z,when,tech:p?.name||z.tech,techEmail:p?.email||z.techEmail});
 const t=when.slice(11,16),minutes=t?Number(t.slice(0,2))*60+Number(t.slice(-2)):0,clock=n=>[Math.floor(n/60),n%60].map(i=>String(i).padStart(2,'0')).join(':');
 edit({participant:p?.id||'',shareTech:false,authorised:false,verified:false,bankChecked:false,timing:t?'Start time':when?'Date only':'Within a few days',from:t?clock(Math.max(0,minutes-60)):'',until:t?clock(Math.min(1439,minutes+60)):''})
 }
 async function loadInvoice(i,z=ctx){
 if(!i){edit({key:null,rev:null,reference:'',issued:'',due:'',paid:'',total:'',credits:'',paidDate:'',evidence:'',hold:'',addressee:'',payee:'',verified:false,settled:false,bankChecked:false,content:null,route:z.route});P('');return}
 if(i.participant)setParticipant(z,z.members.find(p=>eq(p.id,i.participant)));
 const {content}=await api('file',{...d,key:i.key,rev:i.rev});P(content);
 const fields={};for(const k of ['key','rev','reference','issued','due','currency','paidDate','evidence','addressee','payee','route'])fields[k]=i[k];
 for(const k of ['total','paid','credits'])fields[k]=(i[k]/100).toFixed(2);
 edit({...fields,content:null,hold:['Disputed','Payment reported'].includes(i.status)?i.status:'',verified:false,bankChecked:false,settled:false,reconciled:false})
 }
 const old=ctx?.invs.find(i=>i.key===d.key);
 const preview=k=>run(async()=>{
 if(inv&&k==='invoice'&&(!d.verified||!d.bankChecked||!pdf||!ctx.tech||!ctx.owner?.name||d.addressee?.trim().toLowerCase()!==ctx.owner.name.trim().toLowerCase()||d.payee?.trim().toLowerCase()!==ctx.tech.trim().toLowerCase()))throw Error('Check the original PDF, linked owner, payee, amounts, dates and bank details. Request a correction for any mismatch.');
 let payload={...d,kind:k};
 if(inv&&k!=='billing'){
 const r=await api('invoiceSave',payload);
 edit({rev:r.rev,key:r.key,content:null});payload={...payload,key:r.key,rev:r.rev,content:null};
 C({...ctx,invs:[...ctx.invs.filter(i=>i.key!==r.key),r]});
 if(k==='save'){onClose();window.MRFeedback?.saved('Invoice saved');return}
 }
 const v=await api('preview',payload);V(v);K(false);A(k);ref.current.scrollTo(0,0)
 });
 const send=()=>run(async()=>{await api('send',{...d,kind:action,content:null,token:review.token,approved:true});onClose();window.MRFeedback?.saved('Email sent')});
 const ownerSelect=opts&&sel('Owner','owner',list('Select owner',opts.owners),owner=>edit({owner,properties:[],adjustments:{}}));
 const properties=opts?.properties.filter(x=>eq(x.owner,d.owner))||[];
 function adjust(x){
 const a=d.adjustments[x.id]||{share:x.share||'',lines:[]},patch=p=>edit({adjustments:{...d.adjustments,[x.id]:{...a,...p}}});
 return box(field(x.name,String(x.id),'checkbox',null,v=>edit({properties:v?[...d.properties,x.id]:d.properties.filter(id=>id!==x.id)}),d.properties.includes(x.id)),d.properties.includes(x.id)&&h(React.Fragment,null,x.share?'Recorded share '+x.share+'%':field('Verified ownership share (%)','share','number',null,v=>patch({share:v}),a.share),
 h('small',null,'Only add owner-share movements missing from posted expenses. Enter the contract basis for fees.'),
 ...a.lines.map((r,i)=>{const f=(l,k,t='text',choices)=>field(l,k,t,choices,v=>patch({lines:a.lines.map(y=>y===r?{...y,[k]:v}:y)}),r[k]||'');
 return box(pair(f('Movement','kind','select',['Opening balance','Credit','Management fee','Reserve retained','Reserve released','Distribution','Other debit']),f('Date','date','date')),pair(f('Reference','ref'),f('Amount','amount','number')),f('Public description / contract basis','description'),btn('Remove',()=>patch({lines:a.lines.filter(y=>y!==r)})))}),btn('+ Add movement',()=>patch({lines:[...a.lines,{kind:'Opening balance'}]}))))
 }
 const statement=stmt&&opts&&h(React.Fragment,null,ownerSelect,pair(field('Month','period','month'),field('Currency','currency')), ...properties.map(adjust),pair(sel('Transfer','transfer',['Unknown','Scheduled','Paid']),d.transfer!=='Unknown'&&field('Transfer date','transferDate','date'),d.transfer==='Paid'&&field('Transferred','transferred','number')),field('Optional public note','note','textarea'),styles);
 const tenant=notice&&ctx&&h(React.Fragment,null,h('aside',null,ctx.place+' · '+(ctx.when||'No agreed date')),sel('Notify tenant privately','tenant',list('Choose tenant',ctx.tenants.map(t=>({id:t.id,name:t.name+' · '+t.unit+' · '+(t.email||'Missing email')})))),field('Tenant-facing heading','title'),field('Message','lead','textarea'),sel('Timing','timing',[...ctx.when.length>10?['Start time']:[],...ctx.when?['Arrival window','Date only']:[],'Within a few days','Within a week','Custom','Omit timing']),d.timing==='Arrival window'&&box('Check this wider window before sharing. The job stays unchanged.',pair(field('Earliest arrival','from','time'),field('Latest arrival','until','time'))),d.timing==='Custom'&&field('Timing to share','custom'),ctx.tech&&tick('Share '+ctx.tech,'shareTech'),d.shareTech&&tick('Authorised for this tenant','authorised'),tick('Access needed','accessNeeded'),d.accessNeeded&&field('Public access instructions only, no codes','access','textarea'),tick('Use monitored workspace Reply-To','monitored'),!d.monitored&&field('Approved contact method','contact'),styles);
 const route=sel('Who pays the contractor?','route',[{id:'owner',name:'Owner pays contractor'},{id:'management',name:'Management pays contractor'}]);
 const billing=ctx&&box(h('strong',null,'Billed to · '+(ctx.owner?.name||'No linked owner')),field('Owner billing address','billingAddress'),field('Approved company details','company'),h('small',null,'Contractor · '+(ctx.techEmail||'Missing email')),btn('Review billing details',()=>preview('billing')));
 const balance=(Number(d.total||0)-Number(d.credits||0)-Number(d.paid||0)).toFixed(2);
 const invoice=inv&&ctx&&h(React.Fragment,null,h('aside',null,ctx.title+' · '+ctx.place+'\n'+(ctx.tech||'Add a contractor to the job first')),step===0?h(React.Fragment,null,sel('Supplier invoice','key',list('Add invoice',ctx.invs.map(i=>({id:i.key,name:i.reference+' · '+i.status}))),key=>run(()=>loadInvoice(ctx.invs.find(i=>i.key===key)))),
 route,d.route==='owner'&&billing,
 h('label',null,'Original supplier invoice (PDF)',h('input',{type:'file',accept:'application/pdf',onChange:e=>{const f=e.target.files[0];if(f)run(async()=>{if(f.size>2300000)throw Error('Maximum size 2.3 MB');const content=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(f)});P(content);edit({content,verified:false,bankChecked:false})})}})),
 old&&d.content&&tick('Previous request reconciled and replaced','reconciled'),pair(field('Invoice number','reference'),field('Currency','currency')),pair(field('Issue date','issued','date'),field('Due date','due','date')),pair(field('Actual invoice addressee','addressee'),field('Payee on original','payee')),pair(field('Total','total','number'),field('Credits','credits','number'),field('Total paid','paid','number')),pair(field('Payment date','paidDate','date'),field('Evidence reference','evidence')),Number(balance)===0&&tick('I verified full settlement','settled'),sel('Payment follow-up','hold',[{id:'',name:'Track outstanding amount'},'Payment reported','Disputed'])):
 pair(box(route,d.route==='owner'&&h(React.Fragment,null,billing,field('Invoice destination · check against linked owner','destination'),field('Public work summary','lead','textarea'),tick('I checked the original addressee, dates, payee and amount','verified'),tick('Bank details independently checked, including changes','bankChecked'),h('small',null,'Hold any mismatch. Verify changed bank details independently before sending.'),styles,btn('Request corrected invoice',()=>preview('correct')))),
 h('aside',null,h('h3',null,'Payment summary'),[ctx.tech,d.reference,'Due '+(d.due||'—'),'Remaining '+d.currency+' '+balance,d.route==='owner'?'Owner payout deduction · '+d.currency+' 0.00':'Record the advance once in Financials'].join('\n\n'))),
 pdf&&showPDF('data:application/pdf;base64,'+pdf,'Original invoice.pdf'));
 const ready=stmt?!!opts:!!ctx;
 return h('dialog',{ref,className:'l243',onCancel:e=>{e.preventDefault();if(!busy)onClose()}},h('style',null,css),h('header',null,h('h2',null,stmt?'Monthly owner statement':notice?'Notify tenant':'Repair invoice'),btn('Close',onClose)),
 h('div',{className:'inside'},h('div',{className:'steps'},...(inv?['Invoice','Payment','Review']:['Write','Review','Send']).map((l,i)=>h(i===(review?inv?2:1:step)?'strong':'span',{key:l},(i+1)+'  '+l))),
 !review&&ctx?.members?.length>0&&sel(notice?'Visit participant and timing':'Contractor','participant',list('Select a person',ctx.members.map(p=>({id:p.id,name:p.name+' · '+(p.when||'Flexible')}))),id=>{if(id)setParticipant(ctx,ctx.members.find(p=>eq(p.id,id)))}),
 !review&&ctx?.events?.length>0&&h('details',null,h('summary',null,'Recent email activity'),...ctx.events.map(e=>h('p',null,new Date(e.created_at).toLocaleString()+' · '+e.recipient+' · '+e.status))),
 err&&h('aside',{role:'alert',style:{background:'#ffefec',color:'#913221'}},err),
 review?h(React.Fragment,null,h('aside',null,(action==='invoice'?'✓ Matches invoice · manually verified\n':'')+'To · '+review.to+'\nSubject · '+review.subject+'\nReply-To · '+(review.reply||'—')+'\n'+(review.warning||'')),h('iframe',{sandbox:'',srcDoc:review.html,title:'Email preview'}),h('details',null,h('summary',null,'Plain text'),h('pre',null,review.text)),review.attachment&&showPDF('data:application/pdf;base64,'+review.attachment.content,review.attachment.filename),h('label',null,h('input',{type:'checkbox',checked:ok,onChange:e=>K(e.target.checked)}),stmt?'I verified the ledger, ownership, payout and PDF. Finalise this version and send privately.':'I checked the recipient and message.')):
 !ready?opts?h(React.Fragment,null,ownerSelect,sel('Property and job','job',list('Select job',opts.jobs.filter(j=>properties.some(p=>eq(j.building,p.id))).map(j=>({id:j.id,name:properties.find(p=>eq(j.building,p.id)).name+' · '+j.title}))))):'Loading records…':statement||tenant||invoice),
 h('footer',null,btn(review||step?'Back':'Cancel',()=>review?V(null):step?T(0):onClose()),h('span',{style:{flex:1}},busy?'Checking…':''),review?btn('Send email',send,true,!ok):ready&&h(React.Fragment,null,inv&&btn('Save invoice',()=>preview('save'),false,old?.status==='Paid'),inv&&!step?btn('Payment →',()=>{edit({verified:false,bankChecked:false});T(1);ref.current.scrollTo(0,0)},true):(!inv||d.route==='owner'&&!d.hold&&Number(balance)>0)&&btn(old?.sent?'Review reminder':'Review email',()=>preview(kind),true))))
}
})();
