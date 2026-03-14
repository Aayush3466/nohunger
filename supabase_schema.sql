-- ============================================================
-- NoHunger — Supabase Database Schema
-- Run this entire file in your Supabase SQL Editor
-- ============================================================

-- 1. PROFILES TABLE
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null,
  phone text,
  role text not null check (role in ('donor', 'receiver')),
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;

-- Allow users to read any profile
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

-- Allow users to insert their own profile
create policy "Users can insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Allow users to update their own profile
create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);


-- 2. FOOD LISTINGS TABLE
create table if not exists public.food_listings (
  id uuid default gen_random_uuid() primary key,
  donor_id uuid references public.profiles(id) on delete cascade not null,
  description text not null,
  total_people integer not null check (total_people > 0),
  remaining_people integer not null check (remaining_people >= 0),
  photo_url text,
  lat double precision not null,
  lng double precision not null,
  contact text not null,
  status text not null default 'available' check (status in ('available', 'claimed')),
  created_at timestamptz default now()
);

alter table public.food_listings enable row level security;

-- Everyone can view available listings
create policy "Anyone can view food listings"
  on public.food_listings for select using (true);

-- Only authenticated users can insert listings
create policy "Donors can insert listings"
  on public.food_listings for insert
  with check (auth.uid() = donor_id);

-- Donors can update their own listings, receivers can update remaining_people & status
create policy "Authenticated users can update listings"
  on public.food_listings for update
  using (auth.role() = 'authenticated');

-- Donors can delete their own listings
create policy "Donors can delete their own listings"
  on public.food_listings for delete
  using (auth.uid() = donor_id);


-- 3. FOOD CLAIMS TABLE
create table if not exists public.food_claims (
  id uuid default gen_random_uuid() primary key,
  listing_id uuid references public.food_listings(id) on delete cascade not null,
  receiver_id uuid references public.profiles(id) on delete cascade not null,
  people_count integer not null check (people_count > 0),
  receiver_contact text,
  created_at timestamptz default now()
);

alter table public.food_claims enable row level security;

-- Donors can see claims on their listings, receivers can see their own claims
create policy "Users can view relevant claims"
  on public.food_claims for select
  using (
    auth.uid() = receiver_id
    or auth.uid() = (select donor_id from public.food_listings where id = listing_id)
  );

-- Receivers can insert claims
create policy "Receivers can insert claims"
  on public.food_claims for insert
  with check (auth.uid() = receiver_id);


-- 4. STORAGE BUCKET for food photos
-- Run this in Storage settings or via this SQL:
insert into storage.buckets (id, name, public)
values ('food-photos', 'food-photos', true)
on conflict (id) do nothing;

-- Allow authenticated users to upload photos
create policy "Authenticated users can upload food photos"
  on storage.objects for insert
  with check (bucket_id = 'food-photos' and auth.role() = 'authenticated');

-- Public read access for food photos
create policy "Anyone can view food photos"
  on storage.objects for select
  using (bucket_id = 'food-photos');

-- Users can delete their own photos
create policy "Users can delete their own photos"
  on storage.objects for delete
  using (bucket_id = 'food-photos' and auth.uid()::text = (storage.foldername(name))[1]);


-- 5. ENABLE REALTIME
-- Go to Supabase Dashboard → Database → Replication
-- Enable replication for: food_listings, food_claims
-- OR run:
alter publication supabase_realtime add table public.food_listings;
alter publication supabase_realtime add table public.food_claims;
