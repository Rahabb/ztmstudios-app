-- Access rule tests. Each block acts as one person and checks what they can see and do.
-- Run: npm run test:db (local) or paste into the Supabase SQL editor on a dev project.
\set ON_ERROR_STOP on
begin;

create or replace function pg_temp.act_as(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  set local role authenticated;
end $$;
create or replace function pg_temp.check(ok boolean, what text) returns void language plpgsql as $$
begin
  if not coalesce(ok, false) then raise exception 'FAILED: %', what; end if;
  raise notice 'ok - %', what;
end $$;
create or replace function pg_temp.fails(q text, what text) returns void language plpgsql as $$
begin
  begin
    execute q;
  exception when others then
    raise notice 'ok - % (refused: %)', what, sqlerrm;
    return;
  end;
  raise exception 'FAILED: % (was allowed)', what;
end $$;

-- Three people: two realtors and one ZTM admin.
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'rae@brokerage.com'),
  ('00000000-0000-0000-0000-00000000000b', 'sam@other.com'),
  ('00000000-0000-0000-0000-0000000000ad', 'team@ztmstudios.com');
update public.profiles set is_admin = true where id = '00000000-0000-0000-0000-0000000000ad';
select pg_temp.check((select count(*) from public.profiles) = 3, 'a profile is made for each new sign-in');

-- Rae places an order.
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
select public.place_order('41 Marlowe Park Drive, Oakville', 'Condo', 'listing', null, 'Terrace view', 3) as rae_order \gset
select pg_temp.check((select stage from public.orders where id = :'rae_order') = 'received', 'a new order starts as received');
select pg_temp.check((select count(*) from public.order_events where order_id = :'rae_order') = 1, 'placing an order logs the first event');
select pg_temp.fails($q$ insert into public.orders (client_id, address, package_id) values ('00000000-0000-0000-0000-00000000000a', '1 Fake Street', 'listing') $q$, 'clients cannot insert orders directly');
select pg_temp.fails($q$ select public.place_order('x', 'House', 'listing') $q$, 'an address needs at least 5 characters');
update public.orders set stage = 'delivered', price_cents = 1 where id = :'rae_order';
select pg_temp.check((select stage from public.orders where id = :'rae_order') = 'received', 'clients cannot change stage or price directly');
select pg_temp.fails($q$ update public.profiles set is_admin = true where id = auth.uid() $q$, 'clients cannot make themselves admin');
update public.profiles set name = 'Rae Holt', brokerage = 'Holt Realty' where id = auth.uid();
select pg_temp.check((select name from public.profiles where id = auth.uid()) = 'Rae Holt', 'clients can edit their name and brokerage');
insert into public.messages (order_id, sender_id, body) values (:'rae_order', auth.uid(), 'Hi team');
select pg_temp.fails(format($q$ insert into public.messages (order_id, sender_id, from_ztm, body) values (%L, auth.uid(), true, 'pretend ZTM') $q$, :'rae_order'), 'clients cannot post as ZTM');
insert into storage.objects (bucket_id, name) values ('uploads', :'rae_order' || '/photo-1.jpg');
insert into public.order_files (order_id, kind, bucket, path, uploaded_by) values (:'rae_order', 'photo', 'uploads', :'rae_order' || '/photo-1.jpg', auth.uid());
select pg_temp.fails(format($q$ insert into storage.objects (bucket_id, name) values ('films', %L) $q$, :'rae_order' || '/final.mp4'), 'clients cannot upload films');
select pg_temp.fails(format($q$ select public.approve_draft(%L) $q$, :'rae_order'), 'nothing to approve before a draft exists');

