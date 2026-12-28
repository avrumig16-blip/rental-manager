-- Run once before using Contractor follow-ups. Existing repair records are not modified.
begin;
create table if not exists public.maintenance_messages191(
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null,job_id uuid not null references public.maintenance_jobs77(id),
 direction text not null check(direction in ('outgoing','incoming')),request_id uuid,
 tracking_token text unique,snapshot jsonb not null default '{}',state text not null default 'draft',
 payload jsonb,provider_id text,received_id text unique,parent_id uuid references public.maintenance_messages191(id),
 sender text,body text,attachments jsonb not null default '[]',error text,first_attempt_at timestamptz,lease_until timestamptz,
 created_at timestamptz not null default now(),sent_at timestamptz,unique(workspace_id,job_id,request_id)
);
alter table public.maintenance_messages191 enable row level security;
revoke all on public.maintenance_messages191 from public,anon,authenticated;
grant all on public.maintenance_messages191 to service_role;
create index if not exists maintenance_messages191_job on public.maintenance_messages191(workspace_id,job_id,created_at);
create or replace function public.mr4u_contractor_prepare191(p_workspace uuid,p_job uuid,p_request uuid,p_snapshot jsonb)
returns public.maintenance_messages191 language plpgsql security definer set search_path=public,pg_temp as $$
declare m public.maintenance_messages191; r public.maintenance_jobs77;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_workspace::text||':contractor191:'||p_request::text,0));
 select * into m from public.maintenance_messages191 where workspace_id=p_workspace and job_id=p_job and request_id=p_request for update;
 if found and m.first_attempt_at is not null then
  if m.snapshot is distinct from p_snapshot then raise exception 'Delivery already started. Retry the saved message or create a new follow-up';end if;
  return m;
 end if;
 select * into r from public.maintenance_jobs77 where workspace_id=p_workspace and id=p_job and deleted_at is null for update;
 if not found or r.revision<>(p_snapshot->>'revision')::int then raise exception 'The repair changed. Preview the email again';end if;
 if m.id is not null then update public.maintenance_messages191 set snapshot=p_snapshot,error=null where id=m.id returning * into m;
 else insert into public.maintenance_messages191(workspace_id,job_id,direction,request_id,tracking_token,snapshot) values(p_workspace,p_job,'outgoing',p_request,'job191-'||replace(gen_random_uuid()::text,'-',''),p_snapshot) returning * into m;end if;
 return m;
end $$;
create or replace function public.mr4u_contractor_claim191(p_workspace uuid,p_job uuid,p_message uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare m public.maintenance_messages191;
begin
 select * into m from public.maintenance_messages191 where workspace_id=p_workspace and job_id=p_job and id=p_message and direction='outgoing' for update;
 if not found then raise exception 'Message unavailable';end if;
 if m.state='sent' then return jsonb_build_object('claimed',false,'message',to_jsonb(m));end if;
 if m.lease_until>now() then return jsonb_build_object('claimed',false,'message',to_jsonb(m));end if;
 if m.first_attempt_at<now()-interval '23 hours' then raise exception 'The safe retry window expired. Check whether the email arrived before creating a new follow-up';end if;
 update public.maintenance_messages191 set state='sending',first_attempt_at=coalesce(first_attempt_at,now()),lease_until=now()+interval '90 seconds',error=null where id=m.id returning * into m;
 return jsonb_build_object('claimed',true,'message',to_jsonb(m));
end $$;
revoke all on function public.mr4u_contractor_prepare191(uuid,uuid,uuid,jsonb) from public,anon,authenticated;
revoke all on function public.mr4u_contractor_claim191(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.mr4u_contractor_prepare191(uuid,uuid,uuid,jsonb) to service_role;
grant execute on function public.mr4u_contractor_claim191(uuid,uuid,uuid) to service_role;
notify pgrst,'reload schema';
commit;
