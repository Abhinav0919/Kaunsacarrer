"use client";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleChoice } from "@/app/actions";
import { cx } from "@/lib/format";

export type College = {
  id: number; slug: string; short_code: string; name: string; type: string; city: string | null; state: string | null;
  established: number | null; admission: string | null; known_for: string | null; courses: string[];
  fees: string | null; exams: string | null; placement: string | null; trending: boolean;
};

const TYPES: Record<string, [string, string]> = {
  IIT: ["#2b59ff", "#dbe8ff"], NIT: ["#178a57", "#d4f5e3"], IIIT: ["#ff6b4a", "#ffe6cc"], GFTI: ["#00897b", "#e3f6f4"], Medical: ["#e0452b", "#ffe0da"],
  Design: ["#b7337a", "#fbe0ee"], Law: ["#6a4fd8", "#ebe7ff"], Management: ["#1d4ed8", "#dbeafe"], State: ["#0a0a0a", "#e6eaf3"], Private: ["#2563eb", "#e8f0ff"],
};
const PAGE = 24;
const COURSES = ["All courses", "B.Tech", "MBA", "PGDM", "MBBS", "B.Des", "BA LLB", "BBA", "B.Arch", "B.Sc Nursing"];
const TYPE_LABEL: Record<string, string> = { State: "State govt", Private: "Private", Management: "MBA / PGDM" };

