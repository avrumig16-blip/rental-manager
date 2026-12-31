'use strict';
const collection=require('./collection245');
const core=require('./core'),docs=require('./property-documents'),stmt=require('./statements'),S=require('../assets/stages245'),N=require('./notice245'),{posted}=require('./receipt240'),{identity}=require('./annual244'),A=require('../assets/address-model'),crypto=require('crypto');
const hash=o=>crypto.createHash('sha256').update(JSON.stringify(o)).digest('hex'),eq=(x,y)=>String(x)===String(y),enc=encodeURIComponent;
function check(ok,msg='Review this monthly account.'){if(!ok)throw Error(msg)}
const clean=v=>typeof v==='string'&&v.trim()&&!/[\r\n<>]/.test(v)&&v.length<=360?v.trim():'';
const date=v=>/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&S.plus(v,0)===v;
const validAt=v=>date(v?.slice(0,10))&&/^T([01]\d|2[0-3]):[0-5]\d$/.test(v.slice(10));
const write=(url,data,method='PATCH',prefer='return=representation')=>core.supa(url,{method,body:JSON.stringify(data),prefer});
const lease=t=>String(t.lease_id||t.tenancy_start_date||'unknown');
const scope=(w,t)=>'workspace_id=eq.'+enc(w)+'&tenant_id=eq.'+t.id+'&lease=eq.'+enc(lease(t));
const fields='id,tenant_id,lease,charge,stage,person,state,sent,deadline,channel,actor,created,provider,evidence,failure';
const cent=v=>Math.round(Number(v)*100);
const safe=v=>v!=null&&/^\d+(\.\d{1,2})?$/.test(String(v))&&Number.isSafeInteger(cent(v));
function monthly(t,ps,es,ads,units,buildings,day){
 const unique=[...new Map(ps.filter(p=>!p.deleted_at&&p.month>=1&&p.month<=12&&p.year>0).map(p=>[p.id,p])).values()];
 const raw=stmt.buildModel(t,unique,es.filter(posted),ads.filter(posted),units,buildings);
 const rows=raw.rows.map(x=>{
 const p=unique.find(p=>eq(x.id,p.id)),ym=x.period_start.slice(0,7),id=p.id+'-'+ym;
 const entries=es.filter(e=>eq(e.payment_id,p.id)),adj=ads.filter(a=>eq(a.payment_id,p.id)&&a.status!=='rejected');
 const changes=adj.filter(posted).map(a=>({date:String(a.adjustment_date||a.created_at||'').slice(0,10),label:a.adjustment_type==='charge'?'Adjustment':'Credit',amount:cent(a.amount)*(a.adjustment_type==='charge'?1:-1)}));
 const activity=[...changes,...entries.filter(posted).map(e=>({entry:String(e.id),date:e.payment_date,label:'Payment allocated',amount:-cent(e.amount)}))].sort((a,b)=>String(a.date).localeCompare(String(b.date)));
 const original=cent(p.expected_amount),paid=cent(x.paid),balance=cent(x.bal),reference=clean(p.payment_reference||p.rent_reference||p.reference||t.rent_reference);
 const issue=(!safe(p.expected_amount)||!date(p.due_date)||x.currency239!=='EUR'||ym<t.tenancy_start_date?.slice(0,7)||ym>t.tenancy_end_date?.slice(0,7))?'Verify lease, due date and rent':
 unique.filter(q=>q.month==p.month&&q.year==p.year).length>1?'Check duplicate period':
 !posted(p)||[p,t,...entries,...adj].some(e=>e.disputed||e.payment_plan||e.unmatched||/disput|plan|unmatched/i.test(e.status||''))||entries.some(e=>!posted(e)||!safe(e.amount)||e.uncertain245)||adj.some(a=>!posted(a)||!safe(a.amount)||!['charge','credit'].includes(a.adjustment_type))||activity.some(a=>!date(a.date)||a.date>day)?'Check dispute, payment plan or unconfirmed allocation':
 (p.paid_amount!=null&&cent(p.paid_amount)!==paid)||Math.max(0,original+activity.reduce((a,b)=>a+b.amount,0))!==balance?'Reconcile credits, adjustments or payments':
 !reference?'Verify payment reference':'';
 return {id,payment:p.id,month:x.month,ym,due:x.due_date,original,paid,balance,activity,changes,reference,issue}
 }).sort((a,b)=>b.ym.localeCompare(a.ym));
 return {rows,place:raw.address239,unit:raw.unit239}
}
function attach(r,record,logs,now){
 const control=record.controls[r.id]||{},history=logs.filter(x=>x.charge===r.id),c=record.policy;
 if(!control.cleared||control.baseline!==hash([r.original,r.due,r.reference,c.identity])||r.legacy?.some(x=>!control.reviewed?.includes(x.id)))r.issue||='Review the charge and previous history';
 return {...r,...S.state(r,c,control,history,now),history,control}
}
async function load(ctx,id){
 const w=ctx.wid,now=S.clock(),day=now.slice(0,10),old=await require('./indexation-automation153').context(ctx,id),t=old.tenant,o=old.owner||{},q=scope(w,t),part='&tenant_id=eq.'+id;
 const [ps,ads,buildings,bank,records,logs,legacy,plans]=await Promise.all([
 docs.rows(w,'payments',part),docs.rows(w,'tenant_adjustments',part),old.units.length?docs.rows(w,'buildings','&id=in.('+old.units.map(x=>x.building_id).join(',')+')'):[],
 require('./reminder-mail72').bankFor(w,t),core.supa('rent245?'+q),core.supa('dispatch245?'+q+'&select='+fields+'&order=created'),
 core.supa('tenant_messages?workspace_id=eq.'+w+part+'&select=id,subject,reminder_payment_id,reminder_kind,sent_at,status,to_recipients&or=(reminder_kind.not.is.null,subject.ilike.*rent*remind*,subject.ilike.*huur*herinner*,subject.ilike.*default*)'),
 core.supa('follow229?workspace_id=eq.'+w+'&active=eq.true&source->>type=eq.rent&source->>tenant=eq.'+id+'&select=data,source')]);
 check(legacy.length<1000&&logs.length<1000,'Review unusually large ledger before delivery.');
 const es=[];for(let i=0;i<ps.length;i+=80)es.push(...await docs.rows(w,'payment_entries','&payment_id=in.('+ps.slice(i,i+80).map(x=>x.id).join(',')+')'));
 const bankId=e=>e.bank_transaction_id||String(e.notes||'').match(/Bank transaction #(\d+)/i)?.[1];
 const ids=[...new Set(es.map(bankId).filter(Boolean))];check(ids.every(i=>/^\d+$/.test(i)));
 for(let i=0;i<ids.length;i+=80){
 const slice=ids.slice(i,i+80),tx=await docs.rows(w,'bank_transactions','&id=in.('+slice.join(',')+')');
 for(const e of es.filter(e=>slice.includes(bankId(e)))){const b=tx.find(x=>eq(x.id,bankId(e)));if(!posted(b)||b.unmatched||b.disputed||['unmatched','suggested'].includes(b.match_status))e.uncertain245=true}
 }
 const {rows,place,unit}=monthly(t,ps,es,ads,old.units,buildings,day),name=clean(o.legal_name||o.company_name||o.name),address=clean(A.format(o)),sender=identity(w,o.id,day);
 const holder=clean(bank?.account_holder),iban=require('../assets/bank-identifiers85').iban(bank?.iban);
 const identityKey=hash([w,id,lease(t),t.tenancy_start_date,t.tenancy_end_date,t.name,t.email,o.id,name,address,place,unit,holder,iban,bank?.id,sender,old.leaseTenant.lease_region]);
 const record=records[0]||{workspace_id:w,tenant_id:t.id,lease:lease(t),rev:0,controls:{},policy:{},audit:[]};
 const issue=!sender||name!==sender.ownerName||address!==sender.ownerAddress?'Verify landlord identity and monitored Reply-To':
 !date(t.tenancy_start_date)||t.active===false||t.deleted_at||t.archived_at||t.ended_at||t.email_opt_out||t.do_not_contact||old.units.length!==1||!unit||!place||!clean(t.name)||!t.email?'Verify active lease, tenant and unit':
 old.leaseTenant.lease_region!=='flanders'||(t.communication_language||t.preferred_language||t.language||'en')!=='en'?'Review regional and language requirements':
 !holder||!iban||bank?.archived_at||bank?.verified===false||bank?.is_verified===false?'Verify beneficiary and IBAN':
 record.policy.identity!==identityKey?'Verify lease settings':'';
 for(const r of rows){
 r.legacy=legacy.filter(x=>!x.reminder_payment_id||eq(x.reminder_payment_id,r.payment));
 r.issue||=issue;
 if(plans.some(x=>(!x.source.charge245||x.source.charge245===r.id)&&((x.data.promises||[]).some(a=>!a.cancelled)||x.data.disputed||x.data.state==='Snoozed')))r.issue='Review existing promise, dispute or hold'
 }
 return {w,t,q,now,record,identityKey,issue,owner:o.id,rows:rows.map(r=>attach(r,record,logs,now)),name,address,unit,place,holder,iban,from:sender?.from,reply:sender?.reply}
}
function policy(v,x){
 const c={identity:x.identityKey,checked:x.now,enterprise:clean(v.enterprise),disclosure:clean(v.disclosure),authority:clean(v.authority),rules:clean(v.rules),lease:clean(v.lease),until:v.until,notBefore:v.notBefore,channel:v.channel};
 check(!x.issue||x.issue==='Verify lease settings',x.issue);
 check(v.verified===true&&c.rules&&c.lease&&c.authority&&date(c.until)&&c.until>=x.now.slice(0,10)&&date(c.notBefore)&&['email','both','post','choice'].includes(c.channel),'Verify rules, authority, service and validity dates.');
 check(['consumer','private'].includes(v.parties),'Confirm the applicable parties.');c.parties=v.parties;c.book=v.parties==='consumer';
 check(!c.book||(/^\d{10}$/.test(c.enterprise)&&c.disclosure),'Enter enterprise number and approved consumer disclosures.');
 check(v.days?.length===4&&v.days.every(n=>Number.isInteger(n)&&n>=0&&n<=365)&&v.auto?.length===3&&v.auto.every(a=>typeof a==='boolean')&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v.time),'Check delay, gaps and Brussels sending time.');
 c.days=v.days;c.time=v.time;c.auto=v.auto;
 check(Array.isArray(v.people)&&v.people.length&&v.people.length<=12);
 c.people=v.people.map(a=>({name:clean(a.name),address:clean(a.address),email:clean(a.email).toLowerCase()}));
 check(c.people[0].email===x.t.email.trim().toLowerCase()&&new Set(c.people.map(a=>a.email)).size===c.people.length&&c.people.every(a=>a.name&&a.address&&/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(a.email)),'Verify each joint tenant and postal address. Keep the primary tenant first.');
 return c
}

