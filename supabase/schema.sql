-- Run this whole file in Supabase → SQL Editor → New query.
create extension if not exists pgcrypto;

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  player_name text not null check (char_length(player_name) between 1 and 32),
  minecraft_uuid text,
  gamemode text not null check (gamemode in ('NethPot','UHC','Sword','SMP-KIT','Axe')),
  tier text not null check (tier in ('HT1','LT1','HT2','LT2','HT3','LT3','HT4','LT4','HT5','LT5')),
  region text not null default 'Global',
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.players enable row level security;
alter table public.admins enable row level security;

-- Anyone can view rankings.
create policy "Public can read players" on public.players
  for select using (true);

-- Only authorised admin accounts can add, edit or delete rankings.
create policy "Admins can insert players" on public.players
  for insert to authenticated
  with check (exists (select 1 from public.admins where user_id = auth.uid()));

create policy "Admins can update players" on public.players
  for update to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()))
  with check (exists (select 1 from public.admins where user_id = auth.uid()));

create policy "Admins can delete players" on public.players
  for delete to authenticated
  using (exists (select 1 from public.admins where user_id = auth.uid()));

-- A signed-in user can only check their own admin membership.
create policy "Users can check own admin status" on public.admins
  for select to authenticated using (user_id = auth.uid());

-- IMPORTANT: never add an admin using the public website.
-- Create the user in Supabase Authentication first, then run:
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
