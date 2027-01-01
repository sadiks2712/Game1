-- Santa's Mystery Rush - Supabase Schema & Row Level Security
-- Run this in your Supabase SQL Editor if you want online accounts & leaderboard.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 2 and 24),
  avatar text default '🎅',
  created_at timestamptz not null default now()
);

create table if not exists public.player_stats (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  total_score bigint not null default 0,
  best_endless_score bigint not null default 0,
  total_gifts integer not null default 0,
  puzzles_solved integer not null default 0,
  levels_completed integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('story', 'endless')),
  score bigint not null check (score >= 0),
  distance integer not null check (distance >= 0),
  gifts_collected integer not null check (gifts_collected >= 0),
  duration integer not null check (duration >= 1),
  created_at timestamptz not null default now()
);

create index if not exists idx_player_stats_best_score
  on public.player_stats (best_endless_score desc, total_score desc);

create index if not exists idx_game_sessions_user_created
  on public.game_sessions (user_id, created_at desc);

alter table public.profiles enable row level security;
alter table public.player_stats enable row level security;
alter table public.game_sessions enable row level security;

-- Public read access for leaderboard display
drop policy if exists "Public can view profiles" on public.profiles;
create policy "Public can view profiles"
  on public.profiles for select
  using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

drop policy if exists "Public can view player_stats" on public.player_stats;
create policy "Public can view player_stats"
  on public.player_stats for select
  using (true);

-- Note: No insert/update policy for authenticated users on player_stats or game_sessions!
-- Only the Next.js server route using SUPABASE_SERVICE_ROLE_KEY writes scores after plausibility checks.
drop policy if exists "Users can view own game_sessions" on public.game_sessions;
create policy "Users can view own game_sessions"
  on public.game_sessions for select
  to authenticated
  using (auth.uid() = user_id);

-- Explicit PostgreSQL role grants required alongside RLS policies
grant usage on schema public to anon, authenticated, service_role;
grant select on public.profiles, public.player_stats to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.game_sessions to authenticated;
grant all on public.profiles, public.player_stats, public.game_sessions to service_role;
