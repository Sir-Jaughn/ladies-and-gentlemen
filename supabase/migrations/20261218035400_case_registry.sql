-- Dedicated Ladies & Gentlemen project. Never run against an existing game.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;
create table public.profiles(
 id uuid primary key references auth.users on delete cascade,
 nickname text not null check(length(nickname) between 1 and 64),
 created_at timestamptz not null default now());
create table public.roles(
 id uuid primary key references public.profiles on delete cascade,
 role text not null default 'player' check(role in ('player','admin','gm','suspended')));
create table public.preferences(
 id uuid primary key references public.profiles on delete cascade,
 settings jsonb not null default '{}' check(jsonb_typeof(settings)='object'));
create table public.campaigns(
 id uuid primary key default gen_random_uuid(), gm uuid not null default auth.uid() references public.profiles,
 title text not null check(length(trim(title)) between 1 and 140), created_at timestamptz default now());
create table public.members(
 campaign uuid references public.campaigns on delete cascade,
 player uuid references public.profiles on delete cascade,
 joined_at timestamptz default now(), primary key(campaign,player));
create index on public.members(player);
create index on public.campaigns(gm);
create table public.characters(
 id uuid primary key default gen_random_uuid(), owner uuid not null default auth.uid() references public.profiles on delete cascade,
 campaign uuid references public.campaigns, sheet jsonb not null,
 version int not null default 1, updated_at timestamptz not null default now(), created_at timestamptz default now(),
 constraint sheet_format check(coalesce(sheet->>'format'='lng-agent' and sheet->>'schema'='1' and sheet->>'type' in ('agent','entity','npc','monster')
 and length(trim(sheet->>'name')) between 1 and 100 and (sheet->>'uid')~'^[A-Za-z0-9_-]{8,80}$'
 and jsonb_typeof(sheet->'system')='object' and jsonb_typeof(sheet->'items')='array'
 and octet_length(sheet::text)<6000000,false)));
create unique index character_owner_key on public.characters(owner,(sheet->>'uid'));
create index on public.characters(campaign);
create table public.backups(
 character_id uuid references public.characters on delete cascade, version int not null, sheet jsonb not null,
 saved_at timestamptz default now(), primary key(character_id,version));
create table public.records(
 id uuid primary key default gen_random_uuid(), owner uuid not null default auth.uid() references public.profiles on delete cascade,
 campaign uuid references public.campaigns, kind text not null check(kind in ('case','evidence','journal','encounter','roll','archive','rule','compendium','bestiary','announcement','settings')),
 visibility text not null check(visibility in ('personal','team','gm','public')),
 title text not null check(length(trim(title)) between 1 and 140), body text not null check(length(body)<=50000),
 links uuid[] not null default '{}', created_at timestamptz default now(), updated_at timestamptz default now(),
 check((visibility in ('personal','public'))=(campaign is null)),
 check(visibility<>'public' or kind in ('announcement','archive','rule','compendium','bestiary','settings')),
 check(visibility<>'personal' or kind in ('journal','roll')));
create index on public.records(owner);
create index on public.records(campaign,kind);
create index on public.records(visibility,kind);
create table public.activity(
 id bigint generated always as identity primary key, event_time timestamptz default now(),
 actor uuid, operation text, collection text, subject uuid);
create function private.enroll() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.profiles values(new.id,coalesce(nullif(left(trim(new.raw_user_meta_data->>'nickname'),64),''),'Agent'),now());
 insert into public.roles(id) values(new.id);
 insert into public.preferences(id) values(new.id);
 return new;
end $$;
create trigger enroll after insert on auth.users for each row execute function private.enroll();
create function private.rank() returns text language sql stable security definer set search_path='' as $$
 select role from public.roles where id=(select auth.uid())
$$;
create function private.manages(cid uuid) returns boolean language sql stable security definer set search_path='' as $$
 select cid is not null and (private.rank()='admin' or (private.rank()='gm' and exists(select from public.campaigns where id=cid and gm=(select auth.uid()))))
$$;
create function private.member_of(cid uuid) returns boolean language sql stable security definer set search_path='' as $$
 select private.manages(cid) or (private.rank()<>'suspended' and exists(select from public.members where campaign=cid and player=(select auth.uid())))
$$;
create function private.version_sheet() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.sheet->>'uid'<>new.sheet->>'uid' or old.sheet->>'type'<>new.sheet->>'type' then raise exception 'Identity change blocked';end if;
 if old.campaign is distinct from new.campaign and old.owner<>auth.uid() then raise exception 'Only the owner can change campaign';end if;
 insert into public.backups(character_id,sheet,version) values(old.id,old.sheet,old.version);
 new.version=old.version+1;
 new.updated_at=clock_timestamp();
 return new;
end $$;
create trigger revision before update on public.characters for each row execute function private.version_sheet();
create function private.record_time() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=clock_timestamp();return new;end $$;
create trigger updated before update on public.records for each row execute function private.record_time();
create function private.audit() returns trigger language plpgsql security definer set search_path='' as $$
begin
 insert into public.activity(actor,operation,collection,subject) values(auth.uid(),tg_op,tg_table_name,coalesce(new.id,old.id));
 return null;
