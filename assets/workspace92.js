(()=>{'use strict';

const h=(...args)=>MR4UCopy122.decorate(React.createElement(...args)),
{useState:S,
useEffect:E,
useRef:R}=React,
same=(a,
b)=>String(a)===String(b),
call=(a,
b={})=>Auth88.system(a,
b),
ic=(name='users',size=18)=>{const paths={folder:'M3 5h7l2 3h9v12H3ZM3 8h18',file:'M14 2H5v20h14V7ZM14 2v6h5',bank:'M3 9h18M4 21h16M6 10v8M10 10v8M14 10v8M18 10v8M2 7l10-5 10 5Z',share:'M8 11l7-4M8 13l7 4M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M21 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0',edit:'M15 4l5 5M4 20l4-1L21 6l-5-4L3 15Z'};return paths[name]?h('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.6,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:paths[name]})):h(StudioIcon,{name:name==='overview'?'home':name,size})},
edit=()=>canEditWorkspace(),
money=v=>eur(Number(v||0));

const btn=(label,
fn,
primary=false,
disabled=false)=>h('button',
{type:'button',
className:primary?'primary':'',
onClick:fn,
disabled},
label),
tag=(label,
tone='')=>h('span',
{className:'u92-tag '+(/^(unpaid|not paid)$/i.test(label)?'unpaid':/^(partly paid|part paid)$/i.test(label)?'partial':/^(paid|settled)$/i.test(label)?'paid':tone)},
label),
empty=(title,
sub)=>h('div',
{className:'u92-empty'},
ic('file',
30),
h('h3',
null,
title),
sub&&h('p',
null,
sub)),
err=s=>s&&h('p',
{className:'u92-error',
role:'alert'},
s),
field=(label,
value,
onChange,
type='text',
extra={})=>h('label',
{className:'u92-field'},
h('span',
null,
label),
h(type==='textarea'?'textarea':'input',
{'aria-label':label,
type:type==='textarea'?undefined:type,
placeholder:type==='text'?label:undefined,
value:value??'',
onChange:e=>onChange(e.target.value),
...extra})),
select=(label,
value,
onChange,
options)=>h('label',
{className:'u92-field'},
h('span',
null,
label),
h('select',
{'aria-label':label,
value,
onChange:e=>onChange(e.target.value)},
...options.map(([v,
l])=>h('option',
{key:v,
value:v},
l))));

const panel=(title,
body,
action)=>h('section',
{className:'u92-panel'},
h('header',
null,
h('h3',
null,
title),
action),
body),
head=(title,
sub,
actions)=>h('header',
{className:'u92-title'},
h('div',
null,
h('span',
{className:'u92-eyebrow'},
'MANAGERENT4U'),
h('h1',
null,
title),
h('p',
null,
sub)),
h('div',
{className:'u92-actions'},
actions));

function Drawer({title,
onClose,
children,
footer,
busy=false,
wide=false,className=''}){const ref=R(),closeRef135=R(onClose);closeRef135.current=onClose;
E(()=>{const prior=document.activeElement;
ref.current?.focus();
function key(e){if(e.key==='Escape'&&!busy)closeRef135.current();
if(e.key==='Tab'){const nodes=[...ref.current.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href]')].filter(x=>x.offsetParent!==null),
first=nodes[0],
last=nodes.at(-1);
if(e.shiftKey&&document.activeElement===first){e.preventDefault();
last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();
first?.focus()}}}document.addEventListener('keydown',
key);
return()=>{document.removeEventListener('keydown',
key);
prior?.isConnected&&prior.focus()}},
[busy]);
return ReactDOM.createPortal(h('div',
{className:'u92-overlay',
onMouseDown:e=>{if(e.target===e.currentTarget&&!busy)onClose()}},
h('section',
{className:'u92-drawer'+(wide?' o94-wide-drawer':'')+' '+className,
role:'dialog',
'aria-modal':true,
'aria-label':title,
tabIndex:-1,
ref},
h('header',
null,
h('h2',
null,
title),
btn('Close',
onClose,
false,
busy)),
h('div',
{className:'u92-drawer-body'},
children),
footer&&h('footer',
null,
footer))),
document.body)}
const roleLabel=r=>({owner:'Workspace owner',
admin:'Administrator',
editor:'Editor',
viewer:'Viewer'})[r]||r;

const roleCopy=r=>r==='viewer'?'Can browse permitted tabs and documents. Cannot add, edit, delete or send.':r==='editor'?'Can add and edit records within the selected access.':'Can manage users and settings. Whole-workspace administrators can manage invitations.';

function RoleChoices110({d,set}){return h(React.Fragment,null,h('h3',null,'Choose a role'),h('div',
{className:'u92-roles'},
...['viewer',
'editor',
'admin'].map(r=>h('button',
{type:'button',
key:r,
className:d.role===r?'selected':'',
onClick:()=>set({...d,
role:r})},
ic(r==='viewer'?'users':r==='editor'?'edit':'settings'),
h('b',
null,
roleLabel(r)),
h('small',
null,
roleCopy(r))))))}
function Permissions({d,set,db,hideRoles=false}){db=MR4UAlpha201.db(db);return h(React.Fragment,null,!hideRoles&&h(RoleChoices110,{d,set}),
select('Record access',
d.scope,
v=>set({...d,
scope:v}),
[['all',
'Whole workspace'],
['buildings',
'Selected properties']]),
d.scope==='buildings'&&h('fieldset',
{className:'u92-checks'},
h('legend',
null,
'Select properties'),
...(db.buildings||[]).map(b=>h('label',
{key:b.id},
h('input',
{type:'checkbox',
checked:d.building_ids.map(String).includes(String(b.id)),
onChange:e=>set({...d,
building_ids:e.target.checked?[...d.building_ids,
b.id]:d.building_ids.filter(id=>!same(id,
b.id))})}),
MR4UAddress.short(b)))),
h('p',
{className:'u92-note'},
'Includes permitted records linked to these properties. Mixed-property tenant accounts remain protected.'))}
function Invite({db,
onClose,
onDone}){const [step,
stepTo]=S(0),
[d,
set]=S({email:'',
name:'',
role:'viewer',
scope:'all',
building_ids:[],
message:''}),
[busy,
B]=S(false),
[error,
X]=S(''),
id=R(crypto.randomUUID());
const valid=()=>{if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())){X('Enter a valid email address.');
return false}if(step>0&&d.scope==='buildings'&&!d.building_ids.length){X('Select at least one property.');
return false}X('');
return true};
async function save(){if(busy||!valid())return;
B(true);
X('');
try{const r=await call('access92_invite',
{...d,
request_id:id.current});
if(r.warning){onDone(r.invite_link);appAlert(r.warning+' Manage this saved invitation from the Invitations tab.');return}onDone(r.invite_link);
showSaved('Invitation sent')}catch(e){X(e.message)}finally{B(false)}}return h(Drawer,
{title:'Invite a user',
onClose,
busy,
footer:h(React.Fragment,
null,
btn(step?'Back':'Cancel',
()=>step?stepTo(step-1):onClose(),
false,
busy),
btn(step===2?'Send invitation':'Continue',
()=>step===2?save():valid()&&stepTo(step+1),
true,
busy))},
h('nav',
{className:'u92-steps'},
...['Person',
'Permissions',
'Review'].map((v,
i)=>h('span',
{key:v,
className:i===step?'selected':''},
i+1,
' ',
v))),
err(error),
step===0?h(React.Fragment,
null,
field('Full name',
d.name,
v=>set({...d,
name:v})),
field('Email address',
d.email,
v=>set({...d,
email:v}),
'email'),
h(RoleChoices110,{d,set}),
h('p',
{className:'u92-note'},
'They use their own login. Access starts after they accept the invitation.')):step===1?h(Permissions,
{d,
set,
db,hideRoles:true}):h(React.Fragment,
null,
panel('Review invitation',
h('dl',
{className:'u92-facts'},
...Object.entries({Name:d.name||'Not provided',
Email:d.email,
Role:roleLabel(d.role),
Access:d.scope==='all'?'Whole workspace':d.building_ids.map(id=>db.buildings.find(b=>same(b.id,
id))?.name).join(', ')}).map(([k,
v])=>h('div',
{key:k},
h('dt',
null,
k),
h('dd',
null,
v))))),
h('p',
{className:'u92-note'},
roleCopy(d.role)),
field('Invitation message (optional)',
d.message,
v=>set({...d,
message:v}),
'textarea')))}
MemberInvite=Invite;

window.InviteAccept92=function({onAccepted,
onCancel}){const token=new URLSearchParams(location.search).get('invite_token'),
[data,
D]=S(null),
[error,
X]=S(''),
[busy,
B]=S(false);
E(()=>{let live=true;
call('access92_invite_view',
{token}).then(r=>live&&D(r)).catch(e=>live&&X(e.message));
return()=>{live=false}},
[token]);
return h('main',
{className:'u92-join'},
h('div',
null,
h('b',{className:'b154-inline'},h('img',{src:'assets/workspace-brand72.svg?v=168',width:32,height:32,alt:''}),'ManageRent4U'),
h('h1',
null,
data?'Join '+data.workspace_name:'Your workspace invitation'),
err(error),
!data&&!error&&h('p',
{role:'status'},
'Checking invitation…'),
data&&h(React.Fragment,
null,
h('p',
null,
data.email),
tag(roleLabel(data.role)),
h('p',
null,
data.scope==='all'?'Whole workspace':data.building_ids.length+' selected properties'),
h('p',
null,
roleCopy(data.role)),
btn(busy?'Joining…':'Accept invitation',
async()=>{B(true);
X('');
try{const accepted=await call('access92_accept',{token});await sb.auth.refreshSession();await call('workspace_select',{workspace_id:accepted.workspace_id});const current=(await sb.auth.getSession()).data.session;if(current)sessionStorage.setItem('mr4u_workspace_chosen88',Auth88.sessionKey(current));
const u=new URL(location.href);
u.searchParams.delete('invite_token');
u.searchParams.delete('email');
history.replaceState({},
'',
u.pathname+u.search);
await onAccepted()}catch(e){X(e.message)}finally{B(false)}},
true,
busy||!['pending',
'accepted'].includes(data.status))),
btn('Sign out',
onCancel,
false,
busy)))};

function Share({entityType,
entityId,
onClose}){const db=window.__MR4U_LIVE_DB||{},
[type,
T]=S(entityType||'tenant'),
[id,
I]=S(entityId||''),
[to,
V]=S(''),
[message,
M]=S(''),
[permanent,
P]=S(false),
[step,
Q]=S(0),
[error,
X]=S(''),
[busy,
B]=S(false),
saved=R(null);
const records=db[{owner:'owners',
building:'buildings',
tenant:'tenants'}[type]]||[],
record=records.find(r=>same(r.id,
id));
function validate(){if(!record){X('Choose a record.');
return false}if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to.trim())){X('Enter one valid recipient email.');
return false}X('');
return true}async function send(){if(busy||!validate())return;
B(true);
X('');
try{if(!saved.current)saved.current=await call('share_link_create',
{entity_type:type,
entity_id:id,
permanent,
recipient_email:to.trim(),
share_message:message});
await call('send_share_email',
{to:to.trim(),
url:saved.current.url,
title:'Shared '+({building:'property'}[type]||type)+' · '+record.name,
message});
showSaved('Share email sent');
onClose()}catch(e){X(e.message)}finally{B(false)}}return h(Drawer,
{title:'Share a record',
wide:true,
onClose,
busy,
footer:h(React.Fragment,
null,
btn(step?'Back':'Cancel',
()=>{if(saved.current)return onClose();
step?Q(0):onClose()},
false,
busy),
btn(step?'Send secure link':'Review',
()=>step?send():validate()&&Q(1),
true,
busy))},
err(error),
step?h(React.Fragment,
null,
panel(record?.name,
h('dl',
{className:'u92-facts'},
h('div',
null,
h('dt',
null,
'Recipient'),
h('dd',
null,
to)),
h('div',
null,
h('dt',
null,
'Access'),
h('dd',
null,
'View only · '+(permanent?'Until revoked':'One-time link'))))),
h('p',
null,
message),
h('p',
{className:'u92-note'},
'Can browse permitted tabs and linked records. Cannot add, edit, delete, record payments or send messages. Private management tasks and notes are excluded.')):h(React.Fragment,
null,
h('div',{className:'a101-share-layout'},h('section',null,h('h3',null,'What do you want to share?'),h('div',{className:'a101-share-types'},...[["owner","users","Owner"],["building","home","Property"],["tenant","users","Tenant"]].map(([v,i,l])=>h('button',{key:v,type:'button','aria-pressed':type===v,className:type===v?'primary':'',onClick:()=>{T(v);I('')}},ic(i,22),l))),select('Shared record',
id,
I,
[['',
'Choose a record'],
...records.map(r=>[r.id,
r.name||r.address])]),
field('Recipient email',
to,
V,
'email'),
field('Message (optional)',
message,
M,
'textarea'),
),h('section',{className:'a101-share-access'},h('h3',null,'Access'),tag('View only'),h('h3',null,'Link duration'),...[[false,'One-time link','Can be opened once'],[true,'Ongoing until revoked','Can be opened multiple times']].map(([v,l,help])=>h('label',{className:'a101-share-radio',key:l},h('input',{type:'radio',name:'shareDuration101',checked:permanent===v,onChange:()=>P(v)}),h('span',null,h('b',null,l),h('small',null,help)))),
h('p',
{className:'u92-note'},
'Anyone with this link can view the shared information. Share it privately.')))))}
const NativeShare=ShareButton;

ShareButton=function({entityType,
id,
triggerRequest=0,
hideTrigger=false}){const [open,
O]=S(false);
E(()=>{if(triggerRequest>0)O(true)},
[triggerRequest]);
return h(React.Fragment,
null,
!hideTrigger&&btn(h(React.Fragment,
null,
ic('share'),
'Share'),
()=>O(true),
false,
!edit()),
open&&h(Share,
{entityType,
entityId:id,
onClose:()=>O(false)}))};

