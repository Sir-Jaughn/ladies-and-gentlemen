-- Ephemeral accounts and volumes. Every data change rolls back.
begin;
insert into auth.users(id,raw_user_meta_data)
 select ('01234567-89ab-4def-abcd-00000000000'||i)::uuid,'{}' from generate_series(1,2)i;
set local role authenticated;
do $$
declare
 a uuid='01234567-89ab-4def-abcd-000000000001';
 b uuid='01234567-89ab-4def-abcd-000000000002';
 x uuid; j uuid;
begin
 perform set_config('request.jwt.claim.sub',a::text,true);
 insert into public.characters(sheet) values('{"format":"lng-agent","schema":1,"type":"agent","name":"Rain","uid":"test0011","system":{},"items":[]}') returning id into x;
 insert into public.journals(owner,title,character_id,binding,pages) values(a,'Test volume',x,'{}','[{},{}]') returning id into j;
 update public.journals set title='Revision',version=2,bookmark=2 where id=j and version=1;
 if not found then raise exception 'Failed to revise a volume';end if;
 update public.journals set title='Incorrect' where id=j and version=1;
 if found then raise exception 'Stale save';end if;
 perform set_config('request.jwt.claim.sub',b::text,true);
 if exists(select from public.journals where id=j) then raise exception 'Another player read a volume';end if;
 delete from public.journals where id=j;
 if found then raise exception 'Another player deleted a volume';end if;
 begin
  insert into public.journals(title,character_id,binding,pages) values('Invalid link',x,'{}','[{},{}]');
  raise exception 'Linked a different owner';
 exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub',a::text,true);
 delete from public.journals where id=j;
 if not found then raise exception 'Owner lost access';end if;
end $$;
rollback;
