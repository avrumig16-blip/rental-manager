'use strict';
module.exports=async req=>{
 if(req.method!=='GET')return false;
 const header=req.headers?.authorization||'';
 if(process.env.CRON_SECRET&&header==='Bearer '+process.env.CRON_SECRET)return true;
 const match=/^Bearer mail240\.([a-f0-9]{64})$/.exec(header);
 if(!match)return false;
 return await require('./core').supa('rpc/mail_auth240',{method:'POST',body:JSON.stringify({candidate:match[1]})})===true;
};
