# KaunsaCareer

KaunsaCareer helps Indian students find colleges that fit their JEE Main rank, using official JoSAA and UPTAC 2026 closing ranks. It also has a college finder, an exam guide, counselling plans, student groups and a jobs board.

**Live site:** https://kaunsacarrer.vercel.app

![Home page with the rank predictor](docs/screenshots/home.png)

## Features

- **College predictor:** enter a rank and see which branches are safe, likely or a reach in JoSAA (NITs, IIITs, GFTIs) and UPTAC (AKTU and other Uttar Pradesh colleges).
- **College finder:** search, filter and compare up to three colleges, including MBA and PGDM.
- **Degrees and exams:** what each degree leads to, and when each entrance exam usually happens.
- **Counselling plans:** JoSAA, CSAB, AKTU / UPTAC and NEET UG, paid through Razorpay.
- **Student groups, jobs and news:** group posts, internships and fresher jobs, and admission updates.
- **Admin panel:** bookings, call-back requests, prices, jobs, news and team roles.

| | |
|---|---|
| ![Counselling journey](docs/screenshots/counselling-journey.png) | ![College types](docs/screenshots/college-types.png) |
| ![Predictor results](docs/screenshots/predictor.png) | ![Student groups](docs/screenshots/student-groups.png) |

## Tech stack

- Next.js 16, React 19 and TypeScript
- Tailwind CSS
- Supabase (PostgreSQL, phone login, row-level security)
- Razorpay for payments
- Hosted on Vercel

## Run it locally

You need Node.js 20.9 or newer and a Supabase project.

```bash
git clone https://github.com/Abhinav0919/Kaunsacarrer.git
cd Kaunsacarrer
npm install
```

Create `.env.local` in the project folder:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_WHATSAPP_NUMBER=
NEXT_PUBLIC_SUPPORT_EMAIL=
```

Only names that start with `NEXT_PUBLIC_` reach the browser. Never add that prefix to a secret key, and never commit `.env.local`.

In the Supabase SQL editor, run the files in `supabase/migrations` in number order, then `supabase/seed.sql`, `supabase/seed-cutoffs-2025.sql`, `supabase/seed-cutoffs-2026.sql` and `supabase/articles.sql`. Then start the site:

```bash
npm run dev
```

Open http://localhost:3000.

## About the data

Closing ranks are from the official JoSAA 2026 round 5 and UPTAC 2026-27 reports, for 4-year B.Tech courses. HBTU and MMMUT run their own counselling, so theirs are 2025 ranks from public pages. To rebuild the SQL from the reports, run `node scripts/build-cutoffs-2026.mjs`. Cut-offs change every year, so predictions are estimates, not guarantees of admission.

## License

MIT
