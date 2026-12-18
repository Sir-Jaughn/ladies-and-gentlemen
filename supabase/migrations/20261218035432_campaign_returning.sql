alter policy campaign_read on public.campaigns using (
 (gm=(select auth.uid()) and (select private.rank()) in ('gm','admin')) or private.member_of(id));
