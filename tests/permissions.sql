-- Run in the SQL editor as project owner. No accounts or records persist.
begin;
insert into auth.users(id,raw_user_meta_data)
 select ('01234567-89ab-4def-abcd-00000000000'||i)::uuid,'{"role":"admin"}' from generate_series(1,4)i;
-- A clean database needs a test admin. With a commissioned admin, keep it.
do $setup$
begin
 if (select count(*) from public.roles where id between '01234567-89ab-4def-abcd-000000000001' and '01234567-89ab-4def-abcd-000000000004'
    and role='player') <> 4 then raise exception 'Signup did not assign Player';end if;
 update public.roles set role='gm' where id='01234567-89ab-4def-abcd-000000000002';
 if not exists(select 1 from public.roles where role='admin') then
   update public.roles set role='admin' where id='01234567-89ab-4def-abcd-000000000004';
 end if;
 perform set_config('test.admin_account',(select id::text from public.roles where role='admin'),true);
 begin
   update public.roles set role='admin' where id='01234567-89ab-4def-abcd-000000000003';
   raise exception 'A second administrator was allowed';
 exception when unique_violation then null;end;
end $setup$;
set local role authenticated;
do $$
declare
 a uuid='01234567-89ab-4def-abcd-000000000001';
 g uuid='01234567-89ab-4def-abcd-000000000002';
 u uuid='01234567-89ab-4def-abcd-000000000003';
 adm uuid=current_setting('test.admin_account')::uuid;
 c uuid; x uuid;
begin
 perform set_config('request.jwt.claim.sub',g::text,true);
 update public.roles set role='gm' where id=a;
 if found then raise exception 'A GM changed an account role';end if;
 insert into public.campaigns(title) values('Test') returning id into c;
 insert into public.members(player,campaign) values(a,c);
 insert into public.records(campaign,kind,visibility,title,body) values(c,'case','team','Open','Clue'),(c,'evidence','gm','Closed','Truth'),
 (c,'archive','team','@office/PH','{"status":1}'),(c,'archive','gm','@office/PH','{"zone":true}'),
 (c,'bestiary','gm','@threat/saint','{"note":"Private"}');
 perform set_config('request.jwt.claim.sub',a::text,true);
 update public.roles set role='admin' where id=a;
 if private.rank()<>'player' then raise exception 'User elevated';end if;
 if (select count(*) from public.records where campaign=c)<>2 then raise exception 'Secret leak';end if;
 if exists(select from public.records where campaign=c and visibility='gm') then raise exception 'GM file leaked';end if;
 begin
 insert into public.records(kind,visibility,title,body) values('announcement','public','Bad','Publish'); raise exception 'Guest publishing';
 exception when insufficient_privilege then null; end;
 insert into public.characters(sheet,campaign) values('{"format":"lng-agent","schema":1,"type":"agent","name":"Rain","uid":"test0011","system":{},"items":[]}',c) returning id into x;
 update public.characters set sheet=jsonb_set(sheet,'{name}','"Storm"') where id=x and version=1;
 if (select count(*) from public.backups where character_id=x)<>1 then raise exception 'Revision missing'; end if;
 insert into public.records(kind,visibility,title,body) values('journal','personal','Secret','Private');
 perform set_config('request.jwt.claim.sub',u::text,true);
 if exists(select from public.characters where id=x) or exists(select from public.records where campaign=c or owner=a) or exists(select from public.backups where character_id=x) then raise exception 'Uninvited read';end if;
 update public.characters set campaign=null where id=x;
 if found then raise exception 'Uninvited write';end if;
 perform set_config('request.jwt.claim.sub',g::text,true);
 if not exists(select from public.characters where id=x) or exists(select from public.records where owner=a) then raise exception 'GM access';end if;
 perform set_config('request.jwt.claim.sub',adm::text,true);
 update public.roles set role='player' where id=adm;
 if found then raise exception 'The owner could demote themselves';end if;
 begin
   update public.roles set role='admin' where id=a;
   raise exception 'Admin selected another admin';
 exception when insufficient_privilege then null;end;
 update public.roles set role='gm' where id=a;
 if not found then raise exception 'Unable to make GM';end if;
 update public.roles set role='suspended' where id=a;
 if not found then raise exception 'Unable to suspend';end if;
 perform set_config('request.jwt.claim.sub',a::text,true);
 if exists(select from public.characters where id=x) then raise exception 'Suspended read';end if;
 perform set_config('request.jwt.claim.sub',adm::text,true);
 update public.roles set role='player' where id=a;
 if not found then raise exception 'Unable to restore Player';end if;
end $$;
set local role anon;
select count(*) as leaked from public.records where visibility<>'public';
rollback;
