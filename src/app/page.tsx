import Link from "next/link";
import { HomeHero } from "@/components/HomeHero";
import { CallArt, TypeArt } from "@/components/art";
import { LectureHall } from "@/components/LectureHall";
import { Journey } from "@/components/Journey";
import { CountUp } from "@/components/Motion";
import { NewsletterForm } from "@/components/forms";
import { createClient } from "@/lib/supabase/server";
import { inr } from "@/lib/format";

const EXAMS_STRIP = ["JoSAA", "CSAB", "AKTU / UPTAC", "NEET UG", "JEE Advanced", "CUET", "UCEED", "CLAT"];

export default async function Home() {
  const supabase = await createClient();
  const [{ data: plans }, { data: colleges }, { data: jobs }, { data: articles }] = await Promise.all([
    supabase.from("counselling_plans").select("id, name, description, price_paise").order("sort"),
    supabase.from("colleges").select("type, short_code, name, city, admission, slug, fees, exams, courses, trending"),
    supabase.from("jobs").select("id, title, company, location, type").order("created_at", { ascending: false }).limit(3),
    supabase.from("articles").select("slug, title").eq("published", true).order("published_at", { ascending: false }).limit(1),
  ]);
  const count = (t: string) => colleges?.filter((c) => c.type === t).length ?? 0;
  const trending = (colleges ?? []).filter((c) => c.trending && (c.courses as string[]).some((x) => x === "MBA" || x === "PGDM"))
    .sort((a, b) => (a.slug.startsWith("gims") ? -1 : b.slug.startsWith("gims") ? 1 : a.slug.startsWith("gniot") ? -1 : b.slug.startsWith("gniot") ? 1 : a.name.localeCompare(b.name)));
  const popular = (colleges ?? []).filter((c) => ["iit-bombay", "iit-delhi", "iit-kharagpur", "nit-trichy", "mnnit-allahabad", "aiims-delhi"].includes(c.slug));

  return (
    <>
      {articles?.[0] && (
        <div className="bg-ink text-white px-4 sm:px-10 py-2 text-sm">
          <div className="max-w-[1240px] mx-auto flex items-center gap-3">
            <span className="flex-none bg-coral px-2.5 py-0.5 rounded-full font-bold text-[13px]">Latest</span>
            <Link href="/news" className="truncate">{articles[0].title}</Link>
          </div>
        </div>
      )}

      <HomeHero />

      <div className="mt-12 overflow-hidden bg-ink text-white py-4" aria-label="Exams and counselling we cover">
        {/* Four copies: two fill the widest screen, two make the loop seamless. */}
        <div className="a-marquee flex w-max whitespace-nowrap font-display font-extrabold text-xl">
          {[0, 1, 2, 3].flatMap((copy) => EXAMS_STRIP.map((e) => (
            <span key={copy + e} aria-hidden={copy > 0} className="flex items-center gap-11 pr-11">{e}<span className="h-2.5 w-2.5 rotate-45 bg-brand" aria-hidden /></span>
          )))}
        </div>
      </div>

      <section className="px-4 sm:px-10 py-14 sm:py-24">
        <div className="max-w-[1240px] mx-auto flex flex-wrap items-center gap-10">
          <div data-anim="chat" className="relative flex-[1_1_380px] rounded-[28px] bg-sky-tint p-6">
            <CallArt />
            <div className="msg msg-1 absolute top-4 right-2 max-w-[220px] rounded-[16px_16px_4px_16px] bg-white px-3.5 py-2.5 text-sm shadow-lift">Should I freeze or float after round 2?</div>
            <div className="msg-typing absolute bottom-[22%] left-2 flex gap-1.5 rounded-[16px_16px_16px_4px] bg-ink px-4 py-4" aria-hidden="true"><i /><i /><i /></div>
            <div className="msg msg-2 absolute bottom-[22%] left-2 max-w-[240px] rounded-[16px_16px_16px_4px] bg-ink text-white px-3.5 py-2.5 text-sm shadow-lift">Float. A better branch is likely to open next round.</div>
            <p className="text-[13px] text-muted mt-2">Example conversation.</p>
          </div>
          <div className="flex-[1_1_460px] flex flex-col gap-5">
            <h2 data-anim="wipe" className="text-[clamp(30px,3.6vw,46px)] font-extrabold">A counsellor with you, from choice list to reporting day</h2>
            {["A choice list built for your rank, category and home state", "Round-by-round help: when to freeze, float or slide", "Documents, fees and reporting checklist until you join"].map((t, i) => (
              <p key={t} data-anim="tick" style={{ "--i": i } as React.CSSProperties} className="flex gap-3 text-[17px]">
                <span className="tick grid place-items-center flex-none w-7 h-7 rounded-full bg-mint text-safe-ink"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength="1" d="M3 8.5l3.4 3.4L13 5" /></svg></span>{t}
              </p>
            ))}
            <div className="mt-2 border-t-2 border-ink">
              {plans?.map((p) => (
                <Link key={p.id} href={`/counselling/${p.id}`} className="row flex items-center justify-between gap-5 py-3.5">
                  <span><b className="block font-display text-xl">{p.name}</b><span className="text-sm">{p.description.split(".")[0]}</span></span>
                  <span className="flex-none font-display text-[26px] font-extrabold">{p.price_paise ? inr(p.price_paise) : "Price soon"}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Journey />

      <section className="px-4 sm:px-10 pt-14 sm:pt-24">
        <div className="max-w-[1240px] mx-auto">
          <div className="flex flex-wrap justify-between items-end gap-3 mb-6">
            <h2 data-anim="wipe" className="text-[clamp(30px,3.6vw,46px)] font-extrabold">Popular colleges</h2>
            <Link href="/colleges" className="font-bold underline underline-offset-4">See all colleges</Link>
          </div>
          <div className="border-t-2 border-ink lg:grid lg:grid-cols-2 lg:gap-x-14">
            {popular.map((c, i) => (
              <Link key={c.slug} data-anim="slide" style={{ "--i": i } as React.CSSProperties} href={`/colleges?q=${encodeURIComponent(c.name)}`} className="row flex flex-wrap items-baseline justify-between gap-x-6 py-5">
                <b className="font-display text-[clamp(24px,2.4vw,32px)] leading-tight">{c.name}</b>
                <span className="text-[15px]">{c.city}, {c.admission.replace(" → ", " then ")}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-10 py-14 sm:py-24">
        <div className="max-w-[1240px] mx-auto">
          <h2 data-anim="wipe" className="text-[clamp(30px,3.6vw,46px)] font-extrabold mb-2.5">Which kind of college are you aiming for?</h2>
          <p className="text-[17px] text-muted mb-7">Counts are colleges listed on KaunsaCareer.</p>
          <div className="bento">
            {[["NIT", "NITs", "Admission through JEE Main, JoSAA and CSAB."], ["IIIT", "IIITs", "Computing-focused institutes through JoSAA."], ["State", "State colleges and universities", "AKTU / UPTAC, JAC Delhi and other state counselling."], ["Private", "Private colleges and universities", "AKTU colleges through UPTAC, and universities with their own admission."], ["Management", "MBA and PGDM", "Admission through CAT, MAT, CMAT, XAT or CUET PG."], ["IIT", "IITs", "Admission through JEE Advanced and JoSAA."]].map(([t, n, d], i) => (
              <Link key={t} data-anim="build" style={{ "--i": i % 3 } as React.CSSProperties} href={`/colleges?type=${t}`} className={`type-card tile tile-${t}`}>
                <div className="tile-text"><span className="tile-count"><CountUp value={count(t)} onView /></span><h3 className="text-2xl font-extrabold">{n}</h3><p className="mt-1.5 max-w-[34ch] text-[15px]">{d}</p></div>
                <TypeArt type={t} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {trending.length > 0 && (
        <section aria-labelledby="trending-h" className="bg-ink text-white px-4 sm:px-10 py-14 sm:py-24">
          <div className="max-w-[1240px] mx-auto grid gap-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="grid gap-1.5">
                <h2 id="trending-h" data-anim="wipe" className="text-[clamp(30px,3.6vw,46px)] font-extrabold">MBA &amp; PGDM in Noida and Greater Noida</h2>
                <p className="max-w-[62ch] text-[17px] text-mist">Admissions are open. These are two-year programmes through CAT, MAT, CMAT, XAT or CUET PG.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/colleges?type=Management" className="btn-sun">All MBA / PGDM colleges</Link>
                <Link href="/help" className="btn border-2 border-white">Talk to a counsellor</Link>
              </div>
            </div>
            <ul className="flex gap-3 overflow-x-auto snap-x pb-1" aria-label="Trending MBA and PGDM colleges">
              {trending.map((c, i) => (
                <li key={c.slug} data-anim="deal" style={{ "--i": Math.min(i, 5) } as React.CSSProperties} className="snap-start flex-none w-[260px]">
                  <Link href={`/colleges?q=${encodeURIComponent(c.short_code)}&type=All`} className="lift h-full grid gap-2 content-start rounded-2xl bg-white text-ink p-4">
                    <span className="flex items-center gap-2.5">
                      <span className="grid place-items-center flex-none min-w-11 h-11 px-1.5 rounded-[12px] bg-ink text-white font-display font-extrabold text-[11px]">{c.short_code}</span>
                      <b className="leading-tight text-[15px]">{c.name}</b>
                    </span>
                    <span className="text-[13px] text-muted">{c.city}, {(c.courses as string[]).filter((x) => x === "MBA" || x === "PGDM").join(" / ")}</span>
                    {c.fees && <span className="text-sm"><span className="text-muted">Fees </span><b>{c.fees}</b></span>}
                    {c.exams && <span className="text-sm"><span className="text-muted">Exams </span>{c.exams}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="bg-brand text-white px-4 sm:px-10 py-14 sm:py-20">
        <div className="max-w-[1240px] mx-auto grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div className="grid gap-5 content-start">
            <h2 data-anim="wipe" className="text-[clamp(34px,4.6vw,60px)] font-extrabold">There’s a seat for you in the student groups</h2>
            <p className="text-lg max-w-[44ch]">Join a group, ask seniors, and get through every counselling round together.</p>
            <Link href="/community" className="btn bg-white text-ink justify-self-start hover:bg-sky">Explore communities</Link>
          </div>
          <LectureHall />
        </div>
      </section>

      <section className="px-4 sm:px-10 py-14 sm:py-24">
        <div className={`max-w-[1240px] mx-auto grid gap-14 ${jobs?.length ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : ""}`}>
          {!!jobs?.length && <div>
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
              <h2 data-anim="wipe" className="text-[clamp(26px,3vw,38px)] font-extrabold">Latest jobs and internships</h2>
              <Link href="/jobs" className="font-bold underline underline-offset-4">Browse all jobs</Link>
            </div>
            <div className="border-t-2 border-ink">
              {jobs?.map((j, i) => (
                <Link key={j.id} data-anim="slide" style={{ "--i": i } as React.CSSProperties} href={`/jobs?job=${j.id}`} className="row flex items-center justify-between gap-4 py-4">
                  <span><b className="block font-display text-xl">{j.title}</b><span className="text-[15px]">{j.company}, {j.location}</span></span>
                  <span className="flex-none font-bold text-[15px]">{j.type}</span>
                </Link>
              ))}
            </div>
          </div>}
          <div className="rounded-[28px] bg-sky p-7 sm:p-9 grid gap-4 content-center">
            <h2 data-anim="wipe" className="text-[clamp(26px,3vw,38px)] font-extrabold">Round dates and cut-offs by email</h2>
            <p className="text-[17px] text-slate">We write when a counselling round, cut-off or date changes.</p>
            <NewsletterForm />
          </div>
        </div>
      </section>

      <footer className="bg-ink text-white px-4 sm:px-10 py-12 sm:py-16">
        <div className="max-w-[1240px] mx-auto flex flex-wrap gap-8">
          <div className="flex-[2_1_280px] grid gap-2.5 content-start">
            <p className="font-display font-extrabold text-2xl">Kaunsa<span className="text-brandlight">Career</span></p>
            <p className="max-w-[340px] text-mist">Career guidance, college prediction and counselling for Indian students.</p>
          </div>
          {[["Tools", [["College predictor", "/predictor"], ["Colleges", "/colleges"], ["Degrees", "/degrees"], ["Exams", "/exams"]]],
            ["Counselling", [["JoSAA", "/counselling/josaa"], ["CSAB", "/counselling/csab"], ["AKTU / UPTAC", "/counselling/aktu"], ["NEET UG", "/counselling/neet"]]],
            ["Support", [["Help", "/help"], ["About", "/about"], ["News", "/news"], ["Jobs board", "/jobs"], ["Terms", "/terms"], ["Privacy", "/privacy"]]]].map(([t, links]) => (
            <div key={t as string} className="flex-[1_1_150px] flex flex-col gap-1.5">
              <h3 className="text-lg font-bold">{t as string}</h3>
              {(links as string[][]).map(([n, h]) => <Link key={h} href={h} className="text-haze hover:text-white">{n}</Link>)}
            </div>
          ))}
          <p className="basis-full text-[13px] text-mist">© {new Date().getFullYear()} KaunsaCareer. Predictions are estimates, not guarantees of admission.</p>
        </div>
      </footer>
    </>
  );
}
