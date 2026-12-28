-- Undoes 20261228000100_full_mode_accounts.sql. DESTRUCTIVE: deletes every learner's saved progress and profile in these tables.
-- It does not touch auth.users, lessons, user_progress or any demo table.
drop trigger if exists vp_on_auth_user_created on auth.users;
drop function if exists public.vp_handle_new_user();
drop table if exists public.xp_events;
drop table if exists public.lesson_progress;
drop table if exists public.user_state;
drop table if exists public.profiles;
drop function if exists public.vp_touch_updated_at();
