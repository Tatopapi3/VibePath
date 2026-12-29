# Planned schema (not active)

Drafts for milestones 2 to 5 of the full build. **They are not in `supabase/migrations/` on purpose**: nothing here is applied
or should be applied until the milestone that uses it is built and reviewed. Each file will move to `migrations/` with a real
timestamp when its milestone starts. See `docs/REAL_BUILD_PLAN.md`.

| File | Milestone | What it adds |
|---|---|---|
| ~~`m2_projects.sql`~~ | 2 | **Built.** Now `supabase/migrations/20261228000200_full_mode_projects.sql` (My Projects, version history, sharing) |
| `m3_leagues.sql` | 3 | Weekly leagues, cohorts, leaderboard view, streak freezes |
| `m4_classrooms.sql` | 4 | Teachers, classes, join codes, assignments, submissions |
| `m5_billing.sql` | 5 | Stripe customers/subscriptions mirror and entitlements |