window.UsersWorkspace76=function({tree,
info,
db,
load,
onInvite}){const [tab,
T]=S('members'),
[query,
Q]=S(''),
[role,
F]=S('all'),
[data,
D]=S({invitations:[],
links:[]}),
[error,
X]=S(''),
[busy,
B]=S(false),
[invite,
V]=S(false),
[share,
H]=S(false),
[member,
M]=S(null),
[draft,
G]=S(null),
[review,
J]=S(false),
[loading,
L]=S(true);
const manage=['owner',
'admin'].includes(info.current_access?.role)&&info.current_access?.scope!=='buildings',
members=info.memberships||[];
async function refresh(){if(!manage){L(false);
return}L(true);
try{D(await call('access92_list'));
X('')}catch(e){X(e.message)}finally{L(false)}}E(()=>{refresh()},
[info.workspace?.id,
manage]);
async function act(fn){if(busy)return;
B(true);
X('');
try{await fn();
await refresh()}catch(e){X(e.message)}finally{B(false)}}const filtered=members.filter(m=>(role==='all'||m.role===role)&&[m.email,
m.display_name].join(' ').toLowerCase().includes(query.toLowerCase()));
return h('div',
{className:'u92-page'},
head('Users & roles',
'Manage your team members, invitations and shared records.',
h(React.Fragment,
null,
btn('Refresh',
refresh,
false,
busy),
btn(h(React.Fragment,
null,
ic('plus'),
'Invite user'),
()=>{if(info.user_limit&&members.length>=info.user_limit){appAlert('This workspace has reached its user limit. Request more users in Settings before inviting.');return}V(true)},true,!manage))),
err(error),
h('div',
{className:'u92-metrics'},
...[[members.length,
'Workspace users'],
[data.invitations.filter(i=>i.status==='pending').length,
'Pending invitations'],
[data.links.filter(i=>!i.revoked_at).length,
'Shared links']].map(([v,
k])=>panel(k,
h('strong',
null,
v)))),
h('nav',
{className:'u92-tabs'},
...['members',
'invitations',
'links'].map(v=>btn(({members:'Team members',
invitations:'Invitations',
links:'Shared links'})[v],
()=>T(v),
tab===v))),
!manage&&h('p',
{className:'u92-note'},
'Only whole-workspace administrators can manage invitations and shared links.'),
tab==='members'?panel('Team members',
h(React.Fragment,
null,
h('div',
{className:'u92-toolbar'},
field('Search people',
query,
Q),
select('Filter role',
role,
F,
[['all',
'All roles'],
...['owner',
'admin',
'editor',
'viewer'].map(r=>[r,
roleLabel(r)])])),
h('div',
{className:'u92-table'},
h('table',
null,
h('thead',
null,
h('tr',
null,
...['User',
'Role',
'Access',
'Status',
'Actions'].map(v=>h('th',
{key:v},
v)))),
h('tbody',
null,
...filtered.map(m=>h('tr',
{key:m.user_id},
h('td',
null,
h('div',
{className:'u92-person'},
h('span',
{className:'u92-avatar'},
initials(m.display_name||m.email)),
h('span',
null,
h('b',
null,
m.display_name||m.email),
h('small',
null,
m.email)))),
h('td',
null,
tag(roleLabel(m.role))),
h('td',
null,
m.scope_label||'Whole workspace'),
h('td',
null,
tag('Active',
'green')),
h('td',
null,
h(More65,
{label:'Actions for '+(m.display_name||m.email)},
btn('View access',
()=>{M(m);
G(null)}),
btn('Edit permissions',
()=>{M(m);
G({user_id:m.user_id,
role:m.role,
scope:m.access_scope||'all',
building_ids:m.building_ids||[]});
J(false)},
false,
!manage||m.role==='owner'||same(m.user_id,
info.current_user_id)),
btn('Remove access',
()=>act(async()=>{if(!await appConfirm('Remove access for '+m.email+'? Saved property and tenant records remain.'))return;
await call('workspace_remove_member',
{user_id:m.user_id});
await load();
showSaved('Access removed')}),
false,
!manage||m.role==='owner'||same(m.user_id,
info.current_user_id))))))))),
!filtered.length&&empty('No matching people',
'Try a different name or role.'))):!manage?empty('Administrator access required'):loading?empty('Loading access records…'):tab==='invitations'?panel('Invitations',
h(React.Fragment,
null,
...data.invitations.map(i=>h('article',
{className:'u92-line',
key:i.id},
h('div',
null,
h('b',
null,
i.name||i.email),
h('small',
null,
i.email+' · '+roleLabel(i.role))),
tag(i.status),
tag('Email '+i.mail_status),
h(More65,
{label:'Invitation actions for '+i.email},
btn('Resend invitation',
()=>act(async()=>{const r=await call('access92_resend',
{id:i.id});
if(r.warning)throw Error(r.warning);
showSaved('Invitation resent')}),
false,
!['pending',
'expired'].includes(i.status)||busy),
btn('Cancel invitation',
()=>act(async()=>{if(await appConfirm('Cancel invitation for '+i.email+'?'))await call('access92_cancel',
{id:i.id})}),
false,
!['pending',
'expired'].includes(i.status)||busy)))),
!data.invitations.length&&empty('No invitations yet',
'Invite someone to your workspace.'))):panel('Shared links',
h(React.Fragment,
null,
h('p',
{className:'u92-note'},
'Recipients can browse the shared record and its permitted tabs. Sharing does not grant workspace editing access.'),
...data.links.map(l=>{const r=(db[{owner:'owners',
building:'buildings',
tenant:'tenants'}[l.entity_type]]||[]).find(r=>same(r.id,
l.entity_id)),
state=l.revoked_at?'Revoked':l.expires_at&&Date.parse(l.expires_at)<Date.now()?'Expired':!l.permanent&&Number(l.view_count)>=Number(l.max_views||1)?'Used':'Active';
return h('article',
{className:'u92-line',
key:l.id},
h('div',
null,
h('b',
null,
r?.name||l.entity_type+' '+l.entity_id),
h('small',
null,
l.recipient_email||'Recipient not recorded')),
tag('View only'),
tag(state),
h(More65,
{label:'Shared link actions'},
btn('Copy link',
()=>copyText(l.url,
'Link copied'),
false,
state!=='Active'),
btn('Open shared record',
async()=>{try{const d=await call('view_record',{entity_type:l.entity_type,entity_id:l.entity_id});window.MR4U92.preview(d)}catch(e){X(e.message)}},
false,
state!=='Active'),
btn('Revoke link',
()=>act(async()=>{if(await appConfirm('Revoke this link? The recipient can no longer open it. Saved records remain.'))await call('access92_revoke',
{id:l.id})}),
false,
state==='Revoked'||busy)))}),
!data.links.length&&empty('No shared links yet'),
btn('Share a record',
()=>H(true),
true))),
invite&&h(Invite,
{db,
onClose:()=>V(false),
onDone:()=>{V(false);
refresh()}}),
share&&h(Share,
{onClose:()=>{H(false);
refresh()}}),
member&&h(Drawer,
{title:draft?'Edit permissions':'User access',
onClose:()=>{M(null);
G(null)},
busy,
footer:draft?h(React.Fragment,
null,
btn(review?'Back':'Cancel',
()=>review?J(false):M(null),
false,
busy),
btn(review?'Confirm changes':'Review changes',
()=>{if(draft.scope==='buildings'&&!draft.building_ids.length){X('Choose at least one property');
return}if(!review)return J(true);
act(async()=>{await call('workspace_update_member',
draft);
await load();
M(null);
G(null);
showSaved('Access updated')})},
true,
busy)):btn('Close',
()=>M(null))},
h('h3',
null,
member.display_name||member.email),
h('p',
null,
member.email),
draft&&!review?h(Permissions,
{d:draft,
set:G,
db}):h(React.Fragment,
null,
tag(roleLabel((draft||member).role)),
h('p',
null,
draft?draft.scope==='all'?'Whole workspace':draft.building_ids.length+' selected properties':member.scope_label),
h('p',
{className:'u92-note'},
roleCopy((draft||member).role))),
err(error)))};

window.PlatformUsers92=function(p){const [view,V]=S('team');return h(React.Fragment,null,h('nav',{className:'u92-tabs u92-page'},btn('Workspace users & sharing',()=>V('team'),view==='team'),btn('Subscriber administration',()=>V('subscribers'),view==='subscribers')),view==='team'?h(window.UsersWorkspace76,p):p.tree)};
const periodNow=()=>{const d=new Date();
return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,
'0')};

function ownerModel(owner,
db,
period){const buildings=(db.buildings||[]).filter(b=>same(b.owner_id,
owner.id)),
ids=new Set(buildings.map(b=>String(b.id))),
units=(db.units||[]).filter(u=>ids.has(String(u.building_id))),
tenants=(db.tenants||[]).filter(t=>unitsForTenant(db,
t.id).some(u=>ids.has(String(u.building_id)))),
rows=tenants.map(t=>{const exclusive=unitsForTenant(db,
t.id).every(u=>ids.has(String(u.building_id))),
r=tenantStatementModel(t,
db).rows.find(r=>String(r.year)+'-'+String(r.monthNumber||r.monthNum||'').padStart(2,
'0')===period||db.payments.some(p=>same(p.id,
r.id)&&+p.year===+period.slice(0,
4)&&+p.month===+period.slice(5)));
return {tenant:t,
row:exclusive?r:null,
review:!exclusive}}),
sum=k=>rows.reduce((n,
x)=>n+Number(x.row?.[k]||0),
0);
return {buildings,
units,
tenants,
rows,
due:sum('due'),
paid:sum('paid'),
balance:sum('bal')}}
function Person({owner}){return h('div',
{className:'u92-person'},
owner.photo_url?h('img',
{className:'u92-avatar',
src:owner.photo_url,
alt:'',
onError:e=>{e.currentTarget.style.visibility='hidden'}}):h('span',
{className:'u92-avatar'},
initials(owner.name)),
h('div',
null,
h('b',
null,
owner.name),
h('small',
null,
owner.email||'No email provided')))}
Owners=function({db,setModal,reload}){db=MR4UAlpha201.db(db);
 const [query,Q]=MR4UFlow119.useMemory('owners:search',''),[status,F]=MR4UFlow119.useMemory('owners:status','active'),[view,V]=MR4UFlow119.useMemory('owners:view','list'),owners=db.owners||[],rows=owners.filter(o=>(status==='all'||status==='archived'?status==='all'||!!o.archived_at:!o.archived_at)&&[o.name,o.email,o.address].join(' ').toLowerCase().includes(query.toLowerCase())).sort((a,b)=>MR4UAlpha201.compare(a.name,b.name)),models=rows.map(o=>({o,m:ownerModel(o,db,periodNow())}));
 function open(o,tab='overview'){setModal({type:'ownerHub',item:o,tab})}
 function menu(o){return h(More65,{label:'Actions for '+o.name},btn('View owner',()=>open(o)),btn('Edit details',()=>setModal({type:'owner',item:o,parent:{type:'ownerHub',item:o,tab:'overview'}}),false,!edit()),btn('Send message',()=>open(o,'messages'),false,!edit()),btn('Send statement',()=>open(o,'financials'),false,!edit()),h(ShareButton,{entityType:'owner',id:o.id}),btn(o.archived_at?'Restore owner':'Archive owner',async()=>{if(!await appConfirm((o.archived_at?'Restore ':'Archive ')+o.name+'? Saved properties, tenants and financial history remain.'))return;try{await call('owners92_archive',{owner_id:o.id,archived:!o.archived_at});await reload();showSaved(o.archived_at?'Owner restored':'Owner archived')}catch(e){appAlert(e.message)}},false,!edit()))}
 const totals=[['Owners',rows.length,'users'],['Properties',new Set(models.flatMap(x=>x.m.buildings.map(b=>String(b.id)))).size,'property'],['Units',new Set(models.flatMap(x=>x.m.units.map(u=>String(u.id)))).size,'home'],['Received this month',money(models.reduce((s,x)=>s+x.m.paid,0)),'check']];
 const summary=h('div',{className:'mr112-owner-summary'},...totals.map(([label,value,icon])=>h('section',{key:label},h('span',{className:'mr112-summary-icon'},ic(icon,22)),h('div',null,h('small',null,label),h('strong',null,value)))));
 const toolbar=h('div',{className:'u92-toolbar mr112-owner-toolbar'},field('Search owners',query,Q),select('Owner status',status,F,[['active','Active owners'],['archived','Archived owners'],['all','All owners']]),h('div',{className:'mr112-view-switch',role:'group','aria-label':'Owner directory view'},btn(h(React.Fragment,null,ic('list',15),'List'),()=>V('list'),view==='list'),btn(h(React.Fragment,null,ic('grid',15),'Cards'),()=>V('cards'),view==='cards')));
 const cards=h('div',{className:'u92-owner-grid mr112-owner-cards'},...models.map(({o,m})=>{
  const counts=h('div',{className:'mr112-owner-card-counts'},h('span',null,h('b',null,m.buildings.length),' properties'),h('span',null,h('b',null,m.units.length),' units'));
  const financial=h('dl',null,h('div',null,h('dt',null,'Received this month'),h('dd',{className:'mr112-money green'},money(m.paid))),h('div',null,h('dt',null,'Outstanding this month'),h('dd',{className:'mr112-money '+(m.balance>0?'amber':'')},money(m.balance))));
  return h('article',{key:o.id,className:'mr112-owner-card'},h('div',{className:'mr112-owner-card-head'},h('button',{className:'u92-record',onClick:()=>open(o)},h(Person,{owner:o})),menu(o)),counts,financial,h('footer',null,tag(o.archived_at?'Archived':'Active',o.archived_at?'':'green'),btn(h(React.Fragment,null,'View owner',ic('arrowRight',15)),()=>open(o))));
 }));
 const tableRows=models.map(({o,m})=>h('tr',{key:o.id},h('td',null,h('button',{className:'u92-record',onClick:()=>open(o)},h(Person,{owner:o}))),h('td',null,m.buildings.length),h('td',null,m.units.length),h('td',{className:'mr112-money green'},money(m.paid)),h('td',{className:'mr112-money '+(m.balance>0?'amber':'')},money(m.balance)),h('td',null,menu(o))));
 const table=h('div',{className:'u92-table mr112-owner-table'},h('table',null,h('thead',null,h('tr',null,...['Owner','Properties','Units','Received this month','Outstanding this month',''].map((v,i)=>h('th',{key:i,scope:'col'},v)))),h('tbody',null,...tableRows)));
 const directory=panel('Owner directory',h(React.Fragment,null,toolbar,view==='cards'?cards:table,!rows.length&&empty('No owners found','Add an owner or adjust your filters.'),h('div',{className:'mr112-owner-count'},'Showing '+rows.length+' of '+owners.length+' owners')),h('span',{className:'mr112-directory-count'},rows.length+' '+(rows.length===1?'owner':'owners')));
 return h('div',{className:'u92-page mr112-owners'},head('Owners','Your owners and their property portfolios.',btn(h(React.Fragment,null,ic('plus'),'Add owner'),()=>setModal({type:'owner'}),true,!edit())),summary,directory);
};

