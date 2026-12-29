'use strict';
// Retry only the read-only session lookup. Never repeat authorization, deletion or payment operations.
const transient=e=>!require('../assets/bank-errors195').reconnect(e)&&(['EB_TIMEOUT','EB_NETWORK'].includes(e?.code)||[502,503,504].includes(Number(e?.status))||/Enable Banking (?:request timed out|network error)/i.test(String(e?.message||'')));
async function read(eb,id,{started=Date.now(),budgetMs=24000,now=Date.now}={}){const url='/sessions/'+encodeURIComponent(id);for(let attempt=0;attempt<2;attempt++){const remaining=started+budgetMs-now()-3500,timeoutMs=Math.min(attempt?8000:12000,remaining);if(timeoutMs<1000){const e=Error('Bank check time limit reached. Saved data was kept; retry the check.');e.code='EB_CHECK_BUDGET';throw e}try{return await eb(url,{timeoutMs})}catch(e){if(attempt||!transient(e)||started+budgetMs-now()-3500<1000)throw e}}}
module.exports={read,transient};
