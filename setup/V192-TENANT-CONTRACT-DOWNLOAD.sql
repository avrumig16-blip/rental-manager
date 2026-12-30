-- V192: prepare a filled-in lease from a saved tenant, without duplicate drafts.
-- Run as database owner. Existing leases, templates, signatures and tenant records are preserved.
begin;
create or replace function public.mr4u_contract_prepare192(p_workspace uuid,p_tenant bigint,p_unit bigint,p_payload jsonb)
returns jsonb language plpgsql security definer set search_path=public,pg_temp as $$
declare result public.contract_intakes; building bigint;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_workspace::text||':lease192:'||p_tenant::text||':'||p_unit::text,0));
 if not exists(select 1 from public.tenants t where t.workspace_id=p_workspace and t.id=p_tenant) then raise exception 'Tenant unavailable';end if;
 select u.building_id into building from public.units u where u.workspace_id=p_workspace and u.id=p_unit and
  (exists(select 1 from public.tenant_units tu where tu.workspace_id=p_workspace and tu.tenant_id=p_tenant and tu.unit_id=p_unit) or exists(select 1 from public.tenants t where t.workspace_id=p_workspace and t.id=p_tenant and t.unit_id=p_unit));
 if not found or not exists(select 1 from public.buildings b where b.workspace_id=p_workspace and b.id=building) then raise exception 'Choose a unit linked to this tenant';end if;
 -- Reopen real existing agreements; never replace submitted details or signed terms.
 select * into result from public.contract_intakes c where c.workspace_id=p_workspace and c.tenant_id=p_tenant and c.unit_id=p_unit and coalesce(c.status,'')<>'archived' and coalesce(c.office_notes,'') not like '%[MR4U_TENANT_CONTRACT]%' order by c.created_at desc,c.id desc limit 1;
 if found then return jsonb_build_object('contract',to_jsonb(result),'existing',true);end if;
 if nullif(trim(concat_ws(' ',p_payload->>'tenant_first_name',p_payload->>'tenant_last_name')),'') is null then raise exception 'Enter the tenant name';end if;
 if nullif(p_payload->>'lease_start_date','') is null then raise exception 'Enter the lease start date';end if;
 if nullif(p_payload->>'lease_end_date','') is not null and (p_payload->>'lease_end_date')::date < (p_payload->>'lease_start_date')::date then raise exception 'Check the lease dates';end if;
 if coalesce((p_payload->>'monthly_rent')::numeric,0)<0 or coalesce((p_payload->>'additional_costs')::numeric,0)<0 or coalesce((p_payload->>'security_deposit')::numeric,0)<0 then raise exception 'Check the rent, costs and deposit';end if;
 insert into public.contract_intakes(workspace_id,tenant_id,building_id,unit_id,tenant_first_name,tenant_last_name,tenant_date_of_birth,tenant_id_number,email,phone,status,monthly_rent,has_additional_costs,additional_costs,additional_cost_description,security_deposit,lease_start_date,lease_end_date,office_notes,application_address,occupant_count,owner_bank_account_id)
 values(p_workspace,p_tenant,building,p_unit,p_payload->>'tenant_first_name',p_payload->>'tenant_last_name',nullif(p_payload->>'tenant_date_of_birth','')::date,p_payload->>'tenant_id_number',p_payload->>'email',p_payload->>'phone','draft',(p_payload->>'monthly_rent')::numeric,coalesce((p_payload->>'has_additional_costs')::boolean,false),coalesce((p_payload->>'additional_costs')::numeric,0),p_payload->>'additional_cost_description',coalesce((p_payload->>'security_deposit')::numeric,0),(p_payload->>'lease_start_date')::date,nullif(p_payload->>'lease_end_date','')::date,p_payload->>'office_notes',p_payload->'application_address',coalesce((p_payload->>'occupant_count')::integer,1),nullif(p_payload->>'owner_bank_account_id','')::bigint) returning * into result;
 return jsonb_build_object('contract',to_jsonb(result),'existing',false);
end $$;
revoke all on function public.mr4u_contract_prepare192(uuid,bigint,bigint,jsonb) from public,anon,authenticated;
grant execute on function public.mr4u_contract_prepare192(uuid,bigint,bigint,jsonb) to service_role;
notify pgrst,'reload schema';
commit;
