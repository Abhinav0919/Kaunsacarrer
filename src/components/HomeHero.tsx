"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CampusArt } from "./art";
import { CountUp } from "./Motion";
import { QuickPredictor } from "./QuickPredictor";
import { cx, rankLabel } from "@/lib/format";

const WORDS = ["college", "branch", "career", "campus"];

/** Words roll through a box that is always as wide as the longest one, so the heading never jumps. */
function RollingWord() {
  const [now, setNow] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setNow((x) => (x + 1) % WORDS.length), 2400);
    return () => clearInterval(t);
  }, []);
  const last = (now + WORDS.length - 1) % WORDS.length;
  return (
    <span className="word-box" aria-hidden="true">
      {WORDS.map((w, i) => <span key={w} className={cx("word", i === now && "word-now", i === last && "word-last")}>{w}</span>)}
    </span>
  );
}

export function HomeHero() {
  const [top, setTop] = useState({ label: "", total: 0, rank: 0 });
  const [night, setNight] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  // Evening falls on the campus by itself; clicking the sun or moon does it at once.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setNight((x) => !x), 9000);
    return () => clearTimeout(t);
  }, [night]);
  /** Clouds, cap and labels shift a little with the mouse, which gives the drawing depth. */
  function onMove(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse" || !scene.current) return;
    scene.current.style.setProperty("--mx", (e.clientX / window.innerWidth - 0.5).toFixed(3));
    scene.current.style.setProperty("--my", (e.clientY / window.innerHeight - 0.5).toFixed(3));
  }
  const onTop = useCallback((label: string, total: number, rank: number) => setTop({ label, total, rank }), []);

  return (
    <>
      <section onPointerMove={onMove} className="bg-sky px-4 sm:px-10 pt-8 sm:pt-12 pb-28 sm:pb-36 overflow-hidden">
        <div className="max-w-[1240px] mx-auto flex flex-wrap items-center gap-8">
          <div className="flex-[1_1_420px] flex flex-col gap-5">
            <h1 className="a-up a-d1 text-[clamp(38px,5.2vw,66px)] font-extrabold" aria-label="Find the college that fits your rank.">
              Find the <RollingWord /><br />that fits your rank.
            </h1>
            <p className="a-up a-d2 text-[19px] max-w-[500px] text-slate">
              See last year’s cut-offs for your rank. Then book a counsellor for JoSAA, CSAB, AKTU or NEET.
            </p>
            <div className="a-up a-d3 flex flex-wrap gap-3">
              <Link href="/predictor" className="btn-dark text-[17px] min-h-[54px]">Predict my college</Link>
              <Link href="/counselling/josaa" className="btn bg-white text-[17px] min-h-[54px] lift">Book counselling</Link>
            </div>
            <p className="a-up a-d3 text-[15px] text-slate">Counselling help is open for the next admission season.</p>
          </div>
          <div ref={scene} data-anim="campus" className="relative flex-[1_1_460px]">
            <CampusArt night={night} />
            <button type="button" onClick={() => setNight(!night)} aria-label={night ? "Show the campus by day" : "Show the campus at night"} className="absolute left-[70%] top-[8.5%] aspect-square w-[16.7%] rounded-full" />
            {top.total > 0 && (
              <>
                <div className="chip-in depth-3 absolute top-[8%] left-0"><div className="a-bob flex items-center gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 text-sm shadow-lift">
                  <span className="grid place-items-center w-8 h-8 rounded-[10px] bg-mint font-extrabold text-safe-ink">✓</span>
                  <span><b key={top.label} className="a-swap block">{top.label}</b><span className="text-muted">Your top match</span></span>
                </div></div>
                <div className="chip-in chip-in-2 depth-3 hidden sm:block absolute bottom-[20%] right-0"><div className="a-bob2 rounded-2xl bg-coral text-white px-3.5 py-2.5 text-sm font-bold shadow-lift">
                  <CountUp value={top.total} /> branches open at rank {rankLabel(top.rank)}
                </div></div>
              </>
            )}
          </div>
        </div>
      </section>
      <section className="px-4 sm:px-10">
        <div className="a-up a-d2 max-w-[1240px] mx-auto -mt-20 relative z-10">
          <QuickPredictor onTop={onTop} />
        </div>
      </section>
    </>
  );
}
