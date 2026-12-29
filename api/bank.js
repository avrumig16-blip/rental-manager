'use strict';
const handlers = {};
const bankIdentifiers85=require('../assets/bank-identifiers85'),bankSession185=require('../lib/bank-session185');

handlers["account"] = (() => { const module = {exports:{}}; const exports = module.exports;
const {supa,ownedAccount,requireBankPermission}=require('../lib/core');module.exports=async(req,res)=>{try{if(req.method!=='POST')return res.status(405).json({error:'POST required'});const id=String(req.query.account_id||'');if(!/^\d+$/.test(id))return res.status(400).json({error:'Invalid account'});const perm=await requireBankPermission(req);const {workspaceId}=await ownedAccount(req,id);if(String(perm.workspaceId)!==String(workspaceId))throw new Error('Bank account is outside this workspace.');const body=req.body||{},patch={};if(Object.prototype.hasOwnProperty.call(body,'nickname')){if(typeof body.nickname!=='string'||body.nickname.length>100)return res.status(400).json({error:'Use an account nickname up to 100 characters'});patch.nickname=body.nickname.trim()}if(Object.prototype.hasOwnProperty.call(body,'selected')){if(typeof body.selected!=='boolean')return res.status(400).json({error:'Invalid account selection'});patch.selected=body.selected;}if(Object.prototype.hasOwnProperty.call(body,'active'))patch.active=Boolean(body.active);if(Object.prototype.hasOwnProperty.call(body,'owner_bank_account_id')){const oid=body.owner_bank_account_id==null?null:Number(body.owner_bank_account_id);if(oid){const x=(await supa(`owner_bank_accounts?id=eq.${oid}&workspace_id=eq.${workspaceId}&select=id,owner_id`))?.[0],a=(await supa(`bank_accounts?id=eq.${id}&workspace_id=eq.${workspaceId}&select=connection_id`))?.[0],c=a&&(await supa(`bank_connections?id=eq.${a.connection_id}&workspace_id=eq.${workspaceId}&select=owner_id`))?.[0];if(!x||!c?.owner_id||String(x.owner_id)!==String(c.owner_id))throw new Error('Choose a payment account belonging to this bank connection’s owner')}patch.owner_bank_account_id=oid}if(!Object.keys(patch).length)return res.status(400).json({error:'Nothing to update'});await supa(`bank_accounts?id=eq.${id}&workspace_id=eq.${workspaceId}`,{method:'PATCH',body:JSON.stringify(patch)});res.status(200).json({ok:true,...patch})}catch(e){res.status(400).json({error:e.message})}}

return module.exports; })();

handlers["aspsps"] = (() => { const module = {exports:{}}; const exports = module.exports;
const {eb,requireBankPermission}=require('../lib/core');module.exports=async(req,res)=>{try{await requireBankPermission(req);const country=String(req.query.country||'BE').toUpperCase(),psu=String(req.query.psu_type||'business');const d=await eb(`/aspsps?country=${encodeURIComponent(country)}&psu_type=${encodeURIComponent(psu)}`);res.status(200).json(d)}catch(e){res.status(401).json({error:e.message})}}

return module.exports; })();

handlers["callback"] = (() => { const module = {exports:{}}; const exports = module.exports;
const {eb,supa,verifyState,workspaceBankAutoEnabled}=require('../lib/core');
function firstIban(d){return bankIdentifiers85.extract(d)}
function accountName(d){return d?.name||d?.product||d?.details||d?.display_name||'Account'}
function safeIban(v){return bankIdentifiers85.iban(v)}
function bestAccountName(fresh,prev){const n=String(fresh||'').trim();return (!n||/^account$/i.test(n)||n.length>90)?(prev||'Account'):n}
function accountUid(x){if(!x||typeof x!=='object')return'';const a=x.account_id,b=x.accountId;return x.uid||(typeof a==='string'?a:a?.uid||a?.id)||(typeof b==='string'?b:b?.uid||b?.id)||x.id||''}
function mergeAccountMeta(session){const all=[];for(const src of [session?.accounts_data,session?.accountsData,session?.accounts]){for(const x of Array.isArray(src)?src:[]){const item=typeof x==='string'?{uid:x}:{...x};const uid=accountUid(item);if(!uid)continue;const prev=all.find(a=>String(accountUid(a))===String(uid));if(prev)Object.assign(prev,item);else all.push(item)}}return all}
function balanceFrom(d){const list=d?.balances||[];const rank={ITAV:1,CLAV:2,ITBD:3,CLBD:4,OPBD:5};const b=[...list].sort((a,z)=>(rank[String(a?.balance_type||'').toUpperCase()]||99)-(rank[String(z?.balance_type||'').toUpperCase()]||99))[0];if(!b)return null;const box=b.balance_amount||b.balanceAmount||b.amount||{};const raw=typeof box==='object'?(box.amount??box.value):box;const n=Number(raw);return Number.isFinite(n)?{amount:n,currency:(typeof box==='object'?(box.currency||box.currency_code):null)||b.currency||null,type:String(b.balance_type||'').toUpperCase()}:null}
module.exports=async(req,res)=>{let base='https://managerent4u.com';try{base=require('../lib/bank-redirect142').urls(req).origin;const code=String(req.query.code||''),st=verifyState(req.query.state);if(st&&req.query.error)throw Error('Bank authorization was cancelled or declined. The saved connection was not replaced.');if(!code||!st)throw new Error('Invalid bank callback');if(!(await workspaceBankAutoEnabled(st.workspaceId)))throw new Error('Bank connections are not enabled for this account');const c=(await supa(`bank_connections?id=eq.${st.id}&workspace_id=eq.${st.workspaceId}&select=*`))?.[0];if(!c)throw new Error('Connection no longer exists');if(!(await workspaceBankAutoEnabled(st.workspaceId,c.owner_id??null)))throw new Error('Banking is not enabled for this owner.');const session=await eb('/sessions',{method:'POST',body:JSON.stringify({code})}),sessionId=session.session_id||session.sessionId;if(!sessionId)throw new Error('Enable Banking did not return a session ID');// Do not replace the saved connection until the bank has returned an authorized session and usable IDs.
let sessionFull=session;
try{
 const fresh=await eb('/sessions/'+encodeURIComponent(sessionId),{timeoutMs:8000});
 sessionFull={...session,...fresh,access:fresh.access||session.access};
 if(!fresh.accounts&&!fresh.accounts_data&&!fresh.accountsData)Object.assign(sessionFull,{accounts:session.accounts,accounts_data:session.accounts_data});
}catch(e){
 if(e.code==='EB_RECONNECT_REQUIRED'||[401,403,404].includes(e.status)||session.status!=='AUTHORIZED')throw Error('Unable to verify bank access. The saved connection was not replaced.');
}
if(sessionFull.status!=='AUTHORIZED')throw Error('The bank did not confirm access. The saved connection was not replaced.');
const granted=sessionFull.access?.valid_until||sessionFull.access?.validUntil;
if(!Number.isFinite(Date.parse(granted))||Date.parse(granted)<=Date.now())throw Error('The bank returned no current consent period. The saved connection was not replaced.');
if(!mergeAccountMeta(sessionFull).length)throw Error('No accessible accounts returned. The saved connection was not replaced.');
const providerType=sessionFull.psu_type,providerName=sessionFull.aspsp?.name,providerCountry=sessionFull.aspsp?.country;
const condition=c.external_session_id?'eq.'+encodeURIComponent(c.external_session_id):'is.null';
await supa('bank_connections?id=eq.'+encodeURIComponent(st.id)+'&workspace_id=eq.'+encodeURIComponent(st.workspaceId)+'&external_session_id='+condition+'&status=eq.'+encodeURIComponent(c.status),{method:'PATCH',body:JSON.stringify({status:'connected',external_session_id:sessionId,consent_expires_at:granted,error_message:null,sync_resume:null,updated_at:new Date().toISOString(),...(['personal','business'].includes(providerType)?{psu_type220:providerType}:{}),...(providerName?{bank_name220:providerName}:{}),...(providerCountry?{country220:providerCountry}:{})})});
await bankSession185.current(supa,{id:st.id,external_session_id:sessionId},st.workspaceId);
const metas=mergeAccountMeta(sessionFull),existing=await supa(`bank_accounts?connection_id=eq.${st.id}&workspace_id=eq.${st.workspaceId}&select=*`),claimedRows=new Set();let discovered=0,newAccounts=0;
for(const meta of metas){const uid=accountUid(meta);if(!uid)continue;discovered++;let details=null,balances=null;try{details=await eb(`/accounts/${encodeURIComponent(uid)}/details`)}catch{}try{balances=await eb(`/accounts/${encodeURIComponent(uid)}/balances`)}catch{}const bal=balanceFrom(balances);const freshName=accountName(details)||accountName(meta),freshIban=safeIban(firstIban(details))||safeIban(firstIban(meta)),prev=bankSession185.match(existing||[],{uid,hashes:[meta?.identification_hash,meta?.identificationHash,...(meta?.identification_hashes||[])].filter(Boolean),iban:freshIban},claimedRows);if(prev)claimedRows.add(String(prev.id));await bankSession185.current(supa,{id:st.id,external_session_id:sessionId},st.workspaceId);const row={workspace_id:st.workspaceId,connection_id:Number(st.id),external_account_id:String(uid),identification_hash:meta?.identification_hash||meta?.identificationHash||prev?.identification_hash||null,bank_name:session.aspsp?.name||c.display_name||prev?.bank_name||'Bank',account_name:bestAccountName(freshName,prev?.account_name),iban:freshIban||safeIban(prev?.iban)||null,currency:bal?.currency||details?.currency||details?.account_currency||prev?.currency||'EUR',active:true};if(bal){row.balance=bal.amount;row.balance_updated_at=new Date().toISOString()}if(prev){await supa(`bank_accounts?id=eq.${prev.id}&workspace_id=eq.${st.workspaceId}`,{method:'PATCH',body:JSON.stringify(row)})}else{newAccounts++;await supa('bank_accounts',{method:'POST',body:JSON.stringify(row)})}}
// Keep previously discovered accounts visible unless the user explicitly removes them.
// Enable Banking can temporarily return a partial account list during refresh/re-consent.
const params=new URLSearchParams({bank:'connected',bank_connection_id:String(st.id),bank_accounts_found:String(discovered),bank_new_accounts:String(newAccounts)});if(c.owner_id)params.set('owner_id',String(c.owner_id));res.writeHead(302,{Location:`${base}/?${params.toString()}`});res.end()}catch(e){res.writeHead(302,{Location:`${base}/?bank_error=${encodeURIComponent(e.message)}`});res.end()}}

return module.exports; })();


