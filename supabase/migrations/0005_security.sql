-- 0005: closes gaps that a student could reach by calling the Supabase API directly with the public key.
-- Run once in Supabase → SQL Editor, after 0001–0004. Deploy the matching site code first. Safe to run again.

begin;

-- ---------- Profiles ----------
-- Students may edit only these columns. Before this, a student could change their own `phone` to someone
-- else's number and receive the admin or counsellor role meant for that number.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, class_level, exams, category, home_state) on public.profiles to authenticated;

-- ---------- Bookings ----------
-- Students see their own bookings, but not the private staff_note or the payment id.
revoke all on public.bookings from anon, authenticated;
grant select (id, user_id, plan_id, status, amount_paise, details, progress, created_at, paid_at)
  on public.bookings to authenticated;

-- ---------- Public forms ----------
-- The site saves these from the server, after a rate limit. Nobody can write to the tables directly.
drop policy if exists "submit callback" on public.callback_requests;
drop policy if exists "subscribe" on public.newsletter;
revoke all on public.callback_requests, public.newsletter from anon, authenticated;

-- ---------- Community posts ----------
-- Name and role on a post always come from the profile, so nobody can post as "Admin" or as another student.
create or replace function public.prepare_post()
returns trigger language plpgsql security definer set search_path = public as $$
declare p record;
begin
  if auth.uid() is null then return new; end if;   -- server and SQL editor
  select full_name, class_level into p from public.profiles where id = new.user_id;
  new.author_name := coalesce(nullif(trim(p.full_name), ''), 'Student');
  new.author_role := coalesce(p.class_level, 'Aspirant');
  new.created_at := now();
  if (select count(*) from public.posts where user_id = new.user_id and created_at > now() - interval '10 minutes') >= 5 then
    raise exception 'Too many posts' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists posts_prepare on public.posts;
create trigger posts_prepare before insert on public.posts
  for each row execute function public.prepare_post();

-- ---------- Size limits (existing rows are left alone) ----------
alter table public.profiles drop constraint if exists profiles_sizes;
alter table public.profiles add constraint profiles_sizes check (
  char_length(full_name) <= 80 and char_length(class_level) <= 20 and char_length(category) <= 20
  and char_length(home_state) <= 40 and cardinality(exams) <= 8
) not valid;
alter table public.choices drop constraint if exists choices_sizes;
alter table public.choices add constraint choices_sizes check (char_length(branch) <= 40) not valid;
alter table public.exam_reminders drop constraint if exists reminders_sizes;
alter table public.exam_reminders add constraint reminders_sizes check (char_length(exam_slug) <= 40) not valid;
alter table public.report_checklist drop constraint if exists checklist_sizes;
alter table public.report_checklist add constraint checklist_sizes check (char_length(item) <= 200) not valid;

-- ---------- Rate limits ----------
create table if not exists public.rate_limits (
  key text primary key,
  hits int not null default 1,
  resets_at timestamptz not null
);
alter table public.rate_limits enable row level security;
revoke all on public.rate_limits from anon, authenticated;
grant all on public.rate_limits to service_role;

-- True while `p_key` has been used at most `p_max` times in the current window. Only the server may call it.
create or replace function public.within_rate_limit(p_key text, p_max int, p_seconds int)
returns boolean language plpgsql security definer set search_path = public as $$
declare n int;
begin
  delete from public.rate_limits where resets_at < now() - interval '1 day';
  insert into public.rate_limits as r (key, hits, resets_at) values (p_key, 1, now() + make_interval(secs => p_seconds))
  on conflict (key) do update set
    hits = case when r.resets_at < now() then 1 else r.hits + 1 end,
    resets_at = case when r.resets_at < now() then excluded.resets_at else r.resets_at end
  returning hits into n;
  return n <= p_max;
end $$;
revoke execute on function public.within_rate_limit(text, int, int) from public, anon, authenticated;
grant execute on function public.within_rate_limit(text, int, int) to service_role;

-- New tables are no longer opened to students by default; grant access table by table instead.
alter default privileges in schema public revoke select, insert, update, delete on tables from authenticated;

commit;
