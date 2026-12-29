-- VibePath FULL build, milestone 2: the My Projects library (apps a learner built, every version kept).
-- Review before applying. Idempotent (safe to run twice). Rollback: supabase/rollback/20261228000200_full_mode_projects.down.sql
-- Needs milestone 1 first (uses public.vp_touch_updated_at). Does not touch the demo's tables.
--
-- Sharing model: there is NO anonymous table access. A public share link calls vp_get_shared_project(slug), a security-definer
-- function that returns one project's title/prompt/code when its owner switched sharing on. Nobody can list or enumerate public
-- projects; they need the (unguessable, 32-character) slug.

-- 1. projects: one row per app, holding the CURRENT code. History lives in project_versions.
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  prompt text not null default '' check (char_length(prompt) <= 2000),
  language text not null default 'html' check (language in ('html', 'javascript', 'python')),
  code text not null check (octet_length(code) <= 300000),
  current_version int not null default 1 check (current_version >= 1),
  -- the personal curriculum built from this app (AppCurriculum JSON) and the learner's lesson progress on it
  curriculum jsonb check (curriculum is null or octet_length(curriculum::text) <= 200000),
  progress jsonb not null default '{}'::jsonb check (octet_length(progress::text) <= 50000),
  -- sha-256 of prompt + code, set when a project is imported from a device so importing twice never duplicates
  content_hash text check (content_hash is null or content_hash ~ '^[0-9a-f]{64}$'),
  is_public boolean not null default false,
  share_slug text not null unique default replace(gen_random_uuid()::text, '-', '') check (share_slug ~ '^[a-z0-9]{16,40}$'),
  deleted_at timestamptz,                       -- soft delete: gives the UI an Undo; the client purges old ones
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, content_hash)
);
comment on table public.projects is 'VibePath full build: apps a signed-in learner built. RLS: owner only. Public sharing goes through vp_get_shared_project(), never through table access.';
create index if not exists projects_owner_idx on public.projects (owner_id, updated_at desc) where deleted_at is null;

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects for each row execute function public.vp_touch_updated_at();

-- A sanity cap per learner. The free-plan limit (milestone 5, billing) replaces this function's body.
create or replace function public.vp_project_limit(p_user uuid)
returns int language sql immutable set search_path = '' as $$ select 100 $$;

create or replace function public.vp_projects_cap()
returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.projects p where p.owner_id = new.owner_id and p.deleted_at is null) >= public.vp_project_limit(new.owner_id) then
    raise exception 'project_limit' using errcode = 'P0001', hint = 'Delete a project or upgrade your plan.';
  end if;
  return new;
end $$;
drop trigger if exists projects_cap on public.projects;
create trigger projects_cap before insert on public.projects for each row execute function public.vp_projects_cap();

alter table public.projects enable row level security;
drop policy if exists "projects: read own" on public.projects;
drop policy if exists "projects: insert own" on public.projects;
drop policy if exists "projects: update own" on public.projects;
drop policy if exists "projects: delete own" on public.projects;
create policy "projects: read own"   on public.projects for select to authenticated using (owner_id = (select auth.uid()));
create policy "projects: insert own" on public.projects for insert to authenticated with check (owner_id = (select auth.uid()));
create policy "projects: update own" on public.projects for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "projects: delete own" on public.projects for delete to authenticated using (owner_id = (select auth.uid()));

-- 2. project_versions: immutable history. Restoring an old version adds a NEW row on top, nothing is rewritten.
create table if not exists public.project_versions (
  project_id uuid not null references public.projects (id) on delete cascade,
  version int not null check (version >= 1),
  code text not null check (octet_length(code) <= 300000),
  note text check (note is null or char_length(note) <= 300),   -- the idea or change request that produced it
  created_at timestamptz not null default now(),
  primary key (project_id, version)
);
comment on table public.project_versions is 'Version history of a project. Insert/delete by the project owner only (delete = pruning to the newest 50); never updated.';

