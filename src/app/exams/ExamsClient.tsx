"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { EXAMS, STREAM_COLORS } from "@/data/content";
import { toggleReminder } from "@/app/actions";
import { cx } from "@/lib/format";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function Bell() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>;
}

export function ExamsClient({ reminders, signedIn }: { reminders: string[]; signedIn: boolean }) {
  const [stream, setStream] = useState("All");
  const [cur, setCur] = useState(EXAMS[0].slug);
  const [rem, setRem] = useState(new Set(reminders));
  const [, start] = useTransition();
  const router = useRouter();
  const now = new Date().getMonth();

  const list = EXAMS.filter((e) => stream === "All" || e.stream === stream);
  const e = EXAMS.find((x) => x.slug === cur)!;
  const [, tint] = STREAM_COLORS[e.stream];

  function remind(slug: string) {
    if (!signedIn) { router.push("/login?next=/exams"); return; }
    setRem((s) => { const n = new Set(s); if (n.has(slug)) n.delete(slug); else n.add(slug); return n; });
    start(() => toggleReminder(slug));
  }

  return (
    <>
      <section className="px-4 sm:px-8 lg:px-12 pt-8">
        <div className="a-up a-d2 card max-w-[1100px] mx-auto p-5 grid gap-3">
          <div className="flex flex-wrap justify-between items-baseline gap-2"><h2 className="text-[22px]">Exam year at a glance</h2><p className="text-[13px] text-muted">Usual months. Always confirm on the official website.</p></div>
          <div className="overflow-x-auto">
            <div className="grid grid-cols-[repeat(12,minmax(64px,1fr))] gap-1.5 min-w-[780px]">
              {MONTHS.map((m, i) => (
                <div key={m} className={cx("rounded-2xl p-2 min-h-[120px] grid content-start gap-1.5", i === now ? "bg-ink text-white" : "bg-soft")}>
                  <b className="text-sm">{m}{i === now ? " · now" : ""}</b>
                  {EXAMS.filter((x) => x.months.includes(i)).map((x) => (
                    <button key={x.slug} type="button" onClick={() => { setCur(x.slug); setStream("All"); }} className="text-left rounded-lg px-1.5 py-1 text-xs font-bold leading-tight min-h-[28px] text-ink"
                      style={{ background: x.slug === cur ? "#bfdbfe" : STREAM_COLORS[x.stream][1] }}>{x.name}</button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-8 lg:px-12 py-8 pb-20">
        <div className="max-w-[1100px] mx-auto grid gap-4">
          <div className="flex flex-wrap gap-1.5" role="tablist">
            {["All", ...Object.keys(STREAM_COLORS)].map((s) => <button key={s} type="button" role="tab" aria-selected={stream === s} onClick={() => setStream(s)} className={cx("min-h-[44px] px-4 rounded-xl font-bold", stream === s ? "bg-ink text-white" : "bg-soft")}>{s}</button>)}
          </div>
          <div className="flex flex-wrap gap-6 items-start">
            <div className="flex-[1_1_340px] grid gap-2.5">
              {list.map((x) => {
                const [c, t] = STREAM_COLORS[x.stream], sel = x.slug === cur, on = rem.has(x.slug);
                return (
                  <div key={x.slug} className="a-up lift flex items-center gap-3 p-3.5 rounded-[18px] border-2" style={{ borderColor: sel ? c : "#e3e8f3", background: sel ? t : "#fff" }}>
                    <button type="button" onClick={() => setCur(x.slug)} className="flex-1 flex items-center gap-3 text-left min-h-[48px]">
                      <span className="grid place-items-center flex-none w-12 h-12 rounded-[14px] text-white font-display font-extrabold text-[13px]" style={{ background: c }}>{x.k}</span>
                      <span><b className="block">{x.name}</b><span className="text-sm text-muted">{x.when} · {x.body}</span></span>
                    </button>
                    <button type="button" onClick={() => remind(x.slug)} aria-pressed={on} aria-label={on ? `Turn off reminder for ${x.name}` : `Remind me about ${x.name}`} className={cx("grid place-items-center flex-none w-11 h-11 rounded-xl border-[1.5px] border-line", on ? "bg-[#dbeafe]" : "bg-white")}><Bell /></button>
                  </div>
                );
              })}
            </div>
            <div className="a-up a-d2 flex-[1.3_1_420px] card overflow-hidden">
              <div className="p-6 grid gap-2" style={{ background: tint }}>
                <span className="tag bg-white justify-self-start">{e.stream}</span>
                <h2 className="text-[28px] font-extrabold">{e.name}</h2>
                <p className="text-[#3f4b6b]">{e.what}</p>
              </div>
              <div className="p-6 grid gap-4">
                <div className="grid grid-cols-2 gap-2">
                  {[["Usually held", e.when], ["Conducted by", e.body], ["Subjects", e.subjects], ["Who can apply", e.eligibility]].map(([k, v]) => <div key={k} className="p-3 rounded-2xl bg-soft"><p className="text-[13px] text-muted">{k}</p><b>{v}</b></div>)}
                </div>
                <div className="grid gap-2.5"><h3 className="text-lg">Your path after this exam</h3>
                  <ol className="flex flex-wrap items-center gap-y-2">
                    {e.path.map((p, i) => (
                      <li key={p} className="flex items-center">
                        <span className={cx("px-3 py-2 rounded-xl font-bold text-sm", i === e.path.length - 1 ? "bg-ink text-white" : "bg-teal")}>{p}</span>
                        {i < e.path.length - 1 && <span className="w-7 h-[3px] bg-[repeating-linear-gradient(90deg,#00897b_0_8px,transparent_8px_14px)]" aria-hidden />}
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="grid gap-1"><h3 className="text-lg">Opens doors to</h3><p>{e.opens}</p></div>
                <div className="flex flex-wrap gap-2">
                  <Link href={e.next.href} className="btn-dark flex-[1_1_160px]">{e.next.label}</Link>
                  <button type="button" onClick={() => remind(e.slug)} aria-pressed={rem.has(e.slug)} className="btn-sun flex-[1_1_160px]">{rem.has(e.slug) ? "Reminder on ✓" : "Remind me"}</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
