-- KaunsaCareer database schema
-- Run in Supabase SQL editor (or `supabase db push`). Safe to run once on a new project.

create extension if not exists "pgcrypto";

-- ---------- Profiles ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'student' check (role in ('student','parent','counsellor','admin')),
  class_level text,                -- 'Class 11' | 'Class 12' | 'Dropper' | 'Parent'
  exams text[] not null default '{}',
  category text,                   -- 'OPEN' | 'OBC-NCL' | 'EWS' | 'SC' | 'ST'
  home_state text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, phone) values (new.id, new.phone)
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- Colleges and cut-offs ----------
create table public.colleges (
  id serial primary key,
  slug text unique not null,
  short_code text not null,
  name text not null,
  type text not null check (type in ('IIT','NIT','IIIT','GFTI','Medical','Design','Law','Management','State')),
  city text,
  state text,
  established int,
  admission text,
  known_for text,
  courses text[] not null default '{}'
);

create table public.cutoffs (
  id bigserial primary key,
  college_id int not null references public.colleges(id) on delete cascade,
  program text not null,                      -- e.g. 'Computer Science and Engineering (4 Years, B.Tech)'
  branch text not null,                       -- short label e.g. 'CSE'
  quota text not null check (quota in ('AI','HS','OS','GO','JK','LA')),
  seat_type text not null,                    -- 'OPEN','EWS','OBC-NCL','SC','ST' (+ PwD variants)
  gender text not null check (gender in ('Gender-Neutral','Female-only')),
  year int not null,
  round int not null,
  opening_rank int,
  closing_rank int not null,
  is_sample boolean not null default false,   -- true only for the demo seed; real JoSAA imports set false
  unique (college_id, program, quota, seat_type, gender, year, round)
);
create index cutoffs_lookup on public.cutoffs (year, round, seat_type, gender, closing_rank);

