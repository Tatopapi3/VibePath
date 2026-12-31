-- VibePath FULL build, milestone 2 add-on: the free plan keeps up to 3 projects per learner.
-- Review before applying. Idempotent (safe to run twice). Rollback: supabase/rollback/20261231000300_free_plan_project_limit.down.sql
-- Apply AFTER 20261228000100_full_mode_accounts.sql and 20261228000200_full_mode_projects.sql (it replaces functions those create).
--
-- What changes:
--   1. vp_project_limit(user) returns 3 instead of the sanity cap of 100.
--   2. vp_projects_cap() (the insert trigger) takes a per-learner lock first, so two devices saving at the same moment cannot both squeeze
--      in a 4th project. It still raises 'project_limit' (SQLSTATE P0001); soft-deleted projects do not count.
--   3. NEW: bringing a deleted project back (Undo) is checked against the limit too, so "delete one, create one, undo" cannot end at 4.
-- vp_create_project() already returns an already-imported project BEFORE inserting, so re-importing something the learner has still works at the cap.
--
-- KEEP IN SYNC with FREE_PROJECT_LIMIT in lib/projects/limits.ts (a test compares the two).
-- Milestone 5 (billing) replaces the vp_project_limit body with a plan lookup (free = 3, Pro = unlimited); the signature and the error stay the same.

create or replace function public.vp_project_limit(p_user uuid)
returns int language sql immutable set search_path = '' as $$ select 3 $$;

create or replace function public.vp_projects_cap()
returns trigger language plpgsql set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('vp_projects:' || new.owner_id::text, 0));
  if (select count(*) from public.projects p where p.owner_id = new.owner_id and p.deleted_at is null and p.id <> new.id) >= public.vp_project_limit(new.owner_id) then
    raise exception 'project_limit' using errcode = 'P0001', hint = 'Delete a project or upgrade your plan.';
  end if;
  return new;
end $$;

drop trigger if exists projects_cap_restore on public.projects;
create trigger projects_cap_restore before update of deleted_at on public.projects
  for each row when (old.deleted_at is not null and new.deleted_at is null) execute function public.vp_projects_cap();