handlers["create"] = (() => { const module = {exports:{}}; const exports = module.exports;
const {supa,requireBankPermission,workspaceBankAutoEnabled}=require('../lib/core');
module.exports=async(req,res)=>{try{
  if(req.method!=='POST')return res.status(405).json({error:'POST required'});
  const ctx=await requireBankPermission(req);
  const body=typeof req.body==='string'?JSON.parse(req.body||'{}'):(req.body||{});
  const provider=String(body.provider||'enable_banking').trim().slice(0,80);
  const displayName=String(body.display_name||'Bank').trim().slice(0,160);
  const ownerId=body.owner_id==null||body.owner_id===''?null:Number(body.owner_id);
  if(ownerId!==null){
    if(!Number.isInteger(ownerId)||ownerId<=0)return res.status(400).json({error:'Invalid owner'});
    const owner=(await supa(`owners?id=eq.${ownerId}&workspace_id=eq.${encodeURIComponent(ctx.workspaceId)}&select=id`))?.[0];
    if(!owner)return res.status(403).json({error:'Owner is outside this workspace'});
  }
  if(!(await workspaceBankAutoEnabled(ctx.workspaceId,ownerId)))return res.status(403).json({error:'Banking is not enabled for this owner. Choose an enabled owner.'});
  if(/crelan/i.test(displayName+' '+provider)&&body.separate_profile!==true){
    const scope=ownerId===null?'is.null':'eq.'+ownerId;
    const existing=await supa('bank_connections?workspace_id=eq.'+encodeURIComponent(ctx.workspaceId)+'&owner_id='+scope+'&status=eq.connected&or=(display_name.ilike.*crelan*,provider.ilike.*crelan*,bank_name220.ilike.*crelan*)&select=id&limit=1');
    if(existing?.length)return res.status(409).json({error:'Crelan already linked. Use the existing card to refresh or reconnect both accounts together. Only continue for a different banking profile.'});
  }
  const rows=await supa('bank_connections',{method:'POST',body:JSON.stringify({workspace_id:ctx.workspaceId,provider,display_name:displayName,status:'pending',read_only:true,owner_id:ownerId})});
  const connection=Array.isArray(rows)?rows[0]:rows;
  if(!connection?.id)throw new Error('Could not create bank connection');
  res.status(200).json({ok:true,connection});
}catch(e){res.status(400).json({error:e.message})}}
return module.exports; })();

handlers["remove_account"] = (() => { const module = {exports:{}}; const exports = module.exports;
const {supa,ownedAccount}=require('../lib/core');module.exports=async(req,res)=>{try{if(req.method!=='POST')return res.status(405).json({error:'POST required'});const id=String(req.query.account_id||'');if(!/^\d+$/.test(id))return res.status(400).json({error:'Invalid account'});const {workspaceId}=await ownedAccount(req,id);await supa(`bank_accounts?id=eq.${id}&workspace_id=eq.${workspaceId}`,{method:'DELETE'});res.status(200).json({ok:true})}catch(e){res.status(400).json({error:e.message})}}
return module.exports; })();

handlers["disconnect"] = (() => { const module = {exports:{}}; const exports = module.exports;
const {eb,supa,ownedConnection,requireBankPermission}=require('../lib/core');module.exports=async(req,res)=>{try{await requireBankPermission(req);if(req.method!=='POST')return res.status(405).json({error:'POST required'});const id=String(req.query.connection_id||'');if(!/^\d+$/.test(id))return res.status(400).json({error:'Invalid connection'});const {workspaceId,connection:c}=await ownedConnection(req,id);let providerClosed=false;if(c.external_session_id){try{await eb(`/sessions/${encodeURIComponent(c.external_session_id)}`,{method:'DELETE'});providerClosed=true}catch(e){console.warn(e.message)}}await supa(`bank_accounts?connection_id=eq.${id}&workspace_id=eq.${workspaceId}`,{method:'PATCH',body:JSON.stringify({active:false})});await supa(`bank_connections?id=eq.${id}&workspace_id=eq.${workspaceId}`,{method:'PATCH',body:JSON.stringify({status:'disconnected',updated_at:new Date().toISOString()})});res.status(200).json({ok:true,providerClosed})}catch(e){res.status(400).json({error:e.message})}}

return module.exports; })();

