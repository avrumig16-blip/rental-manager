-- V201 WhatsApp availability. Requires V199 Contacts and its previous migrations. Safe to rerun.
begin;
alter table public.contacts199 add column if not exists whatsapp_enabled201 boolean not null default true;
alter table public.maintenance_jobs77 add column if not exists contact_whatsapp201 boolean not null default true;
create or replace function public.mr4u_contact_save201(p_workspace uuid,p_id uuid,p_revision integer,p_data jsonb)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare r public.contacts199;
begin
 if p_data?'whatsapp_enabled201' and jsonb_typeof(p_data->'whatsapp_enabled201') is distinct from 'boolean' then raise exception 'Choose WhatsApp availability';end if;
 perform public.mr4u_contact_save199(p_workspace,p_id,p_revision,p_data);
 update public.contacts199 set whatsapp_enabled201=case when p_data?'whatsapp_enabled201' then (p_data->>'whatsapp_enabled201')::boolean else whatsapp_enabled201 end where workspace_id=p_workspace and id=p_id returning * into r;
 if not found then raise exception 'Contact save was not confirmed';end if;return to_jsonb(r);
end $$;
revoke all on function public.mr4u_contact_save201(uuid,uuid,integer,jsonb) from public,anon,authenticated;
grant execute on function public.mr4u_contact_save201(uuid,uuid,integer,jsonb) to service_role;
create or replace function public.mr4u_job_save201(p_workspace uuid,p_id uuid,p_revision integer,p_data jsonb,p_actor uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare r public.maintenance_jobs77;
begin
 if p_data?'contact_whatsapp201' and jsonb_typeof(p_data->'contact_whatsapp201') is distinct from 'boolean' then raise exception 'Choose WhatsApp availability';end if;
 perform public.mr4u_job_save199(p_workspace,p_id,p_revision,p_data,p_actor);
 update public.maintenance_jobs77 set contact_whatsapp201=case when p_data?'contact_whatsapp201' then (p_data->>'contact_whatsapp201')::boolean else contact_whatsapp201 end where workspace_id=p_workspace and id=p_id and deleted_at is null returning * into r;
 if not found then raise exception 'Job save was not confirmed';end if;return to_jsonb(r);
end $$;
revoke all on function public.mr4u_job_save201(uuid,uuid,integer,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.mr4u_job_save201(uuid,uuid,integer,jsonb,uuid) to service_role;
notify pgrst,'reload schema';
commit;
