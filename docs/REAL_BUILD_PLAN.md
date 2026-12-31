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

**2. My Projects library (built, on `feat/full-my-projects`)**
- Migration `supabase/migrations/20261228000200_full_mode_projects.sql` (+ rollback): `projects` (current code, optional personal curriculum and lesson progress, soft delete, share slug), `project_versions` (immutable history, newest 50 kept), RLS owner-only on both. Functions: `vp_create_project` (atomic project + v1, idempotent by content hash), `vp_save_version` (optimistic: a save based on a stale version fails with `version_conflict` instead of overwriting), `vp_get_shared_project` (the only way anonymous visitors read anything). 100-project sanity cap (`vp_project_limit`; the free-plan limit replaces its body in milestone 5).
- **Sharing has no anonymous table access.** `/p/<32-char slug>` calls `vp_get_shared_project`; nobody can list public projects. Turning sharing off (or deleting) makes the link 404 immediately (the page is never cached or indexed), and the app renders in a sandboxed iframe without same-origin access.
- `lib/projects/`: one `ProjectRepo` interface with a browser implementation (guests in the full build; the demo never touches it) and an account implementation. Pure logic (titles, search, sort, import planning) is unit tested; the SQL, RLS, conflicts, pruning and rollback are tested on the in-process Postgres (`tests/projects_migration.test.ts`).
- Builder: every new version autosaves on top of the project's history (toggle in the toolbar); failures never block the builder (the app stays on screen, retried when back online or on the next change); a conflict with another device keeps their version and puts yours on top. `/build?project=<id>` reopens a project with its history. Guests save to this browser, with a prompt to sign in.
- `/projects`: search, sort, live previews (loaded only while visible), rename, copy, delete with undo (purged for good after an hour), share dialog, empty/loading/error states, last list shown offline. Linked from the builder, home and Learn navs and from `/account`, in full mode only. Tutor walkthrough `PROJECTS_GUIDE`.
- Sign-in import now also offers "projects saved on this device" and moves them (with history) to the account after consent; learners who accepted the milestone-1 import get their built apps moved into My Projects once, silently, because they already agreed to upload those apps. Nothing is ever deleted from the device and the content hash makes re-imports a no-op.
- `/learn/my-app` resolves from the account copy when signed in (the curriculum and lesson progress live on the project row); guests and the demo are unchanged.
- Browser test with a fake Supabase: `scripts/e2e/` (31 checks full mode, 10 demo regression).
- **Add-on: the Builder home and the free-plan limit** (`feat/projects-home`). `/projects` is now the Builder's front door, in **both** deployments: a left rail (New, Search, My projects, Recently viewed, Templates, your recent projects with Show more), a big prompt box (Build it now, or Plan first with the PRD questions; dictation where the browser supports it), and tabs under it: **My projects** (live previews, Published badge, "Edited" dates, usage meter), **Recently viewed** (last-opened times, kept in this browser), **Templates** (ten ready-made ideas, including the five original examples, each starts a build with one click). The nav's **Builder** link opens it; the builder itself stays at `/build` (and accepts `?idea=...&mode=plan`).
  - **Free plan = 3 projects** (one constant, `FREE_PROJECT_LIMIT` in `lib/projects/limits.ts`; the requirement was "at least 2"). Account build: `supabase/migrations/20261231000300_free_plan_project_limit.sql` makes `vp_project_limit()` return 3, takes a per-learner lock in the insert trigger so two devices cannot both add a 4th, and also checks **Undo** (restoring a soft-deleted project) against the limit. Soft-deleted projects do not count; re-importing something already saved still works at the cap; new versions of existing projects are never blocked. A test keeps the SQL number and the TypeScript constant equal. Milestone 5 swaps the function body for a plan lookup.
  - **Demo mirrors the real build**: projects live in this browser (the same repo guests use in the full build) with the same limit of 3 and a note that the full version syncs across devices. Before this, the demo had no projects library.
  - **At the limit nothing is lost.** Starting a new app from the home stops *before* generating and offers to delete one first. If the limit is hit while an app is on screen, the builder keeps it, opens a dialog (Replace a project, Download my code, "Upgrade (coming soon)" placeholder) and retries the save as soon as a spot is freed; the save chip shows "Make room". A deleted project can be undone for an hour.
  - Tests: `tests/free_limit.test.ts` (in-process Postgres: 4th insert refused, soft-deleted do not count, Undo at the cap refused then allowed, import dedupe at the cap, rollback, idempotent), `tests/projects_home.test.ts`; browser: `scripts/e2e/projects-home-demo-e2e.mjs` (demo, 46 checks incl. 390px and axe) and `scripts/e2e/projects-e2e.mjs` (full mode against the fake Supabase, which now enforces the same limit).
- Still open for this milestone: Game Lab code (`vp-lab-v2:*`) is not synced yet (needs per-item timestamps), and the free-plan project limit waits for billing.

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

## Owner checklist additions for milestone 2

7. **Review and apply** `supabase/migrations/20261228000200_full_mode_projects.sql` after the milestone-1 migration (same place, same way). Rollback: `supabase/rollback/20261228000200_full_mode_projects.down.sql` (this deletes every saved project).
8. Nothing else to configure: sharing uses the anonymous key through a function, so no new env vars. Public share links use the full build's own domain (`/p/<slug>`).
9. **Review and apply** `supabase/migrations/20261231000300_free_plan_project_limit.sql` after the other two (same place, same way). Rollback: `supabase/rollback/20261231000300_free_plan_project_limit.down.sql` (puts the sanity cap of 100 back; deletes nothing). Until it is applied the account build allows up to 100 projects while the UI meter already says "of 3".

## Known limits in milestone 1

- Un-ticking a roadmap step on one device doesn't propagate (merges only add).
- `xp_events` is client-written, so it is not trustworthy for leaderboards until milestone 3.
- Game Lab code and personal "mine" games are not synced yet (needs per-item timestamps).
- A learner who signs in on a device already holding a *different* guest's progress can import it into their account; "Not now" is the safe default.
- Deleting an account needs the service-role key and the env flag above; the user must also have signed in within the last 10 minutes and retype their email.
