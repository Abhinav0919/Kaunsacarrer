"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DEGREES, FIELD_COLORS } from "@/data/content";
import { cx } from "@/lib/format";

const TREND: Record<string, string> = { Hot: "bg-coral text-white", Rising: "bg-[#dbe8ff] text-[#123f8c]", Steady: "bg-mint text-[#0d5c36]" };
const SUBJECTS = [["Maths", "maths"], ["Biology", "biology"], ["Drawing", "drawing"], ["Debating", "debating"]] as const;

export function DegreesClient() {
  const [field, setField] = useState("All");
  const [cur, setCur] = useState(DEGREES[0].slug);
  const [subject, setSubject] = useState<string | null>(null);
  const [computer, setComputer] = useState<boolean | null>(null);

  const fits = useMemo(() => subject ? DEGREES.filter((d) => d.fit.subject === subject && (computer === null || d.fit.computer === computer)) : [], [subject, computer]);
  const list = DEGREES.filter((d) => field === "All" || d.field === field);
  const d = list.find((x) => x.slug === cur) ?? list[0];
  const [col, tint] = FIELD_COLORS[d.field];

  return (
    <>
      <section className="px-4 sm:px-8 lg:px-12 py-8">
        <div className="a-up a-d2 max-w-[1100px] mx-auto rounded-[26px] bg-ink text-white p-6 sm:p-8 flex flex-wrap gap-x-8 gap-y-5 items-center">
          <div className="flex-[1_1_260px] grid gap-1.5"><h2 className="text-2xl text-white">Not sure? Find your fit</h2><p className="text-[#b8c2e0]">Answer two quick questions.</p></div>
          <div className="flex-[2_1_420px] grid gap-3">
            <div className="flex flex-wrap items-center gap-2"><span className="flex-[1_1_200px] font-semibold">Which subject do you enjoy most?</span>
              {SUBJECTS.map(([n, v]) => <button key={v} type="button" aria-pressed={subject === v} onClick={() => setSubject(v)} className={cx("min-h-[40px] px-4 rounded-full font-bold text-sm", subject === v ? "bg-sun text-white" : "bg-white/10")}>{n}</button>)}</div>
            <div className="flex flex-wrap items-center gap-2"><span className="flex-[1_1_200px] font-semibold">Do you like building things on a computer?</span>
              {([["Yes", true], ["Not really", false]] as const).map(([n, v]) => <button key={n} type="button" aria-pressed={computer === v} onClick={() => setComputer(v)} className={cx("min-h-[40px] px-4 rounded-full font-bold text-sm", computer === v ? "bg-sun text-white" : "bg-white/10")}>{n}</button>)}</div>
            {subject && <p className="a-pop p-3 rounded-2xl bg-sun text-white font-bold" aria-live="polite">{fits.length ? `Good fits for you: ${fits.map((f) => f.name).join(", ")}` : "No exact match. Try the other answer, or talk to a counsellor."}</p>}
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-8 lg:px-12 pb-20">
        <div className="max-w-[1100px] mx-auto grid gap-4">
          <div className="flex flex-wrap gap-1.5" role="tablist">
            {["All", ...Object.keys(FIELD_COLORS)].map((f) => <button key={f} type="button" role="tab" aria-selected={field === f} onClick={() => setField(f)} className={cx("min-h-[44px] px-4 rounded-xl font-bold", field === f ? "bg-ink text-white" : "bg-soft")}>{f}</button>)}
          </div>
          <div className="flex flex-wrap gap-6 items-start">
            <div className="flex-[1_1_360px] grid gap-3 grid-cols-[repeat(auto-fill,minmax(min(100%,250px),1fr))]">
              {list.map((x) => {
                const [c, t] = FIELD_COLORS[x.field], sel = x.slug === d.slug;
                return (
                  <button key={x.slug} type="button" onClick={() => setCur(x.slug)} aria-pressed={sel} className="a-up lift text-left grid gap-2 p-4 rounded-[20px] border-2" style={{ borderColor: sel ? c : "#e3e8f3", background: sel ? t : "#fff" }}>
                    <span className="flex justify-between items-center"><span className="grid place-items-center w-10 h-10 rounded-xl text-white font-display font-extrabold text-sm" style={{ background: c }}>{x.k}</span><span className={cx("tag", TREND[x.trend])}>{x.trend}</span></span>
                    <b className="font-display font-extrabold text-lg">{x.name}</b>
                    <span className="text-sm text-muted">{x.exam} · {x.duration}</span>
                  </button>
                );
              })}
            </div>
            <div className="a-up a-d2 flex-[1.2_1_400px] card overflow-hidden">
              <div className="p-6 grid gap-2.5" style={{ background: tint }}>
                <div className="flex gap-2 flex-wrap"><span className={cx("tag", TREND[d.trend])}>{d.trend}</span><span className="tag bg-white">{d.field}</span></div>
                <h2 className="text-[28px] font-extrabold" style={{ color: "#0a0a0a" }}>{d.name}</h2>
                <p className="text-[#3f4b6b]">{d.why}</p>
              </div>
              <div className="p-6 grid gap-4">
                <div className="grid grid-cols-2 gap-2"><div className="p-3 rounded-2xl bg-soft"><p className="text-[13px] text-muted">Entrance</p><b>{d.exam}</b></div><div className="p-3 rounded-2xl bg-soft"><p className="text-[13px] text-muted">Duration</p><b>{d.duration}</b></div></div>
                <div className="grid gap-2"><h3 className="text-lg">What you study</h3><div className="flex flex-wrap gap-1.5">{d.study.map((s) => <span key={s} className="px-3 py-1 rounded-[10px] bg-soft text-sm font-semibold">{s}</span>)}</div></div>
                <div className="grid gap-2"><h3 className="text-lg">Careers after</h3>{d.careers.map((s) => <p key={s} className="flex gap-2.5"><span className="font-extrabold" style={{ color: col }}>→</span>{s}</p>)}</div>
                <div className="grid gap-2"><h3 className="text-lg">Perks</h3>{d.perks.map((s) => <p key={s} className="flex gap-2.5"><span className="grid place-items-center flex-none w-[22px] h-[22px] rounded-full bg-mint text-[#0d5c36] text-xs font-extrabold">✓</span>{s}</p>)}</div>
                <div className="grid gap-1"><h3 className="text-lg">Where to study</h3><p>{d.colleges}</p></div>
                <div className="flex flex-wrap gap-2"><Link href="/colleges" className="btn-dark flex-[1_1_160px]">See colleges</Link><Link href="/exams" className="btn-sun flex-[1_1_160px]">About the exam</Link></div>
                <p className="text-[13px] text-muted">Trend tags are our editors&apos; view; check with a counsellor for your case.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
