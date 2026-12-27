-- Personal volumes stay outside campaign records and Foundry character exports.
create table public.journals (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null default auth.uid() references public.profiles(id) on delete cascade,
 character_id uuid references public.characters(id) on delete set null,
 title text not null check (length(trim(title)) between 1 and 72),
 binding jsonb not null check (jsonb_typeof(binding)='object' and octet_length(binding::text)<=2048),
 pages jsonb not null check (jsonb_typeof(pages)='array' and jsonb_array_length(pages) between 2 and 160
   and jsonb_array_length(pages)%2=0 and octet_length(pages::text)<=8388608),
 bookmark integer check (bookmark between 1 and jsonb_array_length(pages)),
 version integer not null default 1,
 updated_at timestamptz not null default now()
);
create index journals_by_owner on public.journals(owner,updated_at desc);
create index journals_by_character on public.journals(character_id);
create trigger updated before update on public.journals for each row execute function private.record_time();
alter table public.journals enable row level security;
revoke all on public.journals from public, anon, authenticated;
grant select,delete,insert(owner,title,character_id,binding,pages,bookmark),
 update(title,character_id,binding,pages,bookmark,version) on public.journals to authenticated;
create policy own_volumes on public.journals for all to authenticated
 using (owner=(select auth.uid()) and (select private.rank())<>'suspended')
 with check (owner=(select auth.uid()) and (select private.rank())<>'suspended'
   and (character_id is null or exists (select 1 from public.characters c
    where c.id=journals.character_id and c.owner=(select auth.uid()))));
