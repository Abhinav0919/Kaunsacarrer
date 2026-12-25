"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { PredictRow } from "@/lib/predict";
import { chanceColors, cx } from "@/lib/format";
import { CountUp, Odometer } from "./Motion";

const MIN_RANK = 500, MAX_RANK = 80000;

const CATS: [string, string][] = [["General", "OPEN"], ["OBC-NCL", "OBC-NCL"], ["EWS", "EWS"], ["SC", "SC"], ["ST", "ST"]];

export function useRankSearch(rank: number, seat: string, extra = "") {
  const [rows, setRows] = useState<PredictRow[]>([]);
  // Starts as loading, so "no branches found" never flashes before the first answer arrives.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!rank || rank < 1) return;
    const ctl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true); setError("");
      try {
        const r = await fetch(`/api/predict?rank=${rank}&seat=${encodeURIComponent(seat)}${extra}`, { signal: ctl.signal });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Something went wrong");
        setRows(j.rows);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError((e as Error).message);
      } finally { if (!ctl.signal.aborted) setLoading(false); }
    }, 250);
    return () => { clearTimeout(t); ctl.abort(); };
  }, [rank, seat, extra]);
  const valid = rank > 0;
  return { rows: valid ? rows : [], loading: valid && loading, error: valid ? error : "" };
}

export function QuickPredictor({ onTop }: { onTop?: (label: string, total: number, rank: number) => void }) {
  const [rank, setRank] = useState(14500);
  const [seat, setSeat] = useState("OPEN");
  const { rows, loading, error } = useRankSearch(rank, seat);

  const counts = useMemo(() => ({
    Safe: rows.filter((r) => r.chance === "Safe").length,
    Likely: rows.filter((r) => r.chance === "Likely").length,
    Reach: rows.filter((r) => r.chance === "Reach").length,
  }), [rows]);
  const total = rows.length || 1;
  const best = useMemo(() => {
    const notSafe = rows.filter((r) => r.chance !== "Safe").sort((a, b) => a.closingRank - b.closingRank);
    const safe = rows.filter((r) => r.chance === "Safe").sort((a, b) => a.closingRank - b.closingRank);
    return [...notSafe, ...safe].slice(0, 3);
  }, [rows]);

  useEffect(() => {
    onTop?.(best[0] ? `${best[0].college}, ${best[0].branch}` : "", rows.length, rank);
  }, [best, rows.length, rank, onTop]);

  return (
    <div className="card flex flex-wrap gap-x-10 gap-y-7 p-5 sm:p-8">
      <div className="flex-[1_1_360px]">
        <div className="flex flex-wrap justify-between items-baseline gap-3">
          <h2 className="text-2xl font-extrabold">Quick college predictor</h2>
          <span className="text-[13px] text-muted">JEE Main, drag the slider</span>
        </div>
        <label htmlFor="qrank" className="block mt-3 text-sm font-semibold text-muted">Your JEE Main rank</label>
        <p className="font-display font-extrabold text-[46px] tracking-tight"><Odometer value={rank} /></p>
        <div className="rank-slider" style={{ "--p": (rank - MIN_RANK) / (MAX_RANK - MIN_RANK) } as React.CSSProperties}>
          <span className="rank-fill" aria-hidden="true" />
          <input id="qrank" type="range" min={MIN_RANK} max={MAX_RANK} step={500} value={rank} onChange={(e) => setRank(+e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2 mt-3.5" role="group" aria-label="Category">
          {CATS.map(([n, v]) => (
            <button key={v} type="button" aria-pressed={seat === v} onClick={() => setSeat(v)} className={cx("chip", seat === v && "chip-on")}>{n}</button>
          ))}
        </div>
        {seat !== "OPEN" && <p className="mt-2 text-[13px] text-muted">Use your category rank for categories other than General.</p>}
      </div>

      <div className={cx("flex-[1_1_420px] grid gap-2.5 content-start transition-opacity duration-300", loading && "opacity-60")} aria-busy={loading}>
        <p className="text-[15px]"><b className="font-display font-extrabold text-2xl"><CountUp value={rows.length} /></b> college branches open for you</p>
        {/* Three full-width layers, each scaled to where its part ends. */}
        <div className="relative h-3.5 rounded-full overflow-hidden bg-track">
          <span className={cx("bar bg-reach", !rows.length && "opacity-0")} />
          <span className="bar bg-likely" style={{ transform: `scaleX(${(counts.Safe + counts.Likely) / total})` }} />
          <span className="bar bg-safe" style={{ transform: `scaleX(${counts.Safe / total})` }} />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span><b className="text-safe-text"><CountUp value={counts.Safe} /></b> safe</span>
          <span><b className="text-likely-text"><CountUp value={counts.Likely} /></b> likely</span>
          <span><b className="text-reach-text"><CountUp value={counts.Reach} /></b> reach</span>
        </div>
        {error && <p className="text-sm text-error">{error}</p>}
        <div className="grid gap-2 grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))]">
          {best.map((r) => (
            <div key={`${r.collegeId}|${r.program}|${r.quota}`} className="a-pop grid gap-1.5 p-3 rounded-2xl bg-soft">
              <span className="font-semibold text-[15px]">{r.college}, {r.branch}</span>
              <span className={cx("tag justify-self-start", chanceColors[r.chance])}>{r.chance}</span>
            </div>
          ))}
        </div>
        <Link href={`/predictor?rank=${rank}&seat=${seat}`} className="btn-sun">{rows.length ? `See all ${rows.length} options` : "Open the full predictor"}</Link>
        {rows[0]?.isSample && <p className="text-xs text-muted">Showing sample cut-offs until official JoSAA data is imported.</p>}
      </div>
    </div>
  );
}
