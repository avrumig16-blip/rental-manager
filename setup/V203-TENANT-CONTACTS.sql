-- V203 tenant-related contacts. Requires V199 Contacts and existing tenants/owners/workspaces. Safe to rerun.
begin;
do $$declare c record;begin
 for c in select conname from pg_constraint where conrelid='public.contacts199'::regclass and contype='c' and pg_get_constraintdef(oid) like '%cardinality(roles)%' loop execute format('alter table public.contacts199 drop constraint %I',c.conname);end loop;
end $$;
alter table public.contacts199 add constraint contacts199_roles203_check check(roles <@ array['contractor','viewing_agent','broker','helper','guarantor','other']::text[] and cardinality(roles)>0);
create table if not exists public.tenant_contact_links203(
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null,tenant_id bigint not null,contact_key text not null,
 relationship text not null check(relationship in ('helper','guarantor','family_member','social_worker','representative','other')),
 suggest_cc boolean not null default true,revision integer not null default 1,
 created_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 unique(workspace_id,tenant_id,contact_key),check(contact_key ~ '^(contact:[a-fA-F0-9-]{36}|owner:[0-9]+|tenant:[0-9]+)$')
);
alter table public.tenant_contact_links203 enable row level security;
revoke all on public.tenant_contact_links203 from public,anon,authenticated;
grant all on public.tenant_contact_links203 to service_role;
create index if not exists tenant_contact_links203_contact on public.tenant_contact_links203(workspace_id,contact_key);
create or replace function public.mr4u_tenant_contact_save203(p_workspace uuid,p_id uuid,p_revision integer,p_tenant bigint,p_contact text,p_relationship text,p_cc boolean,p_remove boolean default false)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare r public.tenant_contact_links203;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_workspace::text||':tenant_contact203:'||p_id::text,0));
 select * into r from public.tenant_contact_links203 where id=p_id for update;
 if found then
  if r.workspace_id<>p_workspace or r.revision<>p_revision or r.tenant_id<>p_tenant or r.contact_key<>p_contact then raise exception 'This contact link changed. Refresh before saving';end if;
 elsif p_revision<>0 then raise exception 'Contact link unavailable';end if;
 if not exists(select 1 from public.tenants where workspace_id=p_workspace and id=p_tenant) then raise exception 'Tenant unavailable';end if;
 if p_remove then
  if r.id is null then raise exception 'Contact link unavailable';end if;
  delete from public.tenant_contact_links203 where id=p_id;return to_jsonb(r);
 end if;
 if p_contact like 'contact:%' then
  if not exists(select 1 from public.contacts199 where workspace_id=p_workspace and id=substring(p_contact from 9)::uuid and archived_at is null) then raise exception 'Choose an active saved contact';end if;
 elsif p_contact ~ '^owner:[0-9]+$' then
  if not exists(select 1 from public.owners where workspace_id=p_workspace and id::text=substring(p_contact from 7)) then raise exception 'Contact unavailable';end if;
 elsif p_contact ~ '^tenant:[0-9]+$' then
  if substring(p_contact from 8)=p_tenant::text or not exists(select 1 from public.tenants where workspace_id=p_workspace and id::text=substring(p_contact from 8)) then raise exception 'Choose another contact';end if;
 else raise exception 'Choose a saved contact';end if;
 insert into public.tenant_contact_links203(id,workspace_id,tenant_id,contact_key,relationship,suggest_cc)
 values(p_id,p_workspace,p_tenant,p_contact,p_relationship,p_cc)
 on conflict(id) do update set relationship=excluded.relationship,suggest_cc=excluded.suggest_cc,revision=tenant_contact_links203.revision+1,updated_at=now() returning * into r;
 return to_jsonb(r);
end $$;
revoke all on function public.mr4u_tenant_contact_save203(uuid,uuid,integer,bigint,text,text,boolean,boolean) from public,anon,authenticated;
grant execute on function public.mr4u_tenant_contact_save203(uuid,uuid,integer,bigint,text,text,boolean,boolean) to service_role;
notify pgrst,'reload schema';
commit;
