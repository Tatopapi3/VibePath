-- VibePath FULL build, milestone 1: accounts and progress that follow the learner.
-- Review before applying. Idempotent (safe to run twice). Rollback: supabase/rollback/20261228000100_full_mode_accounts.down.sql
-- The demo's device-id tables (user_progress, tutor_conversations) are NOT touched.
--
-- Prerequisites: Supabase Auth enabled with Google/GitHub/email providers (see docs/REAL_BUILD_PLAN.md, owner checklist).

-- 0. Shared trigger function: keeps updated_at honest. search_path pinned so it can't be hijacked.
create or replace function public.vp_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- 1. profiles: one row per account, created automatically at sign-up.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 60),
  avatar_url text check (avatar_url is null or char_length(avatar_url) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'VibePath full build: one row per signed-in learner. Public leaderboards (milestone 3) will read a separate view, never this table directly.';

alter table public.profiles enable row level security;
drop policy if exists "profiles: read own" on public.profiles;
drop policy if exists "profiles: insert own" on public.profiles;
drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: read own"   on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "profiles: insert own" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "profiles: update own" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles for each row execute function public.vp_touch_updated_at();

create or replace function public.vp_handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    nullif(left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'user_name', split_part(coalesce(new.email, ''), '@', 1)), 60), ''),
    nullif(left(coalesce(new.raw_user_meta_data ->> 'avatar_url', ''), 500), '')
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists vp_on_auth_user_created on auth.users;
create trigger vp_on_auth_user_created after insert on auth.users for each row execute function public.vp_handle_new_user();

-- Accounts that signed up before this migration get a profile too.
insert into public.profiles (id, display_name)
select u.id, nullif(left(split_part(coalesce(u.email, ''), '@', 1), 60), '') from auth.users u
on conflict (id) do nothing;

-- 2. user_state: the synced key/value documents (play, cheats, roadmap, apps, guides). One row per user and key.
create table if not exists public.user_state (
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null check (key ~ '^[a-z0-9:_-]{1,64}$'),
  value jsonb not null check (octet_length(value::text) <= 400000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
comment on table public.user_state is 'Per-account JSON documents mirrored from the browser (see lib/sync). Merged client-side, never overwritten blindly. 400 KB cap per document.';

alter table public.user_state enable row level security;
drop policy if exists "user_state: read own" on public.user_state;
drop policy if exists "user_state: insert own" on public.user_state;
drop policy if exists "user_state: update own" on public.user_state;
drop policy if exists "user_state: delete own" on public.user_state;
create policy "user_state: read own"   on public.user_state for select to authenticated using (user_id = (select auth.uid()));
create policy "user_state: insert own" on public.user_state for insert to authenticated with check (user_id = (select auth.uid()));
create policy "user_state: update own" on public.user_state for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "user_state: delete own" on public.user_state for delete to authenticated using (user_id = (select auth.uid()));

drop trigger if exists user_state_touch on public.user_state;
create trigger user_state_touch before update on public.user_state for each row execute function public.vp_touch_updated_at();

-- 3. lesson_progress: the account-keyed twin of the demo's user_progress.
create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  completed boolean not null default true,
  score int check (score is null or score between 0 and 1000),
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
comment on table public.lesson_progress is 'Lessons, quizzes and challenges a signed-in learner finished. The demo keeps using user_progress (device_id).';
create index if not exists lesson_progress_lesson_id_idx on public.lesson_progress (lesson_id);

alter table public.lesson_progress enable row level security;
drop policy if exists "lesson_progress: read own" on public.lesson_progress;
drop policy if exists "lesson_progress: insert own" on public.lesson_progress;
drop policy if exists "lesson_progress: update own" on public.lesson_progress;
drop policy if exists "lesson_progress: delete own" on public.lesson_progress;
create policy "lesson_progress: read own"   on public.lesson_progress for select to authenticated using (user_id = (select auth.uid()));
create policy "lesson_progress: insert own" on public.lesson_progress for insert to authenticated with check (user_id = (select auth.uid()));
create policy "lesson_progress: update own" on public.lesson_progress for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "lesson_progress: delete own" on public.lesson_progress for delete to authenticated using (user_id = (select auth.uid()));

-- 4. xp_events: append-only ledger that streaks and weekly leagues (milestone 3) are computed from.
-- (source, ref) is unique per user so a retried request can never double-count. Rows can be read and added, never edited or removed by the user.
create table if not exists public.xp_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  amount int not null check (amount between 1 and 1000),
  source text not null check (source ~ '^[a-z0-9:_-]{1,40}$'),
  ref text not null check (char_length(ref) between 1 and 120),
  created_at timestamptz not null default now(),
  unique (user_id, source, ref)
);
comment on table public.xp_events is 'Append-only XP ledger. Client-written in milestone 1 (so trusted only for display); milestone 3 moves leaderboard-relevant writes behind a server function that validates them.';
create index if not exists xp_events_user_time_idx on public.xp_events (user_id, created_at desc);
create index if not exists xp_events_time_idx on public.xp_events (created_at desc);

alter table public.xp_events enable row level security;
drop policy if exists "xp_events: read own" on public.xp_events;
drop policy if exists "xp_events: insert own" on public.xp_events;
create policy "xp_events: read own"   on public.xp_events for select to authenticated using (user_id = (select auth.uid()));
create policy "xp_events: insert own" on public.xp_events for insert to authenticated with check (user_id = (select auth.uid()));
