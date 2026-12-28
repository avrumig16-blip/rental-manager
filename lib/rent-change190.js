'use strict';
const crypto=require('crypto'),core=require('./core'),docs=require('./property-documents'),M=require('../assets/tenant-flow-model95'),enc=encodeURIComponent;
const fields=['base_rent','rent','current_rent','additional_costs','additional_cost_items','stay_notes'];
const before=t=>Object.fromEntries(fields.map(k=>[k,t[k]??null]));
function amount(v){if(v===null||v===undefined||v===''||!Number.isFinite(Number(v))||Number(v)>1e8||M.cents(v)<0)throw Error('Enter a valid amount with at most two decimals.');return M.cents(v)/100}
function signature(review){const key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!key)throw Error('Server configuration missing');return crypto.createHmac('sha256',key).update(JSON.stringify(review)).digest('hex')}
function verify(review,token){const a=Buffer.from(signature(review)),b=Buffer.from(String(token||''));return a.length===b.length&&crypto.timingSafeEqual(a,b)}
async function preview(c,b){
 const current=amount(b.current_rent),items=(b.items||[]).map(x=>{const label=String(x.label||'').trim().slice(0,150);if(!label||!['fixed','variable'].includes(x.mode))throw Error('Check every recurring charge.');return {label,mode:x.mode,amount:amount(x.amount)}});
 if(items.length>50)throw Error('Use no more than 50 recurring charges.');
 const ids=(b.payment_ids||[]).map(String);if(ids.length>120||new Set(ids).size!==ids.length||ids.some(id=>!/^\d+$/.test(id)))throw Error('Choose up to 120 different monthly accounts.');
 const ps=ids.length?await docs.rows(c.wid,'payments','&tenant_id=eq.'+enc(c.tenant.id)+'&id=in.('+ids.join(',')+')'):[];
 if(ps.length!==ids.length)throw Error('A selected monthly account is unavailable. Refresh before continuing.');
 const [allEntries,allAdjustments]=ids.length?await Promise.all([docs.rows(c.wid,'payment_entries','&payment_id=in.('+ids.join(',')+')'),docs.rows(c.wid,'tenant_adjustments','&tenant_id=eq.'+enc(c.tenant.id)+'&payment_id=in.('+ids.join(',')+')&or=(status.is.null,status.neq.rejected)')]):[[],[]];
 const rows=[],fixed=items.filter(x=>x.mode==='fixed').reduce((n,x)=>n+M.cents(x.amount),0),expected=(M.cents(current)+fixed)/100;
 for(const p of ps.sort((a,b)=>+a.id-+b.id)){
  if(p.expected_amount==null||!Number.isInteger(+p.year)||+p.month<1||+p.month>12)throw Error('A selected account needs a saved monthly amount.');
  const entries=allEntries.filter(e=>String(e.payment_id)===String(p.id)),adjustments=allAdjustments.filter(a=>String(a.payment_id)===String(p.id));
  const paid=entries.reduce((n,e)=>n+M.cents(e.amount),0),extra=adjustments.reduce((n,a)=>n+(a.adjustment_type==='credit'?-1:1)*M.cents(a.amount),0),due=Math.max(0,M.cents(expected)+extra),oldDue=Math.max(0,M.cents(p.expected_amount)+extra);
  rows.push({id:String(p.id),period:String(p.year)+'-'+String(p.month).padStart(2,'0'),year:+p.year,month:+p.month,before:{expected_amount:p.expected_amount,is_historical:p.is_historical??null,monthly_breakdown95:p.monthly_breakdown95??null},expected,paid:paid/100,due:due/100,balance:Math.max(0,due-paid)/100,credit:Math.max(0,paid-due)/100,previous_due:oldDue/100,previous_balance:Math.max(0,oldDue-paid)/100,entries,adjustments});
 }
 let meta={};try{meta=JSON.parse(Buffer.from(String(c.tenant.stay_notes||'').match(/__MR4U_COSTS:([A-Za-z0-9+/=]+)__/)?.[1]||'','base64').toString())}catch{}
 const notes=String(c.tenant.stay_notes||'').replace(/__MR4U_COSTS:[A-Za-z0-9+/=]+__/g,'').trim()+' __MR4U_COSTS:'+Buffer.from(JSON.stringify({...meta,items,current_rent:current})).toString('base64')+'__';
 const review={workspace_id:String(c.wid),tenant_id:String(c.tenant.id),tenant_before:before(c.tenant),current_rent:current,items,notes,rows};return {review,review_token:signature(review)};
}
async function save(c,b){
 if(b.confirmed!==true||!b.review||!verify(b.review,b.review_token)||String(b.review.workspace_id)!==String(c.wid)||String(b.review.tenant_id)!==String(c.tenant.id))throw Error('Review the rent and selected months before saving.');
 if(!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(b.request_id||''))throw Error('Reopen the rent review.');
 try{return await core.supa('rpc/mr4u_rent_change190',{method:'POST',body:JSON.stringify({p_workspace:c.wid,p_tenant:c.tenant.id,p_request:b.request_id,p_review:b.review})})}catch(e){if(/mr4u_rent_change190|mr4u_rent_changes190|schema cache/.test(e.message))throw Error('Run SUPABASE-ONLY/V190-CURRENT-RENT-AND-MONTHS.sql once, then retry this save. Your review is kept. Nothing was changed by this request.');throw e}
}
module.exports={preview,save,before,amount};
