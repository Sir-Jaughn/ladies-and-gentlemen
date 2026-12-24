-- Exercises only temporary fixtures. Run as a single transaction.
begin;
select set_config('test.admin_account',(select id::text from public.roles where role='admin'),true);
select set_config('test.member_account',gen_random_uuid()::text,true);
insert into auth.users(id,raw_user_meta_data) values(current_setting('test.member_account')::uuid,'{}');
set local role authenticated;
do $tests$
declare
 member_id text:=current_setting('test.member_account');
 admin_id text:=current_setting('test.admin_account');
 rid uuid;
 post uuid;
 touch timestamptz;
begin
 perform set_config('request.jwt.claim.sub',member_id,true);
 insert into public.item_requests(name,kind,description,skill)
 values ('Sundial','gear','Shows the time.','spot') returning id,updated_at into rid,touch;
 update public.item_requests set status='approved',hidden=true where id=rid;
 if found then raise exception 'player approved or hid request'; end if;
 delete from public.item_requests where id=rid;
 if found then raise exception 'player deleted request'; end if;
 perform set_config('request.jwt.claim.sub',admin_id,true);
 insert into public.records(kind,title,body,visibility,hidden)
 values ('announcement','Fixture','Hidden','public',true) returning id into post;
 update public.item_requests set status='approved',name='Brass sundial',hidden=true where id=rid and updated_at=touch;
 if not found then raise exception 'admin edit failed'; end if;
 update public.item_requests set name='Too late' where id=rid and updated_at=touch;
 if found then raise exception 'stale edit accepted'; end if;
 perform set_config('request.jwt.claim.sub',member_id,true);
 if exists(select from public.item_requests where id=rid) or exists(select from public.records where id=post)
 then raise exception 'hidden content visible to player'; end if;
 perform set_config('test.post',post::text,true);
 perform set_config('test.item',rid::text,true);
end $tests$;
set local role anon;
do $tests$ begin
 if exists(select from public.records where id=current_setting('test.post')::uuid)
 then raise exception 'hidden post visible to guests'; end if;
end $tests$;
set local role authenticated;
do $tests$
declare
 post uuid:=current_setting('test.post')::uuid;
 rid uuid:=current_setting('test.item')::uuid;
begin
 perform set_config('request.jwt.claim.sub',current_setting('test.admin_account'),true);
 update public.records set hidden=false,body='Published' where id=post;
 update public.item_requests set hidden=false where id=rid;
 perform set_config('request.jwt.claim.sub',current_setting('test.member_account'),true);
 if not exists(select from public.records where id=post and body='Published')
 or not exists(select from public.item_requests where id=rid and status='approved' and name='Brass sundial')
 then raise exception 'restore failed'; end if;
 update public.records set hidden=true where id=post;
 if found then raise exception 'member hid a public post'; end if;
 delete from public.records where id=post;
 if found then raise exception 'member deleted a public post'; end if;
 perform set_config('request.jwt.claim.sub',current_setting('test.admin_account'),true);
 delete from public.item_requests where id=rid;
 if not found then raise exception 'admin request deletion failed'; end if;
 delete from public.records where id=post;
 if not found then raise exception 'admin post deletion failed'; end if;
 if not exists(select from public.activity where subject=rid and operation='DELETE')
 then raise exception 'missing audit event'; end if;
end $tests$;
reset role;
select 'Moderation permissions passed' as result;
rollback;