handlers["start"] = (() => { const module = {exports:{}}; const exports = module.exports;
const {eb,ownedConnection,makeState,workspaceBankAutoEnabled,requireBankPermission}=require('../lib/core');module.exports=async(req,res)=>{try{const id=String(req.query.connection_id||''),name=String(req.query.name||'').trim(),country=String(req.query.country||'BE').toUpperCase(),psuType=['personal','business'].includes(String(req.query.psu_type||'personal'))?String(req.query.psu_type||'personal'):'personal';if(!/^\d+$/.test(id)||!name)return res.status(400).json({error:'Invalid bank or connection'});const perm=await requireBankPermission(req);const {workspaceId,connection}=await ownedConnection(req,id);if(!(await workspaceBankAutoEnabled(workspaceId,connection.owner_id??null)))throw new Error('Banking is not enabled for this owner.');if(String(perm.workspaceId)!==String(workspaceId))throw new Error('Bank connection is outside this workspace.');if(req.query.previous_end && Date.parse(req.query.previous_end)!==Date.parse(connection.consent_expires_at))throw Error('The connection has changed. Reload Banking before authorising again.');
let bankMeta=null;for(let attempt=0;attempt<2;attempt++){try{const listing=await eb('/aspsps?country='+encodeURIComponent(country)+'&psu_type='+encodeURIComponent(psuType),{timeoutMs:5000});bankMeta=(listing.aspsps||[]).find(b=>String(b.name).toLowerCase()===name.toLowerCase()&&String(b.country||country).toUpperCase()===country)}catch(e){console.warn('Bank consent metadata unavailable',e.code||'provider error');if(e.status&&e.status<500)break}
 if(Number(bankMeta?.maximum_consent_validity)>0||!/crelan/i.test(name))break;
}
if(/crelan/i.test(name)&&!Number(bankMeta?.maximum_consent_validity))throw Error('Unable to confirm Crelan support for this account type. Check Personal or Business and retry later. No authorization was started.');
const base=require('../lib/bank-redirect142').urls(req).origin;const data=await eb('/auth',{method:'POST',body:JSON.stringify({access:{valid_until:require('../assets/bank-errors195').validUntil(bankMeta),balances:true,transactions:true,...(/crelan/i.test(name)?{transactions_extended_history:req.query.extended==='1'}:{})},aspsp:{name:bankMeta?.name||name,country},state:makeState(id,workspaceId),redirect_url:require('../lib/bank-redirect142').urls(req).callback,psu_type:psuType,language:'nl'})});res.status(200).json({url:data.url})}catch(e){let message=e.message;if(/redirect (?:uri|url) not allowed/i.test(message)){let callback='';try{callback=require('../lib/bank-redirect142').urls(req).callback}catch{}message='Enable Banking rejected the callback address'+(callback?': '+callback:'.')+' Check that this exact URL is registered in the Enable Banking application used by this deployment. In Vercel, BANK_APP_URL should be https://managerent4u.com (without a trailing slash); redeploy after changing it.'}res.status(400).json({error:message})}}

return module.exports; })();

handlers["ignore_transaction"] = (() => { const module = {exports:{}}; const exports = module.exports;
const {supa,requireBankPermission}=require('../lib/core');module.exports=async(req,res)=>{try{if(req.method!=='POST')return res.status(405).json({error:'POST required'});const perm=await requireBankPermission(req),workspaceId=perm.workspaceId,id=Number(req.body?.transaction_id||req.query.transaction_id||0),suggestedTenant=Number(req.body?.suggested_tenant_id||0)||null;if(!id)return res.status(400).json({error:'Invalid transaction'});const row=(await supa(`bank_transactions?id=eq.${id}&workspace_id=eq.${workspaceId}&select=id,matched_tenant_id`))?.[0];if(!row)return res.status(404).json({error:'Bank transaction not found'});await supa(`bank_transactions?id=eq.${id}&workspace_id=eq.${workspaceId}`,{method:'PATCH',body:JSON.stringify({match_status:'ignored',matched_tenant_id:suggestedTenant||row.matched_tenant_id||null,matched_payment_id:null})});return res.status(200).json({ok:true,id});}catch(e){return res.status(400).json({error:e.message})}}
return module.exports; })();

