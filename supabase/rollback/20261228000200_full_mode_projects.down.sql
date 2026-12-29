-- Undoes 20261228000200_full_mode_projects.sql. THIS DELETES EVERY SAVED PROJECT AND ITS HISTORY. Milestone 1 tables are untouched.
drop function if exists public.vp_get_shared_project(text);
drop function if exists public.vp_save_version(uuid, int, text, text);
drop function if exists public.vp_create_project(text, text, text, text, text, text, jsonb, jsonb, timestamptz);
drop table if exists public.project_versions;
drop table if exists public.projects;
drop function if exists public.vp_projects_cap();
drop function if exists public.vp_project_limit(uuid);
