-- Table permissions for the website. Run after 0001_init.sql and 0002_admin.sql.
--
-- Newer Supabase projects no longer grant table access to the API roles automatically.
-- These grants let the site reach the tables at all; the row-level security policies in
-- 0001_init.sql still decide exactly which rows each visitor or student can read or change.

grant usage on schema public to anon, authenticated, service_role;

-- Server code (bookings, payments, admin panel) uses the secret key
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- Visitors who are not logged in: read public pages, send call-back and newsletter forms
grant select on public.colleges, public.cutoffs, public.counselling_plans, public.communities,
  public.jobs, public.articles, public.posts, public.post_votes, public.post_feed to anon;
grant insert on public.callback_requests, public.newsletter to anon;

-- Logged-in students (RLS limits them to their own rows; admins are checked by is_admin())
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;

-- Tables added later get the same access
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated, service_role;
