-- V193: optional alternate visit contact, separate from the tenant record.
-- Existing V77 Maintenance setup is required. Run as database owner; safe to rerun.
begin;
alter table public.maintenance_jobs77 add column if not exists contact_source193 text not null default 'tenant' check(contact_source193 in ('tenant','other'));
alter table public.maintenance_jobs77 add column if not exists contact_name193 text;
alter table public.maintenance_jobs77 add column if not exists contact_phone193 text;
create or replace function public.mr4u_repair_save193(p_workspace uuid,p_id uuid,p_revision integer,p_data jsonb,p_actor uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare r public.maintenance_jobs77; source text=coalesce(p_data->>'contact_source193','tenant'); name text=left(trim(p_data->>'contact_name193'),150); phone text=left(trim(p_data->>'contact_phone193'),80);
begin
 if source not in ('tenant','other') then raise exception 'Choose the visit contact';end if;
 if source='other' and (coalesce(phone,'')!~'^[+0-9 ()./-]+$' or length(regexp_replace(coalesce(phone,''),'[^0-9]','','g')) not between 7 and 15) then raise exception 'Enter a valid visit contact phone number';end if;
 -- Reuse existing V77 revision/permission/approval logic inside the same transaction.
 perform public.mr4u_repair_save77(p_workspace=>p_workspace,p_id=>p_id,p_revision=>p_revision,p_data=>p_data,p_actor=>p_actor);
 update public.maintenance_jobs77 set contact_source193=source,contact_name193=nullif(name,''),contact_phone193=nullif(phone,'') where workspace_id=p_workspace and id=p_id and deleted_at is null returning * into r;
 if not found then raise exception 'Repair save was not confirmed';end if;
 return to_jsonb(r);
end $$;
revoke all on function public.mr4u_repair_save193(uuid,uuid,integer,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.mr4u_repair_save193(uuid,uuid,integer,jsonb,uuid) to service_role;
notify pgrst,'reload schema';
commit;