export function CollegesClient({ colleges, saved: savedIds, signedIn, initial }: {
  colleges: College[]; saved: number[]; signedIn: boolean; initial: { q: string; type: string; course: string };
}) {
  const [q, setQ] = useState(initial.q);
  const [type, setType] = useState(initial.type);
  const [course, setCourse] = useState(COURSES.includes(initial.course) ? initial.course : "All courses");
  const [sort, setSort] = useState("name");
  const [onlySaved, setOnlySaved] = useState(false);
  const [saved, setSaved] = useState(new Set(savedIds));
  const [cmp, setCmp] = useState<number[]>([]);
  const [shown, setShown] = useState(PAGE);
  const [table, setTable] = useState(false);
  const [, start] = useTransition();
  const router = useRouter();

  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const l = colleges.filter((c) =>
      (type === "All" || c.type === type) &&
      // The short code and slug cover the names students use, such as "NIT Trichy" or "GLBIMR".
      words.every((w) => `${c.name} ${c.short_code} ${c.slug.replaceAll("-", " ")} ${c.city} ${c.state} ${c.courses.join(" ")}`.toLowerCase().includes(w)) &&
      (course === "All courses" || c.courses.some((x) => x.includes(course))) &&
      (!onlySaved || saved.has(c.id)));
    return l.sort((a, b) => sort === "old" ? (a.established ?? 9999) - (b.established ?? 9999) : sort === "new" ? (b.established ?? 0) - (a.established ?? 0) : a.name.localeCompare(b.name));
  }, [colleges, q, type, course, sort, onlySaved, saved]);

  const types = ["All", ...Object.keys(TYPES).filter((t) => colleges.some((c) => c.type === t))];
  const cmpList = cmp.map((id) => colleges.find((c) => c.id === id)!).filter(Boolean);

  function save(id: number) {
    if (!signedIn) { router.push("/login?next=/colleges"); return; }
    setSaved((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
    start(() => toggleChoice(id, "", "/colleges"));
  }
  function compare(id: number) {
    setCmp((c) => c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id]);
  }

  return (
    <>
      <section className="px-4 sm:px-8 lg:px-12">
        <div className="a-up a-d2 card max-w-[1100px] mx-auto -mt-14 relative z-10 p-4 grid gap-3.5">
          <div className="flex flex-wrap gap-2.5">
            <label className="flex-[2_1_280px] flex items-center gap-2.5 min-h-[52px] px-3.5 rounded-2xl bg-soft">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4a5677" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
              <span className="sr-only">Search colleges</span>
              <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Search a college, city or course" className="flex-1 bg-transparent outline-none min-h-[48px]" />
            </label>
            <label className="flex-[1_1_180px]"><span className="sr-only">Course</span>
              <select value={course} onChange={(e) => setCourse(e.target.value)} className="input border-0 bg-soft min-h-[52px]">{COURSES.map((c) => <option key={c}>{c}</option>)}</select></label>
            <label className="flex-[1_1_160px]"><span className="sr-only">Sort</span>
              <select value={sort} onChange={(e) => setSort(e.target.value)} className="input border-0 bg-soft min-h-[52px]">
                <option value="name">Sort: name A–Z</option><option value="old">Sort: oldest first</option><option value="new">Sort: newest first</option>
              </select></label>
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="College type">
            {types.map((t) => (
              <button key={t} type="button" role="tab" aria-selected={type === t} onClick={() => setType(t)} className={cx("min-h-[40px] px-3.5 rounded-full text-sm font-bold", type === t ? "bg-ink text-white" : "bg-soft")}>
                {TYPE_LABEL[t] ?? t} <span className="opacity-70 font-semibold">{t === "All" ? colleges.length : colleges.filter((c) => c.type === t).length}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-8 lg:px-12 pt-8 pb-40">
        <div className="max-w-[1100px] mx-auto">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <p className="font-semibold">{list.length} colleges</p>
            <button type="button" aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)} className={cx("min-h-[40px] px-3.5 rounded-xl border-[1.5px] border-line text-sm font-bold", onlySaved ? "bg-[#ffe0da]" : "bg-white")}>♥ Saved only ({saved.size})</button>
          </div>
          <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))]">
            {list.slice(0, shown).map((c) => {
              const [col, tint] = TYPES[c.type] ?? TYPES.State;
              const sv = saved.has(c.id), ic = cmp.includes(c.id), full = cmp.length >= 3 && !ic;
              return (
                <article key={c.id} className="a-up lift rounded-[22px] border-[1.5px] border-line bg-white overflow-hidden flex flex-col">
                  <div className="h-[86px] relative flex items-end px-[18px]" style={{ background: tint }}>
                    <svg viewBox="0 0 120 60" className="absolute right-3 bottom-0 w-[120px] h-[60px]" aria-hidden="true"><rect x="8" y="26" width="30" height="34" fill="#fff" opacity=".85" /><rect x="44" y="10" width="34" height="50" fill="#fff" /><path d="M40 12 L61 0 L82 12Z" fill={col} /><rect x="84" y="30" width="28" height="30" fill="#fff" opacity=".85" /><rect x="56" y="40" width="10" height="20" rx="5" fill={col} /></svg>
                    <span className={cx("grid place-items-center min-w-14 h-14 px-2 rounded-2xl text-white font-display font-extrabold translate-y-7 ring-4 ring-white", c.short_code.length > 5 ? "text-[13px]" : "text-[15px]")} style={{ background: col }}>{c.short_code}</span>
                  </div>
                  <div className="pt-10 px-[18px] pb-[18px] grid gap-2.5 flex-1">
                    <div className="flex justify-between gap-2.5 items-start">
                      <div><h3 className="text-[19px] leading-tight">{c.name}</h3><p className="text-sm text-muted">{c.city}{c.established ? ` · Est. ${c.established}` : ""}</p></div>
                      <button type="button" onClick={() => save(c.id)} aria-pressed={sv} aria-label={sv ? "Unsave college" : "Save college"} className={cx("flex-none w-11 h-11 rounded-xl border-[1.5px] border-line text-xl", sv ? "bg-[#ffe0da] text-[#e0452b]" : "bg-white text-[#9aa4bf]")}>♥</button>
                    </div>
                    <div className="flex flex-wrap gap-1.5"><span className="tag" style={{ background: tint }}>{TYPE_LABEL[c.type] ?? c.type}</span>{c.trending && <span className="tag bg-coral text-white">Trending</span>}<span className="tag bg-soft font-semibold">{c.admission}</span></div>
                    <p className="text-[15px]">{c.known_for}</p>
                    <p className="text-sm text-muted">Courses: {c.courses.join(", ")}</p>
                    {(c.fees || c.exams || c.placement) && (
                      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm rounded-xl bg-soft p-3">
                        {c.fees && <><dt className="text-muted">Fees</dt><dd className="font-semibold">{c.fees}</dd></>}
                        {c.exams && <><dt className="text-muted">Exams</dt><dd className="font-semibold">{c.exams}</dd></>}
                        {c.placement && <><dt className="text-muted">Placement</dt><dd className="font-semibold">{c.placement}</dd></>}
                      </dl>
                    )}
                    <div className="flex gap-2 mt-auto">
                      {c.type === "Management" || (!c.courses.some((x) => x.startsWith("B.Tech"))) ? (
                        <Link href="/help" className="btn-dark flex-1 text-[15px] min-h-[44px]">Ask a counsellor</Link>
                      ) : (
                        <Link href={c.admission?.includes("UPTAC") ? "/predictor?c=uptac" : "/predictor"} className="btn-dark flex-1 text-[15px] min-h-[44px]">Check my chances</Link>
                      )}
                      <button type="button" onClick={() => compare(c.id)} aria-pressed={ic} disabled={full} className={cx("flex-1 min-h-[44px] rounded-xl border-2 font-bold text-[15px]", ic ? "bg-[#dbeafe] border-[#2563eb]" : "bg-white border-line", full && "opacity-50")}>
                        {ic ? "✓ Comparing" : full ? "Compare full" : "+ Compare"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {list.length > shown && (
            <div className="mt-6 text-center"><button type="button" onClick={() => setShown(shown + PAGE)} className="btn-ghost">Show {Math.min(PAGE, list.length - shown)} more of {list.length - shown}</button></div>
          )}
          {list.length === 0 && (
            <div className="text-center py-12 px-4 rounded-[22px] bg-soft grid gap-2 justify-items-center">
              <h3 className="text-xl">No colleges match</h3><p className="text-muted">Try another word, type or course.</p>
              <button type="button" onClick={() => { setQ(""); setType("All"); setCourse("All courses"); setOnlySaved(false); }} className="btn-dark">Clear filters</button>
            </div>
          )}
        </div>
      </section>

      {cmpList.length > 0 && (
        <div className="sticky bottom-0 z-20 pl-3 pr-[76px] sm:pl-8 pb-3.5 a-up">
          <div className="max-w-[1100px] mx-auto rounded-[22px] bg-ink text-white p-3.5 shadow-card grid gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <b className="font-display font-extrabold text-[17px] mr-1.5">Compare</b>
              {cmpList.map((c) => (
                <span key={c.id} className="inline-flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-xl bg-white/10 text-sm font-semibold">{c.name}
                  <button type="button" onClick={() => compare(c.id)} aria-label={`Remove ${c.name}`} className="w-[30px] h-[30px] rounded-lg bg-white/15">×</button></span>
              ))}
              <span className="flex-1" />
              <button type="button" onClick={() => setTable(!table)} className="btn-sun min-h-[44px]">{table ? "Hide comparison" : "Compare now"}</button>
            </div>
            {table && (
              <div className="overflow-x-auto rounded-xl bg-white text-ink">
                <table className="w-full min-w-[520px] border-collapse text-sm">
                  <tbody>
                    {([["College", (c: College) => c.name], ["Type", (c: College) => c.type], ["Location", (c: College) => `${c.city}, ${c.state}`], ["Established", (c: College) => String(c.established ?? "—")], ["Admission", (c: College) => c.admission ?? "—"], ["Fees", (c: College) => c.fees ?? "—"], ["Placement", (c: College) => c.placement ?? "—"], ["Courses", (c: College) => c.courses.join(", ")], ["Known for", (c: College) => c.known_for ?? "—"]] as [string, (c: College) => string][]).map(([h, f]) => (
                      <tr key={h}><th className="text-left p-2.5 border-b border-line text-muted font-semibold w-[120px]">{h}</th>
                        {cmpList.map((c) => <td key={c.id} className="p-2.5 border-b border-line align-top">{f(c)}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
