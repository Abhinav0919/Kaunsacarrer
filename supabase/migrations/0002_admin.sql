-- Admin panel support. Run after 0001_init.sql (and seed.sql).

-- Callback requests can be marked as handled by staff
alter table public.callback_requests add column if not exists handled boolean not null default false;

-- Counsellor notes on a booking (visible to staff only; the student sees progress, not notes)
alter table public.bookings add column if not exists staff_note text;

-- Is the signed-in user staff (admin or counsellor)?
create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','counsellor'));
$$;

-- Students can't promote themselves. Admins, the server (service role) and the SQL editor can.
create or replace function public.guard_role_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only admins can change roles';
  end if;
  return new;
end $$;
