-- Keep the verified administrator already commissioned by the project owner.
-- No account identifiers belong in the frontend or migration history.
create unique index roles_single_admin on public.roles (role) where role = 'admin';

-- The signup trigger inserts only the user ID. Ignore any requested role.
alter table public.roles alter column role set default 'player';

-- Only the admin may edit a different, non-admin account. The replacement
-- role must be one of the three choices supported by the portal.
alter policy role_edit on public.roles to authenticated
  using (
    (select private.rank()) = 'admin'
    and id <> (select auth.uid())
    and role <> 'admin'
  )
  with check (
    (select private.rank()) = 'admin'
    and id <> (select auth.uid())
    and role in ('player', 'gm', 'suspended')
  );
