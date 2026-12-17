"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CampusArt } from "./art";
import { QuickPredictor } from "./QuickPredictor";
import { rankLabel } from "@/lib/format";

const WORDS = ["college", "branch", "career", "campus"];

export function HomeHero() {
  const [w, setW] = useState(0);
  const [top, setTop] = useState({ label: "…", total: 0, rank: 14500 });
  useEffect(() => {
    const t = setInterval(() => setW((x) => x + 1), 2200);
    return () => clearInterval(t);
  }, []);
  const onTop = useCallback((label: string, total: number, rank: number) => setTop({ label, total, rank }), []);

  return (
    <>
      <section className="bg-sky px-4 sm:px-10 pt-8 sm:pt-12 pb-28 sm:pb-36">
        <div className="max-w-[1240px] mx-auto flex flex-wrap items-center gap-8">
          <div className="a-up flex-[1_1_420px] flex flex-col gap-5">
            <p className="self-start flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-sm font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1fae6a] a-pulse" /> Counselling help is open for the next admission season
            </p>
            <h1 className="text-[clamp(40px,5.2vw,66px)] font-extrabold">
              Find the <span className="inline-block px-3 rounded-2xl bg-sun text-white" aria-live="polite">{WORDS[w % WORDS.length]}</span><br />that fits your rank.
            </h1>
            <p className="text-[19px] max-w-[500px] text-[#3f4b6b]">
              Predict your college, compare IITs, NITs, IIITs and state colleges, and book expert counselling for JoSAA, CSAB, AKTU and NEET.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/predictor" className="btn-dark text-[17px] min-h-[54px]">Predict my college <span aria-hidden>→</span></Link>
              <Link href="/counselling/josaa" className="btn bg-white text-[17px] min-h-[54px] lift">Book counselling</Link>
            </div>
          </div>
          <div className="a-up a-d1 relative flex-[1_1_460px]">
            <CampusArt />
            <div className="a-bob absolute top-[8%] left-0 flex items-center gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 text-sm shadow-lift">
              <span className="grid place-items-center w-8 h-8 rounded-[10px] bg-mint font-extrabold text-[#0d5c36]">✓</span>
              <span><b className="block">{top.label}</b><span className="text-muted">Your top match</span></span>
            </div>
            <div className="hidden sm:block a-bob2 absolute bottom-[20%] right-0 rounded-2xl bg-coral text-white px-3.5 py-2.5 text-sm font-bold shadow-lift">
              {top.total} branches open at rank {rankLabel(top.rank)}
            </div>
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
