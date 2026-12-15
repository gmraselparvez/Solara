-- Business-rule tests for subscriptions. Runs in a transaction and rolls back.
-- Run: docker exec -i supabase_db_salora psql -U postgres -v ON_ERROR_STOP=1 < supabase/tests/subscriptions.test.sql
begin;

-- A customer account.
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
values ('00000000-0000-0000-0000-000000000000', '11111111-1111-4111-8111-111111111111', 'authenticated', 'authenticated', 'customer@test.local', '', now(), '{}', '{}', now(), now());

create temp table t (name text, ok boolean, detail text);
grant all on t to authenticated;
select set_config('test.owner', (select id::text from auth.users where email = 'owner@salora.local'), false);
-- Start with cash on delivery switched off, whatever the local settings say.
update public.site_settings set data = jsonb_set(data, '{orders,cashOnDelivery}', 'false'::jsonb) where id = 1;

-- Act as the customer.
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}', true);

do $$
declare
  r record;
  v_start date := public.next_delivery_date(public.dhaka_today() + 2);
  v_area uuid := (select id from public.delivery_areas where name = 'Mirpur 10');
begin
  if public.is_day_locked(v_start) then v_start := public.next_delivery_date(v_start + 1); end if;

  select * into r from public.create_subscription('cut', 7, v_start, true, 'bkash', 'TX12345', 'Test Customer', '01700000000', 'House 1, Road 2, Mirpur 10', v_area, '{D}', 'tofu', '');
  insert into t values ('price comes from price table (+basmati)', r.price_total = 6370 + 7 * 30, r.price_total::text);
  perform set_config('test.sub', r.id::text, true);

  begin
    perform public.create_subscription('cut', 5, v_start, false, 'bkash', 'TX1', 'Test', '01700000000', 'Somewhere 1', v_area, '{}', 'paneer', '');
    insert into t values ('unknown plan length rejected', false, 'accepted');
  exception when others then insert into t values ('unknown plan length rejected', true, sqlerrm); end;

  begin
    perform public.create_subscription('cut', 7, public.dhaka_today(), false, 'bkash', 'TX12345', 'Test', '01700000000', 'Somewhere 1', v_area, '{}', 'paneer', '');
    insert into t values ('start date before cut-off rejected', false, 'accepted');
  exception when others then insert into t values ('start date before cut-off rejected', true, sqlerrm); end;

  begin
    perform public.confirm_payment(r.id);
    insert into t values ('customer cannot confirm own payment', false, 'accepted');
  exception when others then insert into t values ('customer cannot confirm own payment', true, sqlerrm); end;

  begin
    update public.profiles set role = 'owner' where id = '11111111-1111-4111-8111-111111111111';
    insert into t values ('customer cannot make themselves owner', false, 'accepted');
  exception when others then insert into t values ('customer cannot make themselves owner', true, sqlerrm); end;

  insert into t values ('customer sees own order', (select count(*) from public.subscriptions) = 1, (select count(*) from public.subscriptions)::text);
  insert into t values ('full online payment owes no cash', (select cash_due from public.subscriptions where id = r.id) = 0, '');

  begin
    perform public.create_subscription('cut', 3, v_start, false, 'bkash', 'TX55555', 'Test Customer', '01700000000', 'House 1, Road 2, Mirpur 10', v_area, '{}', 'paneer', '', true);
    insert into t values ('cash on delivery refused while switched off', false, 'accepted');
  exception when others then insert into t values ('cash on delivery refused while switched off', true, sqlerrm); end;
end $$;

-- Switch cash on delivery on (as the database owner), then order with it.
reset role;
update public.site_settings set data = jsonb_set(data, '{orders,cashOnDelivery}', 'true'::jsonb) where id = 1;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}', true);

do $$
declare
  r record;
  v_start date := public.next_delivery_date(public.dhaka_today() + 2);
  v_area uuid := (select id from public.delivery_areas where name = 'Mirpur 10');
  v_full integer := (select pp.price_total from public.plan_prices pp join public.calorie_options o on o.id = pp.option_id where o.slug = 'cut' and pp.days = 3);