async function save(x,actor,action,reason,record=x.record,charge=''){
 const {rev,audit}=record;check(clean(reason),'Enter a reason.');
 const update={policy:record.policy,controls:record.controls,rev:rev+1,wake:x.now,audit:[...audit,{at:new Date().toISOString(),actor,action,reason,charge,policy:action==='Settings'?record.policy:undefined}]};
 const result=rev?await write('rent245?'+x.q+'&rev=eq.'+rev,update):await write('rent245',{...record,...update},'POST');
 check(result.length,'The ledger changed. Refresh this account.')
}
function model(x,r,person,deadline,auto=false,method){
 const c=x.record.policy,p=c.people?.find(a=>a.email===person),n=r.stage+1,day=x.now.slice(0,10);
 check(p&&p.address&&p.name&&p.email&&r.balance>0&&!r.issue&&!r.control.paused&&n<=4&&day<=c.until&&r.due<=day&&r.ym<=day.slice(0,7),r.issue||'Check settlement, dates, recipient and holds.');
 check(!r.history.some(h=>['Bounced','Unconfirmed','Submitting','Complaint','Failed'].includes(h.state)),'Resolve delivery issue first.');
 const mine=r.history.filter(h=>h.person===person);
 check(!mine.some(h=>h.stage===n&&h.state!=='Retry')&&Array.from({length:n-1},(_,i)=>i+1).every(stage=>mine.some(h=>h.stage===stage&&h.sent)),'Check individual dispatch history.');
 check(!auto||n<4&&c.auto[n-1]&&r.status==='Scheduled','Manual review required.');
 const selected=n===4?(method||c.channel):'email';
 if(n===4)check(selected===c.channel||c.channel==='choice'&&['email','both','post'].includes(selected),'Select an approved delivery method.');
 if(n===4)check(date(deadline)&&deadline>day&&deadline>=S.plus(day,c.minDeadline||1)&&(!r.history.find(h=>h.stage===4)||r.history.find(h=>h.stage===4).deadline===deadline),'Approve a future deadline within the verified rules.');
 const {history,legacy,control,status,at,next,...info}=r;
 return {n,r:info,p,day,c:{...c,channel:selected,people:undefined},name:x.name,address:x.address,from:x.from,reply:x.reply,place:x.place,unit:x.unit,iban:x.iban,holder:x.holder,deadline:n===4?deadline:null,ref:(n===4?'ND':'RR'+n)+'-'+r.ym+'-'+hash([x.q,r.id,person]).slice(0,10).toUpperCase(),token:hash(['245.1',selected,x.q,x.record.rev,info,person,deadline||'',day,c,history.map(h=>[h.id,h.state,h.sent])])}
}
async function pack(m){
 const pdf=await N.pdf(m);check(pdf.length<3100000,'Check the statement size.');
 return {...N.email(m),pdf,filename:m.ref+'.pdf',model:m}
}
function display(pkg){
 const {model:m,...rest}=pkg;
 return {...rest,pageCount:m.pageCount,statementPage:m.statementPage,method:m.c.channel,html:rest.html.replace('cid:rent245','data:image/png;base64,'+require('./landlord244').logo().toString('base64')),from:m.name+' <'+m.from+'>',to:m.p.email,reply:m.reply,token:m.token,stage:m.n}
}
const key=(x,r,n,person)=>({workspace_id:x.w,tenant_id:x.t.id,lease:x.record.lease,charge:r.id,stage:n,person});
async function mail(pkg,id){
 const {model:m}=pkg;
 const response=await fetch('https://api.resend.com/emails',{method:'POST',redirect:'error',signal:AbortSignal.timeout(14000),headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.RESEND_API_KEY,'Idempotency-Key':'rent245-'+id},body:JSON.stringify({
 from:'"'+m.name.replace(/["\\]/g,'\\$&')+'" <'+m.from+'>',to:[m.p.email],reply_to:m.reply,subject:pkg.subject,html:pkg.html,text:pkg.text,tags:[{name:'rent245',value:id}],attachments:[{filename:'logo.png',content:require('./landlord244').logo().toString('base64'),content_id:'rent245'},{filename:pkg.filename,content:pkg.pdf}]
 })});
 const result=await response.json().catch(()=>({}));
 if(!response.ok||!result.id)throw Object.assign(Error('Provider status '+response.status+'. Check delivery history.'),{failed:[400,401,403,422].includes(response.status)});
 return result.id
}
async function submit(ctx,x,r,b,auto=false,transport=mail,reload=load){
 const actor=auto?'Worker · '+x.record.policy.actor:ctx.user.id,m=model(x,r,b.person,b.deadline,auto,b.method),post=m.n===4&&m.c.channel==='post';
 check(auto||b.confirm===true&&b.token===m.token,'Package changed. Review and approve again.');
 check(post||process.env.RESEND_API_KEY&&process.env.RESEND_WEBHOOK_SECRET,'Configure mail delivery and signed delivery events.');
 check(r.at&&r.at<=x.now,'Wait until the approved dispatch time.');
 const pkg=await pack(m),fresh=await reload(ctx,x.t.id),row=fresh.rows.find(y=>y.id===r.id);
 check(row&&model(fresh,row,b.person,b.deadline,auto,b.method).token===m.token&&row.at<=fresh.now,'The ledger changed. Review the new package.');
 const previous=row.history.find(h=>h.stage===m.n&&h.person===m.p.email);
 const data={...key(x,r,m.n,m.p.email),state:'Submitting',deadline:m.deadline,channel:post?'Registered post':m.c.channel==='both'?'Email + post pending':'Email',actor,package:pkg,created:new Date().toISOString()};
 const created=previous?await write('dispatch245?id=eq.'+previous.id+'&state=eq.Retry',data):await write('dispatch245',data,'POST');
 check(created.length,'Already submitted.');const id=created[0].id;
 const patch=v=>write('dispatch245?id=eq.'+id+'&state=eq.Submitting',v);
 const locked=await core.supa('rent245?'+x.q+'&select=rev');
 if(locked[0]?.rev!==x.record.rev||S.clock().slice(0,10)!==m.day){await patch({state:'Failed',failure:'Account changed before dispatch'});throw Error('Review the updated ledger.')}
 if(post){await patch({state:'Print ready'});return {state:'Print ready'}}
 let provider;
 try{provider=await transport(pkg,id)}catch(e){await patch({state:e.failed?'Failed':'Unconfirmed',failure:e.message});throw e}
 const saved=await patch({state:'Accepted',provider,sent:S.clock(),failure:null});check(saved.length,'Reconcile the provider receipt.');
 return {state:'Accepted'}
}
async function handle(req,b){
 const ctx=await docs.ctx(req,true);check(req.method==='POST'&&eq(ctx.wid,b.workspace));if(['portfolio','global'].includes(b.op))return collection.portfolio(ctx,b);check(req.method==='POST'&&eq(ctx.wid,b.workspace)&&/^\d+$/.test(b.tenant));
 const x=await load(ctx,b.tenant),{t,record,rows,now}=x,actor=ctx.user.id,admin=['owner','admin'].includes(ctx.role);
 if(b.op==='list')return {...await collection.extra(ctx,x),tenant:t.id,rows,now,policy:record.policy,rev:record.rev,issue:x.issue,audit:record.audit,admin,identity:x.identityKey,display:{name:x.name,address:x.address,place:x.place,iban:x.iban,holder:x.holder,reply:x.reply,from:x.from,tenant:t.name,email:t.email,code:x.w+'/'+x.owner}};
 const r=rows.find(y=>y.id===b.charge),h=r?.history.find(y=>y.id===b.id);
 if(b.op==='archive'){check(h);const pkg=(await core.supa('dispatch245?'+x.q+'&id=eq.'+h.id+'&select=package'))[0].package;check(pkg?.pdf,'See the original imported message.');return display(pkg)}
 check(b.rev===record.rev&&b.identity===x.identityKey,'Data changed. Refresh and review.');
 if(b.op==='settings'){check(admin,'Lease administrator required.');
 const def=await collection.defaults(x.w);check(def.version===b.defaultVersion,'Portfolio defaults changed.');
 const inherit=b.policy.mode==='inherit',policyNew=policy({...b.policy,...inherit?def.settings:{}},x);
 policyNew.mode=inherit?'inherit':'custom';policyNew.defaultsAt=x.now;
 check(Number.isInteger(b.policy.minDeadline)&&b.policy.minDeadline>=1&&b.policy.minDeadline<=365,'Confirm the minimum deadline interval.');
 policyNew.minDeadline=b.policy.minDeadline;policyNew.actor=actor;
 check(!record.policy.people||!rows.some(z=>z.history.length)||record.policy.people.length===policyNew.people.length&&record.policy.people.every((a,i)=>a.email===policyNew.people[i].email&&a.name===policyNew.people[i].name&&a.address===policyNew.people[i].address),'Joint tenant history requires reconciliation before changing recipients.');
 await save(x,actor,'Settings',policyNew.rules,{...record,policy:policyNew});return {}
 }
 check(r);
 if(['draftNotice','export','file','note','contact','proof','task','link','draftPlan','previewPlan','generate','activate','proposal','sendPlan'].includes(b.op))return collection.manage(ctx,x,r,b);
 if(b.op==='preview'){const m=model(x,r,b.person,b.deadline,false,b.method);m.draft=m.n===4;return display(await pack(m))}
 if(b.op==='send'){check(admin,'Authorised approval required.');return submit(ctx,x,r,b)}
 const reason=clean(b.reason);check(reason,'Enter the reason or verification evidence.');
 const control={...r.control};
 if(b.op==='pause')control.paused=true;
 else if(b.op==='resume'){check(control.paused);control.paused=false;control.reviewOnly=r.stage+1}
 else if(b.op==='postpone'){check(validAt(b.after)&&b.after>now,'Choose a future Brussels time.');control.after=b.after}
 else {
 check(admin&&record.policy.checked,'Administrator and verified lease required.');
 if(b.op==='clear'){
 check(b.confirm&&!x.issue,'Check lease and confirm the account.');
 Object.assign(control,{baseline:hash([r.original,r.due,r.reference,record.policy.identity]),cleared:true,reviewed:r.legacy.map(y=>y.id)})
 }else if(b.op==='import'){
 const a=r.legacy.find(a=>a.id===b.message);
 check(a&&a.sent_at&&eq(a.reminder_payment_id,r.payment)&&['sent','delivered','opened','replied'].includes(String(a.status).toLowerCase())&&record.policy.people.some(p=>p.email===b.person)&&Array.isArray(a.to_recipients)&&a.to_recipients.some(v=>String(v).toLowerCase()===b.person)&&b.confirm,'Only verified recipient and charge matches can be imported.');
 const history=r.history.filter(l=>l.person===b.person&&l.sent),stage=history.length+1,sent=S.clock(Date.parse(a.sent_at));
 check(stage<=3&&sent<=now&&sent.slice(0,10)>=r.due&&!history.some(y=>y.provider==='legacy-'+a.id||y.sent>=sent)&&!r.control.cleared,'Import in date order before clearing the account.');
 await write('dispatch245',{...key(x,r,stage,b.person),state:'Imported',sent,provider:'legacy-'+a.id,actor,channel:'Email',package:{legacy:a.id},evidence:[{reason,actor,now}]},'POST');
 }else if(b.op==='retry'){
 check(h?.state==='Failed'&&!h.sent&&b.confirm,'Only a confirmed rejection can be reset.');
 await write('dispatch245?id=eq.'+h.id+'&state=eq.Failed',{state:'Retry',evidence:[...h.evidence,{reason,actor,now,failure:h.failure}]});control.paused=true
 }else if(b.op==='post'){
 check(h&&r.balance&&!r.issue&&h.stage===4&&h.package!==null&&['Accepted','Delivered','Print ready'].includes(h.state)&&b.confirm&&clean(b.tracking)&&validAt(b.when)&&b.when<=now&&b.when.slice(0,10)<h.deadline&&b.when>=S.clock(Date.parse(h.created))&&!h.evidence.some(e=>e.tracking),'Check actual dispatch time, tracking and evidence.');
 await write('dispatch245?id=eq.'+h.id+'&state=eq.'+enc(h.state),{state:h.sent?h.state:'Posted',sent:h.sent||b.when,channel:h.sent?'Email + registered post':'Registered post',evidence:[...h.evidence,{actor,now,reason,tracking:clean(b.tracking),when:b.when}]})
 }else throw Error('Unknown action.')
 }
 control.reason=reason;record.controls[r.id]=control;
 await save(x,actor,b.op,reason,record,r.id);return {}
}
async function tick(){
 const now=S.clock(),due=await core.supa('rent245?wake=lte.'+enc(now)+'&order=wake&limit=12&select=workspace_id,tenant_id,lease,rev'),start=Date.now();
 for(const a of due){
 if(Date.now()-start>14000)break;
 const ctx={wid:a.workspace_id,allowed:null},url='rent245?'+scope(ctx.wid,{id:a.tenant_id,lease_id:a.lease})+'&rev=eq.'+a.rev;
 let wake=S.plus(now.slice(0,10),1)+'T00:05';
 try{
 const w=(await core.supa('workspaces?id=eq.'+ctx.wid+'&select=status'))[0];check(w?.status==='active');
 const x=await load(ctx,a.tenant_id);check(x.record.lease===a.lease&&a.rev===x.record.rev);
 for(const row of x.rows.filter(row=>row.stage===4)){
 const wakeTimes=await collection.monitor(x,row);for(const at of wakeTimes)if(at<wake)wake=at
 }
 const items=x.rows.filter(r=>r.status==='Scheduled').sort((a,b)=>a.at.localeCompare(b.at));
 if(items.length&&items[0].at<=now){check((await collection.extra(ctx,x)).staff.some(s=>s.id===x.record.policy.actor),'Verify staff authority.');
 const r=items[0],p=x.record.policy.people.find(p=>!r.history.some(h=>h.stage===r.stage+1&&h.person===p.email&&h.sent));
 await submit(ctx,x,r,{person:p.email},true);wake=now
 }else if(items.length&&items[0].at<wake)wake=items[0].at
 }catch{wake=S.plus(now.slice(0,10),1)+'T00:05'}
 await write(url,{wake})
 }
}
module.exports={save,mail,handle,tick,load,monthly,attach,policy,model,submit,pack,display};
