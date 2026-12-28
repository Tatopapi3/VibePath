-- DRAFT (milestone 3). Not applied. Duolingo-style weekly leagues: ~30 learners per cohort, ranked by XP earned Mon-Sun (UTC).
-- Top ranks promote, bottom ranks demote, tiers 1..10. XP comes from public.xp_events (m1), which m3 moves behind a server function
-- so leaderboard numbers can't be forged from the browser.
create table public.league_cohorts (
  id uuid primary key default gen_random_uuid(),
  week_start date not null,                       -- the Monday (UTC)
  tier int not null check (tier between 1 and 10),
  created_at timestamptz not null default now()
);
create index league_cohorts_week_tier_idx on public.league_cohorts (week_start, tier);

create table public.league_members (
  cohort_id uuid not null references public.league_cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  result text check (result in ('promoted','stayed','demoted')),   -- filled by the weekly close job
  primary key (cohort_id, user_id)
);
create index league_members_user_idx on public.league_members (user_id);

create table public.streak_freezes (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  primary key (user_id, day)
);

-- What a leaderboard may show: display name + weekly XP only, and only for people in the same cohort. Never email.
create view public.league_standings with (security_invoker = true) as
select m.cohort_id, m.user_id, p.display_name,
       coalesce(sum(e.amount) filter (where e.created_at >= c.week_start and e.created_at < c.week_start + 7), 0)::int as weekly_xp
from public.league_members m
join public.league_cohorts c on c.id = m.cohort_id
left join public.profiles p on p.id = m.user_id
left join public.xp_events e on e.user_id = m.user_id
group by m.cohort_id, m.user_id, p.display_name;

alter table public.league_cohorts enable row level security;
alter table public.league_members enable row level security;
alter table public.streak_freezes enable row level security;
create policy "cohorts: members read" on public.league_cohorts for select to authenticated
  using (exists (select 1 from public.league_members m where m.cohort_id = id and m.user_id = (select auth.uid())));
create policy "members: same cohort read" on public.league_members for select to authenticated
  using (cohort_id in (select cohort_id from public.league_members where user_id = (select auth.uid())));
create policy "freezes: own" on public.streak_freezes for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- Open question for the owner: showing other learners' display names needs a profiles read policy for cohort-mates
-- (or a per-user "show me on leaderboards" opt-in). Draft assumes opt-in; see docs/REAL_BUILD_PLAN.md.