begin
  if public.is_day_locked(v_start) then v_start := public.next_delivery_date(v_start + 1); end if;
  select * into r from public.create_subscription('cut', 3, v_start, false, 'bkash', 'TX55555', 'Test Customer', '01700000000', 'House 1, Road 2, Mirpur 10', v_area, '{}', 'paneer', '', true);
  insert into t values ('cash order: advance is one day, rest is cash', r.price_total = v_full and r.cash_due = v_full - ceil(v_full / 3.0)::int, r.price_total || ' total, ' || r.cash_due || ' cash');
  perform set_config('test.cash_sub', r.id::text, true);

  begin
    perform public.set_cash_received(r.id, true);
    insert into t values ('customer cannot mark own cash received', false, 'accepted');
  exception when others then insert into t values ('customer cannot mark own cash received', true, sqlerrm); end;
end $$;

-- Act as the owner (seed account).
select set_config('request.jwt.claims', json_build_object('sub', current_setting('test.owner'), 'role', 'authenticated')::text, true);
do $$
declare v_sub uuid := current_setting('test.sub')::uuid;
begin
  perform public.confirm_payment(v_sub);
  insert into t values ('owner confirms: 7 delivery days created', (select count(*) from public.subscription_days where subscription_id = v_sub) = 7, (select count(*) from public.subscription_days where subscription_id = v_sub)::text);
  insert into t values ('no delivery on Saturday', not exists (select 1 from public.subscription_days where subscription_id = v_sub and extract(dow from delivery_date) = 6), '');

  begin
    perform public.set_cash_received(v_sub, true);
    insert into t values ('cash cannot be recorded on a paid-in-full order', false, 'accepted');
  exception when others then insert into t values ('cash cannot be recorded on a paid-in-full order', true, sqlerrm); end;
end $$;

do $$
declare v_cash uuid := current_setting('test.cash_sub')::uuid;
begin
  begin
    perform public.set_cash_received(v_cash, true);
    insert into t values ('cash needs the advance confirmed first', false, 'accepted');
  exception when others then insert into t values ('cash needs the advance confirmed first', true, sqlerrm); end;

  perform public.confirm_payment(v_cash);
  insert into t values ('confirming the advance starts the plan', (select status from public.subscriptions where id = v_cash) = 'active' and (select count(*) from public.subscription_days where subscription_id = v_cash) = 3, '');
  perform public.set_cash_received(v_cash, true);
  insert into t values ('staff records cash received', (select cash_received_at is not null from public.subscriptions where id = v_cash), '');
  perform public.set_cash_received(v_cash, false);
  insert into t values ('staff can undo cash received', (select cash_received_at is null from public.subscriptions where id = v_cash), '');
end $$;

-- Back to the customer: pause and resume.
select set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated"}', true);
do $$
declare
  v_sub uuid := current_setting('test.sub')::uuid;
  v_day uuid;
  v_last_before date;
  v_last_after date;
begin
  select max(delivery_date) into v_last_before from public.subscription_days where subscription_id = v_sub;
  select id into v_day from public.subscription_days where subscription_id = v_sub and not public.is_day_locked(delivery_date) order by delivery_date limit 1;
  perform public.set_day_paused(v_day, true);
  select max(delivery_date) into v_last_after from public.subscription_days where subscription_id = v_sub;
  insert into t values ('pause extends the plan by one delivery day', v_last_after = public.next_delivery_date(v_last_before + 1), v_last_before || ' -> ' || v_last_after);
  insert into t values ('still 7 meal days after pause', (select count(*) from public.subscription_days where subscription_id = v_sub and status = 'scheduled') = 7, '');
  perform public.set_day_paused(v_day, false);
  insert into t values ('resume removes the extra day', (select max(delivery_date) from public.subscription_days where subscription_id = v_sub) = v_last_before, '');
end $$;

reset role;
select case when ok then 'PASS' else 'FAIL' end as result, name, detail from t;
select count(*) filter (where not ok) as failures from t;
rollback;
