-- V198: optional viewing terms. Requires V197 jobs and visits. Safe to rerun.
begin;
alter table public.maintenance_jobs77 add column if not exists viewing_terms198 jsonb not null default '{}'::jsonb check(jsonb_typeof(viewing_terms198)='object');
create or replace function public.mr4u_job_save198(p_workspace uuid,p_id uuid,p_revision integer,p_data jsonb,p_actor uuid)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare r public.maintenance_jobs77; terms jsonb; k text; n numeric;
begin
 if p_data ? 'viewing_terms198' then
  terms=p_data->'viewing_terms198';
  if jsonb_typeof(terms) is distinct from 'object' then raise exception 'Enter valid viewing terms';end if;
  if terms - array['rent','deposit','utilities','other'] <> '{}'::jsonb then raise exception 'Unknown viewing term';end if;
  foreach k in array array['rent','deposit'] loop
   if terms ? k then
    if jsonb_typeof(terms->k) <> 'number' then raise exception 'Enter a valid viewing amount';end if;
    n=(terms->>k)::numeric;
    if n<0 or n>100000000 or n<>round(n,2) then raise exception 'Enter a valid viewing amount';end if;
   end if;
  end loop;
  foreach k in array array['utilities','other'] loop
   if terms ? k and (jsonb_typeof(terms->k)<>'string' or length(terms->>k)>2000) then raise exception 'Enter valid viewing text up to 2000 characters';end if;
  end loop;
 end if;
 perform public.mr4u_job_save197(p_workspace,p_id,p_revision,p_data,p_actor);
 update public.maintenance_jobs77 set viewing_terms198=coalesce(terms,viewing_terms198) where workspace_id=p_workspace and id=p_id and deleted_at is null returning * into r;
 if not found then raise exception 'Job save was not confirmed';end if;
 return to_jsonb(r);
end $$;
revoke all on function public.mr4u_job_save198(uuid,uuid,integer,jsonb,uuid) from public,anon,authenticated;
grant execute on function public.mr4u_job_save198(uuid,uuid,integer,jsonb,uuid) to service_role;
notify pgrst,'reload schema';
commit;
