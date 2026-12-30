const crypto=require('crypto');
const {supa,requireUser,appUrl}=require('../lib/core');
function base(){let u=String(process.env.SUPABASE_URL||'').trim().replace(/\/+$/,'').replace(/\/rest\/v1$/i,'');if(!u)throw new Error('Missing SUPABASE_URL');return u}
function serviceKey(){const k=String(process.env.SUPABASE_SERVICE_ROLE_KEY||'').trim();if(!k)throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY');return k}
function serviceHeaders(extra={}){const k=serviceKey(),h={apikey:k,'Content-Type':'application/json',...extra};if(!k.startsWith('sb_secret_'))h.Authorization=`Bearer ${k}`;return h}
async function authAdmin(path,options={}){const r=await fetch(`${base()}/auth/v1/admin/${path}`,{...options,headers:serviceHeaders(options.headers||{})});const text=await r.text();let data=null;try{data=text?JSON.parse(text):null}catch{data={message:text}}if(!r.ok)throw new Error(data?.msg||data?.message||`Auth admin ${r.status}`);return data}
async function currentWorkspace(userId){const rows=await supa(`user_profiles?user_id=eq.${encodeURIComponent(userId)}&select=active_workspace_id`);return rows?.[0]?.active_workspace_id||null}
async function accessibleWorkspaces(userId){const owned=await supa(`workspaces?owner_user_id=eq.${encodeURIComponent(userId)}&select=*`);const memberships=await supa(`workspace_memberships?user_id=eq.${encodeURIComponent(userId)}&select=workspace_id,role`);const ids=[...new Set((memberships||[]).map(m=>String(m.workspace_id)).filter(Boolean))];let joined=[];if(ids.length)joined=await supa(`workspaces?id=in.(${ids.map(x=>encodeURIComponent(x)).join(',')})&select=*`);const roles=new Map((memberships||[]).map(m=>[String(m.workspace_id),String(m.role||'viewer')]));const map=new Map();for(const w of (owned||[]))map.set(String(w.id),{...w,role:'owner',owner:true});for(const w of (joined||[]))if(!map.has(String(w.id)))map.set(String(w.id),{...w,role:roles.get(String(w.id))||'viewer',owner:false});return [...map.values()].sort((a,b)=>String(a.name||'').localeCompare(String(b.name||'')))}
async function isAdmin(userId){const rows=await supa(`platform_admins?user_id=eq.${encodeURIComponent(userId)}&select=user_id`);return Boolean(rows?.length)}
async function authUsers(){const page=await authAdmin('users?per_page=1000');return page.users||[]}
async function authUserById(id){try{return await authAdmin(`users/${id}`)}catch{return null}}
function planLimit114(value,fallback){const n=Number(value??fallback);if(!Number.isSafeInteger(n)||n<0||n>1000000)throw Error('Choose a whole-number plan limit from 0 to 1000000 (0 means unlimited).');return n}
function userLimitFromAuth(u){const n=Number(u?.user_metadata?.mr4u_user_limit||0);return n>0?n:1}
function bankAutoFromAuth(u){return Boolean(u?.user_metadata?.mr4u_bank_auto_check)}
async function workspaceOwner(workspaceId){return (await supa(`workspaces?id=eq.${encodeURIComponent(workspaceId)}&select=owner_user_id`))?.[0]?.owner_user_id||null}
async function canManageWorkspace(userId,workspaceId){if(await isAdmin(userId))return true;const owner=await workspaceOwner(workspaceId);if(String(owner)===String(userId))return true;const m=(await supa(`workspace_memberships?workspace_id=eq.${encodeURIComponent(workspaceId)}&user_id=eq.${encodeURIComponent(userId)}&select=role`))?.[0];return ['owner','admin'].includes(String(m?.role||'').toLowerCase())}
async function canEditWorkspace(userId,workspaceId){if(await isAdmin(userId))return true;const owner=await workspaceOwner(workspaceId);if(String(owner)===String(userId))return true;const m=(await supa(`workspace_memberships?workspace_id=eq.${encodeURIComponent(workspaceId)}&user_id=eq.${encodeURIComponent(userId)}&select=role`))?.[0];return ['owner','admin','editor'].includes(String(m?.role||'').toLowerCase())}
async function refreshPaymentStatus(workspaceId,paymentId){const q=encodeURIComponent(paymentId),w=encodeURIComponent(workspaceId);const [ps,es,as]=await Promise.all([supa(`payments?id=eq.${q}&workspace_id=eq.${w}&select=id,expected_amount`),supa(`payment_entries?workspace_id=eq.${w}&payment_id=eq.${q}&select=amount`),supa(`tenant_adjustments?workspace_id=eq.${w}&payment_id=eq.${q}&select=amount,adjustment_type,status`)]);const p=ps?.[0];if(!p)return null;const paid=(es||[]).reduce((a,x)=>a+Number(x.amount||0),0),adj=(as||[]).filter(x=>String(x.status||'approved')!=='rejected').reduce((a,x)=>a+(String(x.adjustment_type)==='charge'?Number(x.amount||0):-Number(x.amount||0)),0),due=Math.max(0,Number(p.expected_amount||0)+adj),status=paid>=due-.005?'paid':paid>0?'partial':'pending';await supa(`payments?id=eq.${q}&workspace_id=eq.${w}`,{method:'PATCH',body:JSON.stringify({paid_amount:paid,status})});return {paid_amount:paid,status,due}}

function tenantCurrentMonthlyAmount(t){let current=null;try{const m=String(t?.stay_notes||'').match(/__MR4U_COSTS:([A-Za-z0-9+/=]+)__/);if(m){const meta=JSON.parse(Buffer.from(m[1],'base64').toString('utf8'));if(meta&&meta.current_rent!==null&&meta.current_rent!==undefined&&String(meta.current_rent)!=='')current=Number(meta.current_rent)}}catch{}if(current===null||!Number.isFinite(current))current=Number(t?.current_rent??t?.rent??t?.base_rent??t?.monthly_rent??0);return Math.max(0,current+Number(t?.additional_costs||0))}
async function setUserLimit(ownerUserId,limit){const u=await authUserById(ownerUserId);if(!u)return;const meta={...(u.user_metadata||{}),mr4u_user_limit:Math.max(1,Number(limit||1))};await authAdmin(`users/${ownerUserId}`,{method:'PUT',body:JSON.stringify({user_metadata:meta})})}
async function setBankAuto(ownerUserId,enabled){const u=await authUserById(ownerUserId);if(!u)return;const meta={...(u.user_metadata||{}),mr4u_bank_auto_check:Boolean(enabled)};await authAdmin(`users/${ownerUserId}`,{method:'PUT',body:JSON.stringify({user_metadata:meta})})}
async function setAccessMetadata(userId,workspaceId,access){const u=await authUserById(userId);if(!u)return;const all={...(u.app_metadata?.mr4u_access||{})};all[String(workspaceId)]=access;const meta={...(u.app_metadata||{}),mr4u_access:all};await authAdmin(`users/${userId}`,{method:'PUT',body:JSON.stringify({app_metadata:meta})})}

async function updateOwnerMeta(ownerUserId, patch){const u=await authUserById(ownerUserId);if(!u)throw new Error('Workspace owner not found');const meta={...(u.user_metadata||{}),...patch};await authAdmin(`users/${ownerUserId}`,{method:'PUT',body:JSON.stringify({user_metadata:meta})});return meta}
function supportThread(u){return Array.isArray(u?.user_metadata?.mr4u_support_thread)?u.user_metadata.mr4u_support_thread:[]}
function upgradeRequest(u){return u?.user_metadata?.mr4u_upgrade_request||null}
function bankMatchSettings(u){const raw=u?.user_metadata?.mr4u_bank_match_settings||{};const mode=['review_only','reference_amount','strict'].includes(String(raw.mode||''))?String(raw.mode):'reference_amount';return {mode,auto_sync:raw.auto_sync!==false}}
function emailSettings(u){const m=u?.user_metadata||{};return {incoming_configured:require('../lib/inbound').inboundConfigured(),reply_to:String(m.mr4u_email_reply_to||'').trim(),signature:m.mr4u_message_signature===undefined?null:String(m.mr4u_message_signature)}}

function codeHash(code){return crypto.createHash('sha256').update(String(code)).digest('hex')}
async function sendEmail(to,subject,html,text){html=require('../lib/email-design').ensure(html,subject);const key=String(process.env.RESEND_API_KEY||'').trim();if(!key)throw new Error('Missing RESEND_API_KEY');const from=String(process.env.RESEND_FROM_EMAIL||'ManageRent4U <reminders@managerent4u.com>');const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:[to],subject,html,...text?{text}:{}})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.message||'Email could not be sent');return j}
function randomCode(){return String(crypto.randomInt(0,1000000)).padStart(6,'0')}
async function requestReset(email,kind='reset'){if(kind==='invite'){const u=(await authUsers()).find(x=>String(x.email||'').toLowerCase()===String(email).toLowerCase());if(u?.app_metadata?.mr4u_initial_password_pending){const url=await require('../lib/initial-password116').issue(u);const d=require('../lib/email-design');await sendEmail(email,'Create your ManageRent4U password',d.frame({title:'Welcome to ManageRent4U',body:'<p>Create your password to open your workspace.</p>'+d.button('Create your password',url.href),footer:'This setup link can be used once and expires in 7 days.'}));return {ok:true}}}return require('../lib/auth-recovery88').requestReset(email,kind,sendEmail)}
module.exports=async(req,res)=>{res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');if(req.method==='OPTIONS')return res.status(204).end();try{
  const body=typeof req.body==='string'?JSON.parse(req.body||'{}'):(req.body||{}),action=String(body.action||req.query.action||'');
  if(['income_list','income_save','income_delete'].includes(action))return require('../lib/financial-income').route(req,res,{...body,action});
  if(action==='bank_daily_setup103'){await require('../lib/core').requireBankPermission(req);await require('../lib/owner-followups').ensureWorker();return res.status(200).json({ok:true})}
  if(['indexation_get153','indexation_save153'].includes(action))return res.status(200).json(await require('../lib/indexation-automation153').handle(req,{...body,action}));
  if(action.startsWith('wa204_'))return res.status(200).json(await require('../lib/wa-gateway204').handle(req,{...body,action}));
  if(action.startsWith('contacts203_'))return res.status(200).json(await require('../lib/tenant-contacts203').handle(req,{...body,action}));
  if(action.startsWith('view221_'))return res.status(200).json(await require('../lib/viewing221').handle(req,{...body,action}));
  if(action.startsWith('guest219_'))return res.status(409).json({error:'Refresh ManageRent4U. Guest jobs are now in Jobs & visits.'});
  if(action.startsWith('contacts199_'))return res.status(200).json(await require('../lib/contacts199').handle(req,{...body,action}));
  if(action.startsWith('tenant95_'))return res.status(200).json(await require('../lib/tenant-workspace95').handle(req,{...body,action}));
  if(action.startsWith('setup116_'))return res.status(200).json(await require('../lib/initial-password116').handle(req,{...body,action},authAdmin));
  if(action==='workspace_invite_member'){const r=await require('../lib/access92').handle(req,{...body,action:'access92_invite',request_id:body.request_id||crypto.randomUUID(),role:body.role||'viewer',scope:body.scope==='buildings'?'buildings':'all',building_ids:body.building_ids||[]},{authUsers,authAdmin,requestReset,sendEmail,isAdmin});return res.status(200).json({...r,link:r.invite_link})}
  if(action.startsWith('access92_'))return res.status(200).json(await require('../lib/access92').handle(req,{...body,action},{authUsers,authAdmin,requestReset,sendEmail,isAdmin}));
  if(action.startsWith('owners92_'))return res.status(200).json(await require('../lib/owners92').handle(req,{...body,action}));
  if(action.startsWith('shell87_'))return require('../lib/shell87').route(req,res,{...body,action});
  if(action==='rent245'){res.setHeader('Cache-Control','no-store');return res.status(200).json(await require('../lib/rent245').handle(req,body))}
  if(['templates238','tick238'].includes(action)){res.setHeader('Cache-Control','no-store');return res.status(200).json(await require('../lib/templates238').handle(req,{...body,action}))}
  if(['annual244','tick244'].includes(action)){res.setHeader('Cache-Control','no-store');return res.status(200).json(await require('../lib/annual244').handle(req,{...body,action}))}
  if(action==='letters243')return res.status(200).json(await require('../lib/letters243').handle(req,body));
  if(['automation230','tick230'].includes(action)){res.setHeader('Cache-Control','no-store');return res.status(200).json(await require('../lib/automation230').handle(req,{...body,action}))}
  if(action==='follow229')return res.status(200).json(await require('../lib/follow229').handle(req,body));
  if(action.startsWith('repair_')&&(action.endsWith('77')||action.endsWith('191'))||action.startsWith('building_report_')&&action.endsWith('77'))return res.status(200).json(await require('../lib/workspace77').handle(req,{...body,action}));
  if(action.startsWith('property_photo_'))return res.status(200).json(await require('../lib/property-photos').handle(req,{...body,action}));
  if(action.startsWith('sign_')||action.startsWith('bill_'))return require('../lib/business').route(req,res,{...body,action});
  if(action==='shared_document'||action.startsWith('documents_')||action.startsWith('handover_'))return require('../lib/property-documents').route(req,res,{...body,action});
  if(action.startsWith('owner_collab_report_'))return res.status(200).json(await require('../lib/owner-rent-reports').handle(req,{...body,action}));
  if(action.startsWith('automation_'))return res.status(200).json(await require('../lib/automations74').handle(req,{...body,action}));
  if(action.startsWith('owner_collab_'))return res.status(200).json(await require('../lib/owner-collaboration').handle(req,{...body,action}));
  if(action.startsWith('security_')){if(req.method!=='POST')return res.status(405).json({error:'POST required'});return res.status(200).json(await require('../lib/login-security').handle(req,{...body,action}))}
  if(action==='request_account'){
    return res.status(403).json({error:'Registration requires platform administrator approval. Request access at contact@managerent4u.com.'});
  }
  if(action==='shared_view'){
    if(req.method!=='GET')return res.status(405).json({error:'GET required'});
    const token=String(req.query.token||'').trim();
    // UUID tokens work with existing UUID and text share_links columns.
    if(!/^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[0-9a-f]{64})$/i.test(token))return res.status(404).json({error:'This shared link is unavailable. Ask the sender for a new link.'});
    let link;try{link=(await supa(`share_links?token=eq.${encodeURIComponent(token)}&select=*&limit=1`))?.[0]}catch(e){if(/^[0-9a-f]{64}$/i.test(token)&&/invalid input syntax for type uuid/i.test(e.message))return res.status(404).json({error:'This shared link is unavailable. Ask the sender for a new link.'});throw e;}
    if(!link||link.revoked_at)return res.status(404).json({error:'This shared link is unavailable'});
    const ws=(await supa(`workspaces?id=eq.${encodeURIComponent(link.workspace_id)}&select=status`))?.[0];
    if(!ws||ws.status!=='active')return res.status(403).json({error:'This workspace is unavailable'});
    const views=Number(link.view_count||0),max=Number(link.max_views||0);
    if(!link.permanent&&max>0&&views>=max)return res.status(410).json({error:'This one-time link has already been used'});
    const result=await require('../lib/shared-records').snapshot(link.workspace_id,String(link.entity_type),String(link.entity_id));
    // Compare-and-swap prevents two requests consuming the same one-time view.
    const claimed=await supa(`share_links?id=eq.${encodeURIComponent(link.id)}&revoked_at=is.null${link.permanent?'':`&view_count=eq.${views}`}`,{method:'PATCH',prefer:'return=representation',body:JSON.stringify({view_count:views+1,last_viewed_at:new Date().toISOString()})});
    if(!claimed?.length)return res.status(410).json({error:'This link has already been used or revoked'});
    if(Object.values(result.records||{}).some(r=>r.sections.some(s=>s.items.some(i=>i.document_id))))result.file_access=require('../lib/property-documents').readAccess(link,token);
    return res.status(200).json(result);
  }
  if(action==='request_reset'||action==='verify_reset'){
    if(req.method!=='POST')return res.status(405).json({error:'POST required'});
    const recovery=require('../lib/auth-recovery88');const result=action==='request_reset'?await recovery.requestReset(body.email,'reset',sendEmail):await recovery.verifyReset(body,async(id,password)=>{const u=await authUserById(id);if(!u)throw Error('Could not verify this account.');return authAdmin('users/'+encodeURIComponent(id),{method:'PUT',body:JSON.stringify({password,app_metadata:{...(u?.app_metadata||{}),mr4u_initial_password_pending:false}})})});return res.status(200).json(result);
  }
  const user=await requireUser(req),admin=await isAdmin(user.id);
  async function choices122(){let list;if(admin){const rows=await supa('workspaces?select=*');list=(rows||[]).map(w=>({...w,role:'admin',owner:String(w.owner_user_id)===String(user.id)}))}else list=await accessibleWorkspaces(user.id);return list.map(w=>({id:w.id,name:w.name||`Workspace ${w.id}`,status:w.status||'active',role:w.role||'viewer',owner:Boolean(w.owner)}))}
  if(action==='workspace_list'){const list=await choices122(),active=await currentWorkspace(user.id);return res.status(200).json({...require('../lib/workspace-choices122').partition(list,user.user_metadata?.mr4u_hidden_workspaces122),active_workspace_id:active,platform_admin:admin})}
  if(action==='workspace_visibility122')return res.status(200).json(await require('../lib/workspace-choices122').visibility(req,body,user,{list:choices122,authUserById,authAdmin}));
  if(action==='workspace_select'){const id=String(body.workspace_id||'');let chosen;if(admin){chosen=(await supa(`workspaces?id=eq.${encodeURIComponent(id)}&select=*`))?.[0];if(chosen)chosen={...chosen,role:'admin',owner:String(chosen.owner_user_id)===String(user.id)}}else{const list=await accessibleWorkspaces(user.id);chosen=list.find(w=>String(w.id)===id)}if(!chosen)return res.status(403).json({error:'You do not have access to this account'});if(String(chosen.status||'active')!=='active')return res.status(403).json({error:'This account is currently '+String(chosen.status||'inactive')});await supa('user_profiles?on_conflict=user_id',{method:'POST',prefer:'resolution=merge-duplicates,return=representation',body:JSON.stringify({user_id:user.id,email:user.email||'',display_name:user.user_metadata?.display_name||'',active_workspace_id:chosen.id})});return res.status(200).json({ok:true,workspace:{id:chosen.id,name:chosen.name||`Workspace ${chosen.id}`}})}
  const workspace=await currentWorkspace(user.id);if(!workspace)return res.status(403).json({error:'No active workspace'});let permissionRows;async function permissionFor(kind){if(admin)return true;permissionRows=permissionRows||Promise.all([workspaceOwner(workspace),supa(`workspace_memberships?workspace_id=eq.${encodeURIComponent(workspace)}&user_id=eq.${encodeURIComponent(user.id)}&select=role`)]);const [owner,members]=await permissionRows;if(String(owner)===String(user.id))return true;return (kind==='manage'?['owner','admin']:kind==='read'?['owner','admin','editor','viewer']:['owner','admin','editor']).includes(String(members?.[0]?.role||'').toLowerCase())}
  if(!(await permissionFor('read')))return res.status(403).json({error:'Workspace membership required'});
  const viewerActions=new Set(['workspace_bootstrap','workspace_data','workspace_info','view_record','lease_notice_list','navigation_order_save','workspace_leave']);
  if(!viewerActions.has(action)&&!(await permissionFor('edit')))return res.status(403).json({error:'Your access is view only. No changes were saved'});
  if(require('../lib/whatsapp136').actions.has(action)){res.setHeader('Cache-Control','no-store');return res.status(200).json(await require('../lib/whatsapp136').handle(body,user,workspace,{supa}));}
  if(action==='whatsapp133_settings'||action==='whatsapp133_save')return res.status(200).json(await require('../lib/whatsapp133').handle(body,user,workspace,{supa,authUserById,authAdmin}));
  if(action==='lease_notice_list'||action==='lease_notice_save'||action==='lease_notice_preferences'){
    const [ws,member]=await Promise.all([supa(`workspaces?id=eq.${encodeURIComponent(workspace)}&select=owner_user_id,status`),supa(`workspace_memberships?workspace_id=eq.${encodeURIComponent(workspace)}&user_id=eq.${encodeURIComponent(user.id)}&select=role`)]);
    if(!ws?.[0]||ws[0].status!=='active'||(!admin&&String(ws[0].owner_user_id)!==String(user.id)&&!member?.length))return res.status(403).json({error:'Workspace access required'});
    const access=admin||String(ws[0].owner_user_id)===String(user.id)?{scope:'all'}:user.app_metadata?.mr4u_access?.[String(workspace)]||{scope:'buildings',building_ids:[]};
    const svc=require('../lib/lease-notices');
    if(action==='lease_notice_save'){if(!(await permissionFor('edit')))return res.status(403).json({error:'Your access is view only'});await require('../lib/statements').assertTenantAccess(user,workspace,body.plan?.tenant_id);await svc.save(workspace,body.plan||{});}
    if(action==='lease_notice_preferences'){if(!(await permissionFor('manage'))||access.scope==='buildings')return res.status(403).json({error:'Whole-workspace administrator access required'});const buffer=Number(body.buffer_months||1);if(!Number.isInteger(buffer)||buffer<1||buffer>12)throw Error('Choose a preparation buffer from 1 to 12 months');await supa('lease_notice_preferences?on_conflict=workspace_id',{method:'POST',prefer:'resolution=merge-duplicates,return=representation',body:JSON.stringify({workspace_id:workspace,enabled:body.enabled!==false,buffer_months:buffer,updated_at:new Date().toISOString()})});}
    return res.status(200).json(await svc.list(workspace,access));
  }
  if(action==='view_record'){
    const [ws,members]=await Promise.all([supa(`workspaces?id=eq.${encodeURIComponent(workspace)}&select=owner_user_id,status`),supa(`workspace_memberships?workspace_id=eq.${encodeURIComponent(workspace)}&user_id=eq.${encodeURIComponent(user.id)}&select=role`)]);
    if(!ws?.[0]||ws[0].status!=='active'||(!admin&&String(ws[0].owner_user_id)!==String(user.id)&&!members?.length))return res.status(403).json({error:'Workspace access required'});
    const access=user.app_metadata?.mr4u_access?.[String(workspace)]||{scope:'buildings',building_ids:[]};
    const limited=!admin&&String(ws[0].owner_user_id)!==String(user.id)&&access.scope==='buildings';
    return res.status(200).json(await require('../lib/shared-records').snapshot(workspace,String(body.entity_type||''),String(body.entity_id||''),{allowedBuildings:limited?new Set((access.building_ids||[]).map(String)):null,internal:true}));
  }
  if(action.startsWith('message_templates_')){if(req.method!=='POST')throw Error('POST required');if(!(await permissionFor('edit')))return res.status(403).json({error:'Your workspace access cannot use message templates'});return res.status(200).json(await require('../lib/message-templates').handle(action,workspace,body,await permissionFor('manage')))}
  if(action==='workspace_rename'){if(!(await permissionFor('manage')))return res.status(403).json({error:'Only a workspace owner or administrator can rename the account'});const name=String(body.name||'').trim();if(!name)return res.status(400).json({error:'Account name is required'});await supa(`workspaces?id=eq.${encodeURIComponent(workspace)}`,{method:'PATCH',body:JSON.stringify({name:name.slice(0,120)})});return res.status(200).json({ok:true,name:name.slice(0,120)})}
  if(action==='workspace_date_settings'){if(!(await permissionFor('manage')))return res.status(403).json({error:'Only a workspace owner or administrator can change date settings'});const dates=require('../assets/date-format'),format=String(body.date_format||''),days=Number(body.invoice_due_days);if(!dates.formats.includes(format)||!Number.isInteger(days)||days<0||days>365)throw Error('Choose a date format and payment term from 0 to 365 days');await supa('workspaces?id=eq.'+encodeURIComponent(workspace),{method:'PATCH',body:JSON.stringify({date_format:format,invoice_due_days:days})});return res.status(200).json({ok:true,date_format:format,invoice_due_days:days})}
  if(action==='workspace_payment_defaults180'){if(req.method!=='POST')return res.status(405).json({error:'POST required'});if(!admin&&user.app_metadata?.mr4u_access?.[String(workspace)]?.scope==='buildings')return res.status(403).json({error:'Whole-workspace administrator access required'});if(!(await permissionFor('manage')))return res.status(403).json({error:'Only a workspace owner or administrator can change rent defaults'});const ownerId=await workspaceOwner(workspace);if(!ownerId)throw Error('Workspace owner not found');const owner=await authUserById(ownerId);if(!owner)throw Error('Workspace owner could not be loaded');const patch=require('../lib/payment-defaults180').patch(owner,workspace,body.default_due_day);await updateOwnerMeta(ownerId,patch);return res.status(200).json({ok:true,settings:{default_due_day:Number(body.default_due_day)}})}
  if(action==='workspace_match_settings'){if(req.method!=='POST')return res.status(405).json({error:'POST required'});if(!admin&&user.app_metadata?.mr4u_access?.[String(workspace)]?.scope==='buildings')return res.status(403).json({error:'Whole-workspace administrator access required'});if(!(await permissionFor('manage')))return res.status(403).json({error:'Only a workspace owner or administrator can change payment matching'});const ownerId=await workspaceOwner(workspace);if(!ownerId)return res.status(404).json({error:'Workspace owner not found'});const owner=await authUserById(ownerId);if(!owner)throw Error('Workspace owner could not be loaded');const settings=require('../lib/payment-defaults180').matching(bankMatchSettings(owner),body);await updateOwnerMeta(ownerId,{mr4u_bank_match_settings:settings});return res.status(200).json({ok:true,settings})}
  if(action==='workspace_email_settings'){if(!(await permissionFor('manage')))return res.status(403).json({error:'Only a workspace owner or administrator can change email settings'});const ownerId=await workspaceOwner(workspace);if(!ownerId)return res.status(404).json({error:'Workspace owner not found'});const replyTo=String(body.reply_to||'').trim();if(replyTo&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(replyTo))return res.status(400).json({error:'Enter a valid reply-to email address'});const patch={mr4u_email_reply_to:replyTo};if(Object.prototype.hasOwnProperty.call(body,'signature'))patch.mr4u_message_signature=String(body.signature||'');const meta=await updateOwnerMeta(ownerId,patch);return res.status(200).json({ok:true,email_settings:emailSettings({user_metadata:meta})})}
  if(action==='workspace_bootstrap'){
    const w=(await supa(`workspaces?id=eq.${encodeURIComponent(workspace)}&select=id,owner_user_id,status`))?.[0];
    if(!w)return res.status(404).json({error:'Workspace not found'});
    if(String(w.status||'active')!=='active')return res.status(403).json({error:'This account is currently '+String(w.status||'inactive')});
    const memberships=await supa(`workspace_memberships?workspace_id=eq.${encodeURIComponent(workspace)}&user_id=eq.${encodeURIComponent(user.id)}&select=role`);
    const me=user,role=String(w.owner_user_id)===String(user.id)?'owner':String(memberships?.[0]?.role||'viewer').toLowerCase();
    const access=admin||String(w.owner_user_id)===String(user.id)?{role:admin?'admin':'owner',scope:'all',building_ids:[]}:{...(me?.app_metadata?.mr4u_access?.[String(workspace)]||{scope:'buildings',building_ids:[]}),role};
    const tables=['owners','buildings','units','tenants','tenant_units','payments','payment_entries','tenant_adjustments'];const {data,warnings}=await require('../lib/workspace-read88').read(supa,workspace,tables);
    if(!admin)require('../lib/workspace-read88').scope(data,access);
    return res.status(200).json({data,access,workspace_id:workspace,warnings});
  }
  if(action==='property_save173'){
    if(req.method!=='POST')return res.status(405).json({error:'POST required'});
    const w=(await supa('workspaces?id=eq.'+encodeURIComponent(workspace)+'&select=id,owner_user_id,status'))?.[0];if(!w||w.status!=='active')return res.status(403).json({error:'This workspace is unavailable. Choose your workspace again.'});
    const me=admin||String(w.owner_user_id)===String(user.id)?null:await authUserById(user.id),access=admin||String(w.owner_user_id)===String(user.id)?{scope:'all'}:me?.app_metadata?.mr4u_access?.[String(workspace)]||{scope:'buildings',building_ids:[]};
    return res.status(200).json(await require('../lib/property-save173').save({workspace,body,access,supa}));
  }
  if(action==='unit_save125'){
    if(req.method!=='POST')return res.status(405).json({error:'POST required'});
    if(!(await permissionFor('edit')))return res.status(403).json({error:'Your access is view only'});
    const w=(await supa('workspaces?id=eq.'+encodeURIComponent(workspace)+'&select=id,owner_user_id,status'))?.[0];if(!w||w.status!=='active')return res.status(403).json({error:'This workspace is unavailable. Choose your workspace again.'});
    const me=await authUserById(user.id),access=admin||String(w.owner_user_id)===String(user.id)?{scope:'all'}:me?.app_metadata?.mr4u_access?.[String(workspace)]||{scope:'buildings',building_ids:[]};
    return res.status(200).json(await require('../lib/unit-save125').save({workspace,body,access,supa}));
  }
  if(action==='tenant_save'){
    const w=(await supa(`workspaces?id=eq.${encodeURIComponent(workspace)}&select=id,owner_user_id,status`))?.[0];if(!w)return res.status(404).json({error:'Workspace not found'});
    const membership=(await supa(`workspace_memberships?workspace_id=eq.${encodeURIComponent(workspace)}&user_id=eq.${encodeURIComponent(user.id)}&select=role`))?.[0];
    const role=String(w.owner_user_id)===String(user.id)?'owner':String(membership?.role||'viewer').toLowerCase();if(!admin&&!['owner','admin','editor'].includes(role))return res.status(403).json({error:'You do not have permission to add or edit tenants'});
    const me=await authUserById(user.id),access=admin||String(w.owner_user_id)===String(user.id)?{role,scope:'all',building_ids:[]}:me?.app_metadata?.mr4u_access?.[String(workspace)]||{role,scope:'buildings',building_ids:[]};
    const unitIds=Array.isArray(body.unit_ids)?[...new Set(body.unit_ids.map(String).filter(Boolean))]:[];
    if(unitIds.length){const units=await supa(`units?workspace_id=eq.${encodeURIComponent(workspace)}&id=in.(${unitIds.map(encodeURIComponent).join(',')})&select=id,building_id`);if((units||[]).length!==unitIds.length)return res.status(400).json({error:'One or more selected units are not available in this workspace'});if(!admin&&access.scope==='buildings'){const allowed=new Set((access.building_ids||[]).map(String));if((units||[]).some(u=>!allowed.has(String(u.building_id))))return res.status(403).json({error:'You do not have access to one or more selected buildings'});}}
    let payload={...(body.payload||{})};if(payload.postal_address!==undefined)payload.postal_address=require('../assets/address-model').read({postal_address:payload.postal_address});delete payload.id;delete payload.created_at;delete payload.updated_at;payload.workspace_id=workspace;
    // Long-term contract data is also embedded in stay_notes. This column already exists in the legacy tenant schema and makes contract dates durable even where newer contract_* columns are unavailable.
    if(String(payload.tenancy_type||'long_term')!=='short_stay'){const gmark=(String(payload.stay_notes||'').match(/__MR4U_GUARANTOR:[A-Za-z0-9+/=]+__/)||[])[0]||'';const noteClean=String(payload.notes||'').replace(/__MR4U_GUARANTOR:[A-Za-z0-9+/=]+__/g,'').trim();const privateMarker=(String(payload.stay_notes||payload.notes||'').match(/__MR4U_PSHURE:[A-Za-z0-9+/=]+__/)||[])[0]||'';payload.notes=[noteClean.replace(/__MR4U_PSHURE:[A-Za-z0-9+/=]+__/g,'').trim(),gmark,privateMarker].filter(Boolean).join(' ');const clean=String(payload.stay_notes||'').replace(/__MR4U_CONTRACT:[A-Za-z0-9+/=]+__/g,'').trim();const meta={signed:payload.contract_signed_date||'',start:payload.tenancy_start_date||'',end:payload.contract_end_date||'',duration_type:payload.contract_duration_type||'1y',duration_months:Number(payload.contract_duration_months||0),indexation_enabled:payload.indexation_enabled!==false,epc_label:String(payload.epc_label||'').toUpperCase()};const enc=Buffer.from(JSON.stringify(meta),'utf8').toString('base64');payload.stay_notes=[clean,`__MR4U_CONTRACT:${enc}__`].filter(Boolean).join(' ');}
    const tenantId=body.tenant_id?String(body.tenant_id):null;
    if(tenantId){const previous=(await supa(`tenants?id=eq.${encodeURIComponent(tenantId)}&workspace_id=eq.${encodeURIComponent(workspace)}&select=notes`))?.[0];const mode=(String(previous?.notes||'').match(/__MR4U_RECEIPT_MODE:(off|manual|auto)__/)||[])[0];if(mode)payload.notes=String(payload.notes||'').replace(/\n?__MR4U_RECEIPT_MODE:(off|manual|auto)__/g,'').trim()+'\n'+mode;}
    async function writeTenant(){let p={...payload},removed=[];for(let i=0;i<Math.max(16,Object.keys(p).length+3);i++){try{if(tenantId){const rows=await supa(`tenants?id=eq.${encodeURIComponent(tenantId)}&workspace_id=eq.${encodeURIComponent(workspace)}`,{method:'PATCH',prefer:'return=representation',body:JSON.stringify(p)});if(!rows?.length)throw new Error('Tenant not found in this workspace');return rows[0]}const rows=await supa('tenants',{method:'POST',prefer:'return=representation',body:JSON.stringify(p)});return rows?.[0]}catch(e){const m=String(e.message||'').match(/Could not find the ['\"]([^'\"]+)['\"] column of ['\"]tenants['\"] in the schema cache/i);if(['postal_address','lease_region','primary_residence'].includes(m?.[1]))throw Error('Run setup/STRUCTURED-ADDRESSES-SETUP.sql in Supabase SQL Editor before saving address details');if(!m||!(m[1] in p)||m[1]==='workspace_id'||m[1]==='notes')throw e;delete p[m[1]];removed.push(m[1]);}}throw new Error('Tenant could not be saved')}
    const tenant=await writeTenant();if(!tenant?.id)return res.status(500).json({error:'Tenant could not be saved'});
    const intendedAgreement=(String(payload.stay_notes||payload.notes||'').match(/__MR4U_PSHURE:[A-Za-z0-9+/=]+__/)||[])[0];
    if(intendedAgreement&&![tenant.stay_notes,tenant.notes].filter(Boolean).join(' ').includes(intendedAgreement))return res.status(500).json({error:'The private agreement was not persisted. Please try saving again.'});
    await supa(`tenant_units?workspace_id=eq.${encodeURIComponent(workspace)}&tenant_id=eq.${encodeURIComponent(tenant.id)}`,{method:'DELETE'});
    if(unitIds.length)await supa('tenant_units',{method:'POST',body:JSON.stringify(unitIds.map(unit_id=>({workspace_id:workspace,tenant_id:tenant.id,unit_id}))) });

    // Contract dates are persisted in contract_intakes as the durable source of truth.
    // Some older tenant schemas do not have the newer contract_* columns; writeTenant
    // intentionally tolerates that, so we must never rely on those optional columns alone.
    if(String(payload.tenancy_type||'long_term')!=='short_stay'){
      const currentContracts=await supa(`contract_intakes?workspace_id=eq.${encodeURIComponent(workspace)}&tenant_id=eq.${encodeURIComponent(tenant.id)}&select=*&order=created_at.desc&limit=1`).catch(()=>[]);
      const current=currentContracts?.[0]||null;
      const markerRe=/\[MR4U_TENANT_CONTRACT\][\s\S]*?\[\/MR4U_TENANT_CONTRACT\]/g;
      const cleanNotes=String(current?.office_notes||'').replace(markerRe,'').trim();
      const contractMeta={signed:String(payload.contract_signed_date||''),duration_type:String(payload.contract_duration_type||'1y'),duration_months:Number(payload.contract_duration_months||0),epc_label:String(payload.epc_label||'').toUpperCase()};
      const marker=`[MR4U_TENANT_CONTRACT]${JSON.stringify(contractMeta)}[/MR4U_TENANT_CONTRACT]`;
      const firstUnit=unitIds[0]||current?.unit_id||null;
      let buildingId=current?.building_id||null;
      if(firstUnit){const ur=(await supa(`units?workspace_id=eq.${encodeURIComponent(workspace)}&id=eq.${encodeURIComponent(firstUnit)}&select=id,building_id&limit=1`))?.[0];if(ur?.building_id!=null)buildingId=ur.building_id;}
      const contractPayload={tenant_id:tenant.id,building_id:buildingId,unit_id:firstUnit,monthly_rent:Number(payload.base_rent||payload.rent||0),lease_start_date:payload.tenancy_start_date||null,lease_end_date:payload.contract_end_date||null,status:'assigned',office_notes:[cleanNotes,marker].filter(Boolean).join('\n')};
      try{if(current?.id){await supa(`contract_intakes?id=eq.${encodeURIComponent(current.id)}&workspace_id=eq.${encodeURIComponent(workspace)}`,{method:'PATCH',body:JSON.stringify(contractPayload)});}
      else{await supa('contract_intakes',{method:'POST',body:JSON.stringify({workspace_id:workspace,...contractPayload})});}}catch(e){console.warn('contract_intakes mirror skipped',e.message)}
      // Keep the current open rent account aligned with an edited monthly rent so outstanding changes immediately and remains correct after refresh.
      try{const d=new Date(),year=d.getFullYear(),month=d.getMonth()+1,amount=Math.max(0,Number(payload.current_rent??payload.rent??payload.base_rent??0)+Number(payload.additional_costs||0));const ps=await supa(`payments?workspace_id=eq.${encodeURIComponent(workspace)}&tenant_id=eq.${encodeURIComponent(tenant.id)}&year=eq.${year}&month=eq.${month}&select=id,status`);for(const pp of ps||[])if(String(pp.status||'pending')!=='paid'){await supa(`payments?id=eq.${encodeURIComponent(pp.id)}&workspace_id=eq.${encodeURIComponent(workspace)}`,{method:'PATCH',body:JSON.stringify({expected_amount:amount})});await refreshPaymentStatus(workspace,pp.id)}}catch(e){console.warn('current rent account refresh',e.message)}
    }
    return res.status(200).json({ok:true,tenant});
  }
  if(action==='tenant_delete')return res.status(200).json(await require('../lib/tenant-workspace95').handle(req,{action:'tenant95_delete',tenant_id:body.tenant_id}));
  if(action==='tenant_indexation_save'){
    const user=await requireUser(req),workspace=await currentWorkspace(user.id);if(!workspace)return res.status(400).json({error:'No active workspace'});if(!(await canEditWorkspace(user.id,workspace)))return res.status(403).json({error:'No permission to edit this workspace'});
    const input=body.indexation&&typeof body.indexation==='object'?body.indexation:{};const tenantId=input.tenant_id;if(!tenantId)return res.status(400).json({error:'Missing tenant'});
    {const docs=require('../lib/property-documents'),ctx=await docs.ctx(req,true);await docs.tenantAccess(ctx,tenantId);}
    const tenant=(await supa(`tenants?id=eq.${encodeURIComponent(tenantId)}&workspace_id=eq.${encodeURIComponent(workspace)}&select=id`))?.[0];if(!tenant)return res.status(404).json({error:'Tenant not found in this workspace'});
    let payload={...input,workspace_id:workspace};delete payload.id;delete payload.created_at;delete payload.updated_at;
    const existingId=body.indexation_id||null;
    if(existingId){const prior=(await supa(`tenant_indexations?id=eq.${encodeURIComponent(existingId)}&workspace_id=eq.${encodeURIComponent(workspace)}&tenant_id=eq.${encodeURIComponent(tenantId)}&select=*`))?.[0];if(!prior)return res.status(404).json({error:'Saved calculation not found for this tenant'});if(require('../assets/indexation-cycle100').applied(prior)){const old=require('../assets/indexation-cycle100').snapshot(prior),next=require('../assets/indexation-cycle100').snapshot(payload),changed=['effective_date','base_rent','initial_index','new_index','calculated_rent'].some(k=>String(old[k])!==String(next[k]));if(changed)return res.status(409).json({error:'An applied calculation cannot be changed. Select another anniversary.'});return res.json({ok:true,indexation:prior});}}
    const requestedStatus=String(payload.status||'').toLowerCase();
    require('../assets/indexation-cycle100').validate(payload,{apply:requestedStatus==='applied'});
    const statusCandidates=requestedStatus==='applied'
      ? ['applied','approved','completed','active','saved','pending','draft',null]
      : ['calculated','prepared','pending','draft','saved',null];
    let statusCursor=0;
    for(let attempt=0;attempt<24;attempt++){
      try{
        let out;
        if(existingId){out=await supa(`tenant_indexations?id=eq.${encodeURIComponent(existingId)}&workspace_id=eq.${encodeURIComponent(workspace)}`,{method:'PATCH',body:JSON.stringify(payload),headers:{Prefer:'return=representation'}})}
        else{out=await supa('tenant_indexations',{method:'POST',body:JSON.stringify(payload),headers:{Prefer:'return=representation'}})}
        const row=Array.isArray(out)?out[0]:out;if(row)return res.json({ok:true,indexation:row});
        throw new Error('Indexation was not returned after save');
      }catch(e){
        const msg=String(e?.message||e||'');const m=msg.match(/(?:column|field) ['"]?([A-Za-z0-9_]+)['"]?[^\n]*tenant_indexations|Could not find the ['"]([^'"]+)['"] column of ['"]tenant_indexations/i);const missing=(m&&(m[1]||m[2]))||'';
        if(missing&&Object.prototype.hasOwnProperty.call(payload,missing)){const aliases={initial_index:'initial_health_index',new_index:'new_health_index'};if(aliases[missing]&&!Object.prototype.hasOwnProperty.call(payload,aliases[missing]))payload[aliases[missing]]=payload[missing];delete payload[missing];continue}
        if(/tenant_indexations_status_check|violates check constraint[^\n]*status/i.test(msg)){
          statusCursor++; const next=statusCandidates[statusCursor];
          if(next===undefined)throw e;
          if(next===null)delete payload.status; else payload.status=next;
          continue;
        }
        throw e;
      }
    }
    return res.status(500).json({error:'Could not save indexation with this workspace schema'});
  }
  if(action==='navigation_order_save'){
    const order=body.order;if(!order||typeof order!=='object'||JSON.stringify(order).length>5000)throw Error('Invalid navigation order');
    const u=await authUserById(user.id),all={...(u?.user_metadata?.mr4u_navigation||{}),[String(workspace)]:order};await authAdmin(`users/${user.id}`,{method:'PUT',body:JSON.stringify({user_metadata:{...(u?.user_metadata||{}),mr4u_navigation:all}})});return res.status(200).json({ok:true});
  }
  if(action==='historical_accounts_save'){
    if(!(await permissionFor('edit')))return res.status(403).json({error:'Your access is view only'});
    await require('../lib/statements').assertTenantAccess(user,workspace,body.tenant_id);
    try{const r=await supa('rpc/mr4u_historical_accounts',{method:'POST',body:JSON.stringify({p_workspace:String(workspace),p_tenant:String(body.tenant_id),p_rows:body.rows})});return res.status(200).json(r)}catch(e){if(/mr4u_historical_accounts|is_historical|schema cache/i.test(e.message))throw Error('Run setup/STATEMENTS-SETUP.sql in Supabase, then try again.');throw e}
  }
  if(action==='tenant_receipt_mode'){
    if(!(await permissionFor('edit')))return res.status(403).json({error:'Your access is view only'});
    const svc=require('../lib/statements');await svc.assertTenantAccess(user,workspace,body.tenant_id);const t=await svc.getTenant(workspace,body.tenant_id),mode=String(body.mode||'off');if(!['off','manual','auto'].includes(mode))throw Error('Invalid thank-you setting');
    if(mode!=='off'){if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(t.email||'')))throw Error('Add a valid tenant email address first');try{await supa('mr4u_payment_receipts?select=id&limit=1')}catch{throw Error('Run setup/STATEMENTS-SETUP.sql in Supabase to enable payment thank-you emails.')}}
    if(mode==='auto'){const url=appUrl(),secret=process.env.CRON_SECRET;if(!url||!secret)throw Error('Set APP_BASE_URL and CRON_SECRET in Vercel to enable automatic payment emails');await supa('mr4u_receipt_worker_config?on_conflict=id',{method:'POST',prefer:'resolution=merge-duplicates,return=representation',body:JSON.stringify({id:true,url:url+'/api/messages?action=receipt_cron',secret})})}
    const notes=String(t.notes||'').replace(/\n?__MR4U_RECEIPT_MODE:(off|manual|auto)__/g,'').trim()+'\n__MR4U_RECEIPT_MODE:'+mode+'__';const saved=await supa(`tenants?id=eq.${encodeURIComponent(t.id)}&workspace_id=eq.${encodeURIComponent(workspace)}`,{method:'PATCH',body:JSON.stringify({notes})});return res.status(200).json({ok:true,tenant:saved?.[0]||{...t,notes}});
  }
  if(action==='payment_manual_post'){
    if(!(await permissionFor('edit')))return res.status(403).json({error:'Your access is view only'});
    return res.status(200).json(await require('../lib/manual-payments').post(user,workspace,body,tenantCurrentMonthlyAmount));
  }
  if(action==='payment_entry_save'){
    if(!(await permissionFor('edit')))return res.status(403).json({error:'You do not have permission to record payments'});
    const paymentId=String(body.payment_id||''),amount=Number(body.amount||0),date=String(body.payment_date||new Date().toISOString().slice(0,10));if(!paymentId||!(amount>0))return res.status(400).json({error:'Payment account and amount are required'});
    const payment=(await supa(`payments?id=eq.${encodeURIComponent(paymentId)}&workspace_id=eq.${encodeURIComponent(workspace)}&select=id,tenant_id`))?.[0];if(!payment)return res.status(404).json({error:'Monthly payment account not found in this workspace'});
    const rows=await supa('payment_entries',{method:'POST',prefer:'return=representation',body:JSON.stringify({workspace_id:workspace,payment_id:payment.id,amount,payment_date:date,method:String(body.method||'manual').slice(0,40),reference:String(body.reference||'').slice(0,500),notes:String(body.notes||'').slice(0,1000)})});
    const status=await refreshPaymentStatus(workspace,payment.id);let receipt_jobs=[],receipt_warning=null;if(!body.suppress_thanks)try{receipt_jobs=await require('../lib/statements').queueThanks(workspace,rows)}catch(e){receipt_warning=e.message}return res.status(200).json({ok:true,entry:rows?.[0]||null,payment_status:status,receipt_jobs,receipt_warning});
  }
  if(action==='payment_entry_delete'){const row=(await supa('payment_entries?workspace_id=eq.'+encodeURIComponent(workspace)+'&id=eq.'+encodeURIComponent(body.entry_id)+'&select=*'))?.[0];if(!row)throw Error('Receipt unavailable');const p=(await supa('payments?workspace_id=eq.'+encodeURIComponent(workspace)+'&id=eq.'+encodeURIComponent(row.payment_id)+'&select=tenant_id'))?.[0];return res.status(200).json(await require('../lib/tenant-workspace95').handle(req,{action:'tenant95_entry_correct',tenant_id:p?.tenant_id,entry_id:row.id,before:{amount:Number(row.amount),payment_date:row.payment_date,method:row.method||'',reference:row.reference||'',notes:row.notes||''},delete:true}));}
  if(action==='payment_account_delete'){const p=(await supa('payments?workspace_id=eq.'+encodeURIComponent(workspace)+'&id=eq.'+encodeURIComponent(body.payment_id)+'&select=tenant_id'))?.[0];if(!p)throw Error('Account unavailable');return res.status(200).json(await require('../lib/tenant-workspace95').handle(req,{action:'tenant95_account_delete',tenant_id:p.tenant_id,payment_id:body.payment_id}));}
  if(['expense_attachment_upload164','expense_attachment_open164'].includes(action))return res.status(200).json(await require('../lib/expense-files164').handle(req,{...body,action}));
  if(action==='expense_upsert'){
    if(!(await permissionFor('edit')))return res.status(403).json({error:'You do not have permission to edit financial records'});
    const raw=body.record||{},txId=raw.bank_transaction_id==null?null:Number(raw.bank_transaction_id),recordId=raw.id==null?null:Number(raw.id);
    const payload={workspace_id:workspace,bank_transaction_id:txId,building_id:raw.building_id==null||raw.building_id===''?null:Number(raw.building_id),category:String(raw.category||'Other').slice(0,120),supplier:String(raw.supplier||'').slice(0,240),amount:Math.abs(Number(raw.amount||0)),expense_date:String(raw.expense_date||new Date().toISOString().slice(0,10)).slice(0,10),notes:String(raw.notes||'').slice(0,4000),status:['approved','ignored'].includes(String(raw.status))?String(raw.status):'approved',manual:Boolean(raw.manual)};
    let existing=null;if(recordId)existing=(await supa(`expense_records?id=eq.${recordId}&workspace_id=eq.${encodeURIComponent(workspace)}&select=*`))?.[0];
    if(!existing&&txId!=null)existing=(await supa(`expense_records?bank_transaction_id=eq.${txId}&workspace_id=eq.${encodeURIComponent(workspace)}&select=*`))?.[0];
    if(Object.hasOwn(raw,'attachments164'))payload.attachments164=await require('../lib/expense-files164').validate(req,workspace,raw.attachments164,existing,payload.building_id);
    if(existing){await supa(`expense_records?id=eq.${existing.id}&workspace_id=eq.${encodeURIComponent(workspace)}`,{method:'PATCH',body:JSON.stringify(payload)});return res.status(200).json({ok:true,record:{...existing,...payload,id:existing.id}})}
    await supa('expense_records',{method:'POST',body:JSON.stringify(payload)});const created=txId!=null?(await supa(`expense_records?bank_transaction_id=eq.${txId}&workspace_id=eq.${encodeURIComponent(workspace)}&select=*&order=id.desc&limit=1`))?.[0]:(await supa(`expense_records?workspace_id=eq.${encodeURIComponent(workspace)}&manual=eq.true&select=*&order=id.desc&limit=1`))?.[0];return res.status(200).json({ok:true,record:created||payload});
  }
  if(action==='expense_delete'){
    if(!(await permissionFor('edit')))return res.status(403).json({error:'You do not have permission to edit financial records'});const id=Number(body.id||0);if(!id)return res.status(400).json({error:'Invalid expense record'});await supa(`expense_records?id=eq.${id}&workspace_id=eq.${encodeURIComponent(workspace)}`,{method:'DELETE'});return res.status(200).json({ok:true,id});
  }
  if(action==='bank_restore_hidden131'){
    if(!(await permissionFor('edit')))return res.status(403).json({error:'Your access is view only'});
    const id=Number(body.transaction_id||0);if(!Number.isSafeInteger(id)||id<=0)throw Error('Choose a bank transaction');
    const q=`id=eq.${id}&workspace_id=eq.${encodeURIComponent(workspace)}`,tx=(await supa('bank_transactions?'+q+'&select=*'))?.[0];if(!tx)throw Error('This transaction is no longer available');
    if(tx.match_status==='financial_hidden')await supa('bank_transactions?'+q,{method:'PATCH',body:JSON.stringify({match_status:'unmatched'})});
    await supa(`expense_records?bank_transaction_id=eq.${id}&workspace_id=eq.${encodeURIComponent(workspace)}&status=eq.ignored`,{method:'DELETE'});
    return res.status(200).json({ok:true,id});
  }
  if(action==='expense_ignore'){
    if(!(await permissionFor('edit')))return res.status(403).json({error:'You do not have permission to edit financial records'});const txId=Number(body.transaction_id||0);if(!txId)return res.status(400).json({error:'Invalid bank transaction'});const tx=(await supa(`bank_transactions?id=eq.${txId}&workspace_id=eq.${encodeURIComponent(workspace)}&select=*`))?.[0];if(!tx)return res.status(404).json({error:'Bank transaction not found'});const existing=(await supa(`expense_records?bank_transaction_id=eq.${txId}&workspace_id=eq.${encodeURIComponent(workspace)}&select=*`))?.[0];const payload={workspace_id:workspace,bank_transaction_id:txId,building_id:null,category:'Other',supplier:String(body.supplier||tx.counterparty_name||'Bank transaction').slice(0,240),amount:Math.abs(Number(tx.amount||0)),expense_date:String(tx.booking_date||new Date().toISOString().slice(0,10)).slice(0,10),notes:String(body.notes||tx.remittance_information||'').slice(0,4000),status:'ignored',manual:false};if(existing)await supa(`expense_records?id=eq.${existing.id}&workspace_id=eq.${encodeURIComponent(workspace)}`,{method:'PATCH',body:JSON.stringify(payload)});else await supa('expense_records',{method:'POST',body:JSON.stringify(payload)});return res.status(200).json({ok:true,record:{...(existing||{}),...payload,id:existing?.id}});
  }
  if(action==='financial_hide_bank_income'){
    if(!(await permissionFor('edit')))return res.status(403).json({error:'You do not have permission to edit financial records'});const id=Number(body.transaction_id||0);if(!id)return res.status(400).json({error:'Invalid bank transaction'});const tx=(await supa(`bank_transactions?id=eq.${id}&workspace_id=eq.${encodeURIComponent(workspace)}&select=id,amount,match_status`))?.[0];if(!tx||Number(tx.amount||0)<=0)return res.status(404).json({error:'Incoming bank transaction not found'});await supa(`bank_transactions?id=eq.${id}&workspace_id=eq.${encodeURIComponent(workspace)}`,{method:'PATCH',body:JSON.stringify({match_status:'financial_hidden'})});return res.status(200).json({ok:true,id});
  }
  if(action==='bank_match_post'){if(!(await permissionFor('edit')))throw Error('Your access is view only');const result=await require('../lib/manual-payments').postBank95(user,workspace,body,tenantCurrentMonthlyAmount);if(!result.already_posted&&body.send_thanks!==false)try{result.receipt_jobs=await require('../lib/statements').queueThanks(workspace,result.entries,{manual:body.send_thanks===true})}catch(e){result.receipt_warning=e.message}return res.status(200).json(result);}
  if(action==='ensure_monthly_accounts'){
    if(!(await permissionFor('edit')))return res.status(200).json({ok:true,created:0});
    return res.status(200).json(await require('../lib/rent-account-generation').generate({workspace,year:body.year==null?undefined:Number(body.year),month:body.month==null?undefined:Number(body.month),day:body.day==null?undefined:Number(body.day),monthlyAmount:tenantCurrentMonthlyAmount}));
  }
  if(action==='workspace_data'){
    const w=(await supa(`workspaces?id=eq.${encodeURIComponent(workspace)}&select=id,owner_user_id,status`))?.[0];
    if(!w)return res.status(404).json({error:'Workspace not found'});
    if(String(w.status||'active')!=='active')return res.status(403).json({error:'This account is currently '+String(w.status||'inactive')});
    const memberships=await supa(`workspace_memberships?workspace_id=eq.${encodeURIComponent(workspace)}&user_id=eq.${encodeURIComponent(user.id)}&select=role`);
    const me=user;
    const role=String(w.owner_user_id)===String(user.id)?'owner':String(memberships?.[0]?.role||'viewer').toLowerCase();
    const access=admin||String(w.owner_user_id)===String(user.id)?{role:admin?'admin':'owner',scope:'all',building_ids:[]}:{...(me?.app_metadata?.mr4u_access?.[String(workspace)]||{scope:'buildings',building_ids:[]}),role};
    const tables=['owners','owner_bank_accounts','buildings','units','tenants','tenant_units','payments','payment_entries','tenant_adjustments','utility_ean_codes','meter_readings','utility_tariffs','contract_intakes','bank_connections','bank_accounts','bank_transactions','tenant_messages','tenant_message_events','tenant_reminders','tenant_indexations','expense_records','custom_reminders'];
    const {data,warnings}=await require('../lib/workspace-read88').read(supa,workspace,tables);
    if(!admin)require('../lib/workspace-read88').scope(data,access);
    return res.status(200).json({data,access:{role:access.role||role,scope:access.scope||'all',building_ids:access.building_ids||[]},workspace_id:workspace,warnings})
  }
  if(action==='workspace_update_member'){
    if(req.method!=='POST'||!(await permissionFor('manage')))return res.status(403).json({error:'Only a workspace owner or administrator can update access'});
    const allowed=['admin','editor','viewer'];if(!allowed.includes(body.role)||!['all','buildings'].includes(body.scope)||!Array.isArray(body.building_ids)||body.building_ids.some(x=>!Number.isSafeInteger(x)||x<=0))throw Error('Choose a valid role and property scope');
    const result=await supa('rpc/mr4u_member_access76',{method:'POST',body:JSON.stringify({p_workspace:workspace,p_actor:user.id,p_user:String(body.user_id||''),p_role:body.role,p_scope:body.scope,p_buildings:body.building_ids})});return res.status(200).json(result);
  }
  if(action==='workspace_info'){
    const w=(await supa(`workspaces?id=eq.${workspace}&select=*`))?.[0]||null;let memberships=await supa(`workspace_memberships?workspace_id=eq.${workspace}&select=*`);const users=await authUsers();const umap=new Map(users.map(x=>[String(x.id),x]));memberships=(memberships||[]).map(m=>{const u=umap.get(String(m.user_id));const a=u?.app_metadata?.mr4u_access?.[String(workspace)]||{};return {...m,email:m.email||u?.email||'',display_name:m.display_name||u?.user_metadata?.display_name||'',...(admin||String(w?.owner_user_id)===String(user.id)||((memberships||[]).some(x=>String(x.user_id)===String(user.id)&&x.role==='admin')&&(umap.get(String(user.id))?.app_metadata?.mr4u_access?.[String(workspace)]?.scope||'all')!=='buildings')?{access_scope:a.scope||'all',building_ids:a.scope==='buildings'?(a.building_ids||[]):[]}:{}),scope_label:a.scope==='buildings'?`${(a.building_ids||[]).length} selected building${(a.building_ids||[]).length===1?'':'s'}`:'Whole account'}});const owner=w?.owner_user_id?umap.get(String(w.owner_user_id)):null;if(w?.owner_user_id&&!memberships.some(m=>String(m.user_id)===String(w.owner_user_id)))memberships.unshift({workspace_id:workspace,user_id:w.owner_user_id,role:'owner',email:owner?.email||'',display_name:owner?.user_metadata?.display_name||'',scope_label:'Whole account'});const current=umap.get(String(user.id));let role=String(w?.owner_user_id)===String(user.id)?'owner':String((memberships||[]).find(m=>String(m.user_id)===String(user.id))?.role||'viewer').toLowerCase();const access=current?.app_metadata?.mr4u_access?.[String(workspace)]||{role,scope:'all',building_ids:[]};return res.status(200).json({workspace:w,memberships,current_user_id:user.id,navigation_order:current?.user_metadata?.mr4u_navigation?.[String(workspace)]||null,platform_admin:admin,user_limit:userLimitFromAuth(owner),bank_auto_check:require('../lib/bank-permissions141').allows(require('../lib/bank-permissions141').policy(owner,workspace)),bank_access:require('../lib/bank-permissions141').policy(owner,workspace),rent_payment_defaults:require('../lib/payment-defaults180').read(owner,workspace),bank_schedule:{configured:!!process.env.CRON_SECRET,times:['08:45','14:00','17:40','21:00'],time_zone:'Europe/Brussels'},bank_match_settings:bankMatchSettings(owner),email_settings:emailSettings(owner),upgrade_request:upgradeRequest(owner),support_thread:supportThread(owner),support_email:'contact@managerent4u.com',current_access:{role:access.role||role,scope:access.scope||'all',building_ids:access.building_ids||[]}})
  }
  if(action==='admin_list'){
    if(!admin)return res.status(403).json({error:'Administrator only'});let workspaces=await supa('workspaces?select=*&order=created_at.desc');const profiles=await supa('user_profiles?select=user_id,email,display_name,active_workspace_id');const users=await authUsers();const memberships=await supa('workspace_memberships?select=workspace_id,user_id');const units=await supa('units?select=workspace_id,id');const owners141=await supa('owners?select=workspace_id,id,name');const umap=new Map(users.map(x=>[String(x.id),x]));workspaces=(workspaces||[]).map(w=>{const owner=umap.get(String(w.owner_user_id));const memberIds=new Set((memberships||[]).filter(m=>String(m.workspace_id)===String(w.id)).map(m=>String(m.user_id)));memberIds.add(String(w.owner_user_id));return {...w,user_limit:userLimitFromAuth(owner),bank_auto_check:require('../lib/bank-permissions141').allows(require('../lib/bank-permissions141').policy(owner,w.id)),bank_access:require('../lib/bank-permissions141').policy(owner,w.id),owners:(owners141||[]).filter(o=>String(o.workspace_id)===String(w.id)).map(o=>({id:o.id,name:o.name})),users_used:memberIds.size,units_used:(units||[]).filter(u=>String(u.workspace_id)===String(w.id)).length,upgrade_request:upgradeRequest(owner),support_thread:supportThread(owner),owner_email:owner?.email||''}});return res.status(200).json({workspaces,profiles,support_email:'contact@managerent4u.com'})
  }
  if(action==='admin_create_customer'){
    if(!admin)return res.status(403).json({error:'Administrator only'});const email=String(body.email||'').trim().toLowerCase();if(!email)return res.status(400).json({error:'Email required'});const limits={unit_limit:planLimit114(body.unit_limit,2),owner_limit:planLimit114(body.owner_limit,1),building_limit:planLimit114(body.building_limit,1)};const temp=crypto.randomBytes(24).toString('base64url');const u=await authAdmin('users',{method:'POST',body:JSON.stringify({email,password:temp,email_confirm:true,app_metadata:{mr4u_initial_password_pending:true},user_metadata:{display_name:body.name||''}})});await new Promise(r=>setTimeout(r,300));const wr=(await supa(`workspaces?owner_user_id=eq.${u.id}&select=*`))?.[0];if(wr){await supa(`workspaces?id=eq.${wr.id}`,{method:'PATCH',body:JSON.stringify({name:body.workspace_name||body.name||email.split('@')[0],...limits})});await setUserLimit(u.id,body.user_limit||1);await setBankAuto(u.id,Boolean(body.bank_auto_check))}await requestReset(email,'invite');return res.status(200).json({ok:true})
  }
  if(action==='admin_update_workspace'){
    if(!admin)return res.status(403).json({error:'Administrator only'});
    const id=String(body.workspace_id||''),w=(await supa(`workspaces?id=eq.${encodeURIComponent(id)}&select=*`))?.[0];if(!w)return res.status(404).json({error:'Customer account not found'});
    const patch={};if(body.status!=null){if(!['active','pending','suspended'].includes(body.status))throw Error('Choose a valid account status.');patch.status=body.status}
    for(const k of ['unit_limit','owner_limit','building_limit'])if(body[k]!=null){const n=Number(body[k]);if(!Number.isInteger(n)||n<0||n>100000000)throw Error('Limits must be whole numbers from 0 to 100,000,000.');patch[k]=n}
    if(body.user_limit!=null&&(!Number.isInteger(Number(body.user_limit))||Number(body.user_limit)<1||Number(body.user_limit)>1000000))throw Error('Enter a valid user limit.');
    if(body.name!=null)patch.name=String(body.name).slice(0,160);
    const ownerId=w.owner_user_id,u=ownerId?await authUserById(ownerId):null;let bankPolicy=null;
    if(body.bank_access!==undefined){if(!u)throw Error('Customer login not found');const owners=await supa(`owners?workspace_id=eq.${encodeURIComponent(id)}&select=id`);bankPolicy=require('../lib/bank-permissions141').validate(body.bank_access,owners||[])}
    else if(body.bank_auto_check!==undefined)bankPolicy={mode:body.bank_auto_check?'all':'off',owner_ids:[]};
    // Validate the complete request before writing any changes.
    if(bankPolicy&&!u)throw Error('Customer login not found');
    if(bankPolicy){const app_metadata={...(u?.app_metadata||{}),mr4u_banking:{...(u?.app_metadata?.mr4u_banking||{}),[id]:bankPolicy}};await authAdmin(`users/${ownerId}`,{method:'PUT',body:JSON.stringify({app_metadata})});await setBankAuto(ownerId,bankPolicy.mode!=='off')}
    if(body.user_limit!=null&&ownerId)await setUserLimit(ownerId,Number(body.user_limit));
    if(body.clear_upgrade&&ownerId){const current=await authUserById(ownerId);await updateOwnerMeta(ownerId,{mr4u_upgrade_request:{...(upgradeRequest(current)||{}),status:'approved',resolved_at:new Date().toISOString()}})}
    if(Object.keys(patch).length)await supa(`workspaces?id=eq.${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify(patch)});
    return res.status(200).json({ok:true})
  }

  if(action==='request_upgrade'){
    const w=(await supa(`workspaces?id=eq.${workspace}&select=*`))?.[0];const ownerId=w?.owner_user_id;if(!ownerId)return res.status(404).json({error:'Workspace owner not found'});
    const reqData={status:'pending',requested_at:new Date().toISOString(),units:Math.max(2,planLimit114(body.units,5)),owners:Math.max(1,planLimit114(body.owners,1)),buildings:Math.max(1,planLimit114(body.buildings,1)),users:Math.max(1,Number(body.users||2)),bank_auto_check:Boolean(body.bank_auto_check),note:String(body.note||'').slice(0,1000)};
    await updateOwnerMeta(ownerId,{mr4u_upgrade_request:reqData});
    try{await sendEmail('contact@managerent4u.com','ManageRent4U upgrade request',`<div style="font-family:Arial,sans-serif"><h2>Upgrade request</h2><p><b>${String(w?.name||'Workspace')}</b></p><p>Units / tenants: ${reqData.units}<br>Owners: ${reqData.owners}<br>Buildings: ${reqData.buildings}<br>Users: ${reqData.users}<br>Auto banking: ${reqData.bank_auto_check?'Yes':'No'}</p><p>${reqData.note||''}</p></div>`)}catch(e){console.warn('upgrade email',e.message)}
    return res.status(200).json({ok:true,request:reqData});
  }
  if(action==='support_send'){
    const w=(await supa(`workspaces?id=eq.${workspace}&select=*`))?.[0];const ownerId=w?.owner_user_id;if(!ownerId)return res.status(404).json({error:'Workspace owner not found'});const owner=await authUserById(ownerId);const text=String(body.message||'').trim();if(!text)return res.status(400).json({error:'Enter a message'});const thread=supportThread(owner).slice(-99);const msg={id:crypto.randomUUID(),from:admin?'support':'customer',author_email:user.email||'',message:text.slice(0,5000),created_at:new Date().toISOString()};thread.push(msg);await updateOwnerMeta(ownerId,{mr4u_support_thread:thread});if(!admin){try{await sendEmail('contact@managerent4u.com',`Support message · ${String(w?.name||'Workspace')}`,`<div style="font-family:Arial,sans-serif"><h2>New support message</h2><p><b>${String(w?.name||'Workspace')}</b> · ${String(user.email||'')}</p><p style="white-space:pre-wrap">${text.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))}</p></div>`)}catch(e){console.warn('support email',e.message)}}return res.status(200).json({ok:true,thread});
  }
  if(action==='admin_support_reply'){
    if(!admin)return res.status(403).json({error:'Administrator only'});const wid=String(body.workspace_id||'');const w=(await supa(`workspaces?id=eq.${encodeURIComponent(wid)}&select=*`))?.[0];if(!w)return res.status(404).json({error:'Workspace not found'});const owner=await authUserById(w.owner_user_id);const text=String(body.message||'').trim();if(!text)return res.status(400).json({error:'Enter a message'});const thread=supportThread(owner).slice(-99);const msg={id:crypto.randomUUID(),from:'support',author_email:user.email||'contact@managerent4u.com',message:text.slice(0,5000),created_at:new Date().toISOString()};thread.push(msg);await updateOwnerMeta(w.owner_user_id,{mr4u_support_thread:thread});if(owner?.email){try{await sendEmail(owner.email,'ManageRent4U support reply',`<div style="font-family:Arial,sans-serif"><h2>ManageRent4U support</h2><p style="white-space:pre-wrap">${text.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]))}</p><p>Reply inside your ManageRent4U Settings → Support.</p></div>`)}catch(e){console.warn('support reply email',e.message)}}return res.status(200).json({ok:true,thread});
  }
  if(action==='admin_support_delete'){
    if(!admin)return res.status(403).json({error:'Administrator only'});const wid=String(body.workspace_id||'');const w=(await supa(`workspaces?id=eq.${encodeURIComponent(wid)}&select=owner_user_id`))?.[0];if(!w?.owner_user_id)return res.status(404).json({error:'Workspace not found'});await updateOwnerMeta(w.owner_user_id,{mr4u_support_thread:[]});return res.status(200).json({ok:true});
  }
  if(action==='share_link_create'){
    if(!(await permissionFor('edit')))return res.status(403).json({error:'Only an owner, administrator or editor can share a profile'});
    const type=String(body.entity_type||'').toLowerCase(),id=String(body.entity_id||'');if(!['owner','building','tenant'].includes(type)||!/^\d+$/.test(id))return res.status(400).json({error:'Choose a valid owner, building or tenant'});
    const table={owner:'owners',building:'buildings',tenant:'tenants'}[type],row=(await supa(`${table}?workspace_id=eq.${encodeURIComponent(workspace)}&id=eq.${encodeURIComponent(id)}&select=*`))?.[0];if(!row)return res.status(404).json({error:'Profile not found in this workspace'});
    const access=user.app_metadata?.mr4u_access?.[String(workspace)]||{scope:'buildings',building_ids:[]};
    if(type==='tenant')await require('../lib/statements').assertTenantAccess(user,workspace,id);
    if(!admin&&String(await workspaceOwner(workspace))!==String(user.id)&&access.scope==='buildings'){
      if(type==='owner')return res.status(403).json({error:'Sharing an entire owner profile requires access to the whole workspace'});
      if(type==='building'&&!(access.building_ids||[]).map(String).includes(id))return res.status(403).json({error:'This building is outside your permitted properties'});
    }
    const base=appUrl();if(!base)throw Error('Set APP_BASE_URL to your deployed website address');
    const token=crypto.randomUUID(),permanent=body.permanent===true;
    await supa('share_links',{method:'POST',body:JSON.stringify({workspace_id:workspace,entity_type:type,entity_id:Number(id),token,permanent,max_views:permanent?0:1,view_count:0,recipient_email:String(body.recipient_email||'').trim().slice(0,254)||null,share_message:String(body.share_message||'').slice(0,10000)})});
    return res.status(200).json({ok:true,token,url:base+'/?share='+token});
  }
  if(action==='tenant_adjustment_save'||action==='tenant_adjustment_delete'){
    if(!(await permissionFor('edit')))return res.status(403).json({error:'You do not have permission to change tenant adjustments'});
    const input=body.adjustment||{},id=body.adjustment_id||null;let existing=null;
    if(id){existing=(await supa(`tenant_adjustments?workspace_id=eq.${encodeURIComponent(workspace)}&id=eq.${encodeURIComponent(id)}&select=*`))?.[0];if(!existing)return res.status(404).json({error:'Adjustment not found in this workspace'});}
    const tenantId=input.tenant_id||existing?.tenant_id;if(!tenantId)return res.status(400).json({error:'Choose a tenant'});await require('../lib/statements').assertTenantAccess(user,workspace,tenantId);
    if(existing&&String(existing.tenant_id)!==String(tenantId))return res.status(400).json({error:'An adjustment cannot be moved to another tenant'});
    if(action==='tenant_adjustment_delete'){if(!existing)return res.status(400).json({error:'Choose an adjustment to delete'});await supa(`tenant_adjustments?workspace_id=eq.${encodeURIComponent(workspace)}&id=eq.${encodeURIComponent(id)}`,{method:'DELETE'});return res.status(200).json({ok:true,deleted_adjustment_id:id});}
    const amount=Number(input.amount);if(!Number.isFinite(amount)||amount<=0||amount>1e8)return res.status(400).json({error:'Enter an adjustment amount greater than zero'});
    const payment=(await supa(`payments?workspace_id=eq.${encodeURIComponent(workspace)}&id=eq.${encodeURIComponent(input.payment_id||'')}&tenant_id=eq.${encodeURIComponent(tenantId)}&select=id`))?.[0];if(!payment)return res.status(400).json({error:'Choose a monthly account belonging to this tenant'});
    const type=String(input.adjustment_type||'');if(!['credit','charge'].includes(type))return res.status(400).json({error:'Choose Credit or Charge'});
    const payload={workspace_id:workspace,tenant_id:tenantId,payment_id:payment.id,adjustment_type:type,amount:Math.round(amount*100)/100,reason:String(input.reason||'').trim().slice(0,1000),notes:String(input.notes||'').slice(0,30000),adjustment_date:String(input.adjustment_date||new Date().toISOString().slice(0,10)),status:String(input.status||'approved')};
    if(!payload.reason)return res.status(400).json({error:'Enter the reason for this adjustment'});if(!/^\d{4}-\d{2}-\d{2}$/.test(payload.adjustment_date))return res.status(400).json({error:'Choose a valid adjustment date'});if(!['approved','pending','rejected'].includes(payload.status))return res.status(400).json({error:'Choose a valid adjustment status'});
    const rows=await supa(id?`tenant_adjustments?workspace_id=eq.${encodeURIComponent(workspace)}&id=eq.${encodeURIComponent(id)}`:'tenant_adjustments',{method:id?'PATCH':'POST',body:JSON.stringify(payload)});if(!rows?.[0])throw Error('The server did not confirm the adjustment');return res.status(200).json({ok:true,adjustment:rows[0]});
  }
  if(action==='send_share_email'){
    if(!(await permissionFor('edit')))return res.status(403).json({error:'Your access is view only'});
    const message=require('../assets/statement-model').message(body.message),safe=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const to=String(body.to||'').trim();const url=String(body.url||'').trim();const title=String(body.title||'Shared property information').trim();if(!to||!url)return res.status(400).json({error:'Recipient and share link are required'});const parsed=new URL(url),origin=new URL(appUrl());if(parsed.origin!==origin.origin||!parsed.searchParams.get('share'))throw Error('Choose a valid workspace share link');const link=(await supa('share_links?workspace_id=eq.'+encodeURIComponent(workspace)+'&token=eq.'+encodeURIComponent(parsed.searchParams.get('share'))+'&revoked_at=is.null&select=id'))?.[0];if(!link)throw Error('This shared link is unavailable');const d=require('../lib/email-design');await sendEmail(to,`ManageRent4U · ${title}`,d.frame({title,body:(message?'<p style="white-space:pre-wrap">'+safe(message)+'</p>':'')+'<p>A record has been shared with you with view-only access. Browse its permitted tabs and linked records.</p>'+d.button('Open shared record',url),footer:'Anyone with this link can view the shared information. Share it privately.'}));return res.status(200).json({ok:true});
  }
  if(action==='workspace_remove_member'){
    if(!(await permissionFor('manage')))return res.status(403).json({error:'Only a workspace owner or administrator can remove users'});const target=String(body.user_id||'');const owner=await workspaceOwner(workspace);if(!target||String(target)===String(owner))return res.status(400).json({error:'The workspace owner cannot be removed'});await supa(`workspace_memberships?workspace_id=eq.${workspace}&user_id=eq.${encodeURIComponent(target)}`,{method:'DELETE'});return res.status(200).json({ok:true})
  }
  if(action==='workspace_leave'){
    const targetWorkspace=String(body.workspace_id||workspace||'');if(!targetWorkspace)return res.status(400).json({error:'Workspace required'});const w=(await supa(`workspaces?id=eq.${encodeURIComponent(targetWorkspace)}&select=id,owner_user_id`))?.[0];if(!w)return res.status(404).json({error:'Account not found'});if(String(w.owner_user_id)===String(user.id))return res.status(400).json({error:'The account owner cannot remove their own account. Transfer ownership or delete the account instead.'});const membership=(await supa(`workspace_memberships?workspace_id=eq.${encodeURIComponent(targetWorkspace)}&user_id=eq.${encodeURIComponent(user.id)}&select=workspace_id&limit=1`))?.[0];if(!membership)return res.status(404).json({error:'You do not have removable access to this account'});await supa(`workspace_memberships?workspace_id=eq.${encodeURIComponent(targetWorkspace)}&user_id=eq.${encodeURIComponent(user.id)}`,{method:'DELETE'});try{const me=await authUserById(user.id),access={...(me?.app_metadata?.mr4u_access||{})};delete access[String(targetWorkspace)];await authAdmin(`users/${user.id}`,{method:'PUT',body:JSON.stringify({user_metadata:{...(me?.user_metadata||{}),mr4u_access:access}})})}catch(e){console.warn('clear access metadata',e.message)}const list=await accessibleWorkspaces(user.id);const fallback=list[0]?.id||null;await supa('user_profiles?on_conflict=user_id',{method:'POST',prefer:'resolution=merge-duplicates,return=representation',body:JSON.stringify({user_id:user.id,email:user.email||'',display_name:user.user_metadata?.display_name||'',active_workspace_id:fallback})});return res.status(200).json({ok:true,active_workspace_id:fallback})
  }
  if(action==='admin_delete_workspace'){
    if(!admin)return res.status(403).json({error:'Administrator only'});const id=String(body.workspace_id||'');const wr=(await supa(`workspaces?id=eq.${encodeURIComponent(id)}&select=owner_user_id`))?.[0];if(!wr)return res.status(404).json({error:'Workspace not found'});if(String(wr.owner_user_id)===String(user.id))return res.status(400).json({error:'Your administrator workspace cannot be deleted'});
    const members=await supa(`workspace_memberships?workspace_id=eq.${encodeURIComponent(id)}&select=user_id`);const ids=new Set((members||[]).map(m=>String(m.user_id)));ids.add(String(wr.owner_user_id));
    await supa(`workspace_memberships?workspace_id=eq.${encodeURIComponent(id)}`,{method:'DELETE'});
    for(const uid of ids){if(!uid||uid===String(user.id))continue;const otherMembership=await supa(`workspace_memberships?user_id=eq.${encodeURIComponent(uid)}&workspace_id=neq.${encodeURIComponent(id)}&select=workspace_id&limit=1`);const otherOwned=await supa(`workspaces?owner_user_id=eq.${encodeURIComponent(uid)}&id=neq.${encodeURIComponent(id)}&select=id&limit=1`);const fallback=otherOwned?.[0]?.id||otherMembership?.[0]?.workspace_id||null;if(fallback){await supa(`user_profiles?user_id=eq.${encodeURIComponent(uid)}`,{method:'PATCH',body:JSON.stringify({active_workspace_id:fallback})})}else{try{await authAdmin(`users/${uid}`,{method:'DELETE'})}catch(e){console.warn('delete user',uid,e.message)}}}
    await supa(`workspaces?id=eq.${encodeURIComponent(id)}`,{method:'DELETE'});return res.status(200).json({ok:true})
  }
  return res.status(400).json({error:'Unknown action'});
}catch(e){console.error('SYSTEM_API',e);return res.status(e.status||400).json({error:/workspace_invitations92|owner_documents92|photo_url|contact_person|send_time/.test(e.message||'')&&/schema cache|does not exist|could not find/i.test(e.message||'')?'Run setup/V10.22.92-OWNERS-ACCESS.sql in the Supabase SQL Editor, then refresh.':e.message||String(e)})}}
