-- SALORA subscriptions: checkout, payments, delivery days, Day Pause, kitchen progress.
-- Business rules live in database functions so the website, dashboard and future
-- mobile app all behave identically and nobody can bypass them from a browser.

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select role is not null from public.profiles where id = (select auth.uid())), false)
$$;

/** Today's date in Dhaka. */
create or replace function public.dhaka_today()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'Asia/Dhaka')::date
$$;

/** The same date, or the next day if it falls on Saturday (SALORA's day off). */
create or replace function public.next_delivery_date(d date)
returns date
language sql
immutable
set search_path = ''
as $$
  select case when extract(dow from d) = 6 then d + 1 else d end
$$;

/** Business rules from Settings → Orders, with safe defaults. */
create or replace function public.order_setting(key text, fallback numeric)
returns numeric
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select nullif(data -> 'orders' ->> key, '')::numeric from public.site_settings where id = 1),
    fallback
  )
$$;

/** Changes to a delivery day are locked from <cutoff hour> on the evening before (Dhaka time). */
create or replace function public.is_day_locked(d date)
returns boolean
language sql
stable
set search_path = ''
as $$
  select now() >= ((d - 1)::timestamp + make_interval(hours => public.order_setting('pauseCutoffHour', 20)::int)) at time zone 'Asia/Dhaka'
$$;

-- ---------------------------------------------------------------------------
-- Customer details on profiles
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column phone text,
  add column address text,
  add column area_id uuid references public.delivery_areas (id) on delete set null,
  add column allergies text[] not null default '{}',
  add column protein_preference text not null default 'paneer' check (protein_preference in ('paneer', 'tofu'));

-- Customers may edit their own contact details but never their role.
revoke update on public.profiles from authenticated;
grant update (full_name, phone, address, area_id, allergies, protein_preference) on public.profiles to authenticated;
create policy "Users update their own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "Staff read profiles" on public.profiles for select to authenticated using (public.is_staff());

/** Owners give or remove staff roles by email. */
create or replace function public.set_staff_role(p_email text, p_role public.staff_role)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target uuid;
begin
  if not public.is_owner() then
    raise exception 'Only the owner can change staff roles' using errcode = '42501';
  end if;
  select id into target from auth.users where lower(email) = lower(trim(p_email));
  if target is null then
    raise exception 'No account with that email. Ask them to sign in once first.' using errcode = 'P0002';
  end if;
  if target = (select auth.uid()) and p_role is distinct from 'owner' then
    raise exception 'You cannot remove your own owner role' using errcode = '42501';
  end if;
  update public.profiles set role = p_role where id = target;
end;
$$;

-- ---------------------------------------------------------------------------
-- Subscriptions and their delivery days
-- ---------------------------------------------------------------------------
create type public.subscription_status as enum ('pending_payment', 'active', 'completed', 'cancelled');
create type public.delivery_day_status as enum ('scheduled', 'paused', 'delivered', 'missed');

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
  customer_id uuid not null references auth.users (id) on delete cascade,
  option_id uuid not null references public.calorie_options (id),
  plan_days integer not null check (plan_days between 1 and 60),
  price_total integer not null check (price_total >= 0),
  basmati boolean not null default false,
  start_date date not null,
  status public.subscription_status not null default 'pending_payment',
  payment_method text not null check (payment_method in ('bkash', 'nagad')),
  transaction_id text not null check (length(transaction_id) between 4 and 40),
  customer_name text not null,
  phone text not null,
  address text not null,
  area_id uuid references public.delivery_areas (id) on delete set null,
  allergies text[] not null default '{}',
  protein_preference text not null default 'paneer' check (protein_preference in ('paneer', 'tofu')),
  notes text not null default '',
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscriptions_customer_idx on public.subscriptions (customer_id);
create index subscriptions_status_idx on public.subscriptions (status);

create table public.subscription_days (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.subscriptions (id) on delete cascade,
  delivery_date date not null,
  status public.delivery_day_status not null default 'scheduled',
  updated_at timestamptz not null default now(),
  unique (subscription_id, delivery_date)
);

create index subscription_days_date_idx on public.subscription_days (delivery_date, status);

-- Kitchen progress per service, shown to customers as the live meal tracker.
create table public.kitchen_progress (
  service_date date not null,
  meal text not null check (meal in ('lunch', 'dinner')),
  stage text not null default 'received' check (stage in ('received', 'prepping', 'cooking', 'packing', 'on_the_way', 'delivered')),
  updated_at timestamptz not null default now(),
  primary key (service_date, meal)
);

create trigger subscriptions_updated_at before update on public.subscriptions for each row execute function public.set_updated_at();
create trigger subscription_days_updated_at before update on public.subscription_days for each row execute function public.set_updated_at();
create trigger kitchen_progress_updated_at before update on public.kitchen_progress for each row execute function public.set_updated_at();

alter table public.subscriptions enable row level security;
alter table public.subscription_days enable row level security;
alter table public.kitchen_progress enable row level security;

create policy "Customers read their subscriptions, staff read all" on public.subscriptions
  for select to authenticated using (customer_id = (select auth.uid()) or public.is_staff());
create policy "Managers update subscriptions" on public.subscriptions
  for update to authenticated using (public.can_edit_content()) with check (public.can_edit_content());

create policy "Customers read their days, staff read all" on public.subscription_days
  for select to authenticated using (
    public.is_staff()
    or exists (select 1 from public.subscriptions s where s.id = subscription_id and s.customer_id = (select auth.uid()))
  );
create policy "Staff update days" on public.subscription_days
  for update to authenticated using (public.is_staff()) with check (public.is_staff());