-- Sam, another realtor, sees nothing of Rae's.
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
select pg_temp.check((select count(*) from public.orders) = 0, 'other realtors cannot see the order');
select pg_temp.check((select count(*) from public.messages) = 0, 'other realtors cannot read the chat');
select pg_temp.check((select count(*) from public.order_files) = 0, 'other realtors cannot list the files');
select pg_temp.check((select count(*) from storage.objects) = 0, 'other realtors cannot see the stored photos');
select pg_temp.check((select count(*) from public.profiles) = 1, 'realtors only see their own profile');
select pg_temp.fails(format($q$ insert into public.messages (order_id, sender_id, body) values (%L, auth.uid(), 'hello') $q$, :'rae_order'), 'other realtors cannot write in the chat');
select pg_temp.fails(format($q$ insert into storage.objects (bucket_id, name) values ('uploads', %L) $q$, :'rae_order' || '/sneaky.jpg'), 'other realtors cannot upload to the order');
select pg_temp.fails(format($q$ select public.admin_set_stage(%L, 'delivered') $q$, :'rae_order'), 'realtors cannot use admin actions');

-- Guests (not signed in) see only the package list.
reset role;
select set_config('request.jwt.claims', '', true);
set local role anon;
select pg_temp.check((select count(*) from public.packages) = 3, 'guests can read the packages');
select pg_temp.fails($q$ select count(*) from public.orders $q$, 'guests cannot read orders');
reset role;

-- The ZTM admin sees everything and moves the order along.
select pg_temp.act_as('00000000-0000-0000-0000-0000000000ad');
select pg_temp.check((select count(*) from public.orders) = 1, 'admins see every order');
select pg_temp.check((select count(*) from public.profiles) = 3, 'admins see every client');
update public.orders set price_cents = 125000 where id = :'rae_order';
select public.admin_set_stage(:'rae_order', 'invoiced');
select public.admin_set_stage(:'rae_order', 'production');
select pg_temp.check((select paid_at is not null from public.orders where id = :'rae_order'), 'moving to production marks it paid');
insert into storage.objects (bucket_id, name) values ('films', :'rae_order' || '/draft-1.mp4');
insert into public.order_files (order_id, kind, bucket, path, draft_no, uploaded_by) values (:'rae_order', 'draft', 'films', :'rae_order' || '/draft-1.mp4', 1, auth.uid());
select public.admin_set_stage(:'rae_order', 'draft');
insert into public.messages (order_id, sender_id, from_ztm, body) values (:'rae_order', auth.uid(), true, 'Your draft is up.');

-- Rae asks for a change, then approves the second draft.
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
select pg_temp.check((select count(*) from public.order_files where kind = 'draft') = 1, 'the client can see the draft');
select pg_temp.check((select count(*) from storage.objects where bucket_id = 'films') = 1, 'the client can open the draft file');
select pg_temp.fails(format($q$ insert into storage.objects (bucket_id, name) values ('uploads', %L) $q$, :'rae_order' || '/late.jpg'), 'clients cannot add photos once production starts');
select pg_temp.fails(format($q$ select public.request_change(%L, 0, '{}', '') $q$, :'rae_order'), 'a change needs a pick or a note');
select public.request_change(:'rae_order', 75, array['Different music'], 'Hold this shot longer');
select pg_temp.check((select stage from public.orders where id = :'rae_order') = 'revisions', 'a change request moves the order to revisions');
select pg_temp.check((select body from public.messages where order_id = :'rae_order' order by created_at desc, body limit 1) like 'Change at 1:15: Different music. Hold this shot longer', 'the change is posted in the chat at the paused second');

select pg_temp.act_as('00000000-0000-0000-0000-0000000000ad');
select public.admin_set_stage(:'rae_order', 'draft');
select pg_temp.check((select draft_no from public.orders where id = :'rae_order') = 2, 'a new draft after revisions is draft 2');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
select public.approve_draft(:'rae_order');
select pg_temp.check((select stage from public.orders where id = :'rae_order') = 'delivered', 'approving delivers the film');
select pg_temp.check((select count(*) from public.order_events where order_id = :'rae_order') = 7, 'every step is in the history');

-- Deleting the account removes everything that belonged to it.
reset role;
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
select pg_temp.check((select count(*) from public.orders) = 0, 'deleting the account removes the orders');
select pg_temp.check((select count(*) from public.messages) = 0, 'and the chat');

rollback;
