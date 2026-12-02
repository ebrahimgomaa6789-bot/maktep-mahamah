-- بيانات المزامنة لمحرر الملفات بصيغة .maktep.
-- يعمل على نفس مشروع Supabase والجداول offices / office_members / clients بالموقع الرئيسي.

create table if not exists public.maktap_documents (
  id uuid primary key default gen_random_uuid(),
  office_id uuid not null references public.offices(id) on delete cascade,
  client_id uuid references public.clients(id) on delete set null,
  title text not null check (char_length(title) between 1 and 240 and title ~* '\.maktep$'),
  category text not null default 'مستند محرر',
  storage_path text not null,
  created_by uuid not null default auth.uid() references auth.users(id),
  updated_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (office_id, storage_path)
);
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create index if not exists maktap_documents_office_updated_idx
  on public.maktap_documents (office_id, updated_at desc);
create index if not exists maktap_documents_client_idx
  on public.maktap_documents (office_id, client_id);

alter table public.maktap_documents enable row level security;
revoke all on public.maktap_documents from anon;
grant select, insert, update, delete on public.maktap_documents to authenticated;

drop policy if exists "Active office members can read maktap documents" on public.maktap_documents;
create policy "Active office members can read maktap documents"
on public.maktap_documents for select to authenticated
using (exists (
  select 1 from public.office_members m
  where m.office_id = maktap_documents.office_id
    and m.user_id = auth.uid() and m.status = 'active' and m.role in ('owner', 'admin')
));

drop policy if exists "Active office members can add maktap documents" on public.maktap_documents;
create policy "Active office members can add maktap documents"
on public.maktap_documents for insert to authenticated
with check (
  created_by = auth.uid() and updated_by = auth.uid()
  and exists (
    select 1 from public.office_members m
    where m.office_id = maktap_documents.office_id
      and m.user_id = auth.uid() and m.status = 'active' and m.role in ('owner', 'admin')
  )
);

drop policy if exists "Active office members can edit maktap documents" on public.maktap_documents;
create policy "Active office members can edit maktap documents"
on public.maktap_documents for update to authenticated
using (exists (
  select 1 from public.office_members m
  where m.office_id = maktap_documents.office_id
    and m.user_id = auth.uid() and m.status = 'active' and m.role in ('owner', 'admin')
))
with check (updated_by = auth.uid() and exists (
  select 1 from public.office_members m
  where m.office_id = maktap_documents.office_id
    and m.user_id = auth.uid() and m.status = 'active' and m.role in ('owner', 'admin')
));

drop policy if exists "Active office members can delete maktap documents" on public.maktap_documents;
create policy "Active office members can delete maktap documents"
on public.maktap_documents for delete to authenticated
using (exists (
  select 1 from public.office_members m
  where m.office_id = maktap_documents.office_id
    and m.user_id = auth.uid() and m.status = 'active' and m.role in ('owner', 'admin')
));

create or replace function private.validate_maktap_document_client()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.storage_path not like new.office_id::text || '/%' then
    raise exception 'storage_path_must_start_with_office_id';
  end if;
  if new.client_id is not null and not exists (
    select 1 from public.clients c
    where c.id = new.client_id and c.office_id = new.office_id
  ) then
    raise exception 'client_must_belong_to_document_office';
  end if;
  new.updated_at := now();
  new.updated_by := coalesce(auth.uid(), new.updated_by);
  return new;
end;
$function$;

drop trigger if exists validate_maktap_document_client on public.maktap_documents;
create trigger validate_maktap_document_client
before insert or update on public.maktap_documents
for each row execute function private.validate_maktap_document_client();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('law-office-documents', 'law-office-documents', false, 20971520, array['application/vnd.maktep+json', 'application/json'])
on conflict (id) do update
set public = false,
    allowed_mime_types = case
      when storage.buckets.allowed_mime_types is null then null
      else array(
        select distinct mime_type
        from unnest(storage.buckets.allowed_mime_types || excluded.allowed_mime_types) as allowed(mime_type)
      )
    end;

drop policy if exists "Active office members read maktep files" on storage.objects;
create policy "Active office members read maktep files"
on storage.objects for select to authenticated
using (
  bucket_id = 'law-office-documents'
  and exists (
    select 1 from public.office_members m
    where m.office_id::text = (storage.foldername(name))[1]
      and m.user_id = auth.uid() and m.status = 'active' and m.role in ('owner', 'admin')
  )
);

drop policy if exists "Active office members add maktep files" on storage.objects;
create policy "Active office members add maktep files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'law-office-documents'
  and exists (
    select 1 from public.office_members m
    where m.office_id::text = (storage.foldername(name))[1]
      and m.user_id = auth.uid() and m.status = 'active' and m.role in ('owner', 'admin')
  )
);

drop policy if exists "Active office members update maktep files" on storage.objects;
create policy "Active office members update maktep files"
on storage.objects for update to authenticated
using (
  bucket_id = 'law-office-documents'
  and exists (
    select 1 from public.office_members m
    where m.office_id::text = (storage.foldername(name))[1]
      and m.user_id = auth.uid() and m.status = 'active' and m.role in ('owner', 'admin')
  )
)
with check (
  bucket_id = 'law-office-documents'
  and exists (
    select 1 from public.office_members m
    where m.office_id::text = (storage.foldername(name))[1]
      and m.user_id = auth.uid() and m.status = 'active' and m.role in ('owner', 'admin')
  )
);

drop policy if exists "Active office members delete maktep files" on storage.objects;
create policy "Active office members delete maktep files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'law-office-documents'
  and exists (
    select 1 from public.office_members m
    where m.office_id::text = (storage.foldername(name))[1]
      and m.user_id = auth.uid() and m.status = 'active' and m.role in ('owner', 'admin')
  )
);
