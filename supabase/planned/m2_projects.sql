-- DRAFT (milestone 2). Not applied. My Projects library: apps a learner built, with every version kept.
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  prompt text not null check (char_length(prompt) <= 2000),
  language text not null default 'html' check (language in ('html','javascript','python')),
  current_version int not null default 1,
  is_public boolean not null default false,          -- shareable read-only link
  share_slug text unique check (share_slug is null or share_slug ~ '^[a-z0-9]{10,32}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_owner_idx on public.projects (owner_id, updated_at desc);

create table public.project_versions (
  project_id uuid not null references public.projects (id) on delete cascade,
  version int not null,
  code text not null check (octet_length(code) <= 300000),
  note text check (note is null or char_length(note) <= 300),   -- e.g. the improve-it request that produced it
  created_at timestamptz not null default now(),
  primary key (project_id, version)
);

alter table public.projects enable row level security;
alter table public.project_versions enable row level security;
create policy "projects: owner all" on public.projects for all to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "projects: public read" on public.projects for select to anon, authenticated using (is_public);
create policy "versions: owner all" on public.project_versions for all to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));
create policy "versions: public read" on public.project_versions for select to anon, authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.is_public));
-- Free plan limit (e.g. 5 projects) is enforced in a trigger once billing (m5) exists.
