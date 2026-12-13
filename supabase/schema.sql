-- ============================================
-- BITETRACK: COMPLETE DATABASE SCHEMA
-- ============================================

-- ============================================
-- 1. PROFILES TABLE
-- ============================================

create table public.profiles (
  id uuid primary key
    references auth.users(id) on delete cascade,

  display_name text not null default 'Friend',

  created_at timestamptz not null default now()
);


-- ============================================
-- 2. MEALS TABLE
-- ============================================

create table public.meals (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null default auth.uid()
    references auth.users(id) on delete cascade,

  name text not null
    check (char_length(btrim(name)) between 1 and 40),

  type text not null
    check (type in ('Breakfast', 'Lunch', 'Dinner', 'Snack')),

  eaten_on date not null,

  eaten_at time not null,

  notes text
    check (notes is null or char_length(notes) <= 200),

  image_path text,

  created_at timestamptz not null default now(),

  updated_at timestamptz not null default now()
);


-- ============================================
-- 3. INDEXES
-- ============================================

create index meals_user_date_idx
  on public.meals (user_id, eaten_on desc, eaten_at desc);


-- ============================================
-- 4. ROW LEVEL SECURITY
-- ============================================

alter table public.profiles enable row level security;
alter table public.meals enable row level security;


-- Profiles: users can read their own profile.

create policy "read own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);


-- Profiles: users can update their own profile.

create policy "update own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);


-- Meals: users can perform CRUD operations on their own meals.

create policy "own meals"
  on public.meals
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);


-- ============================================
-- 5. DATABASE PERMISSIONS
-- ============================================

revoke all on table public.profiles from anon, public;
revoke all on table public.meals from anon, public;

grant select on table public.profiles to authenticated;

grant update (display_name)
  on table public.profiles to authenticated;

grant select, insert, update, delete
  on table public.meals to authenticated;


-- ============================================
-- 6. AUTOMATIC PROFILE CREATION
-- ============================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Friend'
    )
  );

  return new;
end;
$$;


create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();


-- ============================================
-- 7. AUTOMATIC UPDATED_AT
-- ============================================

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


create trigger meals_set_updated_at
  before update on public.meals
  for each row
  execute function public.set_updated_at();


-- ============================================
-- 8. PRIVATE MEAL IMAGE STORAGE
-- ============================================

insert into storage.buckets (id, name, public)
values ('meal-images', 'meal-images', false)
on conflict (id) do nothing;


-- Users can only access files inside their own folder.

create policy "own meal images"
  on storage.objects
  for all
  to authenticated
  using (
    bucket_id = 'meal-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'meal-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );


-- ============================================
-- BITETRACK DATABASE SETUP COMPLETE
-- ============================================