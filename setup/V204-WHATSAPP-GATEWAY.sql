-- V204 WhatsApp email-gateway outbox and administration. Safe to rerun.
begin;
create table if not exists public.wa_settings204(workspace_id uuid primary key,settings jsonb not null default '{}',revision integer not null default 1,updated_by uuid,updated_at timestamptz not null default now());
create table if not exists public.wa_closure_cache204(key text primary key,intervals jsonb not null,expires_at timestamptz not null);
create table if not exists public.wa_messages204(
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null,request_id uuid not null,sender_id uuid not null,
 recipient_key text not null,linked_contact_key text,job_id uuid,building_id bigint,snapshot jsonb not null,
 direction text not null default 'outgoing' check(direction in ('outgoing','incoming')),
 kind text not null check(kind in ('message','call_request','test')),phone text not null,body text not null,
 state text not null default 'prepared' check(state in ('prepared','submitting','submitted','failed','unknown')),
 provider_id text,error text,first_attempt_at timestamptz,lease_until timestamptz,created_at timestamptz not null default now(),submitted_at timestamptz,
 correlation_token text not null default ('wa204-'||replace(gen_random_uuid()::text,'-','')),received_id text unique,parent_id uuid,
 unique(workspace_id,request_id)
);
create index if not exists wa_messages204_recipient on public.wa_messages204(workspace_id,recipient_key,created_at desc);
create index if not exists wa_messages204_contact on public.wa_messages204(workspace_id,linked_contact_key,created_at desc);
create index if not exists wa_messages204_job on public.wa_messages204(workspace_id,job_id,created_at desc);
alter table public.wa_settings204 enable row level security;alter table public.wa_messages204 enable row level security;alter table public.wa_closure_cache204 enable row level security;
revoke all on public.wa_settings204,public.wa_messages204,public.wa_closure_cache204 from public,anon,authenticated;
grant all on public.wa_settings204,public.wa_messages204,public.wa_closure_cache204 to service_role;
create or replace function public.mr4u_wa_settings_save204(p_workspace uuid,p_actor uuid,p_revision integer,p_settings jsonb)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$declare r public.wa_settings204;begin
 perform pg_advisory_xact_lock(hashtextextended(p_workspace::text||':wa204-settings',0));select * into r from public.wa_settings204 where workspace_id=p_workspace for update;
 if (r.workspace_id is not null and r.revision<>p_revision) or (r.workspace_id is null and p_revision<>0) then raise exception 'Settings changed. Refresh before saving';end if;
 insert into public.wa_settings204(workspace_id,settings,updated_by) values(p_workspace,p_settings,p_actor) on conflict(workspace_id) do update set settings=excluded.settings,revision=wa_settings204.revision+1,updated_by=p_actor,updated_at=now() returning * into r;return to_jsonb(r);end $$;
create or replace function public.mr4u_wa_prepare204(p_workspace uuid,p_actor uuid,p_request uuid,p_snapshot jsonb)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare m public.wa_messages204;c public.wa_settings204;day_start timestamptz;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_workspace::text||':wa204-outbox',0));
 select * into m from public.wa_messages204 where workspace_id=p_workspace and request_id=p_request for update;
 if found then if m.sender_id<>p_actor or m.snapshot is distinct from p_snapshot then raise exception 'This request is already saved with different content';end if;return to_jsonb(m);end if;
 select * into c from public.wa_settings204 where workspace_id=p_workspace;
 if c.workspace_id is null or c.settings->>'enabled' is distinct from 'true' or c.settings->>'business_approved' is distinct from 'true' or c.settings->>'approval_reference' is null or length(c.settings->>'approval_reference')<5 then raise exception 'Gateway is disabled or provider approval is missing';end if;
 if c.revision<>(p_snapshot->>'settings_revision')::integer then raise exception 'Settings changed. Review the message again';end if;
 day_start=date_trunc('day',now() at time zone (c.settings->'location'->>'timezone')) at time zone (c.settings->'location'->>'timezone');
 if (select count(*) from public.wa_messages204 where workspace_id=p_workspace and created_at>=day_start)>=(c.settings->>'workspace_daily_limit')::int then raise exception 'Workspace daily sending limit reached';end if;
 if (select count(*) from public.wa_messages204 where workspace_id=p_workspace and sender_id=p_actor and created_at>=day_start)>=(c.settings->>'user_daily_limit')::int then raise exception 'Your daily sending limit is reached';end if;
 if (select count(*) from public.wa_messages204 where workspace_id=p_workspace and created_at>now()-interval '1 minute')>=(c.settings->>'minute_limit')::int then raise exception 'Sending limit reached. Wait before trying again';end if;
 if exists(select 1 from public.wa_messages204 where workspace_id=p_workspace and phone=p_snapshot->>'phone' and created_at>now()-make_interval(secs=>(c.settings->>'recipient_gap_seconds')::int)) then raise exception 'Wait before messaging this number again';end if;
 insert into public.wa_messages204(workspace_id,request_id,sender_id,recipient_key,linked_contact_key,job_id,building_id,snapshot,kind,phone,body)
 values(p_workspace,p_request,p_actor,p_snapshot->>'recipient_key',p_snapshot->>'linked_contact_key',nullif(p_snapshot->>'job_id','')::uuid,nullif(p_snapshot->>'building_id','')::bigint,p_snapshot,p_snapshot->>'kind',p_snapshot->>'phone',p_snapshot->>'body') returning * into m;return to_jsonb(m);
end $$;
create or replace function public.mr4u_wa_claim204(p_workspace uuid,p_id uuid,p_actor uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$declare m public.wa_messages204;begin
 select * into m from public.wa_messages204 where workspace_id=p_workspace and id=p_id and sender_id=p_actor for update;
 if not found then raise exception 'Message unavailable';end if;
 if not exists(select 1 from public.wa_settings204 c where c.workspace_id=p_workspace and c.settings->>'enabled'='true' and c.settings->>'business_approved'='true' and c.settings->>'gateway'=m.snapshot->>'gateway') then raise exception 'Gateway sending was disabled or changed';end if;
 if m.state in ('submitted','failed') or m.lease_until>now() then return jsonb_build_object('claimed',false,'message',to_jsonb(m));end if;
 if m.first_attempt_at<now()-interval '23 hours' then raise exception 'The safe retry window expired. Verify the previous submission before creating another message';end if;
 update public.wa_messages204 set state='submitting',first_attempt_at=coalesce(first_attempt_at,now()),lease_until=now()+interval '90 seconds',error=null where id=m.id returning * into m;
 return jsonb_build_object('claimed',true,'message',to_jsonb(m));end $$;
revoke all on function public.mr4u_wa_settings_save204(uuid,uuid,integer,jsonb),public.mr4u_wa_prepare204(uuid,uuid,uuid,jsonb),public.mr4u_wa_claim204(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.mr4u_wa_settings_save204(uuid,uuid,integer,jsonb),public.mr4u_wa_prepare204(uuid,uuid,uuid,jsonb),public.mr4u_wa_claim204(uuid,uuid,uuid) to service_role;
notify pgrst,'reload schema';commit;
