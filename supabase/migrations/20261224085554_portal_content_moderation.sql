-- Moderation applies to site additions and custom item requests only.
-- Hidden publications stay in the administrator's queue. The existing
-- authors policy lets the administrator see and restore them.
alter table public.records
 add column hidden boolean not null default false,
 add constraint hidden_public_content_only check (not hidden or visibility = 'public');
grant insert(hidden), update(hidden) on public.records to authenticated;
alter policy published on public.records to anon, authenticated
 using (visibility = 'public' and not hidden);

-- Requests remain private to their submitter and the administrator.
-- The submitting account cannot set moderation fields or reassign a request.
alter table public.item_requests
 add column hidden boolean not null default false,
 add column updated_at timestamptz not null default now();
create trigger updated before update on public.item_requests
 for each row execute function private.record_time();
create trigger write_log after insert or update or delete on public.item_requests
 for each row execute function private.audit();

grant update(name,kind,description,skill,damage,healing,hidden), delete
 on public.item_requests to authenticated;
alter policy view_requests on public.item_requests to authenticated
 using ((select private.rank()) = 'admin' or (
  not hidden and owner = (select auth.uid()) and (select private.rank()) in ('player','gm')));
alter policy review_item on public.item_requests to authenticated
 using ((select private.rank()) = 'admin')
 with check ((select private.rank()) = 'admin');
create policy remove_request on public.item_requests for delete to authenticated
 using ((select private.rank()) = 'admin');

-- Fail the migration if either table has lost its database protections.
do $check$
begin
 if (select count(*) from pg_class where oid in ('public.records'::regclass,'public.item_requests'::regclass) and relrowsecurity) <> 2
 or has_table_privilege('anon','public.item_requests','SELECT')
 or has_column_privilege('authenticated','public.item_requests','owner','UPDATE')
 or has_column_privilege('authenticated','public.item_requests','status','INSERT')
 then raise exception 'Unexpected moderation permissions'; end if;
end $check$;
