'use strict';
// Provider account UIDs belong to one authorization; local account IDs belong to the ledger.
function accounts(session){const status=String(session?.status||'').toUpperCase();if(status&&status!=='AUTHORIZED'){
 const reasons={EXPIRED:'expired',CANCELLED:'was cancelled',CLOSED:'was closed',INVALID:'failed',REVOKED:'was revoked'};
 if(Object.hasOwn(reasons,status)){
  const e=Error('Enable Banking ['+status+'] · Bank authorization '+reasons[status]+'. Reconnect this bank.');
  e.code='EB_RECONNECT_REQUIRED';throw e
 }
 throw Error('Bank authorization is not ready. Try the check again later.');
}const list=[session?.accounts_data,session?.accountsData,session?.accounts].filter(Array.isArray).flat();if(!list.length)throw Error('The current bank session returned no accessible accounts. Saved accounts were kept; check again later.');return list}
function match(rows,{uid,hashes=[],iban},claimed=new Set()){const exact=rows.find(a=>String(a.external_account_id)===String(uid)&&!claimed.has(String(a.id)));if(exact)return exact;const ids=require('../assets/bank-identifiers85'),matches=rows.filter(a=>!claimed.has(String(a.id))&&((a.identification_hash&&hashes.includes(a.identification_hash))||(iban&&ids.iban(a.iban)===ids.iban(iban))));return matches.length===1?matches[0]:null}
function guard(c,wid){return 'bank_connections?id=eq.'+encodeURIComponent(c.id)+'&workspace_id=eq.'+encodeURIComponent(wid)+'&external_session_id=eq.'+encodeURIComponent(c.external_session_id)}
async function current(supa,c,wid){const rows=await supa(guard(c,wid)+'&select=id');if(!rows?.length)throw Error('Bank authorization changed while checking. Refresh to use the current connection.');}
module.exports={accounts,match,guard,current};
