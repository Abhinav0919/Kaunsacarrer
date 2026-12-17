import Link from "next/link";
import { HomeHero } from "@/components/HomeHero";
import { CallArt, TypeArt } from "@/components/art";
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

      {trending.length > 0 && (
        <section aria-labelledby="trending-h" className="px-4 sm:px-10 pt-6 sm:pt-8">
          <div className="max-w-[1240px] mx-auto rounded-[28px] bg-butter border-[1.5px] border-line p-5 sm:p-7 grid gap-4 a-up">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="grid gap-1.5">
                <span className="justify-self-start inline-flex items-center gap-2 rounded-full bg-ink text-white px-3 py-1 text-[13px] font-bold">
                  <span className="a-pulse w-2 h-2 rounded-full bg-brandlight" aria-hidden />Trending courses · Admissions open
                </span>
                <h2 id="trending-h" className="text-[clamp(24px,2.8vw,34px)] font-extrabold">MBA &amp; PGDM in Noida and Greater Noida</h2>
                <p className="text-[15px] text-muted">Two-year management programmes through CAT, MAT, CMAT, XAT or CUET PG. Compare fees and exams, then get help with applications.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/colleges?type=Management" className="btn-dark min-h-[44px]">All MBA / PGDM colleges</Link>
                <Link href="/help" className="min-h-[44px] inline-flex items-center px-4 rounded-xl border-2 border-ink font-bold">Talk to a counsellor</Link>
              </div>
            </div>
            <ul className="flex gap-3 overflow-x-auto snap-x pb-1 -mx-1 px-1" aria-label="Trending MBA and PGDM colleges">
              {trending.map((c) => (
                <li key={c.slug} className="snap-start flex-none w-[260px]">
                  <Link href={`/colleges?q=${encodeURIComponent(c.short_code)}&type=All`} className="lift h-full grid gap-2 content-start rounded-2xl bg-white p-4">
                    <span className="flex items-center gap-2.5">
                      <span className="grid place-items-center flex-none min-w-11 h-11 px-1.5 rounded-[12px] bg-ink text-white font-display font-extrabold text-[11px]">{c.short_code}</span>
                      <b className="leading-tight text-[15px]">{c.name}</b>
                    </span>
                    <span className="text-[13px] text-muted">{c.city} · {(c.courses as string[]).filter((x) => x === "MBA" || x === "PGDM").join(" / ")}</span>
                    {c.fees && <span className="text-sm"><span className="text-muted">Fees </span><b>{c.fees}</b></span>}
                    {c.exams && <span className="text-sm"><span className="text-muted">Exams </span>{c.exams}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <HomeHero />

      <div className="mt-12 overflow-hidden bg-ink text-white py-4" aria-label="Exams and counselling we cover">
        <div className="a-marquee flex w-max gap-11 whitespace-nowrap font-display font-extrabold text-xl">
          {[...EXAMS_STRIP, ...EXAMS_STRIP].map((e, i) => (
            <span key={i} className="flex gap-11">{e}<span className="text-brandlight" aria-hidden>✦</span></span>
          ))}
        </div>
      </div>

      <section className="px-4 sm:px-10 py-14 sm:py-24">
        <div className="max-w-[1240px] mx-auto flex flex-wrap items-center gap-10">
          <div className="relative flex-[1_1_380px] rounded-[28px] bg-sky-tint p-6">
            <CallArt />
            <div className="a-bob absolute top-4 right-2 max-w-[220px] rounded-[16px_16px_4px_16px] bg-white px-3.5 py-2.5 text-sm shadow-lift">Should I freeze or float after round 2?</div>
            <div className="a-bob2 absolute bottom-[22%] left-2 max-w-[240px] rounded-[16px_16px_16px_4px] bg-ink text-white px-3.5 py-2.5 text-sm shadow-lift">Float. A better branch is likely to open next round.</div>
            <p className="text-[13px] text-muted mt-2">Sample conversation.</p>
          </div>
          <div className="flex-[1_1_460px] flex flex-col gap-5">
            <h2 className="text-[clamp(30px,3.6vw,46px)] font-extrabold">Make the right college choice with an expert beside you</h2>
            {["A choice list built for your rank, category and home state", "Round-by-round help: when to freeze, float or slide", "Documents, fees and reporting checklist until you join"].map((t) => (
              <p key={t} className="flex gap-3 text-[17px]"><span className="grid place-items-center flex-none w-7 h-7 rounded-full bg-mint text-[#0d5c36] font-extrabold">✓</span>{t}</p>
            ))}
            <div className="grid grid-cols-2 gap-2.5">
              {plans?.map((p) => (
                <Link key={p.id} href={`/counselling/${p.id}`} className="lift grid gap-0.5 rounded-2xl border-2 border-line bg-white px-4 py-3.5">
                  <span className="font-display font-extrabold text-lg">{p.name}</span>
                  <span className="text-[13px] text-muted">{p.description.split(".")[0]}</span>
                  <span className="font-bold text-[15px]">{p.price_paise ? inr(p.price_paise) : "Price coming soon"}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-sky-tint px-4 sm:px-10 py-12 sm:py-16">
        <div className="max-w-[1240px] mx-auto">
          <div className="flex flex-wrap justify-between items-end gap-3 mb-5">
            <h2 className="text-[clamp(26px,3vw,36px)] font-extrabold">Popular colleges</h2>
            <Link href="/colleges" className="font-bold">All colleges →</Link>
          </div>
          <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))]">
            {popular.map((c) => (
              <Link key={c.slug} href={`/colleges?q=${encodeURIComponent(c.name)}`} className="lift flex items-center gap-3 p-3.5 rounded-2xl bg-white">
                <span className="grid place-items-center flex-none w-12 h-12 rounded-[14px] bg-ink text-white font-display font-extrabold text-sm">{c.short_code}</span>
                <span><b className="block">{c.name}</b><span className="text-[13px] text-muted">{c.city} · {c.admission}</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-10 py-14 sm:py-24">
        <div className="max-w-[1240px] mx-auto">
          <h2 className="text-[clamp(30px,3.6vw,46px)] font-extrabold mb-2.5">Find the right type of college</h2>
          <p className="text-[17px] text-muted mb-7">Counts are colleges listed on KaunsaCareer.</p>
          <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))]">
            {[["IIT", "IITs", "Admission through JEE Advanced and JoSAA."], ["NIT", "NITs", "Admission through JEE Main, JoSAA and CSAB."], ["IIIT", "IIITs", "Computing-focused institutes through JoSAA."], ["State", "State colleges and universities", "AKTU / UPTAC, JAC Delhi and other state counselling."], ["Private", "Private colleges and universities", "AKTU colleges through UPTAC, and universities with their own admission."], ["Management", "MBA and PGDM", "Admission through CAT, MAT, CMAT, XAT or CUET PG."]].map(([t, n, d]) => (
              <Link key={t} href={`/colleges?type=${t}`} className="lift rounded-3xl overflow-hidden bg-sky-tint flex flex-col">
                <TypeArt type={t} />
                <div className="p-5 grid gap-1.5"><h3 className="text-[22px]">{n} <span className="text-coral">{count(t)}</span></h3><p className="text-[15px] text-muted">{d}</p></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-peach px-4 sm:px-10 py-14 sm:py-20">
        <div className="max-w-[1240px] mx-auto flex flex-wrap gap-10">
          <div className="flex-[1_1_420px] grid gap-4 content-start">
            <h2 className="text-[clamp(30px,3.6vw,46px)] font-extrabold">More than a predictor: a student community</h2>
            <p className="text-[17px] text-[#4a5068]">Join groups, ask seniors, and get through every counselling round together.</p>
            <Link href="/community" className="btn-dark justify-self-start">Explore communities</Link>
          </div>
          <div className="flex-[1_1_420px] grid gap-3 content-start">
            <h3 className="text-xl font-extrabold">Latest jobs and internships</h3>
            {jobs?.map((j) => (
              <Link key={j.id} href={`/jobs?job=${j.id}`} className="lift flex justify-between items-center gap-3 p-4 rounded-2xl bg-white">
                <span><b className="block">{j.title}</b><span className="text-sm text-muted">{j.company} · {j.location}</span></span>
                <span className="tag bg-butter">{j.type}</span>
              </Link>
            ))}
            <Link href="/jobs" className="font-bold">Browse all jobs →</Link>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-10 py-14 sm:py-20">
        <div className="max-w-[1240px] mx-auto rounded-[32px] bg-sky p-7 sm:p-14 flex flex-wrap gap-7 items-center justify-between">
          <div className="flex-[1_1_420px] grid gap-3">
            <h2 className="text-[clamp(28px,3.4vw,42px)] font-extrabold">Never miss an admission update</h2>
            <p className="text-[17px] text-[#3f4b6b]">Counselling rounds, cut-offs and important dates, straight to your inbox.</p>
          </div>
          <div className="flex-[1_1_380px]"><NewsletterForm /></div>
        </div>
      </section>

      <footer className="bg-ink text-white px-4 sm:px-10 py-12 sm:py-16">
        <div className="max-w-[1240px] mx-auto flex flex-wrap gap-8">
          <div className="flex-[2_1_280px] grid gap-2.5 content-start">
            <p className="font-display font-extrabold text-2xl">Kaunsa<span className="text-brandlight">Career</span></p>
            <p className="max-w-[340px] text-[#b8c2e0]">Career guidance, college prediction and counselling for Indian students.</p>
          </div>
          {[["Tools", [["College predictor", "/predictor"], ["Colleges", "/colleges"], ["Degrees", "/degrees"], ["Exams", "/exams"]]],
            ["Counselling", [["JoSAA", "/counselling/josaa"], ["CSAB", "/counselling/csab"], ["AKTU / UPTAC", "/counselling/aktu"], ["NEET UG", "/counselling/neet"]]],
            ["Support", [["Help", "/help"], ["About", "/about"], ["News", "/news"], ["Jobs board", "/jobs"]]]].map(([t, links]) => (
            <div key={t as string} className="flex-[1_1_150px] flex flex-col gap-1.5">
              <h3 className="text-base">{t as string}</h3>
              {(links as string[][]).map(([n, h]) => <Link key={h} href={h} className="text-[#d3dcff] hover:text-white">{n}</Link>)}
            </div>
          ))}
          <p className="basis-full text-[13px] text-[#b8c2e0]">© {new Date().getFullYear()} KaunsaCareer. Predictions are estimates, not guarantees of admission.</p>
        </div>
      </footer>
    </>
  );
}
