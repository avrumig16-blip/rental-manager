'use strict';
function read(user,wid){const day=Number(user?.user_metadata?.mr4u_payment_defaults?.[String(wid)]?.default_due_day);return{default_due_day:Number.isInteger(day)&&day>=1&&day<=28?day:1}}
function patch(user,wid,day){day=Number(day);if(!Number.isInteger(day)||day<1||day>28)throw Error('Choose a whole due day from 1 to 28');return{mr4u_payment_defaults:{...(user?.user_metadata?.mr4u_payment_defaults||{}),[String(wid)]:{default_due_day:day}}}}
function matching(current,body){const mode=body.mode===undefined?current.mode:String(body.mode);if(!['review_only','reference_amount','strict'].includes(mode))throw Error('Choose a valid payment matching mode');if(body.auto_sync!==undefined&&typeof body.auto_sync!=='boolean')throw Error('Choose whether to refresh banks automatically');return{mode,auto_sync:body.auto_sync===undefined?current.auto_sync:body.auto_sync}}
module.exports={read,patch,matching};