create policy "Kitchen progress is public" on public.kitchen_progress for select using (true);
create policy "Staff insert kitchen progress" on public.kitchen_progress for insert to authenticated with check (public.is_staff());
create policy "Staff update kitchen progress" on public.kitchen_progress for update to authenticated using (public.is_staff()) with check (public.is_staff());

grant select on public.subscriptions, public.subscription_days to authenticated;
grant update on public.subscriptions, public.subscription_days to authenticated;
grant select on public.kitchen_progress to anon, authenticated;
grant insert, update on public.kitchen_progress to authenticated;

-- ---------------------------------------------------------------------------
-- Checkout: the price always comes from the price table, never from the browser
-- ---------------------------------------------------------------------------
create or replace function public.create_subscription(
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
  p_notes text
)
returns table (id uuid, code text, price_total integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_option public.calorie_options%rowtype;
  v_price integer;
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

  insert into public.subscriptions (
    customer_id, option_id, plan_days, price_total, basmati, start_date, payment_method, transaction_id,
    customer_name, phone, address, area_id, allergies, protein_preference, notes
  ) values (
    v_user, v_option.id, p_days, v_price, coalesce(p_basmati, false), p_start_date, p_payment_method, trim(p_transaction_id),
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

  return query select v_id, v_code, v_price;
end;
$$;

-- ---------------------------------------------------------------------------
-- Payment confirmation (staff): activates the plan and creates its delivery days
-- ---------------------------------------------------------------------------
create or replace function public.confirm_payment(p_subscription_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sub public.subscriptions%rowtype;
  v_date date;
  v_count integer := 0;
begin
  if not public.can_edit_content() then
    raise exception 'Only owners and editors can confirm payments' using errcode = '42501';
  end if;
  select * into v_sub from public.subscriptions where id = p_subscription_id for update;
  if not found then
    raise exception 'Order not found' using errcode = 'P0002';
  end if;
  if v_sub.status <> 'pending_payment' then
    raise exception 'This order is already %', replace(v_sub.status::text, '_', ' ') using errcode = '22023';
  end if;

  v_date := public.next_delivery_date(v_sub.start_date);
  while v_count < v_sub.plan_days loop
    insert into public.subscription_days (subscription_id, delivery_date) values (v_sub.id, v_date);
    v_count := v_count + 1;
    v_date := public.next_delivery_date(v_date + 1);
  end loop;

  update public.subscriptions set status = 'active', paid_at = now() where id = v_sub.id;
end;
$$;

create or replace function public.cancel_subscription(p_subscription_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.can_edit_content() then
    raise exception 'Only owners and editors can cancel orders' using errcode = '42501';
  end if;
  update public.subscriptions set status = 'cancelled' where id = p_subscription_id and status in ('pending_payment', 'active');
  if not found then
    raise exception 'This order cannot be cancelled' using errcode = '22023';
  end if;
  delete from public.subscription_days where subscription_id = p_subscription_id and status = 'scheduled' and delivery_date >= public.dhaka_today();
end;
$$;

-- ---------------------------------------------------------------------------
-- Day Pause: pause before the cut-off and the plan moves forward one delivery day
-- ---------------------------------------------------------------------------
create or replace function public.set_day_paused(p_day_id uuid, p_paused boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day public.subscription_days%rowtype;
  v_sub public.subscriptions%rowtype;
  v_last date;
  v_max_pauses integer := public.order_setting('maxPauses', 6)::int;
begin
  select * into v_day from public.subscription_days where id = p_day_id for update;
  if not found then
    raise exception 'Delivery day not found' using errcode = 'P0002';
  end if;
  select * into v_sub from public.subscriptions where id = v_day.subscription_id for update;

  if v_sub.customer_id <> (select auth.uid()) and not public.can_edit_content() then
    raise exception 'This is not your plan' using errcode = '42501';
  end if;
  if v_sub.status <> 'active' then
    raise exception 'Only active plans can be paused' using errcode = '22023';
  end if;
  if public.is_day_locked(v_day.delivery_date) and not public.can_edit_content() then
    raise exception 'Too late to change this day: the kitchen is already preparing it' using errcode = '22023';
  end if;

  if p_paused then
    if v_day.status <> 'scheduled' then
      raise exception 'This day cannot be paused' using errcode = '22023';
    end if;
    if (select count(*) from public.subscription_days where subscription_id = v_sub.id and status = 'paused') >= v_max_pauses then
      raise exception 'You can pause up to % days per plan. Message us if you need more.', v_max_pauses using errcode = '22023';
    end if;
    update public.subscription_days set status = 'paused' where id = v_day.id;
    select max(delivery_date) into v_last from public.subscription_days where subscription_id = v_sub.id;
    insert into public.subscription_days (subscription_id, delivery_date)
    values (v_sub.id, public.next_delivery_date(v_last + 1));
  else
    if v_day.status <> 'paused' then
      raise exception 'This day is not paused' using errcode = '22023';
    end if;
    update public.subscription_days set status = 'scheduled' where id = v_day.id;
    -- Remove the extra day that the pause added (the last scheduled day of the plan).
    delete from public.subscription_days
    where id = (
      select id from public.subscription_days
      where subscription_id = v_sub.id and status = 'scheduled'
      order by delivery_date desc limit 1
    );
  end if;
end;
$$;

grant execute on function public.is_staff(), public.dhaka_today(), public.next_delivery_date(date), public.is_day_locked(date) to anon, authenticated;
grant execute on function public.create_subscription(text, integer, date, boolean, text, text, text, text, text, uuid, text[], text, text) to authenticated;
grant execute on function public.confirm_payment(uuid), public.cancel_subscription(uuid), public.set_day_paused(uuid, boolean), public.set_staff_role(text, public.staff_role) to authenticated;
revoke execute on function public.create_subscription(text, integer, date, boolean, text, text, text, text, text, uuid, text[], text, text) from anon;
