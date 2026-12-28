-- DRAFT (milestone 4). Not applied. Teachers run classes; students join with a code and see assignments.
create table public.classrooms (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  join_code text not null unique check (join_code ~ '^[A-Z0-9]{6,8}$'),
  archived boolean not null default false,
  created_at timestamptz not null default now()
);
create table public.classroom_members (
  classroom_id uuid not null references public.classrooms (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (classroom_id, user_id)
);
create index classroom_members_user_idx on public.classroom_members (user_id);
create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classrooms (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  lesson_ids uuid[] not null default '{}' check (cardinality(lesson_ids) <= 50),
  due_at timestamptz,
  created_at timestamptz not null default now()
);
create index assignments_class_idx on public.assignments (classroom_id, due_at);

alter table public.classrooms enable row level security;
alter table public.classroom_members enable row level security;
alter table public.assignments enable row level security;
create policy "class: teacher all" on public.classrooms for all to authenticated using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
create policy "class: member read" on public.classrooms for select to authenticated using (id in (select classroom_id from public.classroom_members where user_id = (select auth.uid())));
create policy "members: self read" on public.classroom_members for select to authenticated using (user_id = (select auth.uid()));
create policy "members: teacher read" on public.classroom_members for select to authenticated using (classroom_id in (select id from public.classrooms where teacher_id = (select auth.uid())));
create policy "members: self leave" on public.classroom_members for delete to authenticated using (user_id = (select auth.uid()));
create policy "assignments: teacher all" on public.assignments for all to authenticated
  using (classroom_id in (select id from public.classrooms where teacher_id = (select auth.uid())))
  with check (classroom_id in (select id from public.classrooms where teacher_id = (select auth.uid())));
create policy "assignments: member read" on public.assignments for select to authenticated using (classroom_id in (select classroom_id from public.classroom_members where user_id = (select auth.uid())));
-- Joining by code goes through a security-definer function (join_classroom(code)) so students never need read access to classrooms they are not in.
-- Teachers reading a student's lesson_progress needs an explicit consent rule (student joined => teacher may read progress for assigned lessons only). Decide in m4.