end $$;
do $$declare t text; begin
 foreach t in array array['profiles','roles','preferences','campaigns','members','characters','backups','records','activity'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 execute format('grant select on public.%I to authenticated',t);
 if t in ('roles','characters','records','campaigns') then
 execute format('create trigger write_log after insert or update or delete on public.%I for each row execute function private.audit()',t);
 end if;
 end loop;
end $$;
revoke execute on all functions in schema private from public,anon,authenticated;
grant execute on function private.rank(),private.manages(uuid),private.member_of(uuid) to authenticated;
grant update(nickname) on public.profiles to authenticated;
grant update(role) on public.roles to authenticated;
grant update(settings) on public.preferences to authenticated;
grant insert(title),update(title,gm) on public.campaigns to authenticated;
grant insert(campaign,player),delete on public.members to authenticated;
grant insert(sheet,campaign),update(sheet,campaign) on public.characters to authenticated;
grant select on public.records to anon;
grant insert(kind,visibility,title,body,links,campaign),update(title,body,links,visibility,campaign),delete on public.records to authenticated;
create policy profile_read on public.profiles for select to authenticated using (id=(select auth.uid()) or (select private.rank())='admin');
create policy profile_edit on public.profiles for update to authenticated using (id=(select auth.uid()) and (select private.rank())<>'suspended');
create policy role_read on public.roles for select to authenticated using (id=(select auth.uid()) or (select private.rank())='admin');
create policy role_edit on public.roles for update to authenticated using ((select private.rank())='admin' and id<>(select auth.uid()));
create policy pref on public.preferences for all to authenticated using (id=(select auth.uid()) and (select private.rank())<>'suspended');
create policy logs on public.activity for select to authenticated using ((select private.rank())='admin');
create policy campaign_read on public.campaigns for select to authenticated using(private.member_of(id));
create policy campaign_insert on public.campaigns for insert to authenticated with check((select private.rank()) in ('gm','admin') and gm=(select auth.uid()));
create policy campaign_update on public.campaigns for update to authenticated using(private.manages(id)) with check((select private.rank())='admin' or (gm=(select auth.uid()) and (select private.rank())='gm'));
create policy manage_members on public.members for all to authenticated using(private.manages(campaign)) with check(private.manages(campaign));
create policy view_membership on public.members for select to authenticated using(player=(select auth.uid()));
create policy read_sheet on public.characters for select to authenticated using(((select auth.uid())=owner and (select private.rank())<>'suspended') or private.manages(campaign));
create policy insert_sheet on public.characters for insert to authenticated with check(owner=(select auth.uid()) and (select private.rank())<>'suspended'
 and (sheet->>'type'='agent' or (select private.rank()) in ('admin','gm')) and (campaign is null or private.member_of(campaign)));
create policy update_sheet on public.characters for update to authenticated using(((select auth.uid())=owner and (select private.rank())<>'suspended') or private.manages(campaign))
 with check(private.manages(campaign) or (owner=(select auth.uid()) and (select private.rank())<>'suspended' and (campaign is null or private.member_of(campaign))));
create policy restore on public.backups for select to authenticated using(exists(select from public.characters c where c.id=character_id and c.owner=(select auth.uid())));
create policy published on public.records for select to anon,authenticated using(visibility='public');
create policy visible on public.records for select to authenticated using(
 (visibility='personal' and owner=(select auth.uid()) and (select private.rank())<>'suspended') or
 (visibility='team' and private.member_of(campaign)) or private.manages(campaign));
create policy authors on public.records for all to authenticated using(
 (visibility='public' and (select private.rank())='admin') or
 (owner=(select auth.uid()) and kind in ('roll','journal') and (select private.rank())<>'suspended' and (visibility='personal' or (visibility='team' and private.member_of(campaign)))) or
 (kind not in ('journal','roll') and private.manages(campaign)))
 with check(
 (visibility='public' and (select private.rank())='admin') or
 (owner=(select auth.uid()) and kind in ('roll','journal') and (select private.rank())<>'suspended' and (visibility='personal' or (visibility='team' and private.member_of(campaign)))) or
 (kind not in ('journal','roll') and private.manages(campaign)));
-- Security-invoker projections keep a sheet revision atomic while exposing each collection separately.
create view public.attributes with(security_invoker=true) as select id,owner,(sheet->'system')-'skills'-'extra'-'bio' as stats from public.characters;
create view public.skills with(security_invoker=true) as select c.id,c.owner,k.key skill,k.value rating,c.sheet#>array['system','trained',k.key] marked from public.characters c cross join lateral jsonb_each(c.sheet#>'{system,skills}') k;
create view public.inventory with(security_invoker=true) as select c.id,c.owner,i.x->>'type' kind,i.x item from public.characters c cross join lateral jsonb_array_elements(c.sheet->'items') i(x);
revoke all on public.attributes,public.skills,public.inventory from anon,public,authenticated;
grant select on public.attributes,public.skills,public.inventory to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('dossier-art','dossier-art',false,1400000,array['image/png','image/jpeg','image/webp','image/gif']);
create policy personal_art on storage.objects for all to authenticated using(
 bucket_id='dossier-art' and (storage.foldername(name))[1]=(select auth.uid()::text) and (select private.rank())<>'suspended')
 with check(bucket_id='dossier-art' and (storage.foldername(name))[1]=(select auth.uid()::text) and (select private.rank())<>'suspended');

