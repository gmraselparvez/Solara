-- SALORA content model
-- Everything the public website shows (text, images, videos, menu, plans, prices,
-- theme colours, calculator rules) lives here and is edited from the admin dashboard.

-- ---------------------------------------------------------------------------
-- Staff roles and profiles
-- ---------------------------------------------------------------------------
create type public.staff_role as enum ('owner', 'editor', 'kitchen', 'packing', 'delivery');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role public.staff_role,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on column public.profiles.role is 'Null for customers. Staff roles control dashboard access.';

-- Helpers used by row level security. security definer so they can read profiles
-- without recursive policy checks; search_path is pinned for safety.
create or replace function public.current_staff_role()
returns public.staff_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid())
$$;

create or replace function public.can_edit_content()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select role in ('owner', 'editor') from public.profiles where id = (select auth.uid())),
    false
  )
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select role = 'owner' from public.profiles where id = (select auth.uid())),
    false
  )
$$;

-- Create a profile row for every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep updated_at current.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Media library (files live in the "media" storage bucket)
-- ---------------------------------------------------------------------------
create table public.media (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('image', 'video')),
  bucket text not null default 'media',
  path text not null unique,
  alt text not null default '',
  mime_type text,
  width integer,
  height integer,
  size_bytes bigint,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Site settings (single row): brand, contact, navigation, footer, SEO, theme, calculator
-- Shape is validated in @salora/cms (zod) before every write.
-- ---------------------------------------------------------------------------
create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Pages built from ordered sections (hero, steps, options, menu, features, faq, ...)
-- ---------------------------------------------------------------------------
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  seo_title text,
  seo_description text,
  og_image_id uuid references public.media (id) on delete set null,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.page_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages (id) on delete cascade,
  type text not null,
  position integer not null default 0,
  is_visible boolean not null default true,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index page_sections_page_position_idx on public.page_sections (page_id, position);

-- ---------------------------------------------------------------------------
-- Calorie options (Lean / Cut / Balance / Build) and their plan prices
-- ---------------------------------------------------------------------------
create table public.calorie_options (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  tagline text not null default '',
  description text not null default '',
  goal text not null check (goal in ('lose', 'maintain', 'gain')),
  kcal_per_meal integer not null check (kcal_per_meal between 200 and 2000),
  protein_g integer not null check (protein_g between 0 and 200),
  daily_need_kcal integer not null check (daily_need_kcal between 800 and 6000),
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.plan_prices (
  id uuid primary key default gen_random_uuid(),
  option_id uuid not null references public.calorie_options (id) on delete cascade,
  days integer not null check (days between 1 and 60),
  label text not null,
  price_total integer not null check (price_total > 0),
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (option_id, days)
);

-- ---------------------------------------------------------------------------
-- Dishes, nutrition per option, and the rotating weekly menu
-- ---------------------------------------------------------------------------
create table public.dishes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  description text not null default '',
  allergens text[] not null default '{}',
  image_id uuid references public.media (id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.dish_nutrition (
  dish_id uuid not null references public.dishes (id) on delete cascade,
  option_id uuid not null references public.calorie_options (id) on delete cascade,
  kcal integer not null check (kcal between 0 and 3000),
  protein_g integer not null check (protein_g between 0 and 300),
  primary key (dish_id, option_id)
);

create table public.menu_slots (
  id uuid primary key default gen_random_uuid(),
  week smallint not null check (week between 1 and 6),
  weekday smallint not null check (weekday between 0 and 6),
  meal text not null check (meal in ('lunch', 'dinner')),
  dish_id uuid not null references public.dishes (id) on delete restrict,
  unique (week, weekday, meal)
);

comment on column public.menu_slots.weekday is '0 = Sunday ... 6 = Saturday';

-- ---------------------------------------------------------------------------
-- Delivery areas
-- ---------------------------------------------------------------------------
create table public.delivery_areas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  route text not null default '',
  position integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- updated_at triggers
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger media_updated_at before update on public.media for each row execute function public.set_updated_at();
create trigger site_settings_updated_at before update on public.site_settings for each row execute function public.set_updated_at();
create trigger pages_updated_at before update on public.pages for each row execute function public.set_updated_at();
create trigger page_sections_updated_at before update on public.page_sections for each row execute function public.set_updated_at();
create trigger calorie_options_updated_at before update on public.calorie_options for each row execute function public.set_updated_at();
create trigger plan_prices_updated_at before update on public.plan_prices for each row execute function public.set_updated_at();
create trigger dishes_updated_at before update on public.dishes for each row execute function public.set_updated_at();
create trigger delivery_areas_updated_at before update on public.delivery_areas for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row level security
-- Public visitors read published / active content. Owners and editors manage it.
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.media enable row level security;
alter table public.site_settings enable row level security;
alter table public.pages enable row level security;
alter table public.page_sections enable row level security;
alter table public.calorie_options enable row level security;
alter table public.plan_prices enable row level security;
alter table public.dishes enable row level security;
alter table public.dish_nutrition enable row level security;
alter table public.menu_slots enable row level security;
alter table public.delivery_areas enable row level security;

-- profiles
create policy "Users read their own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or public.is_owner());
create policy "Owners manage profiles" on public.profiles
  for update to authenticated using (public.is_owner()) with check (public.is_owner());

-- media, settings, menu, plans, areas: readable by everyone
create policy "Media is public" on public.media for select using (true);
create policy "Settings are public" on public.site_settings for select using (true);
create policy "Active options are public" on public.calorie_options for select using (is_active or public.can_edit_content());
create policy "Prices are public" on public.plan_prices for select using (true);
create policy "Active dishes are public" on public.dishes for select using (is_active or public.can_edit_content());
create policy "Nutrition is public" on public.dish_nutrition for select using (true);
create policy "Menu is public" on public.menu_slots for select using (true);
create policy "Active areas are public" on public.delivery_areas for select using (is_active or public.can_edit_content());
create policy "Published pages are public" on public.pages for select using (is_published or public.can_edit_content());
create policy "Visible sections of published pages are public" on public.page_sections for select using (
  public.can_edit_content()
  or (is_visible and exists (select 1 from public.pages p where p.id = page_id and p.is_published))
);

-- editors write content
do $$
declare t text;
begin
  foreach t in array array['media','site_settings','pages','page_sections','calorie_options','plan_prices','dishes','dish_nutrition','menu_slots','delivery_areas']
  loop
    execute format('create policy "Editors insert %1$s" on public.%1$I for insert to authenticated with check (public.can_edit_content())', t);
    execute format('create policy "Editors update %1$s" on public.%1$I for update to authenticated using (public.can_edit_content()) with check (public.can_edit_content())', t);
    execute format('create policy "Editors delete %1$s" on public.%1$I for delete to authenticated using (public.can_edit_content())', t);
  end loop;
end $$;

-- Table privileges for the API roles (RLS still decides which rows).
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.current_staff_role(), public.can_edit_content(), public.is_owner() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: public "media" bucket, editors upload/replace/delete
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm']
)
on conflict (id) do nothing;

create policy "Editors upload media" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.can_edit_content());
create policy "Editors update media" on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.can_edit_content());
create policy "Editors delete media" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.can_edit_content());