alter table public.project_versions enable row level security;
drop policy if exists "versions: read own" on public.project_versions;
drop policy if exists "versions: insert own" on public.project_versions;
drop policy if exists "versions: delete own" on public.project_versions;
create policy "versions: read own" on public.project_versions for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));
create policy "versions: insert own" on public.project_versions for insert to authenticated
  with check (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));
create policy "versions: delete own" on public.project_versions for delete to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));

-- 3. Functions. The first two run as the caller (security invoker), so RLS applies to everything they touch.

-- Creates a project and its version 1 in one step. With a content hash it is idempotent: importing the same app twice returns the first copy.
create or replace function public.vp_create_project(
  p_title text, p_prompt text, p_language text, p_code text, p_note text,
  p_hash text default null, p_curriculum jsonb default null, p_progress jsonb default null, p_created_at timestamptz default null
) returns public.projects language plpgsql set search_path = '' as $$
declare r public.projects;
begin
  if p_hash is not null then   -- checked first so a re-import still succeeds when the learner is at their project cap
    select * into r from public.projects where owner_id = (select auth.uid()) and content_hash = p_hash;
    if found then return r; end if;
  end if;
  insert into public.projects (title, prompt, language, code, content_hash, curriculum, progress, created_at)
  values (p_title, coalesce(p_prompt, ''), coalesce(p_language, 'html'), p_code, p_hash, p_curriculum, coalesce(p_progress, '{}'::jsonb), least(coalesce(p_created_at, now()), now()))
  on conflict (owner_id, content_hash) do nothing
  returning * into r;
  if r.id is null then   -- lost a race with a concurrent import of the same app
    select * into r from public.projects where owner_id = (select auth.uid()) and content_hash = p_hash;
    return r;
  end if;
  insert into public.project_versions (project_id, version, code, note) values (r.id, 1, p_code, left(p_note, 300));
  return r;
end $$;

-- Adds the next version. p_base is the version the caller last saw: if another device saved in the meantime the call fails with
-- 'version_conflict' (SQLSTATE 40001) so the client can fetch and save on top instead of overwriting. Keeps the newest 50 versions.
create or replace function public.vp_save_version(p_project uuid, p_base int, p_code text, p_note text)
returns public.projects language plpgsql set search_path = '' as $$
declare r public.projects; n int;
begin
  select * into r from public.projects where id = p_project and deleted_at is null for update;
  if not found then raise exception 'project_not_found' using errcode = 'P0002'; end if;
  if p_base is not null and p_base <> r.current_version then raise exception 'version_conflict' using errcode = '40001'; end if;
  n := r.current_version + 1;
  insert into public.project_versions (project_id, version, code, note) values (r.id, n, p_code, left(p_note, 300));
  update public.projects set code = p_code, current_version = n where id = r.id returning * into r;
  delete from public.project_versions where project_id = r.id and version <= n - 50;
  return r;
end $$;

-- The public share link. Security definer on purpose: it is the ONLY way anonymous visitors read a project, and it returns
-- only the fields a viewer needs (no owner id, no curriculum, no progress), and only while the owner has sharing on.
create or replace function public.vp_get_shared_project(p_slug text)
returns table (title text, prompt text, language text, code text, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.title, p.prompt, p.language, p.code, p.updated_at
  from public.projects p
  where p.share_slug = p_slug and p.is_public and p.deleted_at is null
$$;

revoke all on function public.vp_create_project(text, text, text, text, text, text, jsonb, jsonb, timestamptz) from public;
revoke all on function public.vp_save_version(uuid, int, text, text) from public;
revoke all on function public.vp_get_shared_project(text) from public;
grant execute on function public.vp_create_project(text, text, text, text, text, text, jsonb, jsonb, timestamptz) to authenticated;
grant execute on function public.vp_save_version(uuid, int, text, text) to authenticated;
grant execute on function public.vp_get_shared_project(text) to anon, authenticated;
