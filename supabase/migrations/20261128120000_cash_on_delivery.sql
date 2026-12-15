-- Cash on first delivery (founder's choice, 28 Nov 2026).
-- The customer pays the first day's price by bKash/Nagad when ordering (the
-- "advance"), and the rest in cash to the delivery person with the first meal.
-- If they don't pay, SALORA stops: the advance already covered that day's food.

alter table public.subscriptions
  add column cash_due integer not null default 0,
  add column cash_received_at timestamptz,
  add constraint subscriptions_cash_due_check check (cash_due >= 0 and cash_due < price_total);

comment on column public.subscriptions.cash_due is 'Amount to collect in cash at the first delivery (0 = paid in full online)';
comment on column public.subscriptions.cash_received_at is 'When staff recorded the cash as collected';

/** The advance for a cash-on-delivery order: one day's share of the total, rounded up. */
create or replace function public.cash_advance(p_total integer, p_days integer)
returns integer
language sql
immutable
set search_path = ''
as $$
  select ceil(p_total::numeric / greatest(p_days, 1))::integer
$$;

/** Settings → Orders → "Allow cash on first delivery" (off unless switched on). */
create or replace function public.cash_on_delivery_enabled()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select (data -> 'orders' ->> 'cashOnDelivery')::boolean from public.site_settings where id = 1), false)
$$;

-- Checkout gains one choice, so the function is replaced (new argument + new return column).
drop function public.create_subscription(text, integer, date, boolean, text, text, text, text, text, uuid, text[], text, text);

create function public.create_subscription(
  p_option_slug text,
  p_days integer,
  p_start_date date,
  p_basmati boolean,
  p_payment_method text,
  p_transaction_id text,
  p_customer_name text,
  p_phone text,
  p_address text,
  p_area_id uuid,
  p_allergies text[],
  p_protein_preference text,
  p_notes text,
  p_cash_on_delivery boolean default false
)
returns table (id uuid, code text, price_total integer, cash_due integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_option public.calorie_options%rowtype;
  v_price integer;
  v_cash integer := 0;
  v_earliest date;
  v_id uuid;
  v_code text;
begin
  if v_user is null then
    raise exception 'Please sign in to order' using errcode = '42501';
  end if;

  select * into v_option from public.calorie_options o where o.slug = p_option_slug and o.is_active;
  if not found then
    raise exception 'This option is not available' using errcode = 'P0002';
  end if;

  select pp.price_total into v_price from public.plan_prices pp where pp.option_id = v_option.id and pp.days = p_days;
  if v_price is null then
    raise exception 'This plan length is not available' using errcode = 'P0002';
  end if;
  if p_basmati then
    v_price := v_price + p_days * public.order_setting('basmatiPerDay', 30)::int;
  end if;

  -- Earliest start: the first delivery day whose order cut-off has not passed.
  v_earliest := public.next_delivery_date(public.dhaka_today() + 1);
  while public.is_day_locked(v_earliest) loop
    v_earliest := public.next_delivery_date(v_earliest + 1);
  end loop;
  if p_start_date < v_earliest then
    raise exception 'The earliest start date is %', to_char(v_earliest, 'Dy DD Mon') using errcode = '22023';
  end if;
  if extract(dow from p_start_date) = 6 then
    raise exception 'Saturday is our day off. Please start on another day.' using errcode = '22023';
  end if;

  if not exists (select 1 from public.delivery_areas a where a.id = p_area_id and a.is_active) then
    raise exception 'We do not deliver to this area yet' using errcode = '22023';
  end if;
  if p_payment_method not in ('bkash', 'nagad') then
    raise exception 'Choose bKash or Nagad' using errcode = '22023';
  end if;
  if length(trim(coalesce(p_customer_name, ''))) < 2 or length(trim(coalesce(p_phone, ''))) < 6 or length(trim(coalesce(p_address, ''))) < 5 then
    raise exception 'Please add your name, phone and full address' using errcode = '22023';
  end if;

  if coalesce(p_cash_on_delivery, false) then
    if not public.cash_on_delivery_enabled() then
      raise exception 'Cash on delivery is not available right now. Please pay the full amount.' using errcode = '22023';
    end if;
    v_cash := v_price - public.cash_advance(v_price, p_days);
  end if;

  insert into public.subscriptions (
    customer_id, option_id, plan_days, price_total, cash_due, basmati, start_date, payment_method, transaction_id,
    customer_name, phone, address, area_id, allergies, protein_preference, notes
  ) values (
    v_user, v_option.id, p_days, v_price, v_cash, coalesce(p_basmati, false), p_start_date, p_payment_method, trim(p_transaction_id),
    trim(p_customer_name), trim(p_phone), trim(p_address), p_area_id, coalesce(p_allergies, '{}'),
    case when p_protein_preference = 'tofu' then 'tofu' else 'paneer' end, left(coalesce(p_notes, ''), 500)
  )
  returning subscriptions.id, subscriptions.code into v_id, v_code;

  -- Remember contact details for the next order.
  update public.profiles set
    full_name = coalesce(nullif(full_name, ''), trim(p_customer_name)),
    phone = trim(p_phone),
    address = trim(p_address),
    area_id = p_area_id,
    allergies = coalesce(p_allergies, '{}'),
    protein_preference = case when p_protein_preference = 'tofu' then 'tofu' else 'paneer' end
  where profiles.id = v_user;

  return query select v_id, v_code, v_price, v_cash;
end;
$$;

/**
 * Any staff member (the delivery person included) records the cash as collected,
 * or undoes it if tapped by mistake. Only for active plans that owe cash.
 */
create or replace function public.set_cash_received(p_subscription_id uuid, p_received boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sub public.subscriptions%rowtype;
begin
  if not public.is_staff() then
    raise exception 'Only SALORA staff can record cash' using errcode = '42501';
  end if;
  select * into v_sub from public.subscriptions where id = p_subscription_id for update;
  if not found then
    raise exception 'Order not found' using errcode = 'P0002';
  end if;
  if v_sub.cash_due = 0 then
    raise exception 'This order was paid in full online' using errcode = '22023';
  end if;
  if v_sub.status <> 'active' then
    raise exception 'Confirm the advance first' using errcode = '22023';
  end if;
  update public.subscriptions
  set cash_received_at = case when p_received then coalesce(cash_received_at, now()) else null end
  where id = v_sub.id;
end;
$$;

grant execute on function public.cash_advance(integer, integer), public.cash_on_delivery_enabled() to anon, authenticated;
grant execute on function public.create_subscription(text, integer, date, boolean, text, text, text, text, text, uuid, text[], text, text, boolean) to authenticated;
revoke execute on function public.create_subscription(text, integer, date, boolean, text, text, text, text, text, uuid, text[], text, text, boolean) from anon, public;
grant execute on function public.set_cash_received(uuid, boolean) to authenticated;
revoke execute on function public.set_cash_received(uuid, boolean) from anon, public;
