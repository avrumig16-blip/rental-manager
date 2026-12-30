-- V199 Contacts. Requires V198 Viewing terms and existing workspace tables. Safe to rerun.
begin;
create table if not exists public.contacts199(
 id uuid primary key default gen_random_uuid(),workspace_id uuid not null,
 name text not null check(length(btrim(name)) between 1 and 180),company text not null default '',
 email text not null default '',phone text not null default '',roles text[] not null default array['other']::text[],
 specialty text not null default '',notes text not null default '',building_ids text[] not null default '{}',
 revision integer not null default 1,created_at timestamptz not null default now(),updated_at timestamptz not null default now(),archived_at timestamptz,
 check(roles <@ array['contractor','viewing_agent','broker','other']::text[] and cardinality(roles)>0),
 check(length(company)<=180 and length(email)<=320 and length(phone)<=80 and length(specialty)<=300 and length(notes)<=4000)
);
alter table public.contacts199 enable row level security;
revoke all on public.contacts199 from public,anon,authenticated;
grant all on public.contacts199 to service_role;
create index if not exists contacts199_workspace on public.contacts199(workspace_id,updated_at);
create unique index if not exists contacts199_duplicate_email on public.contacts199(workspace_id,lower(btrim(name)),lower(btrim(email))) where archived_at is null and email<>'';
create unique index if not exists contacts199_duplicate_phone on public.contacts199(workspace_id,lower(btrim(name)),regexp_replace(phone,'[^0-9]','','g')) where archived_at is null and phone<>'';
create or replace function public.mr4u_contact_save199(p_workspace uuid,p_id uuid,p_revision integer,p_data jsonb)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare r public.contacts199; props text[]; tags text[];
begin
 perform pg_advisory_xact_lock(hashtextextended(p_workspace::text||':contacts199:'||p_id::text,0));
 select * into r from public.contacts199 where id=p_id for update;
 if found then
  if r.workspace_id<>p_workspace or r.revision<>p_revision or r.archived_at is not null then raise exception 'This contact changed. Refresh before saving';end if;
 elsif p_revision<>0 then raise exception 'Contact unavailable';end if;
 if p_data->>'archive'='true' then
  if r.id is null then raise exception 'Contact unavailable';end if;
  update public.contacts199 set archived_at=now(),updated_at=now(),revision=revision+1 where id=p_id returning * into r;return to_jsonb(r);
 end if;
 select coalesce(array_agg(distinct x),'{}') into props from jsonb_array_elements_text(coalesce(p_data->'building_ids','[]'::jsonb)) x;
 if exists(select 1 from unnest(props) x where not exists(select 1 from public.buildings b where b.workspace_id=p_workspace and b.id::text=x)) then raise exception 'Choose properties in this workspace';end if;
 select coalesce(array_agg(distinct x),array['other']) into tags from jsonb_array_elements_text(coalesce(p_data->'roles','[]'::jsonb)) x;
 insert into public.contacts199(id,workspace_id,name,company,email,phone,roles,specialty,notes,building_ids)
 values(p_id,p_workspace,btrim(p_data->>'name'),coalesce(p_data->>'company',''),lower(btrim(coalesce(p_data->>'email',''))),coalesce(p_data->>'phone',''),tags,coalesce(p_data->>'specialty',''),coalesce(p_data->>'notes',''),props)
 on conflict(id) do update set name=excluded.name,company=excluded.company,email=excluded.email,phone=excluded.phone,roles=excluded.roles,specialty=excluded.specialty,notes=excluded.notes,building_ids=excluded.building_ids,revision=contacts199.revision+1,updated_at=now()
 returning * into r;return to_jsonb(r);
end $$;
revoke all on function public.mr4u_contact_save199(uuid,uuid,integer,jsonb) from public,anon,authenticated;
grant execute on function public.mr4u_contact_save199(uuid,uuid,integer,jsonb) to service_role;
alter table public.maintenance_jobs77 add column if not exists assigned_contact199 text;
alter table public.maintenance_jobs77 add column if not exists access_contact199 text;
create or replace function public.mr4u_job_save199(p_workspace uuid,p_id uuid,p_revision integer,p_data jsonb,p_actor uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare r public.maintenance_jobs77; k text; value text; person public.contacts199;
begin
 foreach k in array array['assigned_contact199','access_contact199'] loop
  value=p_data->>k;
  if value is not null and value<>'' then
   if value !~ '^(contact:[a-fA-F0-9-]{36}|owner:[0-9]+|tenant:[0-9]+)$' then raise exception 'Choose a saved contact';end if;
   if value like 'contact:%' then
    select * into person from public.contacts199 where workspace_id=p_workspace and id=substring(value from 9)::uuid for share;
    if not found then raise exception 'Contact unavailable';end if;
    if person.archived_at is not null and not exists(select 1 from public.maintenance_jobs77 j where j.workspace_id=p_workspace and j.id=p_id and ((k='assigned_contact199' and j.assigned_contact199=value) or (k='access_contact199' and j.access_contact199=value))) then raise exception 'Choose an active contact';end if;
   end if;
  end if;
 end loop;
 perform public.mr4u_job_save198(p_workspace,p_id,p_revision,p_data,p_actor);
 update public.maintenance_jobs77 set
 assigned_contact199=case when p_data?'assigned_contact199' then nullif(p_data->>'assigned_contact199','') else assigned_contact199 end,
 access_contact199=case when p_data?'access_contact199' then nullif(p_data->>'access_contact199','') else access_contact199 end
 where workspace_id=p_workspace and id=p_id and deleted_at is null returning * into r;
 if not found then raise exception 'Job save was not confirmed';end if;
 return to_jsonb(r);
end $$;
revoke all on function public.mr4u_job_save199(uuid,uuid,integer,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.mr4u_job_save199(uuid,uuid,integer,jsonb,uuid) to service_role;
notify pgrst,'reload schema';
commit;
