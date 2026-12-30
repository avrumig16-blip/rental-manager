'use strict';
const {supa}=require('./core'),statements=require('./statements'),enc=encodeURIComponent;
async function bankFor(wid,t){const q='workspace_id=eq.'+enc(wid),links=await supa('tenant_units?'+q+'&tenant_id=eq.'+enc(t.id)+'&select=unit_id'),ids=[...new Set([t.unit_id,...links.map(x=>x.unit_id)].filter(Boolean).map(String))];if(!ids.length)return null;const units=await supa('units?'+q+'&id=in.('+ids.map(enc).join(',')+')&select=building_id'),bids=[...new Set(units.map(u=>u.building_id).filter(Boolean).map(String))];if(!bids.length)return null;const buildings=await supa('buildings?'+q+'&id=in.('+bids.map(enc).join(',')+')&select=owner_id'),owners=[...new Set(buildings.map(b=>b.owner_id).filter(Boolean).map(String))];if(owners.length!==1)return null;const accounts=await supa('owner_bank_accounts?'+q+'&owner_id=eq.'+enc(owners[0])+'&select=*'),defaults=accounts.filter(a=>a.is_default),account=t.owner_bank_account_id?accounts.find(a=>String(a.id)===String(t.owner_bank_account_id)):defaults.length===1?defaults[0]:accounts.length===1?accounts[0]:null;if(!account?.iban)return null;const owner=(await supa('owners?'+q+'&id=eq.'+enc(owners[0])+'&select=name'))?.[0];return {...account,iban:String(account.iban).toUpperCase(),owner_name:owner?.name||''}}
async function prepare(m,tenant,body,guard){
 if(!guard)throw Error('Reopen this rent reminder to review the latest balance and statement.');
 return require('./rent239').verify(m.workspace_id,tenant.id,{to:m.to_recipients,cc:m.cc_recipients||[]},guard,true);
}
module.exports={prepare,bankFor};
