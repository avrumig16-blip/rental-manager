-- One-time additive setup for private expense invoices / receipts.
-- No existing expense amount, date, status or bank data is changed.
begin;
alter table public.expense_records add column if not exists attachments164 jsonb not null default '[]'::jsonb;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mr4u-expense-files','mr4u-expense-files',false,3145728,array['application/pdf','image/jpeg','image/png'])
on conflict (id) do update set public=false, file_size_limit=3145728, allowed_mime_types=excluded.allowed_mime_types;
-- No direct client policies: the existing server authenticates workspace/property
-- access, accepts validated files, and issues 60-second signed download links.
commit;
