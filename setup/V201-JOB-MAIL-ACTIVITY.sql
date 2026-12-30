-- V201: job/viewing follow-up activity. Requires V191 follow-up messages. Safe to rerun.
begin;
alter table public.maintenance_messages191 add column if not exists delivered_at201 timestamptz;
alter table public.maintenance_messages191 add column if not exists opened_at201 timestamptz;
alter table public.maintenance_messages191 add column if not exists last_opened_at201 timestamptz;
alter table public.maintenance_messages191 add column if not exists bounced_at201 timestamptz;
alter table public.maintenance_messages191 add column if not exists failed_at201 timestamptz;
alter table public.maintenance_messages191 add column if not exists replied_at201 timestamptz;
create index if not exists maintenance_messages191_provider201 on public.maintenance_messages191(provider_id) where provider_id is not null;
create or replace function public.mr4u_job_mail_activity201(p_workspace uuid,p_message uuid,p_kind text,p_at timestamptz,p_provider text default null)
returns boolean language plpgsql security definer set search_path=public,pg_temp as $$
declare m public.maintenance_messages191;
begin
 if p_kind not in ('delivered','opened','bounced','failed','replied') or p_at is null or not isfinite(p_at) then raise exception 'Invalid email activity';end if;
 select * into m from public.maintenance_messages191 where workspace_id=p_workspace and id=p_message and direction='outgoing' and first_attempt_at is not null for update;
 if not found or (p_provider is not null and m.provider_id is not null and m.provider_id<>p_provider) then return false;end if;
 update public.maintenance_messages191 set
 provider_id=coalesce(provider_id,p_provider),
 delivered_at201=case when p_kind='delivered' then least(delivered_at201,p_at) else delivered_at201 end,
 opened_at201=case when p_kind='opened' then least(opened_at201,p_at) else opened_at201 end,
 last_opened_at201=case when p_kind='opened' then greatest(last_opened_at201,p_at) else last_opened_at201 end,
 bounced_at201=case when p_kind='bounced' then least(bounced_at201,p_at) else bounced_at201 end,
 failed_at201=case when p_kind='failed' then least(failed_at201,p_at) else failed_at201 end,
 replied_at201=case when p_kind='replied' then least(replied_at201,p_at) else replied_at201 end
 where id=m.id and workspace_id=p_workspace;
 return true;
end $$;
revoke all on function public.mr4u_job_mail_activity201(uuid,uuid,text,timestamptz,text) from public,anon,authenticated;
grant execute on function public.mr4u_job_mail_activity201(uuid,uuid,text,timestamptz,text) to service_role;
notify pgrst,'reload schema';
commit;
