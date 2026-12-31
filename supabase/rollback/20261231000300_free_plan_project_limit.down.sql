-- Undoes 20261231000300_free_plan_project_limit.sql: back to the milestone-2 sanity cap of 100 projects per learner.
-- Nobody's projects are deleted; learners who have more than 3 simply keep them.
drop trigger if exists projects_cap_restore on public.projects;
create or replace function public.vp_projects_cap()
returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.projects p where p.owner_id = new.owner_id and p.deleted_at is null) >= public.vp_project_limit(new.owner_id) then
    raise exception 'project_limit' using errcode = 'P0001', hint = 'Delete a project or upgrade your plan.';
  end if;
  return new;
end $$;
create or replace function public.vp_project_limit(p_user uuid)
returns int language sql immutable set search_path = '' as $$ select 100 $$;