function OwnerEdit({modal,
setModal,
db,
reload,
setDb}){const [d,
D]=S({...modal.item}),
[tab,
T]=S('contact'),
[review,
V]=S(false),
[busy,
B]=S(false),
[error,
X]=S(''),
set=(k,
v)=>D(x=>({...x,
[k]:v})),
close=()=>setModal(modal.parent||null);
function valid(){if(!d.name?.trim()){X('Enter the owner name.');
T('contact');
return false}if(d.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)){X('Enter a valid email address.');
T('contact');
return false}X('');
return true}async function save(){if(busy||!valid()||!edit())return;
B(true);
try{const r=await call('owners92_save',
{id:d.id,
owner:d});
setDb?.(cur=>({...cur,
owners:cur.owners.some(o=>same(o.id,
r.owner.id))?cur.owners.map(o=>same(o.id,
r.owner.id)?r.owner:o):[...cur.owners,
r.owner]}));
await reload();
showSaved('Owner saved');
setModal({type:'ownerHub',
item:r.owner,
tab:'overview'})}catch(e){X(e.message)}finally{B(false)}}return h(Drawer,
{title:d.id?'Edit owner':'Add owner',
wide:true,
onClose:close,
busy,
footer:h(React.Fragment,
null,
btn(review?'Back':'Cancel',
()=>review?V(false):close(),
false,
busy),
btn(review?'Save owner':'Review owner',
()=>review?save():valid()&&V(true),
true,
busy||!edit()))},
err(error),
h('div',{className:'a101-owner-edit'},h('section',null,review?h(React.Fragment,
null,
h(Person,
{owner:d}),
h('dl',
{className:'u92-facts'},
...Object.entries({Phone:d.phone||'Not provided',
Address:MR4UAddress.format(d)||'Not provided',
Language:({en:'English',
nl:'Nederlands',
fr:'Français'})[d.communication_language||'en']}).map(([k,
v])=>h('div',
{key:k},
h('dt',
null,
k),
h('dd',
null,
v))))):h(React.Fragment,
null,
h('nav',
{className:'u92-tabs'},
...['contact',
'address',
'payment details',
'notes'].map(v=>btn(cap(v),
()=>T(v),
tab===v))),
tab==='contact'?h(React.Fragment,
null,
h(Person,
{owner:{...d,
name:d.name||'Owner'}}),
h('label',
{className:'u92-field'},
'Owner picture · JPG or PNG, up to 2 MB',
h('input',
{type:'file',
accept:'image/png,image/jpeg',
onChange:async e=>{const f=e.target.files?.[0];
if(!f)return;
if(!['image/jpeg',
'image/png'].includes(f.type)||f.size>2*1024*1024)return X('Choose JPG or PNG up to 2 MB.');
try{const src=await new Promise((resolve,
reject)=>{const r=new FileReader();
r.onload=()=>resolve(r.result);
r.onerror=()=>reject(Error('Could not read picture'));
r.readAsDataURL(f)});
const optimized=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{try{const scale=Math.min(1,400/img.naturalWidth,400/img.naturalHeight),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL(f.type,.82))}catch(e){reject(e)}};img.onerror=()=>reject(Error('This picture could not be read. Choose a JPG or PNG.'));img.src=src});set('photo_url',optimized);
X('')}catch(e){X(e.message)}}})),
d.photo_url&&btn('Remove picture',
()=>set('photo_url',
'')),
field('Name or company',
d.name,
v=>set('name',
v)),
field('Contact person',
d.contact_person,
v=>set('contact_person',
v)),
field('Owner email',
d.email,
v=>set('email',
v),
'email'),
field('Owner phone',
d.phone,
v=>set('phone',
v),
'tel'),
select('Communication language',
d.communication_language||'en',
v=>set('communication_language',
v),
[['en',
'English'],
['nl',
'Nederlands'],
['fr',
'Français']])):tab==='address'?h(AddressFields,
{item:d,
set,
title:'Owner postal address'}):tab==='payment details'?(d.id?h(Banks,{owner:d,db,reload}):h('p',{className:'u92-note'},'Save the owner first, then add their bank accounts from Bank details.')):h(React.Fragment,
null,
field('Private management notes',
d.notes,
v=>set('notes',
v),
'textarea'),
h('p',
{className:'u92-note'},
'These notes are not shared in the owner portal.')))),h('section',{className:'a101-owner-review'},h('h3',null,'Review owner'),h(Person,{owner:{...d,name:d.name||'New owner'}}),h('dl',{className:'u92-facts'},...[["Contact person",d.contact_person||'Not provided'],["Email",d.email||'Not provided'],["Phone",d.phone||'Not provided'],["Address",MR4UAddress.format(d)||'Not provided'],["Language",({en:'English',nl:'Nederlands',fr:'Français'})[d.communication_language||'en']]].map(([k,v])=>h('div',{key:k},h('dt',null,k),h('dd',null,v)))))))}
const NativeModal=Modal;
Modal=function(p){return p.modal.type==='owner'&&canEditWorkspace()?h(OwnerEdit,
p):h(NativeModal,
p)};

function Banks({owner,
db,
reload}){const [rows,
D]=S((db.owner_bank_accounts||[]).filter(r=>same(r.owner_id,
owner.id))),
[draft,
G]=S(null),
[review,
V]=S(false),
[error,
X]=S(''),
[busy,
B]=S(false);
async function load(){try{D((await ownerCollabCall('owner_collab_banks',
owner.id)).accounts||[])}catch(e){X(e.message)}}E(()=>{load()},
[owner.id]);
async function save(){B(true);
X('');
try{await ownerCollabCall('owner_collab_bank_save',
owner.id,
{account:draft});
await load();
G(null);
await reload();
showSaved('Bank details saved')}catch(e){X(e.message);
V(false)}finally{B(false)}}return h(React.Fragment,
null,
head('Bank accounts',
'Saved rent payment accounts for contracts and payment instructions.',
btn('Add bank account',
()=>{G({label:'',
account_holder:owner.name,
iban:'',
bic:'',
is_default:!rows.length});
V(false)},
true,
!edit())),
err(error),
h('div',{className:'o94-bank-grid'},...rows.map(r=>{const brand=r.bank_name||({KRED:'KBC Bank',BBRU:'ING',CREG:'Crelan',AXAB:'Crelan',GEBA:'BNP Paribas Fortis'})[String(r.bic||'').slice(0,4)]||'Bank account';return h('article',{className:'o94-bank-card',key:r.id},h('header',null,h('span',{className:'o94-bank-brand'},ic('bank',26),brand),r.is_default&&tag('Used for tenant instructions','green'),h(More65,{label:'Bank account actions for '+r.label},btn('Edit account',()=>{G(r);V(false)},false,!edit()),btn('Remove account',async()=>{if(!await appConfirm('Remove '+r.label+'? Existing contracts and sent instructions remain unchanged.'))return;try{await ownerCollabCall('owner_collab_bank_delete',owner.id,{account_id:r.id});await load();await reload()}catch(e){X(e.message)}},false,!edit()))),h('h3',null,r.label),h('p',null,r.account_holder||owner.name),h('b',{className:'o94-iban'},formatIban(r.iban)),h('footer',null,h('small',null,r.bic||'Saved rent payment account'),btn('Copy IBAN',async()=>{try{await navigator.clipboard.writeText(String(r.iban||'').toUpperCase());showSaved('IBAN copied')}catch(e){X('Could not copy. Open Edit account to select the IBAN.')}})))})),
!rows.length&&empty('No bank details saved',
'Add the owner’s rent payment account.'),
draft&&h(Drawer,
{title:review?'Review bank details':'Bank account',
onClose:()=>G(null),
busy,
footer:h(React.Fragment,
null,
btn(review?'Back':'Cancel',
()=>review?V(false):G(null),
false,
busy),
btn(review?'Save bank details':'Review',
()=>review?save():V(true),
true,
busy||!draft.label?.trim()||!draft.iban?.trim()))},
err(error),
review?h('dl',
{className:'u92-facts'},
...['label',
'account_holder',
'iban',
'bic'].map(k=>h('div',
{key:k},
h('dt',
null,
k.replaceAll('_',
' ')),
h('dd',
null,
draft[k]||'—')))):h(React.Fragment,
null,
...[['label',
'Account name'],
['account_holder',
'Account holder'],
['iban',
'IBAN'],
['bic',
'BIC / SWIFT (optional)']].map(([k,
l])=>field(l,
draft[k],
v=>G({...draft,
[k]:v}))),
h(Switch94,
{label:'Primary rent payment account',
checked:!!draft.is_default,
onChange:v=>G({...draft,
is_default:v})}),
h('p',
{className:'u92-note'},
'Check the account number before saving. Saving does not send bank instructions.'))))}
function OwnerDocs({owner,
token}){const portal=!!token,
[files,
D]=S([]),
[error,
X]=S(''),
[busy,
B]=S(false),
[draft,
G]=S(null),
[preview,
P]=S(null),
[query,
Q]=S(''),
upload=R(null);
const api=(a,
b={})=>portal?fetch(apiUrl('/api/system'),
{method:'POST',
headers:{'Content-Type':'application/json'},
body:JSON.stringify({action:a,
token,
...b})}).then(async r=>{const j=await r.json();
if(!r.ok)throw Error(j.error);
return j}):call(a,
{owner_id:owner.id,
...b});
async function load(){try{D((await api(portal?'owners92_portal':'owners92_list')).files||[]);
X('')}catch(e){X(e.message)}}E(()=>{load()},
[owner?.id,
token]);
async function act(fn){if(busy)return;
B(true);
X('');
try{await fn();
await load()}catch(e){X(e.message)}finally{B(false)}}async function save(){await act(async()=>{if(!draft.file)throw Error('Choose a file');
const f=draft.file;
if(!['application/pdf',
'image/png',
'image/jpeg'].includes(f.type)||f.size>5*1024*1024||!f.size)throw Error('Use PDF, JPG or PNG up to 5 MB');
if(!upload.current){const sha=[...new Uint8Array(await crypto.subtle.digest('SHA-256',
await f.arrayBuffer()))].map(v=>v.toString(16).padStart(2,
'0')).join('');
upload.current=await api('owners92_upload',
{file_name:f.name,
title:draft.title||f.name,
mime_type:f.type,
bytes:f.size,
sha256:sha})}const u=upload.current;
if(!u.transferred){const {error}=await sb.storage.from(u.bucket).uploadToSignedUrl(u.path,
u.token,
f);
if(error)throw error;
u.transferred=true}await api('owners92_complete',
{id:u.id});
if(draft.visible)await api('owners92_update',
{id:u.id,
owner_visible:true});
G(null);
upload.current=null;
showSaved('Document uploaded')})}return h(React.Fragment,
null,
head('Owner documents',
portal?'Documents shared with you.':'Owner files stay private until you share them.',
!portal&&btn('Upload document',
()=>{upload.current=null;
G({file:null,
title:'',
visible:false})},
true,
!edit())),
err(error),
field('Search owner documents',
query,
Q),
panel('Documents',h(DataTable94,{columns:['Document','Visibility','Updated','']},files.filter(f=>[f.title,f.file_name].join(' ').toLowerCase().includes(query.toLowerCase())).map(f=>h('tr',{key:f.id},h('td',null,h('div',{className:'o94-person-link'},ic('file',24),h('div',null,h('b',null,f.title),h('small',null,f.file_name+' · '+Math.ceil(f.bytes/1024)+' KB')))),h('td',null,tag(f.owner_visible?'Shared with owner':'Private',f.owner_visible?'green':'')),h('td',null,date94(f.updated_at||f.created_at)),h('td',null,h('div',{className:'u92-actions'},btn('Open',()=>act(async()=>P(await api(portal?'owners92_portal_file':'owners92_open',{id:f.id})))),!portal&&h(More65,{label:'Document actions for '+f.title},btn(f.owner_visible?'Make private':'Share with owner',()=>act(async()=>{if(await appConfirm((f.owner_visible?'Make private: ':'Share with owner: ')+f.title+'?'))await api('owners92_update',{id:f.id,owner_visible:!f.owner_visible})}),false,!edit()),btn('Rename',()=>G({rename:f,title:f.title}),false,!edit()),btn('Delete',()=>act(async()=>{if(await appConfirm('Delete '+f.title+'? Only this document is affected.'))await api('owners92_delete',{id:f.id})}),false,!edit())))))))),

draft&&h(Drawer,
{title:draft.rename?'Rename owner document':'Upload owner document',
onClose:()=>G(null),
busy,
footer:h(React.Fragment,
null,
btn('Cancel',
()=>G(null),
false,
busy),
btn(draft.rename?'Save name':busy?'Uploading…':'Save document',()=>draft.rename?act(async()=>{await api('owners92_update',{id:draft.rename.id,title:draft.title});G(null)}):save(),true,busy||(!draft.rename&&!draft.file)))},
err(error),
!draft.rename&&h('label',
{className:'u92-upload'},
ic('file',
28),
'Choose PDF, JPG or PNG · up to 5 MB',
h('input',
{type:'file',
accept:'application/pdf,image/jpeg,image/png',
disabled:busy||!!upload.current,
onChange:e=>{const f=e.target.files?.[0];
if(f)G({...draft,
file:f,
title:f.name})}})),
draft.file&&h('p',
null,
draft.file.name),
field('Document name',
draft.title,
v=>G({...draft,
title:v})),
!draft.rename&&h(Switch94,
{label:'Share with owner',
checked:draft.visible,
onChange:v=>G({...draft,
visible:v})})),
preview&&h(Drawer,
{title:preview.title||preview.file_name,
wide:true,
onClose:()=>P(null),
footer:h(React.Fragment,
null,
btn('Open / print',
()=>window.open(preview.url,
'_blank',
'noopener,noreferrer')),
h('a',
{className:'u92-button',
href:preview.url+(preview.url.includes('?')?'&':'?')+'download='+encodeURIComponent(preview.file_name),
download:preview.file_name},
'Download'))},
h('iframe',
{className:'u92-pdf',
title:'Owner document preview',
src:preview.url})))}
function Statement({owner,period,onClose}){
 const [data,D]=S(null),[url,U]=S(''),[to,T]=S(owner.email||''),[cc,C]=S(''),[subject,J]=S('Owner statement · '+period),[message,M]=S('Please find your owner statement attached.'),[review,V]=S(false),[error,X]=S(''),[busy,B]=S(false),nonce=R(crypto.randomUUID());
 E(()=>{let live=true,object;call('owners92_statement_preview',{owner_id:owner.id,period}).then(r=>{if(!live)return;D(r);const bytes=Uint8Array.from(atob(r.attachment.content),x=>x.charCodeAt(0));object=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));U(object)}).catch(e=>live&&X(e.message));return()=>{live=false;if(object)URL.revokeObjectURL(object)}},[owner.id,period]);
 async function send(){if(busy)return;B(true);X('');try{const r=await call('owners92_statement_send',{owner_id:owner.id,period,to:parseEmailAddresses(to,'To'),cc:parseEmailAddresses(cc,'CC'),subject,message,request_id:nonce.current});if(r.warning||r.delivery?.remaining)throw Error(r.warning||'Some recipient copies remain pending. Review delivery in owner Messages.');showSaved('Owner statement sent');onClose()}catch(e){X(e.message)}finally{B(false)}}
 return h(Drawer,{title:review?'Review owner statement email':'Preview and send owner statement',wide:true,onClose,busy,footer:h(React.Fragment,null,btn(review?'Back and edit':'Close',()=>review?V(false):onClose(),false,busy),iconButton94('send',review?'Confirm send':'Review email',()=>review?send():V(true),true,busy||!data||!to.trim()||!edit()))},err(error),!data&&!error&&empty('Preparing statement…'),data&&h('div',{className:'o94-statement-layout'},h('section',{className:'o94-statement-pdf'},h('div',{className:'o94-section-tools'},h('b',null,month94(period)),h('div',{className:'u92-actions'},h('a',{href:url,download:data.attachment.filename,className:'u92-button'},ic('file',16),'Download'),iconButton94('print','Print',()=>{const f=document.querySelector('iframe[title="Owner statement PDF"]');try{f.contentWindow.focus();f.contentWindow.print()}catch{window.open(url,'_blank','noopener,noreferrer')}}))),h('iframe',{className:'u92-pdf',title:'Owner statement PDF',src:url})),h('section',{className:'o94-statement-email'},h('h3',null,review?'Review message':'Send owner statement'),review?h('dl',{className:'u92-facts'},...Object.entries({To:to,CC:cc||'None',Subject:subject,Message:message,Attachment:data.attachment.filename}).map(([k,v])=>h('div',{key:k},h('dt',null,k),h('dd',null,v)))):h(React.Fragment,null,h(EmailAddressFields,{to,setTo:T,cc,setCc:C,contact:owner.email}),field('Statement subject',subject,J),field('Statement message',message,M,'textarea'),h('div',{className:'o94-attachment'},ic('file',24),h('span',null,h('b',null,data.attachment.filename),h('small',null,'PDF statement · '+owner.name)))))));

}
function ReadOwner({owner}){const [data,D]=S(null),[error,X]=S('');E(()=>{let live=true;call('view_record',{entity_type:'owner',entity_id:owner.id}).then(r=>live&&D(r)).catch(e=>live&&X(e.message));return()=>{live=false}},[owner.id]);return h('div',{className:'u92-page'},err(error),data?h(SharedRecordExplorer,{data,initialKey:data.root_key}):!error&&empty('Loading permitted owner records…'))}
function OwnerInvite92({owner,onClose}){const [to,T]=S(owner.email||''),[cc,C]=S(''),[message,M]=S('Hello '+owner.name+',\n\nUse your owner workspace to review rent updates, statements, shared tasks and messages.'),[review,V]=S(false),[busy,B]=S(false),[error,X]=S(''),id=R(crypto.randomUUID());async function send(){B(true);X('');try{const r=await ownerCollabCall('owner_collab_message',owner.id,{to:parseEmailAddresses(to,'To'),cc:parseEmailAddresses(cc,'CC'),subject:'Your owner workspace',body:message,request_id:id.current});if(r.warning||r.delivery?.remaining)throw Error(r.warning||'Some recipient copies are still pending. Check Messages before retrying.');showSaved('Owner portal invitation sent');onClose()}catch(e){X(e.message)}finally{B(false)}}return h(Drawer,{title:review?'Review owner portal invitation':'Invite owner to portal',onClose,busy,footer:h(React.Fragment,null,btn(review?'Back':'Cancel',()=>review?V(false):onClose(),false,busy),btn(review?'Confirm send':'Review invitation',()=>review?send():V(true),true,busy||!to.trim()))},err(error),h('p',{className:'u92-note'},'The email includes a secure owner portal link. Private management tasks and notes are excluded. The recipient can reply and confirm payments through permitted owner actions.'),review?h('dl',{className:'u92-facts'},...Object.entries({To:to,CC:cc||'None',Message:message}).map(([k,v])=>h('div',{key:k},h('dt',null,k),h('dd',null,v)))):h(React.Fragment,null,h(EmailAddressFields,{to,setTo:T,cc,setCc:C,contact:owner.email}),field('Owner invitation message',message,M,'textarea')))};
/* Owner surfaces share real record data and existing permission-checked APIs. */
function Switch94(props){return h('div',{className:'o94-switch-row'},h('span',null,props.label),h(SettingSwitch,props))}
const iconButton94=(name,label,fn,primary=false,disabled=false)=>btn(h(React.Fragment,null,ic(name,16),label),fn,primary,disabled);
const month94=p=>new Date(p+'-01T12:00:00').toLocaleDateString('en-GB',{month:'long',year:'numeric'});
const date94=d=>d?new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'—';
const status94=r=>!r?tag('No account'):tag(r.bal>.005?r.paid>0?'Partly paid':'Unpaid':r.due===0&&r.paid===0?'Settled':'Paid',r.bal>.005?r.paid>0?'amber':'red':'green');
function useOwnerBoard94(owner){const [data,D]=S({messages:[],tasks:[]}),[error,X]=S(''),[loading,L]=S(true),seq=R(0),pending=R(new Map());function acceptMessage(m){if(!m?.id||!same(m.owner_id,owner.id))return;MR4UMessageState150.accept(pending.current,m);D(prev=>({...prev,messages:MR4UMessageState150.merge(prev.messages||[],pending.current)}))}async function load(){const n=++seq.current;try{const r=await ownerCollabCall('owner_collab_load',owner.id);if(n===seq.current){D({...r,messages:MR4UMessageState150.merge(r.messages||[],pending.current)});X('')}}catch(e){if(n===seq.current)X(e.message)}finally{if(n===seq.current)L(false)}}E(()=>{L(true);pending.current=new Map();D({messages:[],tasks:[]});load();const id=setInterval(()=>{if(!document.hidden)load()},120000);return()=>{clearInterval(id);seq.current++}},[owner.id]);return {data,error,loading,load,acceptMessage,setError:X}}

