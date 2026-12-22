-- V197: job/visit type. Requires existing V193 repair-contact setup. Safe to rerun.
begin;
alter table public.maintenance_jobs77 add column if not exists job_type197 text not null default 'repair' check(job_type197 in ('repair','viewing','inspection','other'));
create or replace function public.mr4u_job_save197(p_workspace uuid,p_id uuid,p_revision integer,p_data jsonb,p_actor uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare r public.maintenance_jobs77; kind text=coalesce(p_data->>'job_type197','repair');
begin
 if kind not in ('repair','viewing','inspection','other') then raise exception 'Choose a valid job type';end if;
 if kind<>'repair' and p_data->>'status'='awaiting_approval' then raise exception 'Choose a visit status';end if;
 perform public.mr4u_repair_save193(p_workspace=>p_workspace,p_id=>p_id,p_revision=>p_revision,p_data=>p_data,p_actor=>p_actor);
 update public.maintenance_jobs77 set job_type197=kind where workspace_id=p_workspace and id=p_id and deleted_at is null returning * into r;
 if not found then raise exception 'Job save was not confirmed';end if;
 return to_jsonb(r);
end $$;
revoke all on function public.mr4u_job_save197(uuid,uuid,integer,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.mr4u_job_save197(uuid,uuid,integer,jsonb,uuid) to service_role;
notify pgrst,'reload schema';
commit;
