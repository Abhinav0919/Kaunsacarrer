-- 0004: UPTAC (AKTU) cut-offs next to JoSAA, private colleges, and fee / exam / placement details.
-- Safe to run on a database that already has 0001–0003 and the seed.

-- Colleges: allow private colleges and universities, and store practical details.
alter table public.colleges drop constraint if exists colleges_type_check;
alter table public.colleges add constraint colleges_type_check
  check (type in ('IIT','NIT','IIIT','GFTI','Medical','Design','Law','Management','State','Private'));
alter table public.colleges add column if not exists fees text;        -- e.g. '₹8.37 L total (2 years)'
alter table public.colleges add column if not exists exams text;       -- e.g. 'CAT, CMAT, XAT, MAT'
alter table public.colleges add column if not exists placement text;   -- e.g. 'Average ₹10.5 LPA (reported)'
alter table public.colleges add column if not exists trending boolean not null default false;

-- Cut-offs: which counselling the rank belongs to, and where the number came from.
alter table public.cutoffs add column if not exists counselling text not null default 'josaa';
alter table public.cutoffs drop constraint if exists cutoffs_counselling_check;
alter table public.cutoffs add constraint cutoffs_counselling_check check (counselling in ('josaa','uptac'));
alter table public.cutoffs add column if not exists source text;

-- The old unique key did not include counselling; replace it.
do $$
declare k text;
begin
  for k in select conname from pg_constraint
           where conrelid = 'public.cutoffs'::regclass and contype = 'u' loop
    execute format('alter table public.cutoffs drop constraint %I', k);
  end loop;
end $$;
alter table public.cutoffs add constraint cutoffs_unique_row
  unique (counselling, college_id, program, quota, seat_type, gender, year, round);

drop index if exists public.cutoffs_lookup;
create index if not exists cutoffs_lookup on public.cutoffs (counselling, year, seat_type, gender, closing_rank);
