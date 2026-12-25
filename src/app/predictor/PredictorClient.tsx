"use client";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useRankSearch } from "@/components/QuickPredictor";
import { toggleChoice } from "@/app/actions";
import { BRANCHES, BRANCH_LABEL, COUNSELLING, quotaLabel, type Counselling } from "@/lib/predict";
import { chanceColors, cx, rankLabel } from "@/lib/format";

const CATS: [string, string][] = [["General", "OPEN"], ["OBC-NCL", "OBC-NCL"], ["EWS", "EWS"], ["SC", "SC"], ["ST", "ST"]];
const PAGE = 40;
const FILTERS = ["All", "Safe", "Likely", "Reach"] as const;

export function PredictorClient(props: {
  initialRank: number; initialSeat: string; initialState: string; initialCounselling: Counselling; states: string[]; saved: string[]; signedIn: boolean;
}) {
  const [counselling, setCounselling] = useState<Counselling>(props.initialCounselling);
  const [rank, setRank] = useState(props.initialRank);
  const [seat, setSeat] = useState(props.initialSeat);
  const [gender, setGender] = useState<"Gender-Neutral" | "Female-only">("Gender-Neutral");
  const [state, setState] = useState(props.initialState);
  const [branches, setBranches] = useState<string[]>([...BRANCHES]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [shown, setShown] = useState(PAGE);
  const [saved, setSaved] = useState(new Set(props.saved));
  const [, start] = useTransition();
  const router = useRouter();

  const extra = `&c=${counselling}&gender=${gender}&state=${encodeURIComponent(state)}&branches=${branches.join(",")}`;
  const { rows, loading, error } = useRankSearch(rank, seat, extra);
  const visible = useMemo(() => rows.filter((r) => filter === "All" || r.chance === filter), [rows, filter]);
  const count = (c: string) => rows.filter((r) => r.chance === c).length;

  function save(collegeId: number, branch: string) {
    if (!props.signedIn) { router.push("/login?next=/predictor"); return; }
    const id = `${collegeId}|${branch}`;
    setSaved((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
    start(() => toggleChoice(collegeId, branch, "/predictor"));
  }

  return (
    <section className="px-4 sm:px-8 lg:px-12 py-8 sm:py-10 pb-20">
      <div className="max-w-[1100px] mx-auto flex flex-wrap gap-7 items-start">
        <form onSubmit={(e) => e.preventDefault()} className="flex-[1_1_300px] max-w-[380px] grid gap-4 rounded-3xl bg-sky-tint p-6">
          <fieldset className="grid gap-2"><legend className="text-sm font-bold mb-1">Counselling</legend>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white" role="radiogroup" aria-label="Counselling">
              {(Object.keys(COUNSELLING) as Counselling[]).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={counselling === k}
                  onClick={() => { setCounselling(k); if (k === "uptac" && !state) setState("Uttar Pradesh"); }}
                  className={cx("min-h-[48px] px-2 rounded-xl text-sm font-bold leading-tight", counselling === k ? "bg-ink text-white" : "text-ink")}>
                  {k === "josaa" ? <>JoSAA<span className="block text-[11px] font-semibold opacity-75">NIT · IIIT · GFTI</span></> : <>UPTAC<span className="block text-[11px] font-semibold opacity-75">AKTU · UP colleges</span></>}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="label" htmlFor="rk">{counselling === "uptac" ? "JEE Main CRL rank (same for every category)" : "JEE Main rank (CRL, or category rank)"}
            <input id="rk" type="number" inputMode="numeric" min={1} value={rank || ""} onChange={(e) => setRank(+e.target.value)}
              className="input font-display font-extrabold text-[22px] min-h-[54px]" />
          </label>
          <fieldset className="grid gap-2"><legend className="text-sm font-bold mb-1">Category</legend>
            <div className="flex flex-wrap gap-1.5">{CATS.map(([n, v]) => <button key={v} type="button" aria-pressed={seat === v} onClick={() => setSeat(v)} className={cx("chip", seat === v && "chip-on")}>{n}</button>)}</div>
          </fieldset>
          <fieldset className="grid gap-2"><legend className="text-sm font-bold mb-1">Gender</legend>
            <div className="flex flex-wrap gap-1.5">{([["Gender-Neutral", "Male / other"], ["Female-only", "Female"]] as const).map(([g, n]) => <button key={g} type="button" aria-pressed={gender === g} onClick={() => setGender(g)} className={cx("chip", gender === g && "chip-on")}>{n}</button>)}</div>
            {gender === "Female-only" && <p className="text-[13px] text-muted">We check both gender-neutral and female-only seats for you.</p>}
          </fieldset>
          <label className="label" htmlFor="st">{counselling === "uptac" ? "Your state (class 12, or a parent’s domicile)" : "Home state"}
            <select id="st" value={state} onChange={(e) => setState(e.target.value)} className="input">
              <option value="">Choose your state</option>
              {props.states.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <fieldset className="grid gap-2"><legend className="text-sm font-bold mb-1">Branches</legend>
            <div className="flex flex-wrap gap-1.5">{BRANCHES.map((b) => {
              const on = branches.includes(b);
              return <button key={b} type="button" aria-pressed={on} onClick={() => setBranches(on ? branches.filter((x) => x !== b) : [...branches, b])} className={cx("chip rounded-xl", on && "chip-on")}>{BRANCH_LABEL[b]}</button>;
            })}</div>
          </fieldset>
          <p className="text-[13px] text-muted">Based on {COUNSELLING[counselling].data}. Cut-offs change every year; check {COUNSELLING[counselling].check} before choice filling.</p>
        </form>

        <div className="flex-[999_1_460px] grid gap-4" aria-live="polite">
          <div className="grid grid-cols-3 gap-3">
            {[["Safe", "bg-mint text-[#0d5c36]"], ["Likely", "bg-[#dbe8ff] text-[#123f8c]"], ["Reach", "bg-[#ffe6cc] text-[#7a3a00]"]].map(([c, cls]) => (
              <div key={c} className={cx("rounded-2xl p-4", cls)}><p className="font-display font-extrabold text-[32px]">{loading ? "…" : count(c)}</p><p className="text-sm font-semibold">{c}</p></div>
            ))}
          </div>
          <div className="flex flex-wrap justify-between items-center gap-2.5">
            <div className="flex flex-wrap gap-1.5" role="tablist">
              {FILTERS.map((f) => <button key={f} role="tab" aria-selected={filter === f} type="button" onClick={() => { setFilter(f); setShown(PAGE); }} className={cx("min-h-[40px] px-3.5 rounded-xl text-sm font-bold", filter === f ? "bg-ink text-white" : "bg-soft")}>{f}</button>)}
            </div>
            <p className="text-sm text-muted">{visible.length} results at rank {rankLabel(rank || 0)} · {saved.size} saved</p>
          </div>
          {error && <p className="p-4 rounded-2xl bg-[#ffe0da]">{error}</p>}
          {rows[0]?.isSample && <p className="p-3 rounded-2xl bg-butter text-sm">These are sample cut-offs. Import official JoSAA data before launch.</p>}
          <div className="grid gap-2">
            {visible.slice(0, shown).map((r) => {
              const id = `${r.collegeId}|${r.branch}`, on = saved.has(id);
              return (
                <div key={`${r.collegeId}|${r.program}|${r.quota}`} className="a-up lift flex flex-wrap items-center gap-x-3.5 gap-y-2 p-3.5 rounded-2xl border-[1.5px] border-line bg-white">
                  <div className="flex-[1_1_220px]"><b>{r.college}</b><p className="text-sm text-muted">{r.program} · {quotaLabel(counselling, r.quota, r.year)} · closed at {rankLabel(r.closingRank)} ({r.year} round {r.round})</p></div>
                  <span className={cx("tag", chanceColors[r.chance])}>{r.chance}</span>
                  <button type="button" onClick={() => save(r.collegeId, r.branch)} aria-pressed={on} className={cx("min-h-[40px] px-3 rounded-xl border-[1.5px] border-line text-sm font-bold", on ? "bg-[#dbeafe]" : "bg-white")}>{on ? "Saved" : "Save"}</button>
                </div>
              );
            })}
            {visible.length > shown && (
              <button type="button" onClick={() => setShown(shown + PAGE)} className="btn-ghost justify-self-center mt-1">
                Show {Math.min(PAGE, visible.length - shown)} more of {visible.length - shown}
              </button>
            )}
            {!loading && rows.length > 0 && visible.length === 0 && <p className="p-4 rounded-2xl bg-sky-tint">Nothing in this view. Try another filter.</p>}
            {!loading && rows.length === 0 && !error && <p className="p-4 rounded-2xl bg-sky-tint">No branches found for this rank in our data. Try more branches{counselling === "josaa" ? ", or switch to UPTAC for Uttar Pradesh colleges" : ""}.</p>}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3.5 p-5 rounded-3xl bg-peach">
            <div className="flex-[1_1_300px]"><h3 className="text-xl mb-1">Turn this list into a winning choice order</h3><p className="text-[#4a5068]">A {COUNSELLING[counselling].short} counsellor orders your choices and guides every round.</p></div>
            <Link href={`/counselling/${COUNSELLING[counselling].plan}`} className="btn-sun">Book {counselling === "uptac" ? "AKTU / UPTAC" : "JoSAA"} counselling</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
