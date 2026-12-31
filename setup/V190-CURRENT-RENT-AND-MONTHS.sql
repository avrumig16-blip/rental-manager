-- Run once before using the V190 rent-and-existing-months review. Safe to rerun.
-- Installation creates an empty audit table and function; no existing rent is changed.
begin;
create table if not exists public.mr4u_rent_changes190 (
 workspace_id uuid not null, request_id uuid not null, tenant_id bigint not null,
 review jsonb not null, result jsonb not null, created_at timestamptz not null default now(),
 primary key(workspace_id,request_id)
);
alter table public.mr4u_rent_changes190 enable row level security;
revoke all on public.mr4u_rent_changes190 from public,anon,authenticated;
create or replace function public.mr4u_rent_change190(p_workspace uuid,p_tenant bigint,p_request uuid,p_review jsonb)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare t public.tenants; p public.payments; saved public.mr4u_rent_changes190; r jsonb; e jsonb; a jsonb; paid numeric; extra numeric; total numeric; fixed numeric; due numeric; out_rows jsonb='[]'; result jsonb; old_t jsonb;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_workspace::text||':rent190:'||p_request::text,0));
 select * into saved from public.mr4u_rent_changes190 where workspace_id=p_workspace and request_id=p_request;
 if found then
  if saved.tenant_id<>p_tenant or saved.review is distinct from p_review then raise exception 'This save request has different details. Reopen the review';end if;
  return saved.result||jsonb_build_object('already_saved',true);
 end if;
 perform pg_advisory_xact_lock(hashtextextended(p_workspace::text||':idx153:'||p_tenant::text,0));
 select * into t from public.tenants where workspace_id=p_workspace and id=p_tenant for update;
 if not found then raise exception 'Tenant unavailable';end if;
 old_t=jsonb_build_object('base_rent',t.base_rent,'rent',t.rent,'current_rent',t.current_rent,'additional_costs',t.additional_costs,'additional_cost_items',t.additional_cost_items,'stay_notes',t.stay_notes);
 if old_t is distinct from p_review->'tenant_before' then raise exception 'The saved rent or charges changed. Close and reopen the rent review';end if;
 if p_review->>'workspace_id'<>p_workspace::text or p_review->>'tenant_id'<>p_tenant::text or jsonb_typeof(p_review->'rows') is distinct from 'array' or jsonb_array_length(p_review->'rows')>120 or jsonb_typeof(p_review->'items') is distinct from 'array' then raise exception 'Invalid rent review';end if;
 if (p_review->>'current_rent')::numeric<0 or round((p_review->>'current_rent')::numeric,2)<>(p_review->>'current_rent')::numeric then raise exception 'Invalid current rent';end if;
 if (select count(*) from jsonb_array_elements(p_review->'rows'))<>(select count(distinct value->>'id') from jsonb_array_elements(p_review->'rows')) then raise exception 'A monthly account is listed twice';end if;
 if exists(select 1 from jsonb_array_elements(p_review->'items') x where coalesce(x->>'label','')='' or x->>'mode' not in ('fixed','variable') or (x->>'amount')::numeric<0 or round((x->>'amount')::numeric,2)<>(x->>'amount')::numeric) then raise exception 'Invalid recurring charges';end if;
 select coalesce(sum((x->>'amount')::numeric) filter(where x->>'mode'='fixed'),0) into fixed from jsonb_array_elements(p_review->'items') x;
 total=round((p_review->>'current_rent')::numeric+fixed,2);
 for r in select value from jsonb_array_elements(p_review->'rows') order by (value->>'id')::bigint loop
  select * into p from public.payments where workspace_id=p_workspace and tenant_id=p_tenant and id=(r->>'id')::bigint for update;
  if not found then raise exception 'A selected monthly account is unavailable';end if;
  if jsonb_build_object('expected_amount',p.expected_amount,'is_historical',p.is_historical,'monthly_breakdown95',p.monthly_breakdown95) is distinct from r->'before' or p.year<>(r->>'year')::int or p.month<>(r->>'month')::int then raise exception 'A selected monthly account changed. Close and reopen the review';end if;
  select coalesce(jsonb_agg(to_jsonb(x) order by x.id),'[]'),coalesce(sum(x.amount),0) into e,paid from public.payment_entries x where x.workspace_id=p_workspace and x.payment_id=p.id;
  select coalesce(jsonb_agg(to_jsonb(x) order by x.id),'[]'),coalesce(sum(case when x.adjustment_type='credit' then -x.amount else x.amount end),0) into a,extra from public.tenant_adjustments x where x.workspace_id=p_workspace and x.tenant_id=p_tenant and x.payment_id=p.id and x.status is distinct from 'rejected';
  due=greatest(0,total+extra);
  if e is distinct from r->'entries' or a is distinct from r->'adjustments' or total<>(r->>'expected')::numeric or paid<>(r->>'paid')::numeric or due<>(r->>'due')::numeric or greatest(0,due-paid)<>(r->>'balance')::numeric then raise exception 'Payments or charges changed. Close and reopen the review';end if;
  update public.payments set expected_amount=total,monthly_breakdown95=p_review->'items',is_historical=false,paid_amount=paid,status=case when paid>=due-.005 then 'paid' when paid>0 then 'partial' else 'pending' end where id=p.id and workspace_id=p_workspace returning * into p;
  out_rows=out_rows||jsonb_build_array(to_jsonb(p));
 end loop;
 -- Original contract rent, original lease dates, receipts and one-off adjustments are preserved.
 update public.tenants set current_rent=(p_review->>'current_rent')::numeric,additional_cost_items=p_review->'items',additional_costs=fixed,stay_notes=p_review->>'notes' where workspace_id=p_workspace and id=p_tenant returning * into t;
 insert into public.tenant_events95(workspace_id,tenant_id,title) values(p_workspace,p_tenant,'Current rent saved: '||(p_review->>'current_rent')||'; reviewed monthly accounts: '||jsonb_array_length(p_review->'rows'));
 result=jsonb_build_object('ok',true,'tenant',to_jsonb(t),'payments',out_rows);
 insert into public.mr4u_rent_changes190(workspace_id,request_id,tenant_id,review,result) values(p_workspace,p_request,p_tenant,p_review,result);
 return result;
end $$;
revoke all on function public.mr4u_rent_change190(uuid,bigint,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.mr4u_rent_change190(uuid,bigint,uuid,jsonb) to service_role;
notify pgrst,'reload schema';
commit;
