-- Run inside one transaction. No test accounts or decisions persist.
begin;
insert into auth.users(id,raw_user_meta_data)
 select ('a7a10b79-37f9-4678-9281-1fd08d1b122'||i)::uuid,'{}' from generate_series(1,2)i;
select set_config('test.admin_account',(select id::text from public.roles where role='admin'),true);
set local role authenticated;
do $test$
declare
 player constant text:='a7a10b79-37f9-4678-9281-1fd08d1b1221';
 rid uuid;
 f jsonb:='{"format":"lng-agent","type":"agent","schema":1,"uid":"TrialPack103","name":"Test","system":{},"items":[{"name":"Trial watch","type":"gear","system":{"desc":"Marks a door","skill":"spot"}}]}';
begin
 perform set_config('request.jwt.claim.sub',player,true);
 insert into public.item_requests(name,kind,description,skill) values('Trial watch','gear','Marks a door','spot') returning id into rid;
 f:=jsonb_set(f,'{items,0,system,approvalId}',to_jsonb(rid));
 update public.item_requests set status='approved' where id=rid;
 if found then raise exception 'self approval';end if;
 begin
  insert into public.characters(sheet) values(f);
  raise exception 'pending item saved';
 exception when raise_exception then if sqlerrm not like 'Custom item %' then raise;end if;end;
 perform set_config('request.jwt.claim.sub','a7a10b79-37f9-4678-9281-1fd08d1b1222',true);
 if exists(select from public.item_requests where id=rid) then raise exception 'request leaked';end if;
 perform set_config('request.jwt.claim.sub',current_setting('test.admin_account'),true);
 update public.item_requests set status='approved',review_note='Checked' where id=rid;
 if not found then raise exception 'admin decision missing';end if;
 perform set_config('request.jwt.claim.sub',player,true);
 insert into public.characters(sheet) values(f);
 begin
  update public.characters set sheet=jsonb_set(f,'{items,0,system,damage}','"9d20"') where sheet->>'uid'='TrialPack103';
  raise exception 'tampered proposal saved';
 exception when raise_exception then if sqlerrm not like 'Custom item %' then raise;end if;end;
end $test$;
reset role;
select 'approval tests passed' as result;
rollback;
