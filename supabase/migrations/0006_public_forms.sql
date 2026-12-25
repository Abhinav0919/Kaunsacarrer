-- 0006: the call-back and newsletter forms work without the secret key on the server.
-- Visitors still cannot touch the tables. These two functions check the input, apply limits and save one row.
-- Run once in Supabase → SQL Editor, after 0005. Safe to run again.

begin;

create or replace function public.submit_callback(p_name text, p_phone text, p_topic text default null)
returns text language plpgsql security definer set search_path = public as $$
begin
  if p_name is null or char_length(trim(p_name)) not between 2 and 80 or p_phone is null or p_phone !~ '^[0-9]{10}$' then return 'invalid'; end if;
  -- Three requests a day for one number, and a ceiling for the whole site against bots.
  if not public.within_rate_limit('callback:' || p_phone, 3, 86400) or not public.within_rate_limit('callback:all', 100, 3600) then return 'limited'; end if;
  insert into public.callback_requests (name, phone, topic) values (trim(p_name), p_phone, nullif(left(p_topic, 80), ''));
  return 'ok';
end $$;

create or replace function public.subscribe_newsletter(p_email text)
returns text language plpgsql security definer set search_path = public as $$
begin
  if p_email is null or char_length(p_email) > 254 or p_email !~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then return 'invalid'; end if;
  if not public.within_rate_limit('newsletter:all', 200, 3600) then return 'limited'; end if;
  insert into public.newsletter (email) values (lower(p_email)) on conflict do nothing;
  return 'ok';
end $$;

revoke execute on function public.submit_callback(text, text, text), public.subscribe_newsletter(text) from public;
grant execute on function public.submit_callback(text, text, text), public.subscribe_newsletter(text) to anon, authenticated;

commit;

notify pgrst, 'reload schema';