-- ---------- Counselling ----------
create table public.counselling_plans (
  id text primary key,                        -- 'josaa' | 'csab' | 'aktu' | 'neet'
  name text not null,
  description text not null,
  price_paise int,                            -- null = price not set yet (checkout disabled)
  gst_percent numeric(5,2) not null default 18,
  includes text[] not null default '{}',
  steps jsonb not null default '[]',
  sort int not null default 0,
  active boolean not null default true
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id text not null references public.counselling_plans(id),
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded')),
  amount_paise int not null,
  razorpay_order_id text unique,
  razorpay_payment_id text,
  details jsonb not null default '{}',
  progress int not null default 0,            -- index into the plan's steps, updated by counsellors
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

-- ---------- Student lists ----------
create table public.choices (
  user_id uuid not null references auth.users(id) on delete cascade,
  college_id int not null references public.colleges(id) on delete cascade,
  branch text not null default '',
  position int not null default 0,
  created_at timestamptz not null default now(),
  primary key (user_id, college_id, branch)
);

create table public.exam_reminders (
  user_id uuid not null references auth.users(id) on delete cascade,
  exam_slug text not null,
  primary key (user_id, exam_slug)
);

create table public.report_checklist (
  user_id uuid not null references auth.users(id) on delete cascade,
  item text not null,
  primary key (user_id, item)
);

-- ---------- Community ----------
create table public.communities (
  id serial primary key,
  slug text unique not null,
  name text not null,
  description text not null,
  topic text not null,
  color text not null default '#2b59ff'
);

create table public.community_members (
  community_id int not null references public.communities(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

create table public.posts (
  id bigserial primary key,
  community_id int not null references public.communities(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  author_role text not null default 'Aspirant',
  is_senior boolean not null default false,   -- set by admins after verifying the student
  body text not null check (char_length(body) between 3 and 2000),
  created_at timestamptz not null default now()
);

create table public.post_votes (
  post_id bigint not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  primary key (post_id, user_id)
);

create view public.post_feed with (security_invoker = true) as
  select p.*, (select count(*) from public.post_votes v where v.post_id = p.id)::int as votes
  from public.posts p;

-- ---------- Jobs ----------
create table public.jobs (
  id serial primary key,
  title text not null,
  company text not null,
  location text not null,
  type text not null check (type in ('Internship','Part-time','Full-time')),
  remote boolean not null default false,
  pay text,
  duration text,
  tasks text[] not null default '{}',
  skills text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.job_applications (
  job_id int not null references public.jobs(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'applied' check (status in ('applied','shortlisted','rejected','hired')),
  created_at timestamptz not null default now(),
  primary key (job_id, user_id)
);

-- ---------- News and help ----------
create table public.articles (
  id serial primary key,
  slug text unique not null,
  tag text not null,
  title text not null,
  summary text not null,
  body text not null default '',
  read_mins int not null default 4,
  published boolean not null default false,
  published_at timestamptz default now()
);

create table public.callback_requests (
  id bigserial primary key,
  name text not null,
  phone text not null,
  topic text,
  created_at timestamptz not null default now()
);

create table public.newsletter (
  email text primary key,
  created_at timestamptz not null default now()
);

-- ---------- Row-level security ----------
alter table public.profiles enable row level security;
alter table public.colleges enable row level security;
alter table public.cutoffs enable row level security;
alter table public.counselling_plans enable row level security;
alter table public.bookings enable row level security;
alter table public.choices enable row level security;
alter table public.exam_reminders enable row level security;
alter table public.report_checklist enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.posts enable row level security;
alter table public.post_votes enable row level security;
alter table public.jobs enable row level security;
alter table public.job_applications enable row level security;
alter table public.articles enable row level security;
alter table public.callback_requests enable row level security;
alter table public.newsletter enable row level security;

-- Public catalogue data: everyone reads, admins write
create policy "read colleges" on public.colleges for select using (true);
create policy "admin colleges" on public.colleges for all using (public.is_admin()) with check (public.is_admin());
create policy "read cutoffs" on public.cutoffs for select using (true);
create policy "admin cutoffs" on public.cutoffs for all using (public.is_admin()) with check (public.is_admin());
create policy "read plans" on public.counselling_plans for select using (active or public.is_admin());
create policy "admin plans" on public.counselling_plans for all using (public.is_admin()) with check (public.is_admin());
create policy "read communities" on public.communities for select using (true);
create policy "admin communities" on public.communities for all using (public.is_admin()) with check (public.is_admin());
create policy "read jobs" on public.jobs for select using (active or public.is_admin());
create policy "admin jobs" on public.jobs for all using (public.is_admin()) with check (public.is_admin());
create policy "read articles" on public.articles for select using (published or public.is_admin());
create policy "admin articles" on public.articles for all using (public.is_admin()) with check (public.is_admin());

-- Profiles: own row only (admins see all)
create policy "own profile read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "own profile update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

-- Students can't promote themselves. Admins, the server (service role) and the SQL editor can.
create or replace function public.guard_role_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only admins can change roles';
  end if;
  return new;
end $$;
create trigger profiles_guard_role before update on public.profiles
  for each row execute function public.guard_role_change();

-- Bookings: students read their own; inserts and payment updates happen on the server with the service key
create policy "own bookings" on public.bookings for select using (user_id = auth.uid() or public.is_admin());
create policy "admin bookings" on public.bookings for update using (public.is_admin()) with check (public.is_admin());

-- Personal lists
create policy "own choices" on public.choices for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own reminders" on public.exam_reminders for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own checklist" on public.report_checklist for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own memberships" on public.community_members for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own applications read" on public.job_applications for select using (user_id = auth.uid() or public.is_admin());
create policy "own applications insert" on public.job_applications for insert with check (user_id = auth.uid() and status = 'applied');
create policy "admin applications" on public.job_applications for update using (public.is_admin()) with check (public.is_admin());

-- Community posts: anyone reads; signed-in members post as themselves
create policy "read posts" on public.posts for select using (true);
create policy "members post" on public.posts for insert with check (
  user_id = auth.uid() and is_senior = false and
  exists (select 1 from public.community_members m where m.community_id = posts.community_id and m.user_id = auth.uid())
);
create policy "delete own posts" on public.posts for delete using (user_id = auth.uid() or public.is_admin());
create policy "admin posts" on public.posts for update using (public.is_admin()) with check (public.is_admin());
create policy "read votes" on public.post_votes for select using (true);
create policy "own votes" on public.post_votes for insert with check (user_id = auth.uid());
create policy "remove own votes" on public.post_votes for delete using (user_id = auth.uid());

-- Help forms: anyone can submit, only admins read
create policy "submit callback" on public.callback_requests for insert with check (true);
create policy "admin callbacks" on public.callback_requests for select using (public.is_admin());
create policy "subscribe" on public.newsletter for insert with check (true);
create policy "admin newsletter" on public.newsletter for select using (public.is_admin());
