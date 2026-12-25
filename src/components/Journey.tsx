"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/format";

/** Step names match the JoSAA plan in the database; `says` is what the sample student is thinking there. */
const STEPS = [
  { n: "Booked", says: "Rank is out. I need help with this." },
  { n: "First call", says: "We talk about my rank, category and home state." },
  { n: "Choice list", says: "My choices are in the right order now." },
  { n: "Round 1", says: "I got a seat! Freeze or float?" },
  { n: "Round 2", says: "I floated. Waiting for a better branch." },
  { n: "Round 3", says: "Upgraded. One more round?" },
  { n: "Rounds 4–6", says: "This is the one. Freeze." },
  { n: "Reporting", says: "Documents ready, fees paid." },
];

/** The page stays still while scrolling walks a student past every counselling step, up to the college gate. */
export function Journey() {
  const section = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [walking, setWalking] = useState(false);
  const arrived = step >= STEPS.length;

  useEffect(() => {
    const el = section.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: ReturnType<typeof setTimeout>;
    let last = -1;
    const onScroll = () => {
      const box = el.getBoundingClientRect();
      // The last tenth of the scroll is a pause at the gate.
      const p = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight) / 0.9));
      if (p === last) return;
      last = p;
      el.style.setProperty("--p", String(p));
      setStep(Math.floor(p * STEPS.length + 0.001));
      setWalking(true);
      clearTimeout(stop);
      stop = setTimeout(() => setWalking(false), 160);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { clearTimeout(stop); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  return (
    <section ref={section} aria-labelledby="journey-h" className="journey" style={{ "--steps": STEPS.length } as React.CSSProperties}>
      <div className="journey-screen">
        <div className="px-4 pt-8 sm:px-10 sm:pt-12"><div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div className="grid gap-2">
            <h2 id="journey-h" className="text-[clamp(30px,3.6vw,46px)] font-extrabold">From your rank to the college gate</h2>
            <p className="text-[17px] text-slate">What happens after you book JoSAA counselling. Scroll to walk with an example student.</p>
          </div>
          <Link href="/counselling/josaa" className="btn-dark">See the JoSAA plan</Link>
        </div></div>

        <ol className="sr-only">{STEPS.map((s) => <li key={s.n}>{s.n}: {s.says}</li>)}</ol>
        <div className="journey-scene" aria-hidden="true">
          <div className="journey-far">
            {Array.from({ length: 9 }, (_, i) => (
              <svg key={i} viewBox="0 0 300 160" className="h-full w-auto flex-none">
                <rect x="20" y={70 - (i % 3) * 14} width="62" height="110" fill="#cfdefc" /><rect x="88" y={96 - (i % 2) * 30} width="80" height="110" fill="#dbe6fd" />
                <circle cx="215" cy="118" r="30" fill="#5cc08a" /><circle cx="248" cy="130" r="22" fill="#3fa874" /><rect x="212" y="136" width="6" height="30" fill="#8a5a3c" />
              </svg>
            ))}
          </div>
          <div className="journey-road" />
          <div className="journey-world">
            {STEPS.map((s, i) => (
              <div key={s.n} className={cx("signpost", i <= step && "signpost-on")} style={{ "--i": i } as React.CSSProperties}><span>{s.n}</span></div>
            ))}
            <svg className="journey-gate" viewBox="0 0 300 260">
              <rect x="50" y="110" width="200" height="150" fill="#fffaf2" /><path d="M34 114 L150 52 L266 114Z" fill="#2563eb" /><rect x="147" y="14" width="5" height="42" fill="#0a0a0a" />
              <path className="a-wave" d="M152 14 h34 l-8 9 8 9 h-34z" fill="#ff6b4a" />
              {[74, 208].map((x) => [136, 180].map((y) => <rect key={x + "-" + y} x={x} y={y} width="20" height="26" rx="3" fill={arrived ? "#ffd23f" : "#bcd7f5"} />))}
              <rect x="114" y="150" width="72" height="110" fill={arrived ? "#ffd23f" : "#0a0a0a"} />
              <g className={cx("gate-door", arrived && "gate-open")}><rect x="114" y="150" width="36" height="110" fill="#1d4ed8" /><circle cx="143" cy="208" r="3" fill="#fff" /></g>
              <g className={cx("gate-door gate-right", arrived && "gate-open")}><rect x="150" y="150" width="36" height="110" fill="#1d4ed8" /><circle cx="157" cy="208" r="3" fill="#fff" /></g>
            </svg>
          </div>
          <div className={cx("walker", walking && "walker-on", arrived && "walker-in")}>
            <p key={step} className="walker-says">{arrived ? "I'm in!" : STEPS[step].says}</p>
            {arrived && [0, 1, 2, 3, 4, 5, 6].map((i) => (
              <svg key={i} className="cap" style={{ "--i": i } as React.CSSProperties} viewBox="0 0 52 30"><path d="M0 10 L26 0 L52 10 L26 20Z" fill="#0a0a0a" /><path d="M26 10v14" stroke="#ffd23f" strokeWidth="3" /><circle cx="26" cy="26" r="3" fill="#ffd23f" /></svg>
            ))}
            <svg className="walker-body" viewBox="0 0 70 120">
              <rect className="leg leg-a" x="25" y="74" width="11" height="42" rx="5" fill="#0a0a0a" /><rect className="leg leg-b" x="35" y="74" width="11" height="42" rx="5" fill="#26324d" />
              <rect x="8" y="38" width="18" height="34" rx="6" fill="#0a0a0a" /><path d="M20 38q16-12 32 0v42H20z" fill="#2563eb" />
              <rect className="leg leg-b walker-arm" x="32" y="42" width="8" height="32" rx="4" fill="#1d4ed8" />
              <circle cx="36" cy="20" r="14" fill="#8a5a3c" /><path d="M21 20q0-20 18-18 12 2 12 12-14-4-18 2-4 8-12 4z" fill="#0a0a0a" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