handlers["sync"] = (() => { const module = {exports:{}}; const exports = module.exports;
const {eb,supa,ownedConnection,workspaceBankAutoEnabled,workspaceBankMatchSettings,requireBankPermission}=require('../lib/core');
const SYNC_BUDGET_MS=24000;
const timeLeft=start=>SYNC_BUDGET_MS-(Date.now()-start);
const budgetLow=start=>timeLeft(start)<3500;
const clean=v=>String(v||"").replace(/\s+/g,"").toLowerCase();
const norm=v=>String(v||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
const refDigits=v=>String(v||"").replace(/\D/g,"");
const structuredRef=v=>{const d=refDigits(v);if(d.length<12)return '';for(let i=0;i<=d.length-12;i++){const x=d.slice(i,i+12),base=Number(x.slice(0,10)),check=Number(x.slice(10));if(check===(base%97||97))return x}return d.length===12?d:''};
const arr=v=>Array.isArray(v)?v:(v==null?[]:[v]);
const textOf=v=>arr(v).map(x=>typeof x==='string'?x:(x?.text||x?.value||x?.reference||x?.reference_number||x?.referenceNumber||'')).filter(Boolean).join(' · ');
const accountIban=x=>String(x?.iban||x?.IBAN||x?.identification||x?.account_id?.iban||x?.accountId?.iban||x?.other?.identification||'');
const txAmount=t=>Number(t?.transaction_amount?.amount??t?.transactionAmount?.amount??t?.amount?.amount??t?.amount??0);
const txCurrency=(t,a)=>t?.transaction_amount?.currency||t?.transactionAmount?.currency||t?.amount?.currency||a?.currency||'EUR';
const txIndicator=t=>{const v=String(t?.credit_debit_indicator||t?.creditDebitIndicator||t?.direction||'').toUpperCase();return ['DBIT','DEBIT','D'].includes(v)?'DBIT':['CRDT','CREDIT','C'].includes(v)?'CRDT':v};
function deepValues(obj,keys,depth=0,out=[]){if(depth>5||obj==null)return out;if(Array.isArray(obj)){for(const x of obj)deepValues(x,keys,depth+1,out);return out}if(typeof obj!=='object')return out;for(const [k,v] of Object.entries(obj)){if(keys.includes(k)&&v!=null)out.push(v);if(v&&typeof v==='object')deepValues(v,keys,depth+1,out)}return out}
function firstDeepText(obj,keys){for(const v of deepValues(obj,keys)){if(typeof v==='string'&&v.trim())return v.trim();if(typeof v==='number')return String(v);if(v&&typeof v==='object'){const q=v.name||v.text||v.value||v.identification||v.iban||v.reference;if(q!=null&&String(q).trim())return String(q).trim()}}return''}
const txId=t=>String(t?.transaction_id||t?.transactionId||firstDeepText(t,['transaction_id','transactionId'])||'');
const txEntry=t=>String(t?.entry_reference||t?.entryReference||firstDeepText(t,['entry_reference','entryReference'])||'');
const txDate=t=>{const v=t?.booking_date||t?.bookingDate||t?.booking_date_time||t?.bookingDateTime||t?.transaction_date||t?.transactionDate||firstDeepText(t,['booking_date','bookingDate','booking_date_time','bookingDateTime','transaction_date','transactionDate','date']);return v?String(v).slice(0,10):null};
const txValueDate=t=>{const v=t?.value_date||t?.valueDate||t?.value_date_time||t?.valueDateTime||firstDeepText(t,['value_date','valueDate','value_date_time','valueDateTime']);return v?String(v).slice(0,10):null};
function txReference(t){const direct=[t?.reference_number,t?.referenceNumber,textOf(t?.remittance_information),textOf(t?.remittanceInformation),textOf(t?.remittance_information_unstructured),textOf(t?.remittanceInformationUnstructured),t?.additional_information,t?.additionalInformation,t?.end_to_end_id,t?.endToEndId,t?.bank_transaction_code,t?.note];const deep=deepValues(t,['reference_number','referenceNumber','remittance_information','remittanceInformation','remittance_information_unstructured','remittanceInformationUnstructured','additional_information','additionalInformation','end_to_end_id','endToEndId','entry_reference','entryReference','note']).map(textOf);return [...new Set([...direct,...deep].filter(Boolean).map(String).map(x=>x.trim()).filter(Boolean))].join(' · ')}
function txStatus(t){return String(t?.status||t?.transaction_status||t?.transactionStatus||'BOOK').toUpperCase()}
function partyName(x){return String(x?.name||x?.party_name||x?.partyName||'').trim()}
function transactionIdentity(t){
 const debit=txIndicator(t)==='DBIT';
 const debtor=t?.debtor||t?.debtor_party||t?.debtorParty||{}, creditor=t?.creditor||t?.creditor_party||t?.creditorParty||{};
 const debtorAccount=t?.debtor_account||t?.debtorAccount||t?.debtor_account_id||{}, creditorAccount=t?.creditor_account||t?.creditorAccount||t?.creditor_account_id||{};
 const name=debit?(partyName(creditor)||String(t?.creditor_name||t?.creditorName||'')):(partyName(debtor)||String(t?.debtor_name||t?.debtorName||''));
 const fallbackName=partyName(debtor)||partyName(creditor)||String(t?.debtor_name||t?.debtorName||t?.creditor_name||t?.creditorName||'')||firstDeepText(t,['debtor_name','debtorName','creditor_name','creditorName','counterparty_name','counterpartyName','name']);
 const iban=debit?(accountIban(creditorAccount)||accountIban(creditor)):(accountIban(debtorAccount)||accountIban(debtor));
 const fallbackIban=accountIban(debtorAccount)||accountIban(creditorAccount)||accountIban(debtor)||accountIban(creditor)||firstDeepText(t,['iban','IBAN','identification']);
 return {name:String(name||fallbackName||'').trim(),iban:String(iban||fallbackIban||'').trim(),reference:txReference(t)};
}
async function enrichTransaction(accountUid,t){
 let merged={...t}, ident=transactionIdentity(merged);
 if((!ident.name||!ident.iban||!ident.reference)&&txId(t)){
  try{const d=await eb(`/accounts/${encodeURIComponent(accountUid)}/transactions/${encodeURIComponent(txId(t))}`);const detail=d?.transaction||d;if(detail&&typeof detail==='object')merged={...t,...detail};}catch(e){if(require('../assets/bank-errors195').reconnect(e))throw e;console.warn('transaction details unavailable',e.status)}
 }
 return {raw:merged,...transactionIdentity(merged)};
}
async function fetchTransactionsPage(accountUid,continuation,fromDate){
 const from=fromDate||new Date(Date.now()-30*86400000).toISOString().slice(0,10),base=`/accounts/${encodeURIComponent(accountUid)}/transactions`;
 const suffix=continuation?`&continuation_key=${encodeURIComponent(continuation)}`:'';
 const candidates=[`${base}?date_from=${from}&strategy=default${suffix}`,`${base}?date_from=${from}${suffix}`,`${base}?strategy=default${continuation?`&continuation_key=${encodeURIComponent(continuation)}`:''}`,`${base}${continuation?`?continuation_key=${encodeURIComponent(continuation)}`:''}`];
 let last;for(const path of candidates){try{return await eb(path)}catch(e){last=e;if(require('../assets/bank-errors195').reconnect(e)||![400,422].includes(Number(e.status)))throw e;if(/404:|No account found matching provided id/i.test(String(e.message||'')))throw e;console.warn('transactions fallback',path,e.message)}}throw last||new Error('Could not read bank transactions');
}
function accountUid(x){if(!x||typeof x!=='object')return'';const a=x.account_id,b=x.accountId;return x.uid||(typeof a==='string'?a:a?.uid||a?.id)||(typeof b==='string'?b:b?.uid||b?.id)||x.id||''}
function firstIban(d){return bankIdentifiers85.extract(d)}
function accountName(d){return d?.name||d?.product||d?.details||d?.display_name||d?.displayName||'Account'}
function safeIban2(v){return bankIdentifiers85.iban(v)}
function bestAccountName2(fresh,prev){const n=String(fresh||'').trim();return (!n||/^account$/i.test(n)||n.length>90)?(prev||'Account'):n}
function mergeAccountMeta(session){const all=[];for(const src of [session?.accounts_data,session?.accountsData,session?.accounts])for(const x of Array.isArray(src)?src:[]){const item=typeof x==='string'?{uid:x}:{...x};const uid=accountUid(item);if(!uid)continue;const prev=all.find(a=>String(accountUid(a))===String(uid));if(prev)Object.assign(prev,item);else all.push(item)}return all}
function balanceFrom(d){const list=d?.balances||[];const rank={ITAV:1,CLAV:2,ITBD:3,CLBD:4,OPBD:5};const parsed=[...list].map(b=>{const box=b.balance_amount||b.balanceAmount||b.amount||{},raw=typeof box==='object'?(box.amount??box.value):box,n=Number(raw),type=String(b.balance_type||b.balanceType||'').toUpperCase(),at=b.last_change_date_time||b.lastChangeDateTime||b.reference_date||b.referenceDate||null,ts=Date.parse(at||'')||0;return{b,box,n,type,at,ts}}).filter(x=>Number.isFinite(x.n)).sort((x,y)=>(y.ts-x.ts)||((rank[x.type]||99)-(rank[y.type]||99)));if(!parsed.length)return null;let p=parsed[0],same=parsed.filter(x=>x.ts===p.ts),av=same.find(x=>['ITAV','CLAV'].includes(x.type)),bk=same.find(x=>['ITBD','CLBD'].includes(x.type));if(av&&!(av.n===0&&bk&&Math.abs(bk.n)>0))p=av;else if(bk&&p.n===0&&Math.abs(bk.n)>0)p=bk;return{amount:p.n,currency:(typeof p.box==='object'?(p.box.currency||p.box.currency_code):null)||p.b.currency||'EUR',at:p.at,type:p.type}}
async function refreshAuthorizedAccounts(c,workspaceId,started=Date.now()){
 let session=await require('../lib/bank-session-read202').read(eb,c.external_session_id,{started});if(/^Bank authorization has expired or was withdrawn/.test(c.error_message||'')&&!session?.status)throw Error('Bank session status is not available. Check again later.');
 bankSession185.accounts(session);await bankSession185.current(supa,c,workspaceId);const verifiedExpiry=session.access?.valid_until||session.access?.validUntil;if(verifiedExpiry&&Number.isFinite(Date.parse(verifiedExpiry))&&(Date.parse(verifiedExpiry)!==Date.parse(c.consent_expires_at)||session.psu_type&&session.psu_type!==c.psu_type220))await supa(bankSession185.guard(c,workspaceId),{method:'PATCH',body:JSON.stringify({consent_expires_at:verifiedExpiry,...(['personal','business'].includes(session.psu_type)?{psu_type220:session.psu_type}:{}),...(session.aspsp?.name?{bank_name220:session.aspsp.name,country220:session.aspsp.country}: {})})});
 const existing=await supa(`bank_accounts?workspace_id=eq.${workspaceId}&connection_id=eq.${c.id}&select=*`);
 const metas=mergeAccountMeta(session),seen=new Set(),claimedRows=new Set();if(!metas.length)throw Error('The current bank session returned no readable account identifiers. Saved accounts were kept; check again later.');
 for(const meta of metas){const uid=accountUid(meta);if(!uid)continue;seen.add(String(uid));let prev=(existing||[]).find(a=>String(a.external_account_id)===String(uid)),details=null;
 if(!prev||!safeIban2(prev.iban)||!prev.account_name)try{details=await eb(`/accounts/${encodeURIComponent(uid)}/details`,{timeoutMs:5000})}catch(e){if(require('../assets/bank-errors195').reconnect(e))throw e}
 const freshName=accountName(details)||accountName(meta),freshIban=safeIban2(firstIban(details))||safeIban2(firstIban(meta)),hash=meta?.identification_hash||meta?.identificationHash;
 // Reuse one unambiguous account row so saved transactions keep their existing account link.
 if(!prev)prev=bankSession185.match(existing||[],{uid,hashes:[hash,...(meta?.identification_hashes||[])].filter(Boolean),iban:freshIban},claimedRows);
 await bankSession185.current(supa,c,workspaceId);
 const row={workspace_id:workspaceId,connection_id:Number(c.id),external_account_id:String(uid),identification_hash:hash||prev?.identification_hash||null,bank_name:session?.aspsp?.name||c.display_name||prev?.bank_name||'Bank',account_name:bestAccountName2(freshName,prev?.account_name),iban:freshIban||safeIban2(prev?.iban)||null,currency:details?.currency||details?.account_currency||prev?.currency||'EUR',active:true};
 if(prev){claimedRows.add(String(prev.id));await supa(`bank_accounts?id=eq.${prev.id}&workspace_id=eq.${workspaceId}`,{method:'PATCH',body:JSON.stringify(row)})}else await supa('bank_accounts',{method:'POST',body:JSON.stringify(row)})}
 const current=await supa(`bank_accounts?workspace_id=eq.${workspaceId}&connection_id=eq.${c.id}&active=eq.true&select=*`);
 // A provider may return a partial list. Preserve every saved row; only read UIDs confirmed in this session response.
 return (current||[]).filter(a=>seen.has(String(a.external_account_id)));
}
async function suggestionFor(tx,workspaceId,cache={}){
 if(Number(tx.amount||0)<=0)return null;
 const tenants=cache.tenants??=await supa(`tenants?workspace_id=eq.${workspaceId}&active=eq.true&select=id,name,iban,payment_reference`);
 const history=cache.history??=await supa(`bank_transactions?workspace_id=eq.${workspaceId}&amount=gt.0&or=(match_status.eq.matched,match_status.eq.ignored)&select=id,match_status,matched_tenant_id,counterparty_name,counterparty_iban,remittance_information`);
 const txText=[tx.counterparty_name,tx.counterparty_iban,tx.remittance_information].filter(Boolean).join(' '),text=norm(txText),iban=clean(tx.counterparty_iban),txStructured=structuredRef(tx.remittance_information),txName=norm(tx.counterparty_name);let matches=[];
 function learnedFor(tenantId){let positive=0,negative=0;for(const h of history||[]){if(String(h.matched_tenant_id||'')!==String(tenantId))continue;let sim=0;const hi=clean(h.counterparty_iban),hn=norm(h.counterparty_name),hr=structuredRef(h.remittance_information);if(iban&&hi&&iban===hi)sim+=10;if(txName&&hn&&txName===hn)sim+=6;if(txStructured&&hr&&txStructured===hr)sim+=12;if(sim<6)continue;if(h.match_status==='matched')positive=Math.max(positive,sim);if(h.match_status==='ignored')negative=Math.max(negative,sim)}return{positive,negative}}
 for(const t of tenants||[]){let score=0;const reasons=[];const ref=norm(t.payment_reference),tenantStructured=structuredRef(t.payment_reference),ti=clean(t.iban),name=norm(t.name);const refMatched=Boolean((tenantStructured&&txStructured&&tenantStructured===txStructured)||(ref&&text.includes(ref)));if(refMatched){score+=30;reasons.push('reference')}if(ti&&iban&&ti===iban){score+=14;reasons.push('iban')}if(name&&text.includes(name)){score+=7;reasons.push('name')}
  const learned=learnedFor(t.id);if(learned.positive){score+=Math.min(16,learned.positive);reasons.push('learned')}if(learned.negative&&!refMatched){score-=Math.min(24,learned.negative+8);reasons.push('ignored before')}
  const ps=await supa(`payments?workspace_id=eq.${workspaceId}&tenant_id=eq.${t.id}&select=*&order=year.asc,month.asc`),open=[];for(const p of ps||[]){const es=await supa(`payment_entries?workspace_id=eq.${workspaceId}&payment_id=eq.${p.id}&select=amount`),paid=(es||[]).reduce((a,x)=>a+Number(x.amount||0),0),due=Math.max(0,Number(p.expected_amount||0)-paid);if(due>.005)open.push({p,due})}if(!open.length)continue;const exact=open.find(x=>Math.abs(Number(tx.amount)-x.due)<.01),chosen=exact||open[0],candidateReasons=[...reasons];let candidateScore=score;if(exact){candidateScore+=6;candidateReasons.push('amount')}if(candidateScore>0&&(refMatched||candidateReasons.includes('iban')||candidateReasons.includes('name')||candidateReasons.includes('learned')))matches.push({t,p:chosen.p,score:candidateScore,reasons:candidateReasons.filter(x=>x!=='ignored before'),due:chosen.due,amount_mismatch:!exact});
 }
 matches.sort((a,b)=>b.score-a.score);const b=matches[0],second=matches[1];if(!b||b.score<6)return null;if(second&&b.score-second.score<5&&!b.reasons.includes('reference')&&!b.reasons.includes('iban')&&!b.reasons.includes('learned'))return null;return b;
}
async function autoPost(tx,workspaceId,cache){const b=await suggestionFor(tx,workspaceId,cache);if(!b)return{posted:false,suggested:false};const keepForReview=async()=>{await supa(`bank_transactions?id=eq.${tx.id}&workspace_id=eq.${workspaceId}`,{method:'PATCH',body:JSON.stringify({match_status:'suggested',matched_tenant_id:b.t.id,matched_payment_id:b.p.id})});return{posted:false,suggested:true}};if(txStatus(tx.raw)!=='BOOK')return keepForReview();const allocationNow=new Date();if(Number(b.p.year)*12+Number(b.p.month)<allocationNow.getUTCFullYear()*12+allocationNow.getUTCMonth()+1)return keepForReview();const allocationKey=allocationNow.getUTCFullYear()*12+allocationNow.getUTCMonth()+1;const allocationAccounts=await supa(`payments?workspace_id=eq.${workspaceId}&tenant_id=eq.${b.t.id}&select=*`);for(const ap of allocationAccounts||[]){if(Number(ap.year)*12+Number(ap.month)>=allocationKey)continue;const aes=await supa(`payment_entries?workspace_id=eq.${workspaceId}&payment_id=eq.${ap.id}&select=amount`);if(Number(ap.expected_amount||0)-(aes||[]).reduce((n,e)=>n+Number(e.amount||0),0)>.005)return keepForReview();}const settings=await workspaceBankMatchSettings(workspaceId);if(settings.mode==='review_only'||!b.reasons.includes('amount'))return keepForReview();if(settings.mode==='strict'){if(!['reference','iban','name','amount'].every(r=>b.reasons.includes(r)))return keepForReview()}else if(!b.reasons.includes('reference'))return keepForReview();const ownerReceipts=await supa(`payment_entries?workspace_id=eq.${workspaceId}&payment_id=eq.${b.p.id}&method=eq.owner_confirmation&select=id,method`);if((ownerReceipts||[]).some(e=>e.method==='owner_confirmation'))return keepForReview();const savedEntries=await supa('payment_entries',{method:'POST',body:JSON.stringify({workspace_id:workspaceId,payment_id:b.p.id,amount:Number(tx.amount),payment_date:tx.booking_date||new Date().toISOString().slice(0,10),method:'bank',reference:tx.remittance_information||tx.external_transaction_id||'',notes:`Bank transaction #${tx.id} · Auto-matched bank payment · ${b.reasons.join(', ')}`})});const entries=await supa(`payment_entries?workspace_id=eq.${workspaceId}&payment_id=eq.${b.p.id}&select=amount`),paid=(entries||[]).reduce((a,x)=>a+Number(x.amount||0),0),due=Number(b.p.expected_amount||0);await supa(`payments?id=eq.${b.p.id}&workspace_id=eq.${workspaceId}`,{method:'PATCH',body:JSON.stringify({paid_amount:paid,status:paid>=due-.005?'paid':paid>0?'partial':'pending'})});await supa(`bank_transactions?id=eq.${tx.id}&workspace_id=eq.${workspaceId}`,{method:'PATCH',body:JSON.stringify({match_status:'matched',matched_tenant_id:b.t.id,matched_payment_id:b.p.id,matched_at:new Date().toISOString()})});try{await require('../lib/statements').queueThanks(workspaceId,savedEntries)}catch(e){console.warn('Payment thank-you queue',e.message)}return{posted:true,suggested:true}}
async function syncConnection(c,workspaceId,scheduled=false){
 const claimed=await supa('rpc/mr4u_bank_claim77',{method:'POST',body:JSON.stringify({p_workspace:workspaceId,p_connection:c.id})});if(!claimed?.[0])return {partial:true,busy:true};c=claimed[0];try{
 if(scheduled&&!require('../lib/bank-schedule114').due({...c,bank_sync_lease_until:null}))return {skipped:true};
 const started=Date.now();
 if(!c?.external_session_id)throw new Error(`Bank connection ${c?.display_name||c?.id||''} is not authorized`);
 const accts=(await refreshAuthorizedAccounts(c,workspaceId,started)).filter(a=>a.selected!==false).sort((a,b)=>String(a.id).localeCompare(String(b.id)));const resume=c.sync_resume?.session===c.external_session_id?c.sync_resume:null;let nextResume=null;const syncFrom=resume?.sync_from||(()=>{const d=c.last_sync_at?new Date(c.last_sync_at):new Date();d.setDate(d.getDate()-(c.last_sync_at?7:30));return d.toISOString().slice(0,10)})();let checked=0,newImported=0,autoMatched=0,suggested=0,staleAccounts=0,pendingImported=0,detailsEnriched=0,accountsRead=0,accountErrors=[],partial=false;
 for(let ai=0;ai<accts.length;ai++){const a=accts[ai];if(resume?.account_id&&accts.some(x=>String(x.id)===String(resume.account_id))&&String(a.id)!==String(resume.account_id)&&ai<accts.findIndex(x=>String(x.id)===String(resume.account_id)))continue;const sameResume=resume&&String(resume.account_id)===String(a.id),doneIds=new Set(sameResume?resume.processed||[]:[]);let pageKey=sameResume?resume.continuation||null:null;const checkpoint=()=>{nextResume={version:1,session:c.external_session_id,sync_from:syncFrom,account_id:a.id,continuation:pageKey,processed:[...doneIds]}};
  if(!a.external_account_id)continue;
  if(budgetLow(started)){partial=true;checkpoint();break}
  let stale=false,apiBalance=null;
  try{const b=await eb(`/accounts/${encodeURIComponent(a.external_account_id)}/balances`,{timeoutMs:7000});apiBalance=balanceFrom(b);if(apiBalance)await supa(`bank_accounts?id=eq.${a.id}&workspace_id=eq.${workspaceId}`,{method:'PATCH',body:JSON.stringify({balance:apiBalance.amount,currency:apiBalance.currency,balance_updated_at:new Date().toISOString()})})}
  catch(e){if(require('../assets/bank-errors195').reconnect(e)){
    throw Error('Bank session ended during balances. '+e.message);
  }if(/Enable Banking 404:|No account found matching provided id/i.test(String(e.message||''))){stale=true;staleAccounts++;accountErrors.push({account_id:a.id,account_name:a.account_name||a.iban||String(a.id),error:'Temporarily unavailable from bank provider; cached account kept visible.'})}else{accountErrors.push({account_id:a.id,account_name:a.account_name||a.iban||String(a.id),error:e.message});console.error('balance',e.message)}}
  if(stale)continue;
  if(budgetLow(started)){partial=true;checkpoint();break}
  // Load only when a page has transactions. Keep stable-ID matching across changes of booking date.
  let byExt=null,ensureDays;
  const canonicalImportRef=v=>{let x=String(v||'').toLowerCase();x=x.split(/\b(?:instantoverschr(?:ijving)?|uw overschrijving|overschrijving in uw voordeel|betaling bancontact)\b/i)[0];return norm(x)};
  const importFingerprint=x=>{const ref=canonicalImportRef(x?.remittance_information||''),name=norm(x?.counterparty_name||''),iban=clean(x?.counterparty_iban||'');if(!ref&&!name&&!iban)return'';return [String(x?.booking_date||'').slice(0,10),Number(x?.amount||0).toFixed(2),ref||`${name}:${iban}`,name,iban].join('|')};
  // Semantic fingerprints are workspace-wide so reconnecting the same physical account does not import
  // the same bank transaction again under a new local bank_account_id. One real transaction stays one row.
  const byFingerprint=new Map(),loadedDays=new Set();let continuation=pageKey,loops=0,latestTxBalance=null;
  try{
   do{
    if(budgetLow(started)){partial=true;checkpoint();break}
    const d=await fetchTransactionsPage(a.external_account_id,continuation,syncFrom);if(loops===0)accountsRead++;
    if(d.transactions?.length){
     const load=async(filter,fields,visit)=>{
      let cursor='';
      for(;;){
       const rows=await supa('bank_transactions?workspace_id=eq.'+encodeURIComponent(workspaceId)+'&'+filter+cursor+'&select='+fields+'&order=id.asc&limit=250');
       for(const row of rows||[])visit(row);
       if(!rows?.length||rows.length<250)break;
       const next='&id=gt.'+encodeURIComponent(rows.at(-1).id);
       if(next===cursor||budgetLow(started))throw Error('Transaction comparison incomplete. Retry this check.');
       cursor=next;
      }
     };
     if(!byExt){
      byExt=new Map();
      await load('bank_account_id=eq.'+a.id,'id,bank_account_id,external_transaction_id',x=>byExt.set(String(x.external_transaction_id),x));
     }
     ensureDays=async batch=>{
     const days=[...new Set(batch.map(txDate).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&!loadedDays.has(x)))];
     const remember=x=>{const key=importFingerprint(x);if(key)byFingerprint.set(key,x)};
     const fields='id,bank_account_id,external_transaction_id,booking_date,amount,counterparty_name,counterparty_iban,remittance_information';
     while(days.length){
      const group=days.splice(0,60);
      await load('booking_date=in.('+group.join(',')+')',fields,remember);
      group.forEach(day=>loadedDays.add(day));
     }
     if(batch.some(x=>!txDate(x))&&!loadedDays.has(null)){
      await load('booking_date=is.null',fields,remember);loadedDays.add(null);
     }
     };
     await ensureDays(d.transactions);
    }
    let pageComplete=true;for(const listed of d.transactions||[]){const pageId=String(txEntry(listed)||txId(listed)||require('crypto').createHash('sha256').update(JSON.stringify(listed)).digest('hex'));if(doneIds.has(pageId))continue;
     if(budgetLow(started)){partial=true;pageComplete=false;checkpoint();break}
     checked++;const status=txStatus(listed);if(status==='CNCL'||status==='RJCT'){doneIds.add(pageId);continue;}
     // Transaction detail calls are useful but expensive. Only enrich while there is enough serverless time left.
     let enriched={raw:listed,...transactionIdentity(listed)};
     const ident=transactionIdentity(listed);
     if((!ident.name||!ident.iban||!ident.reference)&&timeLeft(started)>9000){enriched=await enrichTransaction(a.external_account_id,listed);if((enriched.name||enriched.iban||enriched.reference))detailsEnriched++}
     if(txDate(enriched.raw)!==txDate(listed))await ensureDays([enriched.raw]);
     const t=enriched.raw,isDebit=txIndicator(t)==='DBIT',amount=txAmount(t)*(isDebit?-1:1),legacy=txEntry(t)||txId(t)||`${txDate(t)||txValueDate(t)||'undated'}-${amount}-${enriched.reference||enriched.name||''}`,stable=`${a.external_account_id}:${legacy}`,candidatePayload={booking_date:txDate(t),amount,counterparty_name:enriched.name||null,counterparty_iban:enriched.iban||null,remittance_information:enriched.reference||null},fp=importFingerprint(candidatePayload),existing=byExt.get(stable)||byExt.get(legacy)||(fp?byFingerprint.get(fp):null),ext=existing?String(existing.external_transaction_id):stable,payload={workspace_id:workspaceId,bank_account_id:a.id,external_transaction_id:ext,bank_name:a.bank_name,booking_date:txDate(t),value_date:txValueDate(t),amount,currency:txCurrency(t,a),counterparty_name:enriched.name||null,counterparty_iban:enriched.iban||null,remittance_information:enriched.reference||null,raw:t};
     if(existing){
      // If this match came from the semantic workspace fingerprint and belongs to another local
      // bank_account_id, it is the already-imported copy of the same real transaction. Keep that
      // original row untouched and simply skip creating another copy.
      if(String(existing.bank_account_id||'')!==String(a.id)&&!byExt.has(stable)&&!byExt.has(legacy)){const finalFp=importFingerprint(existing);if(finalFp)byFingerprint.set(finalFp,existing);doneIds.add(pageId);continue}
      const prior=(await supa(`bank_transactions?id=eq.${existing.id}&workspace_id=eq.${workspaceId}&select=booking_date,value_date,counterparty_name,counterparty_iban,remittance_information`))?.[0]||{};for(const k of ['booking_date','value_date','counterparty_name','counterparty_iban','remittance_information'])if(!payload[k]&&prior[k])payload[k]=prior[k];await supa(`bank_transactions?id=eq.${existing.id}&workspace_id=eq.${workspaceId}`,{method:'PATCH',body:JSON.stringify(payload),prefer:'return=minimal'});const finalFp=importFingerprint(payload);if(finalFp)byFingerprint.set(finalFp,{...existing,...payload})}else{payload.match_status='unmatched';const created=await supa('bank_transactions',{method:'POST',body:JSON.stringify(payload)});if(!created?.length){doneIds.add(pageId);continue}const saved=created[0];byExt.set(ext,saved);const finalFp=importFingerprint(saved);if(finalFp)byFingerprint.set(finalFp,saved);newImported++;if(status==='PDNG'||status==='HOLD')pendingImported++}
     doneIds.add(pageId);const bat=t?.balance_after_transaction||t?.balanceAfterTransaction;if(bat?.amount!=null){const when=txDate(t);if(!latestTxBalance||when>latestTxBalance.when)latestTxBalance={when,amount:Number(bat.amount),currency:bat.currency||a.currency||'EUR'}}
    }
    if(pageComplete){continuation=d.continuation_key||d.continuationKey||null;pageKey=continuation;doneIds.clear();if(continuation){checkpoint()}}else{continuation=pageKey;break}loops++;
   }while(continuation&&loops<6);if(continuation){partial=true;checkpoint()}else if(!partial){nextResume=null}
  }catch(e){if(require('../assets/bank-errors195').reconnect(e)){
    throw Error('Bank session ended during transactions. '+e.message);
  }if(/Enable Banking 404:|No account found matching provided id/i.test(String(e.message||''))){staleAccounts++;accountErrors.push({account_id:a.id,account_name:a.account_name||a.iban||String(a.id),error:'Temporarily unavailable from bank provider; cached account kept visible.'});continue}accountErrors.push({account_id:a.id,account_name:a.account_name||a.iban||String(a.id),error:e.message});console.error('transactions',a.id,e.message);continue}
  if(latestTxBalance){const apiDay=String(apiBalance?.at||'').slice(0,10),txDay=String(latestTxBalance.when||'').slice(0,10),txIsFresher=!apiBalance||!apiDay||txDay>=apiDay,fixesZero=apiBalance&&Number(apiBalance.amount)===0&&Math.abs(Number(latestTxBalance.amount||0))>0;if(txIsFresher||fixesZero)await supa(`bank_accounts?id=eq.${a.id}&workspace_id=eq.${workspaceId}`,{method:'PATCH',body:JSON.stringify({balance:latestTxBalance.amount,currency:latestTxBalance.currency,balance_updated_at:new Date().toISOString()})})}
  if(partial)break;
 }
 // Matching can be expensive. Process a bounded queue and leave the remainder for the next automatic/manual run.
 if(!budgetLow(started)){
  const activeIds=(await supa(`bank_accounts?workspace_id=eq.${workspaceId}&connection_id=eq.${c.id}&active=eq.true&select=id`))||[],fresh=await supa(`bank_transactions?workspace_id=eq.${workspaceId}&bank_account_id=in.(${activeIds.map(x=>x.id).join(',')||0})&or=(match_status.is.null,match_status.eq.unmatched,match_status.eq.suggested)&amount=gt.0&select=*&limit=20`);
  const matchCache={};for(const tx of fresh||[]){if(budgetLow(started)){partial=true;break}try{const r=await autoPost(tx,workspaceId,matchCache);if(r.posted){delete matchCache.history;autoMatched++;}else if(r.suggested)suggested++}catch(e){console.error('auto-match',tx.id,e.message)}}
 }
 const uniqueErrors=[...new Map(accountErrors.map(x=>[String(x.account_id),x])).values()],needsReconnect=uniqueErrors.some(x=>require('../assets/bank-errors195').reconnect(x.error||''));
 const syncError=uniqueErrors.length?`${uniqueErrors.length} bank account${uniqueErrors.length===1?'':'s'} could not be fully read. ${needsReconnect?'Reconnect the bank.':'The saved bank data was kept; try again later if this continues.'} `+uniqueErrors.slice(0,3).map(x=>String(x.account_name||'Account')+': '+String(x.error||'Unknown provider error').replace(/[\r\n]+/g,' ').slice(0,300)).join(' · '):(partial?'Bank check completed partially and will continue on the next check.':null);

 await supa(bankSession185.guard(c,workspaceId),{method:'PATCH',body:JSON.stringify({...(!partial&&!accountErrors.length?{last_sync_at:new Date().toISOString()}:{}),sync_resume:nextResume,status:'connected',error_message:syncError,updated_at:new Date().toISOString()})});
 return{checked,newImported,imported:newImported,autoMatched,suggested,pendingImported,staleAccounts,accountsChecked:(accts||[]).length,accountsRead,detailsEnriched,accountErrors,partial,durationMs:Date.now()-started};
 }finally{await supa(`bank_connections?id=eq.${c.id}&workspace_id=eq.${workspaceId}&bank_sync_lease_token=eq.${c.bank_sync_lease_token}`,{method:'PATCH',body:JSON.stringify({bank_sync_lease_until:null,bank_sync_lease_token:null})}).catch(()=>{})}
}
module.exports=async(req,res)=>{try{const cron=String(req.query.cron||"")==="1";if(req.method!=="POST"&&!(cron&&req.method==="GET"))return res.status(405).json({error:"POST required"});let workspaceId=null,connections=[];if(cron){const secret=String(process.env.CRON_SECRET||"");const auth=String(req.headers.authorization||"");if(!secret||auth!==`Bearer ${secret}`)return res.status(401).json({error:"Cron authorization required"});const target=String(req.query.connection_id||'');if(target&&!/^\d+$/.test(target))return res.status(400).json({error:'Invalid connection'});connections=(await supa(`bank_connections?${target?'id=eq.'+target+'&':''}status=eq.connected&select=*`))||[]}else{const perm=await requireBankPermission(req);workspaceId=perm.workspaceId;const id=String(req.query.connection_id||"");if(req.query.all==='1'||id==='all'||!id){connections=(await supa(`bank_connections?workspace_id=eq.${workspaceId}&status=eq.connected&select=*`))||[]}else{if(!/^\d+$/.test(id))return res.status(400).json({error:'Invalid connection'});const owned=await ownedConnection(req,id);if(String(owned.workspaceId)!==String(workspaceId))throw new Error('Bank connection is outside this workspace.');connections=[owned.connection]}}
 const enabled141=[];for(const connection of connections){if(await workspaceBankAutoEnabled(connection.workspace_id||workspaceId,connection.owner_id??null))enabled141.push(connection);else if(!cron&&req.query.connection_id&&req.query.connection_id!=='all')throw new Error('Banking is not enabled for this owner.');}connections=enabled141;
 // Every automatic entry point shares the same slots, permissions and pause setting.
 if(cron){const target=String(req.query.connection_id||'');if(target&&!/^\d+$/.test(target))return res.status(400).json({error:'Invalid connection'});const due=[];for(const c of connections){if(target&&String(c.id)!==target)continue;if(!require('../lib/bank-schedule114').due(c))continue;if(!(await workspaceBankAutoEnabled(c.workspace_id,c.owner_id??null)))continue;const settings=await workspaceBankMatchSettings(c.workspace_id);if(settings.auto_sync===false)continue;due.push(c)}connections=due;}

 if(!connections.length)return res.status(200).json({ok:true,checked:0,newImported:0,imported:0,autoMatched:0,suggested:0,pendingImported:0,staleAccounts:0,accountsChecked:0,connectionsChecked:0});let totals={checked:0,newImported:0,imported:0,autoMatched:0,suggested:0,pendingImported:0,staleAccounts:0,accountsChecked:0,detailsEnriched:0,connectionsChecked:0,partial:false,remainingConnections:Math.max(0,connections.length-1),connectionErrors:[]};connections=connections.sort((a,b)=>String(a.updated_at||'').localeCompare(String(b.updated_at||''))).slice(0,1);for(const c of connections){const wid=cron?c.workspace_id:workspaceId;if(!wid)continue;try{const r=await syncConnection(c,wid,cron);if(r.skipped)continue;if(r.accountErrors?.length)totals.connectionErrors.push({id:c.id,error:r.accountErrors[0].error});for(const k of ['checked','newImported','imported','autoMatched','suggested','pendingImported','staleAccounts','accountsChecked','detailsEnriched'])totals[k]+=Number(r[k]||0);totals.connectionsChecked++;totals.partial=totals.partial||r.partial}catch(e){totals.connectionErrors.push({id:c.id,name:c.display_name||c.provider||'Bank',error:e.message});await supa(bankSession185.guard(c,wid),{method:'PATCH',body:JSON.stringify({error_message:`${e.message} · last attempt ${new Date().toISOString()}`,updated_at:new Date().toISOString()})}).catch(()=>{})}}
 res.status(totals.connectionsChecked||!totals.connectionErrors.length?200:500).json({ok:totals.connectionsChecked>0||!totals.connectionErrors.length,...totals});}catch(e){res.status(500).json({error:e.message})}};

return module.exports; })();

module.exports = async (req,res) => {
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');
  if(req.method==='OPTIONS') return res.status(204).end();
  const action = String(req.query.action || '').trim();
  const h = handlers[action];
  if(!h) return res.status(404).json({error:'Unknown bank action'});
  return h(req,res);
};
