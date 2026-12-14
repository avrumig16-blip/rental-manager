'use strict';
// The authenticated server supplies workspace_id before any capacity trigger runs.
const postal=require('../assets/address-model'),enc=encodeURIComponent;
async function save({workspace,body,access,supa}){
 if(!body.expected_workspace_id||String(body.expected_workspace_id)!==String(workspace))throw Error('The active workspace changed. Close this form and choose your workspace again.');
 const p=body.payload||{},id=body.building_id==null?null:String(body.building_id),q='workspace_id=eq.'+enc(workspace),limited=access.scope==='buildings',allowed=new Set((access.building_ids||[]).map(String));
 if(id&&!/^[1-9]\d*$/.test(id))throw Error('Choose a valid property.');
 if(limited&&(!id||!allowed.has(id)))throw Error('Your access cannot add a property or edit a property outside your assigned buildings.');
 let old=null;if(id){old=(await supa('buildings?'+q+'&id=eq.'+enc(id)+'&select=id,owner_id'))?.[0];if(!old)throw Error('Property not found in this workspace.');}
 const owner=p.owner_id==null||p.owner_id===''?null:String(p.owner_id);
 if(owner&&!/^[1-9]\d*$/.test(owner))throw Error('Choose a valid owner.');
 if(limited&&String(old.owner_id??'')!==String(owner??''))throw Error('Only a whole-workspace editor can change the property owner.');
 if(owner&&!(await supa('owners?'+q+'&id=eq.'+enc(owner)+'&select=id'))?.length)throw Error('The selected owner is not available in this workspace.');
 const address=postal.read(p),payload={workspace_id:workspace,owner_id:owner,name:String(p.name||'').trim().slice(0,200),postal_address:address,address:postal.format({postal_address:address})};
 if(!payload.name&&!payload.address)throw Error('Enter a property name or address.');
 const rows=await supa(id?'buildings?'+q+'&id=eq.'+enc(id):'buildings',{method:id?'PATCH':'POST',prefer:'return=representation',body:JSON.stringify(payload)});
 if(!rows?.[0]?.id)throw Error('The server did not confirm the property save. Check the property list before trying again.');
 return {ok:true,building:rows[0]};
}
module.exports={save};
