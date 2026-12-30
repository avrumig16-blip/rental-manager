(function(){
'use strict';
const h=React.createElement,{useState:S,useEffect:E}=React;
const css=`
.ann244{border:0;padding:0;width:min(970px,96vw);max-width:96vw;max-height:94dvh;box-shadow:0 20px 60px #1024224a;border-radius:14px;font:15px/1.5 Arial,sans-serif;color:#122e25}
.ann244::backdrop{background:#12253680}.ann244 header,.ann244 footer{display:flex;gap:10px;align-items:center;padding:15px 22px;background:white;position:sticky;z-index:2;flex-wrap:wrap}
.ann244 header{top:0;border-bottom:1px solid #dde6e1}.ann244 footer{bottom:0;border-top:1px solid #dde6e1}.ann244 h2{margin:0 auto 0 0;font-size:21px}
.ann244 main,.ann244 fieldset{display:grid;gap:13px;min-width:0}.ann244 main{padding:20px}.ann244 fieldset{border:1px solid #dbe4df;padding:15px;border-radius:10px}.ann244 legend{font-size:16px;font-weight:bold;color:#07543c}.ann244 label{display:block}.ann244 input:not([type=checkbox]),.ann244 select{border:1px solid #b7cbc3;display:block;border-radius:6px;background:white;color:#142c24;padding:9px;margin-top:5px;font:inherit;width:100%;box-sizing:border-box}.ann244 input[type=checkbox]{accent-color:#096441;margin-right:9px}.ann244 .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));gap:13px}
.ann244 aside,.entry244{padding:15px;border-radius:10px;background:#edf7f1;overflow-wrap:anywhere;white-space:pre-line}.entry244{display:grid;gap:10px}.ann244 button,.entry244 button{padding:9px 15px;font:bold 14px Arial,sans-serif;color:#005539;background:white;border:1px solid #00694d;border-radius:7px;cursor:pointer}.ann244 button.go,.entry244 button{color:white;background:#006047}.ann244 button:disabled{opacity:.55;cursor:default}.ann244 iframe{width:100%;height:53vh;border:1px solid #dbe5df}.ann244 a{color:#075839;text-decoration:underline}.ann244 pre{white-space:pre-wrap;overflow-wrap:anywhere}.ann244 .warn{background:#fff2dc;color:#794019}.ann244 .bad{background:#ffefef;color:#862629}
`;
const mode={off:'Off',review:'Prepare for review',auto:'Send automatically when verified'};
window.IndexationAutomation153=function({tenant,onEditDetails}){
 const [open,O]=S(false);
 return h('section',{className:'entry244'},h('style',null,css),h('strong',null,'Annual landlord notice'),h('span',null,'Verified sender · A · Formal · One PDF'),h('button',{type:'button',onClick:()=>O(true)},'Review notice & settings'),onEditDetails&&h('button',{type:'button',onClick:onEditDetails},'Edit lease & EPC'),open&&h(Panel,{tenant,close:()=>O(false)}))
};
window.annual244=tenant=>{
 const node=document.body.appendChild(document.createElement('div')),r=ReactDOM.createRoot(node);
 r.render(h(Panel,{tenant,close:()=>{r.unmount();node.remove()}}))
};
function Panel({tenant,close}){
 const [data,D]=S(null),[d,F]=S({}),[input,I]=S({}),[file,P]=S(''),[review,V]=S(null),[busy,B]=S(false),[error,X]=S(''),[dirty,U]=S(false),[agree,K]=S(false),[view,T]=S('Email'),[result,Z]=S('');
 const dialog=React.useRef(),lock=React.useRef(false),workspace=React.useRef(window.__MR4U_WORKSPACE_INFO?.workspace?.id);
 const api=(op,body={})=>sysCall('annual244',{workspace:workspace.current,tenant:tenant.id,op,rev:data?.rev,fingerprint:data?.fingerprint,...body});
 async function run(fn){if(lock.current)return;lock.current=true;B(true);X('');Z('');try{await fn()}catch(e){X(e.message);V(null)}finally{lock.current=false;B(false);dialog.current?.scrollTo(0,0)}}
 async function load(){const z=await api('get');D(z);F({mode:'review',channel:'',evidence:'optional',reference:z.s.ref,...z.config,effective:z.s.due});V(null);U(false);K(false);P('');I({})}
 E(()=>{dialog.current.showModal();run(load)},[]);
 const button=(label,fn,go=false,disabled=false)=>h('button',{type:'button',disabled:busy||disabled,onClick:fn,className:go?'go':''},label);
 const group=(name,...parts)=>h('fieldset',{disabled:busy},h('legend',null,name),...parts),cols=(...parts)=>h('div',{className:'cols'},...parts);
 function f(name,k,type='text',choices,ev=false){
 const v=(ev?input:d)[k],tick=type==='checkbox';
 return h('label',null,!tick&&name,h(choices?'select':'input',{type,...tick?{checked:!!v}:{value:v||''},onChange:e=>{const val=tick?e.target.checked:e.target.value;if(ev)I({...input,[k]:val});else{U(true);F({...d,[k]:val})}}},choices&&Object.entries(choices).map(([value,n])=>h('option',{key:value,value},n))),tick&&name)
 }
 const proof=(l,k,t)=>f(l,k,t,null,true);
 const s=data?.s,disabled=busy||dirty||d.mode==='off',pdf=x=>'data:application/pdf;base64,'+x;
 const preview=archive=>run(async()=>{const r=await api(archive?'archive':'preview',archive?{date:archive}:{});V({...r,archive});K(false);T('Email')});
 const screen=review?h(React.Fragment,null,h('aside',null,'From · '+review.from+'\nReply-To · '+review.reply+'\nTo · '+review.to+'\nSubject · '+review.subject),cols(...['Email','PDF','Plain text'].map(k=>button(k,()=>T(k),view===k))),view==='Plain text'?h('pre',null,review.text):view==='Email'?h('iframe',{title:'Formal notice',sandbox:'',srcDoc:review.html}):h('iframe',{title:'Combined PDF',src:pdf(review.pdf)}),h('a',{href:pdf(review.pdf),download:review.filename},review.filename),h('small',null,'Generating a PDF does not serve a notice or change rent. Keep any separate service evidence.'),!review.archive&&h('label',null,h('input',{type:'checkbox',checked:agree,onChange:e=>K(e.target.checked)}),'I checked the letter, payment details, recipient, authority and delivery requirements.')):
 data&&h(React.Fragment,null,
 cols(h('aside',null,'Landlord · '+(s.name||'Missing')+'\n'+(s.address||'Missing address')+'\n'+(s.sender?'From · '+s.sender.from+'\nReply-To · '+s.sender.reply:'Sending identity unverified')+'\nIdentity key · '+workspace.current+'/'+s.owner),h('aside',null,s.tenant+' · '+s.to+'\n'+s.place+'\nSigned · '+(s.signed||'—')+'   Start · '+(s.start||'—')+'\n'+s.region+' · EPC '+(s.epc||'—')+'\nOriginal rent · €'+s.base+'   Current · €'+s.current)),
 ...data.issues.map(msg=>h('aside',{className:'warn',key:msg},msg)),data.reason&&h('aside',{className:'warn'},data.reason),data.mismatch&&h('aside',{className:'bad'},'Mismatch recorded. A new verified result is required.'),
 group('1   Delivery settings',cols(f('Lease setting','mode','select',mode),h('aside',null,'Effective anniversary · '+(s.due||'Check lease'))),
 d.mode!=='off'&&h(React.Fragment,null,cols(f('Required delivery channel','channel','select',{'':'Choose channel',email:'Email permitted on its own','email-plus':'Email plus additional service',other:'Other service · PDF only'}),f('Official calculator evidence','evidence','select',{optional:'Optional',required:'Required'})),f('Required evidence and delivery steps','requirements'),f('I verified that email is permitted for this notice','emailAllowed','checkbox'),
 d.mode==='auto'&&h(React.Fragment,null,cols(f('Landlord authorisation record or reference','authorisation'),f('Authority dated','authorisedOn','date')),f('Written authority covers automatic sending for this anniversary','authorised','checkbox'),!data.canAuto&&h('p',null,'An administrator must approve automatic delivery.')))),
 d.mode!=='off'&&group('2   Lease and payment checks',
 h('aside',null,'Pay to · '+(s.holder||'Missing')+'\n'+(s.iban||'Missing IBAN')+'\nSeparate charges · '+(s.costs.map(k=>'€'+k.amount+' '+k.mode).join(', ')||'None')),
 cols(f('EPC valid through','epcUntil','date'),f('Exact payment reference','reference')),
 f('I checked the linked bank account, payment reference and separate charges','bankVerified','checkbox'),
 f('I verified an active written Flemish principal-residence lease, applicable rules, indexation clause, dates, EPC, net base rent, recipient and absence of earlier service. No intervening rent revision applies.','verified','checkbox'),
 h('small',null,'Verification lasts up to 45 days for this anniversary. Save before importing evidence. Saving replaces any imported evidence.')),
 d.mode!=='off'&&h('details',null,h('summary',null,'3   Calculator evidence · '+(data.hasProof?'Verified':'Open calculator or import result')),
 group('Import result',h('a',{href:'https://statbel.fgov.be/en/themes/consumer-prices/rent-calculator',target:'_blank',rel:'noopener noreferrer'},'Open calculator ↗'),
 h('small',null,'Use only the calculation inputs. Resolve any human check yourself. Review the result and enter its values independently. Never upload names, bank details or private notes.'),
 h('label',null,'Original calculator PDF',h('input',{type:'file',accept:'application/pdf',onChange:e=>{const file=e.target.files[0];P('');I({});if(!file)return;if(file.size>1500000)return X('Choose a PDF up to 1.5 MB.');const reader=new FileReader();reader.onload=()=>P(reader.result.split(',')[1]);reader.readAsDataURL(file)}})),
 file&&h('iframe',{src:pdf(file),title:'Original evidence'}),cols(proof('Result / notice date','date','date'),proof('Effective date','effective','date'),proof('Signed','signed','date'),proof('Start','start','date')),
 cols(f('Region','region','select',{'':'Choose',flanders:'Flanders',other:'Other'},true),proof('EPC label','epc'),f('Series','series','select',{'':'Choose','Health index · 2013 = 100':'Health index · 2013 = 100',other:'Other'},true)),
 cols(proof('Starting month','initialMonth','month'),proof('Starting index','initial'),proof('New month','newMonth','month'),proof('New index','latest')),
 cols(proof('Original net rent','base'),proof('Correction factor','factor'),proof('Indexed net rent','rent')),
 proof('I verified the unaltered Statbel result against these fields and checked its privacy','confirmed','checkbox'),
 button('Import result',()=>run(async()=>{try{await api('import',{content:file,inputs:input,confirmed:input.confirmed})}catch(e){if(/mismatch/i.test(e.message))await load();throw e}await load();Z('Evidence verified and attached.')}),false,disabled||!file||!input.confirmed))),
 data.history.length>0&&group('Delivery history',...data.history.map(r=>h('div',{key:r.anniversary},r.anniversary+' · '+r.recipient+' · '+r.state+' ',button('View saved package',()=>preview(r.anniversary)),r.failure&&h('p',null,r.failure)))));
 return h('dialog',{className:'ann244',ref:dialog,onCancel:e=>{e.preventDefault();if(!busy)close()}},h('style',null,css),h('header',null,h('h2',null,'Rent indexation · '+tenant.name),button('Close',close)),h('main',null,error&&h('aside',{role:'alert',className:'bad'},error),result&&h('aside',null,result),screen),h('footer',null,button(review?'Back':'Refresh',()=>review?V(null):run(load)),h('span',{style:{flex:1}},busy?'Checking…':''),review?(!review.archive&&d.channel!=='other'&&button('Send private email',()=>run(async()=>{await api('send',{token:review.token,confirmed:agree});close();window.MRFeedback?.saved('Email sent')}),true,!agree||!d.emailAllowed)):data&&h(React.Fragment,null,button('Save settings',()=>run(async()=>{await api('save',{config:d});await load();Z('Settings saved.')})),button('Review package',()=>preview(),true,disabled))))
}
})();
