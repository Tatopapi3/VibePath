# VibePath: the real build

VibePath ships as **two deployments of one codebase**:

| | Demo (what is live today) | Full build |
|---|---|---|
| Purpose | Let anyone try VibePath with no sign-up | The product: accounts, saved progress, projects, leagues, classrooms, paid plan |
| Switch | `NEXT_PUBLIC_VP_MODE` unset or `demo` | `NEXT_PUBLIC_VP_MODE=full` |
| Identity | Random device id in `localStorage` | Supabase Auth (Google, GitHub, email link) |
| Progress | This browser (+ `user_progress` by device id) | This browser **and** the account (`user_state`, `lesson_progress`), merged across devices |

`NEXT_PUBLIC_*` values are inlined at build time, so each deployment is its own Vercel project built from the same repo.
In the demo build every full-mode path is inert: no sign-in link, no cookies, no calls to Supabase Auth, `/login` and `/account` just explain that the demo has no accounts (verified with a Playwright run against the demo build).

## Milestones

**1. Accounts and progress across devices (built, on `feat/full-mode-foundation`)**
- `lib/mode.ts` mode flag; `proxy.ts` refreshes the session cookie (full mode only).
- Sign in with Google, GitHub or an emailed link; `/auth/callback` exchanges the code, and only same-site relative `next` paths are honoured (`lib/auth/redirect.ts`, tested).
- `/login` (sent, invalid email, rate-limited, expired-link states, "Continue as guest"), `/account` (provider, sign out, delete account), nav account menu, `RequireAuth` wrapper for later features.
- Sync (`lib/sync/*`): Code Quest stars/XP/streak/chests, cheat-sheet progress, roadmap ticks, built-app curricula and walkthroughs-seen are **merged** with the account's copy (best stars, union of done-lists, streak of the newest day...). Merges are commutative, associative and idempotent, so devices can sync in any order. Offline-safe; a "Saved to your account" indicator shows the state.
- First sign-in on a device with guest progress shows "Keep your progress from this device?" with counts (lessons completed, levels, roadmap steps). **Nothing is uploaded until the learner agrees; "Not now" changes nothing and asks again next visit.**
- Lesson completion also writes `lesson_progress` for signed-in learners (the demo's `user_progress` rows keep working and are copied over by the import step).
- Migration `supabase/migrations/20261228000100_full_mode_accounts.sql` (+ rollback): `profiles` (auto-created at sign-up), `user_state`, `lesson_progress`, `xp_events`. RLS on every table; verified in `tests/migrations.test.ts` against an in-process Postgres.

**2. My Projects library** (`supabase/planned/m2_projects.sql`): every app a learner builds saved to their account with full version history (today's Undo/Improve-it history, persisted), rename/delete, shareable read-only link, "continue where I left off" from any device. Game Lab code (`vp-lab-v2:*`) joins sync here because it needs per-item timestamps rather than a blind merge. Free plan limit (5 projects) enforced once billing exists.

**3. Streaks, leagues, leaderboards** (`m3_leagues.sql`): weekly Monday-to-Sunday (UTC) leagues of about 30 learners ranked by XP from `xp_events`; top ranks promote, bottom ranks demote, 10 tiers; streak freezes. XP that counts for a leaderboard is written by a server function that validates it (client-written XP in milestone 1 is for display only). A weekly close job (Vercel Cron or `pg_cron`) fills `league_members.result` and builds next week's cohorts. Leaderboards show display name and weekly XP only, never email, and only for learners who opted in.

**4. Classrooms** (`m4_classrooms.sql`): teachers create a class, share a 6 to 8 character join code (joined through a `security definer` function so students can't list other classes), assign lessons with due dates, and see a progress dashboard. A student joining a class consents to the teacher seeing progress on **assigned** lessons only. Teacher and student roles are enforced by RLS, not by the UI.

**5. Paid plan with Stripe** (`m5_billing.sql`): Checkout for Pro (unlimited projects, higher AI limits) and a Classroom plan; the customer portal for cancel/update. **Stripe is the source of truth**: the webhook route verifies the signature on the raw body, de-duplicates by event id (`stripe_events`), and is the only writer of `subscriptions` (service role). Checkout carries `client_reference_id = user id`. The app reads an `entitlements` view; it never trusts a success redirect to grant access.

## Schema (milestone 1)

```
auth.users 1-1 profiles(id, display_name, avatar_url)
auth.users 1-n user_state(user_id, key, value jsonb <= 400 KB)   keys: play, cheats, roadmap, apps, guides
auth.users 1-n lesson_progress(user_id, lesson_id -> lessons, completed, score, completed_at)
auth.users 1-n xp_events(user_id, amount 1..1000, source, ref)   unique (user_id, source, ref); append-only
```
All rows are readable and writable only by their owner (`user_id = (select auth.uid())`); every table cascades on account deletion.

## Owner checklist (nothing here has been done for you)

1. **Review and apply the migration.** `supabase/migrations/20261228000100_full_mode_accounts.sql` in the Supabase SQL editor (project `codepath`) or via `supabase db push`. It is idempotent and does not touch the demo's tables. `supabase/rollback/...down.sql` undoes it (this deletes saved progress). *The full build and the demo can share one Supabase project, which also shares the lesson content. The trade-off is that the demo's open `user_progress` policy lives in the same database. If you prefer a clean boundary, create a second project, load the curriculum into it and point the full build there.*
2. **Supabase Auth, Authentication > Providers.** Enable Google and GitHub (create OAuth apps; the callback URL is `https://<project-ref>.supabase.co/auth/v1/callback`) and Email (magic link).
3. **Authentication > URL Configuration.** Site URL = the full build's URL; add `https://<full-build-domain>/auth/callback` (and `http://localhost:3000/auth/callback` for development) to Redirect URLs.
4. **Email delivery.** Supabase's built-in mailer is heavily rate-limited (a few emails per hour, and `/login` will show "Too many emails" quickly). Configure a custom SMTP provider (Resend, Postmark, SES) under Authentication > SMTP before real users arrive.
5. **Second Vercel project** from this repo (e.g. `vibepath-app`) with:

| Variable | Value | Notes |
|---|---|---|
| `NEXT_PUBLIC_VP_MODE` | `full` | The switch |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | same as the demo | Public by design |
| `ANTHROPIC_API_KEY` | your key | Server only |
| `SUPABASE_SERVICE_ROLE_KEY` | from Supabase API settings | **Server only.** Only needed for account deletion; never prefix with `NEXT_PUBLIC_` |
| `VP_ALLOW_ACCOUNT_DELETE` | `1` | Account deletion stays refused until this is set |

The existing demo project keeps no `NEXT_PUBLIC_VP_MODE` and needs no new variables.
6. Later milestones add: a Stripe account, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, price ids (milestone 5), and a cron secret (milestone 3).

## Known limits in milestone 1

- Un-ticking a roadmap step on one device doesn't propagate (merges only add).
- `xp_events` is client-written, so it is not trustworthy for leaderboards until milestone 3.
- Game Lab code and personal "mine" games are not synced yet (milestone 2).
- A learner who signs in on a device already holding a *different* guest's progress can import it into their account; "Not now" is the safe default.
- Deleting an account needs the service-role key and the env flag above; the user must also have signed in within the last 10 minutes and retype their email.
