# KaunsaCareer

Career guidance site for Indian students: trending degrees, colleges and courses, a JEE Main college predictor, paid JoSAA / CSAB / AKTU / NEET counselling, communities and a jobs board.

**Stack:** Next.js 14 (App Router, TypeScript, Tailwind) · Supabase (Postgres, phone OTP login, row-level security) · Razorpay (payments) · Vercel (hosting).

---

## 1. Run it on your computer

You need Node.js 20.9 or newer (check with `node -v`). The app runs on Next.js 16 and React 19. Login protection for /dashboard and /admin lives in `src/proxy.ts` (Next 16's new name for middleware). Run `npm run lint` to check the code.

```bash
npm install
cp .env.example .env.local   # then fill in the values (steps 2 and 3)
npm run dev                  # open http://localhost:3000
```

### Optional: a full local copy with Docker

If you have Docker, you can run the whole database and login on your computer:

```bash
npx supabase start -x studio,imgproxy,storage-api,edge-runtime,logflare,vector,realtime,mailpit,postgres-meta,supavisor
```

It applies the schema and sample data automatically and prints local keys for `.env.local`.
Log in with test numbers **98765 43210**, **98765 00001** or **98765 00002** and code **123456** (local only, set in `supabase/config.toml`).

## 2. Set up Supabase (database + login)

1. Create a free project at supabase.com. Choose the **Mumbai (ap-south-1)** region for faster loading in India.
2. **SQL Editor → New query**: paste and run `supabase/migrations/0001_init.sql`, then `supabase/migrations/0002_admin.sql`, then `supabase/migrations/0003_grants.sql`, then `supabase/migrations/0004_counselling_and_college_details.sql`, then `supabase/seed.sql`, then `supabase/seed-cutoffs-2025.sql`.
   **Already set up before?** Run `supabase/set-prices.sql` to set the counselling prices. For the 2025 cut-offs run `0004_counselling_and_college_details.sql`, then `seed-cutoffs-2025.sql`. Both are safe to run again.
   (Newer Supabase projects don't give the website access to tables automatically; `0003_grants.sql` does that. Without it you'll see "permission denied for table …".)
3. **Project Settings → API Keys**: copy the Project URL, the **publishable** key (`sb_publishable_…`) and the **secret** key (`sb_secret_…`) into `.env.local` (see the comments there). Older projects may show legacy `anon` / `service_role` keys instead; those work too.
   Never put the secret key anywhere public; it bypasses all security rules.
4. **Authentication → Providers → Phone**: turn it on and connect an SMS provider.
   - Built-in options include Twilio, MessageBird, Textlocal and Vonage.
   - To use an Indian provider such as MSG91, use **Authentication → Hooks → Send SMS hook**.
   - Indian SMS needs a **DLT-registered sender ID and template** with your provider. Do this early: approval can take a few days.
   - While you wait, add test numbers with fixed codes under the Phone provider settings.
5. **Authentication → URL Configuration**: set Site URL to your live domain once deployed.

**Make yourself an admin:** after logging in once, run in the SQL editor:

```sql
update profiles set role = 'admin' where phone = '91XXXXXXXXXX';
```

Then open **/admin** on the site (an **Admin panel** button also appears in the sidebar). From there:

| Section | What you do | Who |
|---|---|---|
| Bookings | See paid, pending, failed and refunded bookings; move each student through their counselling steps (they see it on their dashboard); private staff notes; WhatsApp the student; record refunds | Admins, counsellors |
| Call-backs | Requests from the Help page; call and mark done | Admins, counsellors |
| Community | Give verified seniors their badge; delete posts | Admins, counsellors |
| Prices | Set each plan's price and GST, or hide a plan | Admins |
| Jobs | Post jobs, hide them, move applicants to shortlisted / rejected / hired | Admins |
| News | Write and publish updates (they show on /news and the home page bar) | Admins |
| Team | Make someone a counsellor or admin by mobile number (they log in once first) | Admins |

Colleges and cut-offs are still edited in the Supabase Table Editor or with the JoSAA importer.

## 3. Set your counselling prices

Easiest: **/admin → Prices**. Set GST to 0 if you are not GST-registered. Booking stays disabled until a plan has a price.

Or with SQL. Prices are in **paise** (₹1 = 100 paise), before GST:

```sql
update counselling_plans set price_paise = 299900 where id = 'josaa';  -- ₹2,999
update counselling_plans set price_paise = 199900 where id = 'csab';
update counselling_plans set price_paise = 149900 where id = 'aktu';
update counselling_plans set price_paise = 499900 where id = 'neet';
update counselling_plans set gst_percent = 18;                          -- change if your GST rate differs
```

## 4. Set up Razorpay (payments)

1. Create an account at razorpay.com. Start in **Test mode**.
2. **Settings → API Keys**: generate keys → `NEXT_PUBLIC_RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`.
3. **Settings → Webhooks → Add**: URL `https://YOUR-DOMAIN/api/payments/webhook`, events `payment.captured` and `payment.failed`, and a secret → `RAZORPAY_WEBHOOK_SECRET`.
4. Test a booking with Razorpay's test cards or test UPI. Switch to Live keys after KYC is approved.

How payment works: the server creates the order using the price from the database (never from the browser), the student pays in Razorpay Checkout, the server checks the signature, and the webhook confirms it again even if the student closes the tab.

## 5. Cut-offs: what is loaded, and how to update them

`supabase/seed-cutoffs-2025.sql` loads real 2025 closing ranks and adds 70 colleges (all 31 NITs, IIITs, GFTIs, UP government and private colleges, private and state universities, and MBA/PGDM schools in Noida and Greater Noida):

| Counselling | What | Source |
|---|---|---|
| JoSAA | Round 6 (final) closing ranks, 2025. Every branch and category for 20 major NITs/IIITs/IIEST; CSE for every other NIT, IIIT and main GFTI | Official JoSAA opening and closing rank report |
| UPTAC | 2025 closing ranks from the last round reported for 12 UP colleges (IET Lucknow, HBTU, MMMUT, KNIT, BIET, JSS, KIET, AKGEC, ABES, GL Bajaj, Galgotias, GNIOT) | Public pages that copy the official UPTAC OR-CR. Less complete: mostly General category, and rounds differ by college |

The predictor has a **JoSAA / UPTAC** switch and always uses the **latest year** it finds for that counselling.

**To load newer official data (e.g. JoSAA 2026):**
1. Download the round-wise Opening and Closing Ranks from josaa.nic.in (or uptac.samarth.edu.in).
2. Save as CSV with columns: `Institute, Academic Program Name, Quota, Seat Type, Gender, Opening Rank, Closing Rank`.
3. Add any missing institutes to the `colleges` table (or add a name alias in `scripts/import-josaa.mjs`).
4. Run `npm run import:josaa -- path/to/round5.csv 2026 5` for JoSAA, or add `uptac` at the end for UPTAC (quota `HS` for UP home state, `AI` for all India).

**To fix or add 2025 numbers:** edit the files in `supabase/data/`, run `node scripts/build-cutoffs-sql.mjs`, then run the new `supabase/seed-cutoffs-2025.sql` again.

## 6. Deploy to Vercel

1. Push this folder to a new GitHub repository:
   ```bash
   git init && git add . && git commit -m "KaunsaCareer first version"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/kaunsacareer.git
   git push -u origin main
   ```
2. On vercel.com: **Add New → Project → Import** the repository. Framework: Next.js (auto-detected).
3. Add every variable from `.env.example` under **Environment Variables**. Set `NEXT_PUBLIC_SITE_URL` to your domain.
4. Deploy. Then **Settings → Domains**: add your domain (for example kaunsacareer.in) and follow the DNS steps.
5. Update the Razorpay webhook URL and Supabase Site URL to the live domain.

## Before launch checklist

- [ ] Latest JoSAA and UPTAC cut-offs loaded (2025 is included; import 2026 when you have the official files)
- [ ] MBA/PGDM fees checked with each college (they change every year)
- [ ] Counselling prices set; refund policy written in `src/data/content.ts` (FAQ) and a Terms page
- [ ] SMS provider DLT approved and OTP works on a real phone
- [ ] Razorpay Live keys and webhook on the live domain
- [ ] Sample jobs deleted (`delete from jobs where company like '%(sample)%';`) and real ones added
- [ ] WhatsApp number and support email set in env vars
- [ ] About page mission and team filled in (`src/app/about/page.tsx`)
- [ ] Privacy policy and terms pages added (required by Razorpay)

## Project map

```
src/app/              pages (one folder per page) and API routes
  page.tsx            home
  predictor/          college predictor (uses /api/predict)
  colleges/           search, save and compare colleges
  counselling/[plan]/ plan details + Razorpay checkout
  community/          groups, posts, votes
  jobs/               job board + apply
  degrees/ exams/ news/ about/ help/
  login/              phone OTP + profile
  dashboard/          choice list, counselling tracker, checklist
  actions.ts          all server actions (save, join, post, apply…)
  api/payments/       order, verify, webhook
src/components/       sidebar, illustrations, shared forms
src/data/content.ts   degrees, exams, FAQs (edit here)
src/lib/              Supabase clients, predictor logic, Razorpay helpers
supabase/             database schema, security rules and starter data
scripts/              JoSAA CSV importer
```
