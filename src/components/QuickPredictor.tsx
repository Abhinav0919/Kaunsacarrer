"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { PredictRow } from "@/lib/predict";
import { chanceColors, cx, rankLabel } from "@/lib/format";

const CATS: [string, string][] = [["General", "OPEN"], ["OBC-NCL", "OBC-NCL"], ["EWS", "EWS"], ["SC", "SC"], ["ST", "ST"]];

export function useRankSearch(rank: number, seat: string, extra = "") {
  const [rows, setRows] = useState<PredictRow[]>([]);
  const [loading, setLoading] = useState(false);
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
      } finally { setLoading(false); }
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
    onTop?.(best[0] ? `${best[0].college} · ${best[0].branch}` : "Try a lower rank", rows.length, rank);
  }, [best, rows.length, rank, onTop]);

  return (
    <div className="card flex flex-wrap gap-x-10 gap-y-7 p-5 sm:p-8">
      <div className="flex-[1_1_360px]">
        <div className="flex flex-wrap justify-between items-baseline gap-3">
          <h2 className="text-2xl font-extrabold">Quick college predictor</h2>
          <span className="text-[13px] text-muted">JEE Main · drag the slider</span>
        </div>
        <label htmlFor="qrank" className="block mt-3 text-sm font-semibold text-muted">Your JEE Main rank</label>
        <p className="font-display font-extrabold text-[46px] tracking-tight">{rankLabel(rank)}</p>
        <input id="qrank" type="range" min={500} max={80000} step={500} value={rank}
          onChange={(e) => setRank(+e.target.value)} className="w-full h-7 accent-coral" />
        <div className="flex flex-wrap gap-2 mt-3.5" role="group" aria-label="Category">
          {CATS.map(([n, v]) => (
            <button key={v} type="button" aria-pressed={seat === v} onClick={() => setSeat(v)} className={cx("chip", seat === v && "chip-on")}>{n}</button>
          ))}
        </div>
        {seat !== "OPEN" && <p className="mt-2 text-[13px] text-muted">Use your category rank for categories other than General.</p>}
      </div>

      <div className="flex-[1_1_420px] grid gap-2.5 content-start" aria-live="polite">
        <p className="text-[15px]"><b className="font-display font-extrabold text-2xl">{loading ? "…" : rows.length}</b> college branches open for you</p>
        <div className="flex h-3.5 rounded-full overflow-hidden bg-[#eef0f7]">
          <span className="bg-[#1fae6a] transition-all duration-500" style={{ width: `${(counts.Safe / total) * 100}%` }} />
          <span className="bg-[#3b82f6] transition-all duration-500" style={{ width: `${(counts.Likely / total) * 100}%` }} />
          <span className="bg-[#ff9f43] transition-all duration-500" style={{ width: `${(counts.Reach / total) * 100}%` }} />
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <span><b className="text-[#16864f]">{counts.Safe}</b> safe</span>
          <span><b className="text-[#2563c9]">{counts.Likely}</b> likely</span>
          <span><b className="text-[#b85d00]">{counts.Reach}</b> reach</span>
        </div>
        {error && <p className="text-sm text-[#b42318]">{error}</p>}
        <div className="grid gap-2 grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))]">
          {best.map((r) => (
            <div key={r.collegeId + r.branch + r.quota} className="grid gap-1.5 p-3 rounded-2xl bg-soft">
              <span className="font-semibold text-[15px]">{r.college} · {r.branch}</span>
              <span className={cx("tag justify-self-start", chanceColors[r.chance])}>{r.chance}</span>
            </div>
          ))}
        </div>
        <Link href={`/predictor?rank=${rank}&seat=${seat}`} className="btn-sun">See all {rows.length} options</Link>
        {rows[0]?.isSample && <p className="text-xs text-muted">Showing sample cut-offs until official JoSAA data is imported.</p>}
      </div>
    </div>
  );
}
