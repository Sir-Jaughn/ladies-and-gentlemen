-- Run in the SQL editor as project owner. No accounts or records persist.
begin;
insert into auth.users(id,raw_user_meta_data)
 select ('01234567-89ab-4def-abcd-00000000000'||i)::uuid,'{"role":"admin"}' from generate_series(1,4)i;
update public.roles set role='gm' where id='01234567-89ab-4def-abcd-000000000002';
update public.roles set role='admin' where id='01234567-89ab-4def-abcd-000000000004';
set local role authenticated;
do $$
declare
 a uuid='01234567-89ab-4def-abcd-000000000001';
 g uuid='01234567-89ab-4def-abcd-000000000002';
 u uuid='01234567-89ab-4def-abcd-000000000003';
 adm uuid='01234567-89ab-4def-abcd-000000000004';
 c uuid; x uuid;
begin
 perform set_config('request.jwt.claim.sub',g::text,true);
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
 update public.roles set role='suspended' where id=a;
 perform set_config('request.jwt.claim.sub',a::text,true);
 if exists(select from public.characters where id=x) then raise exception 'Suspended read';end if;
end $$;
set local role anon;
select count(*) as leaked from public.records where visibility<>'public';
rollback;