let photoRequest94=null;
function Photo94({building}){const [photos,P]=S(()=>window.MR4UPhotos70?.current()||{});E(()=>{const update=()=>P({...window.MR4UPhotos70?.current()});window.addEventListener('mr4u-property-photo-changed',update);if(!photoRequest94&&window.MR4UPhotos70)photoRequest94=window.MR4UPhotos70.load().catch(()=>{}).finally(()=>{photoRequest94=null});return()=>window.removeEventListener('mr4u-property-photo-changed',update)},[]);const saved=photos[String(building.id)],url=saved?.removed?'':saved?.url||building.photo_url||building.image_url;return h('span',{className:'o94-property-photo'},url?h('img',{src:url,alt:MR4UAddress.short(building),onError:e=>{e.currentTarget.style.display='none'}}):ic('building',24))}
function Metric94({label,value,icon='finance',tone=''}){return h('section',{className:'o94-metric '+tone},h('span',{className:'o94-metric-icon'},ic(icon,23)),h('div',null,h('small',null,label),h('strong',null,value)))}
function DataTable94({columns,children,emptyText}){return h('div',{className:'u92-table o94-table'},h('table',null,h('thead',null,h('tr',null,...columns.map(c=>h('th',{key:c},c)))),h('tbody',null,(children==null||(Array.isArray(children)&&children.length===0))?h('tr',null,h('td',{colSpan:columns.length},h(MR4UFlow119.Empty,{title:emptyText||'No records to show',description:'Saved records appear here. Use the available actions above when you have permission.'}))):children)))}
function MessageCard117({message:m,ownerName='Owner',token,ownerId,portal=false,children}){const incoming=m.direction==='incoming',name=portal?(incoming?'You':'Management'):(m.sender_name||(incoming?ownerName:'Management')),raw=String(m.body||'').replace(/\r\n/g,'\n').trim(),date=new Date(m.created_at),valid=Number.isFinite(date.getTime()),stamp=valid?date.toLocaleString('en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'Europe/Brussels'}):'Date unavailable';return h('article',{className:'m117-card '+(incoming?'from-owner':'from-management')},h('header',{className:'m117-meta'},h('span',{className:'m117-avatar'},initials(name)),h('div',{className:'m117-person'},h('b',null,name),h('small',null,incoming?'Owner message':'Management message')),h('time',{dateTime:valid?date.toISOString():undefined},stamp)),h('div',{className:'m117-content'},h('h4',null,m.subject||'Message'),h(MR4UMessages135.Body,{text:raw,incoming,message:m}),h(OwnerAttachments77,{files:m.attachments77||[],messageId:m.id,...token?{token}:{ownerId}})),!portal&&!incoming&&['sent','delivered','opened','replied'].includes(m.status)&&h(MR4UMessages150.Delivery,{source:'owner_message',message:m}),children&&h('footer',{className:'m117-actions'},children))}
function OwnerMessages94({onWA,owner,db,onFinancials,embedded=false,composeRequest=0,messageFolder='all',onData,onComposeHandled}){db=MR4UAlpha201.db(db);
 const [creating,Create]=S(false),wh=MR4UMessages135.useHistory214('owner',owner.id,onWA),board=useOwnerBoard94(owner),{messages}=board.data,[query,Q]=S(''),[selected,K]=S(null),[draft,G]=S(null),[review,V]=S(false),[busy,B]=S(false),[notice,N]=S(''),[activity,A]=S(null),[details135,Details135]=S(false),templates=useReadyTemplates(),nonce=R(crypto.randomUUID());
 const rows=[...messages,...wh.rows].sort((a,b)=>String(b.created_at).localeCompare(String(a.created_at))).filter(m=>!['draft','archive'].includes(messageFolder)&&(messageFolder!=='inbox'||m.direction==='incoming')&&(messageFolder!=='sent'||m.direction==='outgoing'&&(!m.wa214||m.state==='submitted'))&&[m.subject,m.body,m.sender_name].join(' ').toLowerCase().includes(query.toLowerCase())),current=rows.find(m=>same(m.id,selected))||rows[0],rootId=m=>{let r=m;const seen=new Set();while(r&&(r.reply_to_id||r.parent_id)&&!seen.has(String(r.id))){seen.add(String(r.id));const next=messages.find(x=>same(x.id,r.reply_to_id||r.parent_id));if(!next)break;r=next}return String(r?.subject||m?.subject||m?.id||'').replace(/^(?:(?:re|fw|fwd):\s*)+/i,'').trim().toLowerCase()};
 const thread=current&&!current.wa214?messages.filter(m=>rootId(m)===rootId(current)).sort((a,b)=>String(a.created_at).localeCompare(String(b.created_at))):[];
 async function fresh(reply,forward201=false){if(busy)return;let attachments=[];if(forward201&&(reply.attachments77||[]).length){B(true);try{attachments=await Promise.all(reply.attachments77.map(async(f,i)=>f.content?f:(await ownerCollabCall('owner_collab_attachment',owner.id,{message_id:reply.id,index:f.index??i})).attachment))}catch(e){board.setError(e.message);B(false);if(!await appConfirm('The original attachments could not be loaded. Forward the message without them?'))return;attachments=[]}finally{B(false)}}nonce.current=crypto.randomUUID();V(false);G({to:forward201?'':owner.email||'',cc:'',subject:forward201?MR4UForward201.subject(reply.subject):reply?(/^re:/i.test(reply.subject)?reply.subject:'Re: '+(reply.subject||'Message')):'',body:forward201?MR4UForward201.quote(reply,owner.name):messageGreeting(owner.name,owner.communication_language||'en'),signature:window.__MR4U_WORKSPACE_INFO?.email_settings?.signature||'',attachments,email_style196:'B',email_kind196:'',tone_manual196:false,reply_to_id:forward201?undefined:reply?.id,forward201})}
 async function send(){if(busy||!draft)return;B(true);board.setError('');try{const r=await ownerCollabCall('owner_collab_message',owner.id,{...draft,to:parseEmailAddresses(draft.to,'To'),cc:parseEmailAddresses(draft.cc,'CC'),request_id:nonce.current});const d=await finishRecipientDelivery(r.delivery);if(r.warning||d?.remaining)throw Error(r.warning||d.warning||'Some copies remain pending. Review recipient activity before retrying.');if(r.message){board.acceptMessage(r.message);K(r.message.id)}G(null);N('');MRFeedback.saved('Email sent');board.load()}catch(e){board.setError(e.message)}finally{B(false)}}
 function check(){try{parseEmailAddresses(draft.to,'To');parseEmailAddresses(draft.cc,'CC');if(!draft.subject.trim()||!draft.body.trim())throw Error('Add a subject and message.');board.setError('');V(true)}catch(e){board.setError(e.message)}}
 async function closeDraft135(){if(busy)return;const greeting=messageGreeting(owner.name,owner.communication_language||'en');if(draft&&(draft.subject.trim()||draft.body.trim()!==greeting.trim()||draft.attachments.length)&&!await appConfirm('Discard this unsent message?',{confirmText:'Discard message'}))return;G(null)}
 E(()=>{if(composeRequest>0){fresh();onComposeHandled?.()}},[composeRequest]);E(()=>{onData?.(board.data)},[board.data,onData]);
 return h('div',{className:'o94-mail m135-scope'+(embedded?' m135-embedded':'')},h(MR4UMessages135.Header,{title:'Messages',subtitle:'Conversations with '+owner.name+'.',actions:h(React.Fragment,null,iconButton94('mail','Monthly owner statement',()=>window.open243('statement',null,owner),false,!edit()),iconButton94('edit','Add invoice',()=>window.open243('invoice',null,owner),false,!edit()),iconButton94('edit','New message',()=>Create(true),true,!edit()))}),creating&&h(MR4UMessages135.New214,{person:{...owner,kind:'owner'},db,email:()=>fresh(),close:()=>Create(false)}),wh.warning,embedded&&h(MR4UMessages135.Recent214,{rows,current,choose:K}),err(board.error),notice&&h('p',{className:'o94-success',role:'status'},notice),h('div',{className:'m140-mail-toolbar'},h('span',{className:'m140-folder-label'},'All conversations'),h(MR4UMessages135.Search,{label:'Search conversations',value:query,onChange:Q})),h('div',{className:'o94-mail-grid'},h('aside',{className:'o94-inbox'},h('div',{className:'o94-mail-list'},...rows.map(m=>h('button',{key:m.id,className:'o94-mail-item '+(same(current?.id,m.id)?'active':''),onClick:()=>K(m.id)},h('span',{className:'u92-avatar'},initials(m.direction==='incoming'?owner.name:'Management')),h('span',null,h('b',null,owner.name),h('span',{className:'m138-list-subject'},m.subject||'Message'),h('small',null,(m.wa214?'WhatsApp · ':'Email · ')+cleanMessageBody(m.body).slice(0,75))),h('time',null,date94(m.created_at)))),!rows.length&&(board.loading?h(MR4UFlow119.Loading,{label:'Loading messages…'}):empty('No messages yet','Messages and replies with this owner will appear here.')))),h('section',{className:'o94-conversation'},h('header',null,h('div',null,h('h3',null,current?.subject||'Conversation'),h('small',null,'Management and '+owner.name)),h('div',{className:'m135-actions'},btn(h(React.Fragment,null,ic('users',16),'Details'),()=>Details135(!details135)),iconButton94('refresh','Refresh',board.load))),current?.wa214?h(MR4UMessages135.Bubble214,{m:current}):h(MR4UMessages156.Thread,{className:'o94-thread'},...thread.map(m=>h(MR4UMessages156.Message,{key:m.id,message:m,current:same(m.id,thread.at(-1)?.id)},h(MessageCard117,{message:m,ownerName:owner.name,ownerId:owner.id},h(React.Fragment,null,tag(m.direction==='incoming'?'Received':m.status||'Sent'),h(MR4UMessages156.Actions,{replyIndex:0,resendIndex:1,moreIndex:2,nestedActivity:true,forward:btn('Forward',()=>fresh(m,true),false,!edit()||busy)},btn('Reply',()=>fresh(m),true,!edit()),h(MR4UMessages143.Resend,{source:'owner_message',message:m,disabled:!edit()||busy,onSent:board.load}),h(More65,{label:'Actions for '+(m.subject||'message')},m.direction==='outgoing'&&btn('Recipient activity',()=>A(m)),btn('Delete message',async()=>{if(!await appConfirm('Delete this message? Sent email copies remain.'))return;try{await ownerCollabCall('owner_collab_message_delete',owner.id,{message_id:m.id});await board.load()}catch(e){board.setError(e.message)}},false,!edit()))))))),!current&&(board.loading?h(MR4UFlow119.Loading,{label:'Opening the conversation…'}):empty('Your conversation starts here','Messages and replies stay together.'))),!current?.wa214&&h('footer',{className:'o94-reply-bar'},h('span',null,current?'Reply to '+owner.name:'Contact '+owner.name),iconButton94('mail',current?'Write a reply':'New message',()=>current?fresh(current):Create(true),true,!edit()))),details135&&h('section',{className:'o94-context m135-details','aria-label':'Owner conversation details'},h('header',null,h('h3',null,'Contact & conversation'),btn('Close details',()=>Details135(false))),embedded&&rows.length>1&&h('label',{className:'m135-thread-picker m142-thread-picker'},'Conversation',h('select',{'aria-label':'Choose owner conversation',value:current?.id||'',onChange:e=>K(e.target.value)},...rows.map(m=>h('option',{key:m.id,value:m.id},m.subject||'Message')))),panel('Conversation context',h(React.Fragment,null,h(Person,{owner}),h('dl',{className:'u92-facts'},h('div',null,h('dt',null,'Properties'),h('dd',null,(db.buildings||[]).filter(b=>same(b.owner_id,owner.id)).length)),h('div',null,h('dt',null,'Email'),h('dd',null,owner.email||'Not provided'))),btn('View financial overview',onFinancials))),h('p',{className:'o94-muted'},'Private management notes belong in private tasks.'))),draft&&h(MR4UMessages138.Composer,{className:'m135-composer m135-owner-composer m137-composer',title:review?'Review message':draft.forward201?'Forward message':'New message',busy,onClose:closeDraft135,footer:h(React.Fragment,null,btn(review?'Back and edit':'Cancel',()=>review?V(false):closeDraft135(),false,busy),iconButton94('send',review?'Confirm send':'Review message',()=>review?send():check(),true,busy))},h(MR4UMessages135.Steps,{review}),err(board.error),draft.forward201&&h('p',{className:'u92-note'},'Choose the recipients and check the forwarded content and attachments before sending.'),review?h('div',{className:'n95-email'},h('dl',{className:'u92-facts'},...Object.entries({To:draft.to,CC:draft.cc||'None',Subject:draft.subject}).map(([k,v])=>h('div',{key:k},h('dt',null,k),h('dd',null,v)))),h(MR4UMessages135.Body,{title:draft.subject,style:draft.email_style196,text:window.Mail237?.read(draft.body)?Mail237.finish(draft.body,draft.signature):[draft.body,draft.signature].filter(Boolean).join('\n\n')}),...draft.attachments.map((f,i)=>h('div',{key:i,className:'m137-file-row'},ic('file'),f.name))):h(React.Fragment,null,h(MR4UMessages137.Channel,null,h(MR4UWhatsApp133.Button,{entity:owner,type:'owner',db,text:[draft.subject,MR4UFormat150.plain(draft.body),draft.signature].filter(Boolean).join('\n\n'),hasAttachments:draft.attachments.length>0,disabled:busy})),h(MR4UMessages137.Recipients,{name:owner.name,to:draft.to,setTo:v=>G({...draft,to:v}),cc:draft.cc,setCc:v=>G({...draft,cc:v}),contact:owner.email,office:window.__MR4U_WORKSPACE_INFO?.email_settings?.reply_to||''}),h(MR4UMessages137.Template,{onChange:id=>{if(id==='owner243')return window.open243('statement',null,owner);const t=templates.rows.find(t=>same(t.id,id));if(t){const r=renderReadyTemplate(t,{name:owner.name,owner_name:owner.name});G({...draft,subject:r.subject,body:r.body,email_kind196:t.builtin_key||'custom',email_style196:draft.tone_manual196?draft.email_style196:MR4UEmail196.suggest(t.builtin_key)})}}},h('option',{value:'owner243'},'Monthly owner statement'),...templates.rows.map(t=>h('option',{key:t.id,value:t.id},t.name||t.title||t.builtin_key))),!window.Mail237?.read(draft.body)?.original&&h(MR4UEmailControls196.Choice,{value:draft.email_style196,onChange:v=>G({...draft,email_style196:v,tone_manual196:true}),disabled:busy}),field('Subject',draft.subject,v=>G({...draft,subject:v})),h(window.Mail237&&!draft.reply_to_id&&!draft.forward201?Mail237.Editor:MR4UMessages137.Editor,{recipient:owner,onTemplate:x=>G(d=>({...d,body:x.body,subject:x.subject,signature:x.signature,email_style196:x.tone,tone_manual196:true})),value:draft.body,onChange:v=>G({...draft,body:v}),subject:draft.subject,signature:draft.signature,tone:draft.email_style196,disabled:busy}),!window.Mail237?.read(draft.body)?.original&&h(MR4UMessages137.Signature,{value:draft.signature,onChange:v=>G({...draft,signature:v})}),h(MR4UMessages137.Attach,{files:draft.attachments,onChange:async e=>{try{const files=await Promise.all([...e.target.files].map(ownerAttachRead77));if([...draft.attachments,...files].reduce((n,f)=>n+f.size,0)>2*1024*1024)throw Error('Keep attachments under 2 MB total.');G({...draft,attachments:[...draft.attachments,...files]})}catch(x){board.setError(x.message)}finally{e.target.value=''}},onRemove:(_,i)=>G({...draft,attachments:draft.attachments.filter((_,j)=>j!==i)}),limit:'PDF, JPG or PNG · 2 MB total'}))),activity&&h(Drawer,{title:'Recipient activity',onClose:()=>A(null)},h(RecipientActivity76,{message:activity})))
}
function OwnerTasks94({owner}){
 const board=useOwnerBoard94(owner),[visibility,F]=S('internal'),[query,Q]=S(''),[filter,K]=S('all'),[draft,G]=S(null),[review,V]=S(false),[detail,D]=S(null),[busy,B]=S(false),[notice,N]=S('');
 async function act(action,payload){if(busy||!edit())return;B(true);board.setError('');try{const r=await ownerCollabCall(action,owner.id,payload);N(r.warning||'Task saved');await board.load();return r}catch(e){board.setError(e.message)}finally{B(false)}}
 function fresh(t){G(t?{...t}:{title:'',description:'',visibility,assignee:'management',due_date:'',status:'todo'});V(false)}
 async function save(){const r=await act('owner_collab_task_save',{task_id:draft.id,task:draft,notify:draft.visibility==='shared'});if(r){G(null);D(null)}}
 const tasks=board.data.tasks.filter(t=>t.visibility===visibility&&(filter==='all'||t.status===filter)&&[t.title,t.description].join(' ').toLowerCase().includes(query.toLowerCase()));
 return h('section',{className:'o94-tasks'},err(board.error),notice&&h('p',{className:'o94-success',role:'status'},notice),h('div',{className:'o94-section-tools'},h('div',{className:'o94-segments'},...[[ 'internal','lock','My private tasks'],['shared','users','Shared with owner']].map(([v,i,l])=>btn(h(React.Fragment,null,ic(i,16),l,' ',tag(board.data.tasks.filter(t=>t.visibility===v).length)),()=>F(v),visibility===v))),iconButton94('plus','New task',()=>fresh(),true,!edit())),h('p',{className:'o94-muted'},visibility==='internal'?'Only your management team can see these tasks.':'These tasks appear in the owner portal. Sharing sends an email notification.'),panel(visibility==='internal'?'My private tasks':'Shared with '+owner.name,h(React.Fragment,null,h('div',{className:'o94-filters'},field('Search tasks',query,Q),select('Status',filter,K,[['all','All statuses'],...Object.entries(ownerTaskLabels)])),board.loading?h(MR4UFlow119.Loading,{label:'Loading tasks…'}):h(DataTable94,{columns:['Task','Due date','Next action','Status',''],emptyText:visibility==='internal'?'No private tasks yet':'No shared tasks yet'},tasks.length?tasks.map(t=>h('tr',{key:t.id},h('td',null,h('button',{className:'u92-record',onClick:()=>D(t)},t.title)),h('td',null,date94(t.due_date)),h('td',null,ownerAssigneeLabels[t.assignee]),h('td',null,tag(ownerTaskLabels[t.status],t.status==='done'?'green':t.status==='in_progress'?'amber':'')),h('td',null,h(More65,{label:'Actions for '+t.title},btn('View task',()=>D(t)),btn('Edit task',()=>fresh(t),false,!edit()),btn(t.status==='done'?'Reopen task':'Mark complete',async()=>{if(await appConfirm((t.status==='done'?'Reopen ':'Complete ')+t.title+'?'))await act('owner_collab_task_save',{task_id:t.id,task:{...t,status:t.status==='done'?'todo':'done'},notify:false})},false,!edit()),t.visibility==='shared'&&btn(t.notification_status==='failed'?'Retry notification':'Notify owner',()=>act('owner_collab_task_notify',{task_id:t.id}),false,!edit()),btn('Delete task',async()=>{if(await appConfirm('Delete '+t.title+'?'))await act('owner_collab_task_delete',{task_id:t.id})},false,!edit()))))):null))),detail&&h(Drawer,{title:detail.title,onClose:()=>D(null),footer:iconButton94('edit','Edit task',()=>{fresh(detail);D(null)},true,!edit())},tag(detail.visibility==='internal'?'Private · management only':'Shared with owner',detail.visibility==='internal'?'':'green'),h('dl',{className:'u92-facts'},...Object.entries({'Due date':date94(detail.due_date),'Next action':ownerAssigneeLabels[detail.assignee],Status:ownerTaskLabels[detail.status]}).map(([k,v])=>h('div',{key:k},h('dt',null,k),h('dd',null,v)))),h('h3',null,'Description'),h('p',{className:'o94-preserve'},detail.description||'No description added.'),detail.notification_status==='failed'&&err('Owner notification failed. Use Retry notification from the task menu.')),draft&&h(Drawer,{title:review?(draft.visibility==='shared'?'Review and share task':'Review private task'):draft.id?'Edit task':'New task',onClose:()=>G(null),busy,footer:h(React.Fragment,null,btn(review?'Back and edit':'Cancel',()=>review?V(false):G(null),false,busy),btn(review?(draft.visibility==='shared'?'Save and notify owner':'Save task'):'Review task',()=>review?save():V(true),true,busy||!draft.title.trim()))},err(board.error),review?h(React.Fragment,null,h('p',{className:'u92-note'},draft.visibility==='shared'?'This task will be visible to '+owner.name+'. An email notification will be sent.':'This task stays private to your management team.'),h('dl',{className:'u92-facts'},...Object.entries({Title:draft.title,Description:draft.description||'—','Due date':date94(draft.due_date),'Next action':ownerAssigneeLabels[draft.assignee],Status:ownerTaskLabels[draft.status]}).map(([k,v])=>h('div',{key:k},h('dt',null,k),h('dd',null,v))))):h(React.Fragment,null,field('Title',draft.title,v=>G({...draft,title:v})),field('Description',draft.description,v=>G({...draft,description:v}),'textarea'),field('Due date',draft.due_date,v=>G({...draft,due_date:v}),'date'),select('Next action belongs to',draft.assignee,v=>G({...draft,assignee:v}),Object.entries(ownerAssigneeLabels)),select('Status',draft.status,v=>G({...draft,status:v}),Object.entries(ownerTaskLabels)),h(Switch94,{label:'Share with owner',checked:draft.visibility==='shared',onChange:v=>G({...draft,visibility:v?'shared':'internal'})}),h('p',{className:'o94-muted'},'Private tasks are never visible in the owner portal.'))))
}
function SubmissionReview122({owner,reportId,onClose,onTenantMessages}){const [data,D]=S(null),[error,X]=S(''),[loading,L]=S(true);async function load(){L(true);X('');try{D(await ownerCollabCall('owner_collab_report_submission122',owner.id,{report_id:reportId}))}catch(e){X(e.message)}finally{L(false)}}E(()=>{let live=true;L(true);ownerCollabCall('owner_collab_report_submission122',owner.id,{report_id:reportId}).then(r=>{if(live)D(r)}).catch(e=>{if(live)X(e.message)}).finally(()=>{if(live)L(false)});return()=>{live=false}},[owner.id,reportId]);return h(Drawer,{title:'Review owner submission',wide:true,onClose,footer:btn('Refresh submission',load,false,loading)},err(error),loading?h(MR4UFlow119.Loading,{label:'Loading submitted answers and current balances…'}):data&&h(React.Fragment,null,h('h3',null,data.report.owner_name+' · '+month94(data.report.period)),h('div',{className:'c122-submission-stats'},...[[data.summary.payment_count,'Payments reported'],[money(data.summary.payment_amount),'Amount reported received'],[data.summary.not_received,'Not received answers'],[money(data.summary.outstanding),'Current outstanding'],[data.summary.reminders_sent+' / '+data.summary.reminder_requests,'Reminders sent / requested']].map(([v,l])=>h('div',{key:l},h('b',null,v),h('small',null,l)))),h('p',{className:'o94-muted'},'Owner answers and recorded receipts are shown separately from current balances. '+data.summary.unanswered+' account(s) have no submitted answer.'),data.summary.review_count>0&&h('p',{className:'u92-note'},data.summary.review_count+' account(s) need review. Unavailable balances are excluded from the outstanding total.'),data.reminder_setup_required&&err('Install the V121 reminder setup to review reminder history.'),h('div',{className:'c122-submission-rows'},...data.rows.map((r,i)=>h('article',{key:r.payment_id||'row'+i,className:'c122-submission-row'},h('header',null,h('div',null,h('h4',null,r.name),h('small',null,r.property)),tag(r.choice==='unpaid'?'Not received':r.choice==='paid'?'Payment reported':'No answer submitted',r.choice==='paid'?'green':r.choice==='unpaid'?'amber':'')),h('dl',{className:'u92-facts'},...Object.entries({'Answer submitted':r.answered_at?new Date(r.answered_at).toLocaleString('en-GB',{timeZone:'Europe/Brussels'}):'Not submitted','Amount received':r.receipt?money(r.receipt.amount):r.missing_receipt?'Receipt unavailable':money(0),'Received date':r.receipt?.payment_date?date94(r.receipt.payment_date):'—',Method:r.receipt?.owner_report_method?({bank:'Bank transfer',cash:'Cash',other:'Other'})[r.receipt.owner_report_method]||r.receipt.owner_report_method:'—',Reference:r.receipt?.reference||'—','Current outstanding':r.outstanding===null?'Review required':money(r.outstanding)}).map(([k,v])=>h('div',{key:k},h('dt',null,k),h('dd',null,v)))),r.note&&h('p',{className:'u92-note'},r.note),r.missing_receipt&&err('The originally linked receipt is no longer available. Review tenant activity.'),r.reminders.length?h('section',null,h('h4',null,'Reminder requests'),...r.reminders.map(m=>h('details',{key:m.id,className:'p121-history'},h('summary',null,(m.sent_at?'Sent':m.status==='failed'?'Needs review':'Pending')+' · '+date94(m.created_at)),h('p',null,'Requested by '+m.owner_reminder_context121?.owner_name+' via owner portal'),h('h4',null,m.subject),h('p',{className:'o94-preserve'},cleanMessageBody(m.body)),h(RecipientStatusButton,{source:'tenant_message',messageId:m.id,label:'Reminder recipient activity'})))):h('p',{className:'o94-muted'},'No reminder requested through this report.'),onTenantMessages&&r.tenant_id&&btn('Open tenant conversation & replies',()=>onTenantMessages(r.tenant_id))))))) }
function OwnerPortalSettings94({owner,onInvite,onTenantMessages}){
 const [settings,G]=S({enabled:false,send_day:5,send_time:'09:00',followup_enabled:false,followup_days:5,completion_enabled:true,reports:[]}),[period,P]=S(periodNow),[busy,B]=S(false),[error,X]=S(''),[notice,N]=S(''),[review,V]=S(false),[loading,L]=S(true),[reportActivity,RA119]=S(null),[submission122,SR122]=S(null),seq=R(0);
 async function load(){const n=++seq.current;try{const r=await ownerCollabCall('owner_collab_report_settings',owner.id);if(n===seq.current){G(r);X('')}}catch(e){if(n===seq.current)X(e.message)}finally{if(n===seq.current)L(false)}}E(()=>{load();return()=>{seq.current++}},[owner.id]);
 async function act(fn){B(true);X('');try{await fn();N('Saved successfully');V(false);await load()}catch(e){X(e.message)}finally{B(false)}}
 if(loading)return h(MR4UFlow119.Loading,{label:'Loading owner update settings…'});
 return h('div',{className:'o94-portal-settings'},err(error),notice&&h('p',{className:'o94-success',role:'status'},notice),panel('Tenant reminders requested by owner',h(React.Fragment,null,h('p',{className:'o94-muted'},'These tenant messages are private to management. Recipient activity includes delivery, email image loads and replies.'),btn('Refresh reminder history',load),...(settings.portal_reminders||[]).map(m=>h('details',{key:m.id,className:'p121-history'},h('summary',null,ic('mail'),m.owner_reminder_context121?.tenant_name+' · '+m.owner_reminder_context121?.period+' · '+(m.sent_at?'Sent':m.status==='failed'?'Needs review':'Pending')),h('p',null,'Requested by '+m.owner_reminder_context121?.owner_name+' via owner portal · '+date94(m.created_at)),h('h4',null,m.subject),m.owner_reminder_context121?.delivery_error&&err(m.owner_reminder_context121.delivery_error),h('p',{className:'o94-preserve'},cleanMessageBody(m.body)),h(RecipientStatusButton,{source:'tenant_message',messageId:m.id,label:'Recipient activity & delivery'}),onTenantMessages&&btn('Open tenant conversation & replies',()=>onTenantMessages(m.tenant_id)))),!(settings.portal_reminders||[]).length&&h('p',null,'No tenant reminders requested through this owner portal yet.'))),h('div',{className:'o94-two'},panel(h(React.Fragment,null,ic('mail'), 'Manual rent update'),h(React.Fragment,null,h('p',{className:'o94-muted'},'Send a one-off update with the latest recorded rent balances.'),field('Report month',period,P,'month'),h('dl',{className:'u92-facts'},h('div',null,h('dt',null,'Recipient'),h('dd',null,owner.email||'Add an owner email first'))),iconButton94('mail','Preview & send update',async()=>{const result=await openRentReport76({owner,period});if(result!==null)await act(()=>ownerCollabCall('owner_collab_report_send',owner.id,{period,...result}))},true,busy||!edit()||!owner.email))),panel(h(React.Fragment,null,ic('calendar'),'Automatic updates'),h(React.Fragment,null,loading?h('p',null,'Loading schedule…'):h(React.Fragment,null,h(Switch94,{label:'Enable automatic updates',checked:!!settings.enabled,onChange:v=>G({...settings,enabled:v})}),h('div',{className:'o94-two-fields'},field('Day of month',settings.send_day,v=>G({...settings,send_day:Number(v)}),'number',{min:1,max:31}),field('Send time · Europe/Brussels',settings.send_time||'09:00',v=>G({...settings,send_time:v}),'time')),h('p',{className:'o94-muted'},'Shorter months use their last day.'),h(MR4UFlow119.Schedule,{settings,owner}),btn('View report history',()=>document.getElementById('owner-reports119-'+owner.id)?.scrollIntoView({behavior:'smooth',block:'start'})),h(Switch94,{label:'Send follow-up reminders if rent is outstanding',checked:!!settings.followup_enabled,onChange:v=>G({...settings,followup_enabled:v})}),settings.followup_enabled&&field('Repeat every (days)',settings.followup_days??5,v=>G({...settings,followup_days:Number(v)}),'number',{min:1,max:365}),h('p',{className:'o94-muted'},'Reminders stop once all included rent is settled.'),h(Switch94,{label:'Send full owner statement when all included rent is paid',checked:settings.completion_enabled!==false,onChange:v=>G({...settings,completion_enabled:v})}),iconButton94('check','Review schedule',()=>V(true),true,busy||!edit()))))),panel('Owner portal access',h('div',{className:'o94-access'},h('span',{className:'o94-metric-icon'},ic('share',24)),h('div',null,h('b',null,owner.name),h('p',{className:'o94-muted'},'Shared tasks, messages, statements and approved documents. Private management information stays private.')),h('div',{className:'u92-actions'},btn('Review invitation',onInvite,true,!edit()),btn('Disable portal links',async()=>{if(await appConfirm('Disable this owner’s portal links? Saved records remain.'))await act(()=>ownerCollabCall('owner_collab_revoke',owner.id))},false,busy||!edit())))),h('section',{id:'owner-reports119-'+owner.id,className:'flow119-report-history'},panel('Report history and responses',h(React.Fragment,null,h(DataTable94,{columns:['Report','Delivery','Owner activity','Payments','']},settings.reports?.length?settings.reports.map(r=>h('tr',{key:r.id},h('td',null,h('b',null,month94(r.period)),h('small',null,r.report_kind==='completion'?'Full statement':r.report_kind==='reminder'?'Follow-up':'Rent update')),h('td',null,tag(r.state,r.state==='sent'?'green':'amber'),h('small',null,date94(r.sent_at))),h('td',null,h('small',null,'Viewed: '+date94(r.report_viewed_at)),h('small',null,'Replied: '+date94(r.replied_at)),h('small',null,'Submitted: '+date94(r.submitted_at))),h('td',null,tag(r.payment_status==='paid'?'All paid':r.payment_status==='review'?'Needs review':r.payment_status==='empty'?'No accounts':'Outstanding '+money(r.outstanding),r.payment_status==='paid'?'green':'amber')),h('td',null,h(More65,{label:'Report actions for '+month94(r.period)},btn('Review submission',()=>SR122(r.id)),r.message&&btn('Recipients & activity',()=>RA119(r.message)),btn('Delete',async()=>{if(await appConfirm('Delete this report and disable its link? Payments and messages are kept.'))await act(()=>ownerCollabCall('owner_collab_report_delete',owner.id,{report_id:r.id}))},false,busy||!edit()))))):null),h('p',{className:'o94-muted'},'Email image loads do not prove a person read the message. Portal views, replies and submitted responses are recorded separately.')))),submission122&&h(SubmissionReview122,{owner,reportId:submission122,onClose:()=>SR122(null),onTenantMessages}),reportActivity&&h(Drawer,{title:'Report recipients & activity',onClose:()=>RA119(null)},h('dl',{className:'u92-facts'},h('div',null,h('dt',null,'To'),h('dd',null,(reportActivity.to_recipients||[]).join(', ')||'Not recorded')),h('div',null,h('dt',null,'CC'),h('dd',null,(reportActivity.cc_recipients||[]).join(', ')||'None'))),h(RecipientActivity76,{message:reportActivity})),review&&h(Drawer,{title:'Review rent update schedule',onClose:()=>V(false),busy,footer:h(React.Fragment,null,btn('Back and edit',()=>V(false),false,busy),btn('Save schedule',()=>act(()=>ownerCollabCall('owner_collab_report_schedule',owner.id,{enabled:!!settings.enabled,send_day:settings.send_day,send_time:settings.send_time||'09:00',followup_enabled:!!settings.followup_enabled,followup_days:settings.followup_days??5,completion_enabled:settings.completion_enabled!==false})),true,busy))},err(error),h('dl',{className:'u92-facts'},...Object.entries({'Automatic updates':settings.enabled?'Day '+settings.send_day+' at '+(settings.send_time||'09:00')+' Europe/Brussels':'Off',Recipient:owner.email,'Follow-ups':settings.followup_enabled?'Every '+settings.followup_days+' days while outstanding':'Off','Completion statement':settings.completion_enabled!==false?'On':'Off'}).map(([k,v])=>h('div',{key:k},h('dt',null,k),h('dd',null,v))))))
}

const NativeOwnerHub=OwnerHubModal;
OwnerHubModal=function OwnerWorkspace94({owner,db,setModal,reload,initialTab='overview',parent:originParent119}){db=MR4UAlpha201.db(db);
 const aliases={buildings:'properties',payments:'financials',rentStatus:'portal',settings:'overview',bank:'connected'},[tab,T]=MR4UFlow119.useTab('owner:'+owner.id,aliases[initialTab]||initialTab),[period,P]=MR4UFlow119.useMemory('owner:'+owner.id+':period',periodNow),[propertyFilter,J]=MR4UFlow119.useMemory('owner:'+owner.id+':property','all'),[statement,V]=S(false),[portalInvite,I]=S(false),[expanded,F]=MR4UFlow119.useMemory('owner:'+owner.id+':expanded',''),[account,A]=S(null),[tenantQuery,Q]=MR4UFlow119.useMemory('owner:'+owner.id+':tenants',''),[activity,D]=S({messages:[],tasks:[]});
 MR4UFlow119.useScroll('owner:'+owner.id+':'+tab);
 E(()=>{let live=true;ownerCollabCall('owner_collab_load',owner.id).then(r=>live&&D(r)).catch(()=>{});return()=>{live=false}},[owner.id,tab]);
 const all=ownerModel(owner,db,period),m=propertyFilter==='all'?all:{...all,buildings:all.buildings.filter(b=>same(b.id,propertyFilter)),units:all.units.filter(u=>same(u.building_id,propertyFilter)),rows:all.rows.filter(x=>unitsForTenant(db,x.tenant.id).some(u=>same(u.building_id,propertyFilter))).map(x=>unitsForTenant(db,x.tenant.id).every(u=>same(u.building_id,propertyFilter))?x:{...x,row:null,review:true})};
 if(propertyFilter!=='all'){m.due=m.rows.reduce((n,x)=>n+(x.row?.due||0),0);m.paid=m.rows.reduce((n,x)=>n+(x.row?.paid||0),0);m.balance=m.rows.reduce((n,x)=>n+(x.row?.bal||0),0)}
 const ids=new Set(m.buildings.map(b=>String(b.id))),costs=(db.expense_records||[]).filter(e=>ids.has(String(e.building_id))&&String(e.date||e.expense_date||'').startsWith(period)&&e.direction!=='income'&&e.status!=='cancelled'),costTotal=costs.reduce((n,e)=>n+Number(e.amount||0),0),parent={type:'ownerHub',item:owner,tab,parent:originParent119},openTenant=t=>setModal({type:'tenantProfile',item:t,tab:'payments',parent}),openProperty=b=>setModal({type:'buildingProfile',item:b,tab:'overview',parent});
 const counts=b=>{const units=all.units.filter(u=>same(u.building_id,b.id));return {units,occupied:units.filter(u=>activeTenantsForUnit(db,u.id).length).length}},propertyAccounts=b=>all.rows.filter(x=>unitsForTenant(db,x.tenant.id).length&&unitsForTenant(db,x.tenant.id).every(u=>same(u.building_id,b.id))),propertySum=(b,k)=>propertyAccounts(b).reduce((n,x)=>n+Number(x.row?.[k]||0),0);
 const rentMetrics=h('div',{className:'o94-metrics three'},h(Metric94,{label:'Rent due · '+month94(period),value:money(m.due),icon:'calendar'}),h(Metric94,{label:'Received',value:money(m.paid),icon:'check',tone:'green'}),h(Metric94,{label:'Outstanding · '+month94(period),value:money(m.balance),icon:'clock',tone:m.balance>.005?'amber':''}));
 function propertyTable(){return h(DataTable94,{columns:['Property','Units','Occupied','Due · '+month94(period),'Outstanding · '+month94(period),'']},all.buildings.length?all.buildings.map(b=>{const c=counts(b);return h(React.Fragment,{key:b.id},h('tr',{className:expanded===String(b.id)?'o94-expanded':''},h('td',null,h('button',{className:'o94-property-link',onClick:()=>F(expanded===String(b.id)?'':String(b.id))},h(Photo94,{building:b}),h('span',null,h('b',null,MR4UAddress.short(b)),h('small',null,b.address||'')))),h('td',null,c.units.length),h('td',null,c.occupied),h('td',null,money(propertySum(b,'due'))),h('td',{className:propertySum(b,'bal')>.005?'o94-amount amber':''},money(propertySum(b,'bal'))),h('td',null,btn(expanded===String(b.id)?'Hide units':'View units',()=>F(expanded===String(b.id)?'':String(b.id))))),expanded===String(b.id)&&h('tr',{className:'o94-expanded-content'},h('td',{colSpan:6},h('div',{className:'o94-section-tools'},h('b',null,MR4UAddress.short(b)+' · '+c.units.length+' units'),btn('View property',()=>openProperty(b))),h(DataTable94,{columns:['Unit','Tenant','Lease period','Monthly rent','Status','']},c.units.map(u=>{const ts=activeTenantsForUnit(db,u.id);return h('tr',{key:u.id},h('td',null,u.unit_number||u.name),h('td',null,...ts.map(t=>h('button',{className:'u92-record',key:t.id,onClick:()=>openTenant(t)},t.name))),h('td',null,ts[0]?[date94(ts[0].tenancy_start_date||ts[0].start_date),date94(ts[0].contract_end_date)].join(' – '):'—'),h('td',null,ts[0]?money(tenantCurrentBaseRent(ts[0])):'—'),h('td',null,tag(ts.length?'Occupied':'Available',ts.length?'green':'')),h('td',null,btn('Open unit',()=>setModal({type:'buildingProfile',item:b,tab:'units',parent}))))})))))}):null)}
 let body;
 if(tab==='overview'){
 const recent=[...activity.messages.map(x=>({id:'m'+x.id,date:x.created_at,title:x.direction==='incoming'?'Owner replied':'Message sent',sub:x.subject,icon:'mail',go:()=>T('messages')})),...activity.tasks.map(x=>({id:'t'+x.id,date:x.updated_at||x.created_at,title:x.visibility==='shared'?'Shared task updated':'Private task updated',sub:x.title,icon:'check',go:()=>T('tasks')})),...all.rows.flatMap(x=>(x.row?.entries||[]).map((e,i)=>({id:'p'+x.tenant.id+i,date:e.date,title:'Rent payment received',sub:x.tenant.name+' · '+money(e.amount),icon:'finance',go:()=>{T('financials');A(x)}})))].filter(x=>x.date).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,5);
 body=h(React.Fragment,null,h('div',{className:'o94-metrics d110-owner-metrics'},h(Metric94,{label:'Properties',value:all.buildings.length,icon:'building'}),h(Metric94,{label:'Units',value:all.units.length,icon:'home'}),h(Metric94,{label:'Received · '+month94(period),value:money(all.paid),icon:'finance',tone:'green'}),h(Metric94,{label:'Outstanding · '+month94(period),value:money(all.balance),icon:'clock',tone:all.balance>.005?'amber':'green'})),h('div',{className:'d110-owner-overview'},panel('Portfolio overview',all.buildings.length?h('div',{className:'d110-portfolio'},...all.buildings.map(b=>{const c=counts(b);return h('button',{key:b.id,onClick:()=>openProperty(b)},h(Photo94,{building:b}),h('span',null,h('b',null,MR4UAddress.short(b)),h('small',null,b.city||b.address||'')),h('span',null,h('b',null,c.units.length+' units'),h('small',null,c.occupied+' occupied')),ic('right',16))})):empty('No properties yet','Linked properties appear here.')),panel('Recent activity',recent.length?h('div',{className:'d110-owner-activity'},...recent.map(x=>h('button',{key:x.id,onClick:x.go},h('time',null,date94(x.date)),h('span',{className:'o94-activity-icon'},ic(x.icon,18)),h('span',null,h('b',null,x.title),h('small',null,x.sub))))):empty('No recent activity','Recorded payments, messages and tasks appear here.'))),h('div',{className:'d110-owner-contact'},...Object.entries({Email:owner.email||'Not provided',Phone:owner.phone||'Not provided',Address:MR4UAddress.format(owner)||'Not provided',Language:({en:'English',nl:'Nederlands',fr:'Français'})[owner.communication_language||'en']||owner.communication_language}).map(([k,v])=>h('div',{key:k},h('small',null,k),h('b',null,v)))));

 } else if(tab==='properties')body=panel('Properties and tenants · '+month94(period),propertyTable(),tag(all.buildings.length+' properties'));
 else if(tab==='tenants')body=h(MR4UPayments163.OwnerTenants,{key:owner.id,all,db,period,onPeriod:P,query:tenantQuery,onQuery:Q,onOpen:openTenant});
 else if(tab==='financials')body=h(React.Fragment,null,h('div',{className:'o94-section-tools'},h('div',{className:'o94-filters'},select('Property',propertyFilter,J,[['all','All properties'],...all.buildings.map(b=>[String(b.id),MR4UAddress.short(b)])]),field('Reporting month',period,P,'month')),h('div',{className:'u92-actions'},iconButton94('file','Preview statement',()=>V(true)),iconButton94('mail','Send statement',()=>V(true),true,!edit()))),panel('Collection summary',rentMetrics),panel('Owner statement summary',h(React.Fragment,null,h('div',{className:'o94-metrics three'},h(Metric94,{label:'Income received',value:money(m.paid),icon:'finance'}),h(Metric94,{label:'Property expenses',value:money(costTotal),icon:'file'}),h(Metric94,{label:'Net after expenses',value:money(m.paid-costTotal),icon:'bank',tone:'green'})),h('p',{className:'o94-muted'},'Based on received rent and recorded property expenses. Management fees are included when recorded as an expense.'))),panel('Properties and rent collection',h(React.Fragment,null,(all.rows.some(x=>new Set(unitsForTenant(db,x.tenant.id).map(u=>String(u.building_id))).size>1)||propertyFilter!=='all')&&h('p',{className:'o94-muted'},'Accounts covering multiple properties need review before allocation. Owner statements include the complete portfolio.'),h(DataTable94,{columns:['Property','Due','Received','Outstanding','Status','']},m.buildings.map(b=>h('tr',{key:b.id},h('td',null,h('button',{className:'o94-property-link',onClick:()=>{T('properties');F(String(b.id))}},h(Photo94,{building:b}),h('b',null,MR4UAddress.short(b)))),...['due','paid','bal'].map(k=>h('td',{key:k,className:k==='bal'&&propertySum(b,k)>.005?'o94-amount amber':''},money(propertySum(b,k)))),h('td',null,tag(propertySum(b,'bal')>.005?'Outstanding':'Settled',propertySum(b,'bal')>.005?'amber':'green')),h('td',null,btn('View accounts',()=>{T('properties');F(String(b.id))}))))))),panel('Tenant monthly accounts',h(DataTable94,{columns:['Tenant','Property / unit','Due','Received','Outstanding','Status','']},m.rows.map(x=>h('tr',{key:x.tenant.id},h('td',null,h('button',{className:'o94-person-link',onClick:()=>A(x)},h('span',{className:'u92-avatar'},initials(x.tenant.name)),h('b',null,x.tenant.name))),h('td',null,unitsForTenant(db,x.tenant.id).map(u=>unitLabel(db,u)).join(', ')),...['due','paid','bal'].map(k=>h('td',{key:k,className:k==='bal'&&x.row?.bal>.005?'o94-amount '+(x.row.paid>0?'amber':'red'):''},x.row?money(x.row[k]):'—')),h('td',null,x.review?tag('Review scope','amber'):status94(x.row)),h('td',null,btn('View account',()=>A(x))))))));
 else if(tab==='bankdetails')body=h(Banks,{owner,db,reload});
 else if(tab==='documents')body=h('div',{className:'o94-documents'},h(OwnerDocs,{owner}));
 else if(tab==='messages')body=h(OwnerMessages94,{owner,db,onFinancials:()=>T('financials')});
 else if(tab==='tasks')body=h(OwnerTasks94,{owner});
 else if(tab==='portal')body=h(OwnerPortalSettings94,{owner,onInvite:()=>I(true),onTenantMessages:id=>{const t=db.tenants.find(t=>same(t.id,id));if(t)setModal({type:'tenantProfile',item:t,tab:'messages',parent:{type:'ownerHub',item:owner,tab:'portal',parent:originParent119}})}});
 else body=h('div',{className:'u92-native'},h(BankAutomation,{db,reload,setModal,ownerId:owner.id}));
 if(tab==='overview')body=h(MR4UOverview162.Owner,{tree:body});
 return h('section',{className:'u92-page u92-owner o94-workspace','data-owner-design':'94'},h('div',{className:'flow119-profilebar'},h('header',{className:'o94-owner-head'},h(Person,{owner}),tag(owner.archived_at?'Archived':'Active',owner.archived_at?'':'green'),h('div',{className:'u92-actions'},iconButton94('mail','Message owner',()=>T('messages'),false,!edit()),h(MR4UTenantOverview144.Button,{owner}),iconButton94('edit','Edit owner',()=>setModal({type:'owner',item:owner,parent}),false,!edit()),h(More65,{label:'Owner actions'},iconButton94('mail','Send message',()=>T('messages'),false,!edit()),iconButton94('file','Send statement',()=>V(true),false,!edit()),h(ShareButton,{entityType:'owner',id:owner.id}),btn('Manage portal access',()=>T('portal')),btn('Connected banking',()=>T('connected')),btn(owner.archived_at?'Restore owner':'Archive owner',async()=>{if(!await appConfirm((owner.archived_at?'Restore ':'Archive ')+owner.name+'? Saved properties, tenants and financial history remain.'))return;try{await call('owners92_archive',{owner_id:owner.id,archived:!owner.archived_at});await reload();showSaved(owner.archived_at?'Owner restored':'Owner archived')}catch(e){appAlert(e.message)}},false,!edit())))),h('nav',{'aria-label':'Owner tabs',className:'o94-owner-nav'},h(DraggableTabs,{storageKey:'mr4u_owner_tab_order',active:tab,onSelect:T,className:'u92-tabs',items:[['overview','Overview','home'],['properties','Properties','building'],['tenants','Tenants','users'],['financials','Financials','finance'],['messages','Messages','mail'],['tasks','Tasks','check'],['documents','Documents','file'],['bankdetails','Bank details','bank'],['portal','Portal','share']].map(([v,l,i])=>[v,h(React.Fragment,null,ic(i,17),l)])}))),!edit()&&h('p',{className:'u92-note'},'View only · Browse permitted records and documents.'),h('div',{className:'o94-tab-content','data-owner-tab':tab},!edit()&&['messages','tasks','documents','portal','bankdetails','connected'].includes(tab)?h(ReadOwner,{owner}):body),portalInvite&&h(OwnerInvite92,{owner,onClose:()=>I(false)}),statement&&h(window.Letters243,{kind:'statement',owner,period,onClose:()=>V(false)}),account&&h(Drawer,{title:'Tenant monthly account',onClose:()=>A(null),footer:btn('Open tenant',()=>openTenant(account.tenant),true)},h(Person,{owner:account.tenant}),h('p',{className:'o94-muted'},month94(period)+' · '+unitsForTenant(db,account.tenant.id).map(u=>unitLabel(db,u)).join(', ')),account.row?h(React.Fragment,null,h('div',{className:'o94-metrics three'},...[[account.row.due,'Due'],[account.row.paid,'Received'],[account.row.bal,'Outstanding']].map(([v,k])=>h(Metric94,{key:k,label:k,value:money(v)}))),panel('Account details',h(DataTable94,{columns:['Description','Amount']},h(React.Fragment,null,h('tr',null,h('td',null,account.row.rentLabel||'Rent'),h('td',null,money(account.row.rent))),...(account.row.details||[]).map((d,i)=>h('tr',{key:i},h('td',null,MR4UStatementModel.publicReason(d.reason,d.type)),h('td',null,(d.type==='credit'?'− ':'')+money(d.amount))))))),panel('Payments received',h(DataTable94,{columns:['Date','Reference','Amount']},account.row.entries?.length?account.row.entries.map((e,i)=>h('tr',{key:i},h('td',null,date94(e.date)),h('td',null,e.reference||'—'),h('td',null,money(e.amount)))):null))):empty(account.review?'This account needs scope review':'No account recorded for this month')));
};

const NativePortal=OwnerPortal;
OwnerPortal=function Portal113({token}){
 const initialReport=new URLSearchParams(location.search).get('report'),[data,D]=S(null),[extra,A]=S(null),[tab,T]=S('rent'),[reportId,Report]=S(initialReport||''),[reportDirty,Dirty]=S(false),[error,X]=S(''),[busy,B]=S(false),[reply,M]=S(''),[readyAt,Ready]=S(null);
 const api=async(action,b={})=>{const r=await fetch(apiUrl('/api/system'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,token,...b})}),j=await r.json();if(!r.ok)throw Error(j.error||'The owner portal could not load.');return j};
 E(()=>{let active=true;async function load(){try{const [main,extras]=await Promise.all([api('owner_collab_portal'),api('owners92_portal')]);if(active){D(main);A(extras);Report(id=>id||(extras.rent_months||[]).find(m=>m.period===new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit'}).format(new Date()))?.id||(extras.rent_months||[]).find(m=>m.needs_review)?.id||extras.rent_months?.[0]?.id||extras.reports?.[0]?.id||'');Ready(new Date());X('')}}catch(e){if(active)X(e.message)}}load();const timer=setInterval(()=>{if(active&&!document.hidden)load()},30000);return()=>{active=false;clearInterval(timer)}},[token]);
 async function reload(){try{const [main,extras]=await Promise.all([api('owner_collab_portal'),api('owners92_portal')]);D(main);A(extras);Ready(new Date());X('')}catch(e){X(e.message)}}
 async function act(fn){if(busy)return;B(true);X('');try{await fn();await reload()}catch(e){X(e.message)}finally{B(false)}}
 async function navigate(next,id){if(reportDirty&&(tab==='rent')&&(next!=='rent'||id&&String(id)!==String(reportId))){if(!await appConfirm('Leave this rent report? Your unsaved payment selections will be discarded. Use Save for later to keep them.',{confirmText:'Leave report'}))return;Dirty(false)}if(id)Report(id);T(next)}
 const owner=data?.owner||{},buildings=extra?.buildings||[],reports=extra?.reports||[],months195=extra?.rent_months||[],files=extra?.files||[],statements=files.filter(f=>/^Owner statement/i.test(f.title||'')),tasks=data?.tasks||[],messages=data?.messages||[],openTasks=tasks.filter(t=>t.status!=='done'),latest=reports[0],labels={overview:'Overview',rent:'Rent status',statements:'Statements',messages:'Messages',tasks:'Shared tasks',documents:'Documents'},icons={overview:'home',rent:'chart',statements:'file',messages:'mail',tasks:'check',documents:'folder'},month=p=>/^\d{4}-(0[1-9]|1[0-2])$/.test(p||'')?new Date(p+'-01T12:00:00Z').toLocaleDateString('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}):'Rent report';
 const current195=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit'}).format(new Date()),prior195=months195.filter(m=>m.needs_review&&m.period<current195),chosen195=months195.find(m=>String(m.id)===String(reportId)||reports.some(r=>String(r.id)===String(reportId)&&r.period===m.period));
 async function ignore195(m,ignored=true){if(!await appConfirm(ignored?'Ignore '+month(m.period)+' in your review suggestions? Outstanding rent, payments and history stay unchanged.':'Show '+month(m.period)+' in review suggestions again?',{confirmText:ignored?'Ignore month':'Show month',ownerReportConfirm:true}))return;await act(()=>api('owner_collab_report_month195',{period:m.period,ignored,confirmed:true}))}
 function suggestions195(){return prior195.length>0&&h('section',{className:'p195-pending'},h('h3',null,'Previous months needing your review'),h('p',null,'You can review an earlier month here, or ignore its suggestion and focus on this month.'),...prior195.map(m=>h('div',{key:m.period,className:'p195-month'},h('div',null,h('b',null,month(m.period)),h('small',null,eur(m.outstanding)+' outstanding · '+m.unanswered+' awaiting an answer')),btn('Review '+month(m.period),()=>navigate('rent',m.id),true,busy),btn('Ignore '+month(m.period),()=>ignore195(m),false,busy))))}
 function emptyPortal(title,detail,icon='file'){return h('div',{className:'p113-empty'},ic(icon,27),h('h3',null,title),h('p',null,detail))}
 function title(name,detail,action){return h('div',{className:'p113-section-title'},h('div',null,h('h2',null,name),h('p',null,detail)),action)}
 function reportList(){return h('div',{className:'p113-record-list'},...reports.map(r=>h('button',{key:r.id,type:'button',className:'p113-record',onClick:()=>navigate('rent',r.id)},h('span',{className:'p113-file-icon'},ic('file',21)),h('span',null,h('b',null,month(r.period)),h('small',null,r.report_kind==='completion'?'Final rent statement':'Rent update')),h('span',{className:'p113-record-date'},r.sent_at?date94(r.sent_at):''),ic('arrowRight',16))))}
 function openFile(f){return act(async()=>{const d=await api('owners92_portal_file',{id:f.id});window.open(d.url,'_blank','noopener,noreferrer')})}
 let content;
 if(data&&tab==='overview'){
  const metrics=[['Properties',buildings.length,'building',null],['Latest rent update',latest?month(latest.period):'None yet','file',()=>navigate('rent')],['Shared documents',files.length,'folder',()=>navigate('documents')],['Open shared tasks',openTasks.length,'clock',()=>navigate('tasks')]];
  content=h(React.Fragment,null,suggestions195(),title('Your portfolio at a glance','Review rent updates, find documents and stay in touch with management.',btn(h(React.Fragment,null,ic('mail',16),'Message management'),()=>navigate('messages'))),h('div',{className:'p113-metrics'},...metrics.map(([label,value,icon,fn])=>h(fn?'button':'section',{type:fn?'button':undefined,key:label,onClick:fn},h('span',{className:'p113-metric-icon'},ic(icon,21)),h('span',null,h('small',null,label),h('strong',null,value))))),h('div',{className:'p113-overview-grid'},h('section',{className:'p113-panel'},h('header',null,h('h3',null,'Your properties'),h('span',{className:'p113-count'},buildings.length)),buildings.length?h('div',{className:'p113-property-list'},...buildings.map(b=>h('div',{key:b.id,className:'p113-property'},h('span',{className:'p113-building-icon'},ic('building',25)),h('div',null,h('b',null,MR4UAddress.short(b)),h('small',null,b.address||'Address not recorded'))))):emptyPortal('No properties to show','Your management team will link properties to this portal.','building')),h('section',{className:'p113-panel'},h('header',null,h('h3',null,'Latest rent updates'),btn('View all',()=>navigate('rent'))),reports.length?reportList():emptyPortal('No rent updates yet','Rent updates shared by management will appear here.'))),h('div',{className:'p113-overview-grid'},h('section',{className:'p113-panel'},h('header',null,h('h3',null,'Shared tasks'),btn('View all',()=>navigate('tasks'))),openTasks.length?h('div',{className:'p113-task-list'},...openTasks.slice(0,3).map(t=>h('button',{type:'button',key:t.id,onClick:()=>navigate('tasks')},ic('check',17),h('span',null,h('b',null,t.title),h('small',null,t.due_date?'Due '+date94(t.due_date):'No due date')),tag(ownerTaskLabels[t.status]||t.status)))):emptyPortal('You’re up to date','There are no open tasks shared with you.','check')),h('section',{className:'p113-panel'},h('header',null,h('h3',null,'Recent messages'),btn('View all',()=>navigate('messages'))),messages.length?h('div',{className:'p113-message-list'},...messages.slice(-3).reverse().map(m=>h('button',{key:m.id,type:'button',onClick:()=>navigate('messages')},h('span',{className:'p113-message-icon'},ic('mail',18)),h('span',null,h('b',null,m.subject||'Message from management'),h('small',null,(m.body||'').slice(0,115))),h('time',null,date94(m.created_at))))):emptyPortal('No messages yet','Use Message management to start a conversation.','mail'))));
 }else if(data&&tab==='rent')content=h('div',{className:'p113-rent'},suggestions195(),months195.length>0&&h('div',{className:'p113-report-selector'},select('Report month',chosen195?.id||reportId,v=>navigate('rent',v),[...(!chosen195?[['','Choose an available month']]:[]),...months195.map(m=>[String(m.id),month(m.period)+' · '+({pending:'Needs review',ignored:'Ignored',submitted:'Submitted',paid:'Fully paid',empty:'No accounts'}[m.status]||'Rent update')])]),chosen195?.ignored&&h('p',null,'This month is ignored in suggestions. Its balances and history are retained. ',btn('Show this month in suggestions',()=>ignore195(chosen195,false),false,busy))),reportId?h(OwnerRentReport,{key:reportId,token,reportId,onDirty:Dirty,onUpdated:reload}):h(React.Fragment,null,title('Rent status','Shared rent reports and recorded payment updates.'),emptyPortal('No rent updates yet','Management will send you a rent review link.')));
 else if(data&&tab==='statements')content=h(React.Fragment,null,title('Statements','Open your statements and review past rent updates.'),h('div',{className:'p113-overview-grid'},h('section',{className:'p113-panel'},h('header',null,h('h3',null,'Statement PDFs'),h('span',{className:'p113-count'},statements.length)),statements.length?h('div',{className:'p113-record-list'},...statements.map(f=>h('button',{key:f.id,type:'button',className:'p113-record',disabled:busy,onClick:()=>openFile(f)},h('span',{className:'p113-file-icon'},ic('file',22)),h('span',null,h('b',null,f.title),h('small',null,'PDF document')),ic('download',17)))):emptyPortal('No statements yet','Statement PDFs shared by management will appear here.')),h('section',{className:'p113-panel'},h('header',null,h('h3',null,'Rent update history')),reports.length?reportList():emptyPortal('No rent reports yet','You will find previous rent updates here.'))));
 else if(data&&tab==='documents')content=h(React.Fragment,null,title('Documents','Original documents shared with you by management.'),h('div',{className:'p113-documents'},h(OwnerDocs,{owner,token})));
 else if(data&&tab==='tasks')content=h(React.Fragment,null,title('Shared tasks','Review shared work and update tasks assigned to you.'),tasks.length?h('div',{className:'p113-task-grid'},...tasks.map(t=>h('section',{key:t.id,className:'p113-panel p113-task-card'},h('header',null,h('span',{className:'p113-file-icon'},ic('check',21)),tag(ownerTaskLabels[t.status]||t.status)),h('h3',null,t.title),h('p',null,t.description||'No description provided.'),h('dl',null,h('div',null,h('dt',null,'Next action'),h('dd',null,ownerAssigneeLabels[t.assignee]||t.assignee)),h('div',null,h('dt',null,'Due date'),h('dd',null,t.due_date?date94(t.due_date):'Not set'))),['owner','together'].includes(t.assignee)&&select('Task status: '+t.title,t.status,v=>act(async()=>{if(await appConfirm('Change '+t.title+' to '+ownerTaskLabels[v]+'?'))await api('owner_collab_portal_task',{task_id:t.id,status:v})}),Object.entries(ownerTaskLabels)),btn(h(React.Fragment,null,ic('mail',16),'Message management'),()=>{M('About '+t.title+':\n');navigate('messages')})))):emptyPortal('No shared tasks','Tasks shared with you will appear here.','check'));
 else if(data)content=h(React.Fragment,null,title('Messages','Your conversation with the management team.'),h('div',{className:'p113-messages m135-scope'},h('section',{className:'p113-panel p113-conversation'},h('header',null,h('h3',null,'Conversation with management'),h('span',{className:'p113-count'},messages.length)),messages.length?h('div',{className:'u92-thread'},...messages.map(m=>h(MessageCard117,{key:m.id,message:m,ownerName:owner.name,token,portal:true}))):h(MR4UMessages135.Empty,{title:'Your conversation starts here',text:'Write to your management team below. Replies and shared files stay together.'})),h('section',{className:'p113-panel p113-compose'},h('header',null,h('h3',null,ic('mail',18),'Reply to management')),h(MR4UMessages137.Editor,{value:reply,onChange:M,label:'Your message',disabled:busy}),h('p',{className:'p113-muted'},'Review your message before sending.'),btn(h(React.Fragment,null,ic('mail',16),'Review & send'),()=>act(async()=>{if(!await appConfirm('Send this reply to management?\n\n'+reply))return;await api('owner_collab_portal_message',{body:reply});M('')}),true,busy||!reply.trim()))));
 return h('main',{className:'u92-portal p113-portal'},h('header',{className:'p113-topbar'},h('div',{className:'p113-topbar-inner'},h('div',{className:'p113-brand'},h('img',{src:'assets/workspace-brand72.svg?v=168',alt:'ManageRent4U house logo',width:36,height:36}),h('b',null,'ManageRent4U')),h('span',{className:'p113-access'},ic('shield',15),'Owner portal'),data&&h('div',{className:'p113-owner-mini'},h('span',null,initials(owner.name)),h('b',null,owner.name)))),h('div',{className:'p113-shell'},data&&h(React.Fragment,null,h('div',{className:'p113-owner-header'},h('span',{className:'p113-avatar'},initials(owner.name)),h('div',null,h('small',null,'YOUR OWNER WORKSPACE'),h('h1',null,owner.name||'Your owner workspace'),h('p',null,'Properties, rent updates and conversations in one place.'))),h('nav',{className:'p113-tabs','aria-label':'Owner portal tabs'},...Object.keys(labels).map(v=>h('button',{key:v,type:'button','aria-current':tab===v?'page':undefined,onClick:()=>navigate(v)},ic(icons[v],17),labels[v],v==='tasks'&&openTasks.length>0&&h('span',null,openTasks.length))))),error&&h('div',{className:'p113-error',role:'alert'},h('span',null,error),btn('Try again',reload,true)),!data&&!error?h('div',{className:'p113-loading',role:'status'},h('span'),h('h2',null,'Opening your owner portal'),h('p',null,'Loading your shared properties and rent updates…')):h('div',{className:'p113-content','data-portal-tab':tab},content),h('footer',{className:'p113-footer'},h('span',null,'ManageRent4U · Owner workspace'),readyAt&&h('span',null,'Updated '+readyAt.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})))));
};

// Keep account security and all existing routes intact; only the owners/access surfaces are replaced.
window.MR4U92={OwnerMessages94,preview:data=>{const host=document.createElement('div');document.body.append(host);const root=ReactDOM.createRoot(host),close=()=>{root.unmount();host.remove()};root.render(h(Drawer,{title:'Shared record preview',onClose:close},h(SharedRecordExplorer,{data})))},Drawer,Invite,Share,OwnerEdit,OwnerDocs,Statement,ownerModel};
})();
