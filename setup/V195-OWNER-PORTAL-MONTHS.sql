-- V195: one reusable owner link and owner-scoped month suggestions. Safe to rerun.
begin;
create table if not exists public.owner_month_preferences195(workspace_id uuid not null,owner_id bigint not null,period text not null check(period ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),ignored_at timestamptz,primary key(workspace_id,owner_id,period));
alter table public.owner_month_preferences195 enable row level security;
revoke all on public.owner_month_preferences195 from public,anon,authenticated;
grant all on public.owner_month_preferences195 to service_role;
create or replace function public.mr4u_owner_link195(p_workspace uuid,p_owner bigint,p_token text)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare r public.owner_collaboration_links;
begin
 if p_token !~ '^[a-f0-9]{64}$' then raise exception 'Invalid owner link token';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_workspace::text||':owner-link195:'||p_owner::text,0));
 if not exists(select 1 from public.owners where workspace_id=p_workspace and id=p_owner) or not exists(select 1 from public.workspaces where id=p_workspace and status='active') then raise exception 'Owner workspace unavailable';end if;
 select * into r from public.owner_collaboration_links where workspace_id=p_workspace and owner_id=p_owner and revoked_at is null order by created_at desc,id desc limit 1;
 if not found then insert into public.owner_collaboration_links(workspace_id,owner_id,token) values(p_workspace,p_owner,p_token) returning * into r;end if;
 return to_jsonb(r);
end $$;
revoke all on function public.mr4u_owner_link195(uuid,bigint,text) from public,anon,authenticated;
grant execute on function public.mr4u_owner_link195(uuid,bigint,text) to service_role;
notify pgrst,'reload schema';
commit;
