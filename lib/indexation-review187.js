'use strict';
const {supa}=require('./core'),enc=encodeURIComponent;
function cents(v){if(v===null||v===undefined||v===''||!Number.isFinite(Number(v))||Number(v)<0||Number(v)>1e8||Math.abs(Number(v)*100-Math.round(Number(v)*100))>.00001)throw Error('Enter an amount with no more than two decimals.');return Math.round(Number(v)*100)}
async function confirm(c,b){
 if(b.confirmed!==true)throw Error('Review and confirm the rent and fixed charges first.');
 const rent=cents(b.rent),charges=cents(b.fixed_charges),expected=cents(b.expected_amount),label=String(b.charge_label||'Fixed charges').trim().slice(0,120);
 if(rent<=0||rent+charges!==expected||charges>0&&!label)throw Error('Base rent plus fixed charges must equal the saved monthly total.');
 const path='payments?workspace_id=eq.'+enc(c.wid)+'&tenant_id=eq.'+enc(c.tenant.id)+'&id=eq.'+enc(b.payment_id),p=(await supa(path+'&select=*'))?.[0];
 if(!p)throw Error('This monthly account is unavailable.');
 if(p.expected_amount==null||cents(p.expected_amount)!==expected)throw Error('The monthly amount changed. Refresh and review it again.');
 const breakdown=charges?[{label,amount:charges/100,mode:'fixed'}]:[];
 if(!p.is_historical){if(Array.isArray(p.monthly_breakdown95)&&p.monthly_breakdown95.length===breakdown.length&&p.monthly_breakdown95.every((x,i)=>x.label===breakdown[i].label&&Number(x.amount)===breakdown[i].amount&&x.mode==='fixed'))return {ok:true,payment:p,already_confirmed:true};throw Error('This account was already reviewed with different details. Refresh before continuing.');}
 const payment=(await supa(path+'&is_historical=eq.true&expected_amount=eq.'+enc(p.expected_amount),{method:'PATCH',body:JSON.stringify({is_historical:false,monthly_breakdown95:breakdown})}))?.[0];
 if(!payment)throw Error('This account changed during review. Refresh and check it again.');
 await supa('tenant_events95',{method:'POST',body:JSON.stringify({workspace_id:String(c.wid),tenant_id:String(c.tenant.id),title:'Confirmed monthly breakdown '+p.year+'-'+String(p.month).padStart(2,'0')+': rent '+(rent/100).toFixed(2)+', fixed charges '+(charges/100).toFixed(2)+'. Saved total and payments preserved.'})}).catch(()=>{});
 return {ok:true,payment};
}
module.exports={confirm,cents};
