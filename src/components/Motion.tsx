"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { rankLabel } from "@/lib/format";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Plays an animation the first time a `data-anim` element scrolls into view.
 * Only elements below the screen are hidden, so nothing flashes on load and the page still reads without JavaScript.
 * The animations themselves live in globals.css under "Scroll animations".
 */
export function ScrollMotion() {
  const path = usePathname();
  useEffect(() => {
    if (calm()) return;
    const play = (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        (e.target as HTMLElement).dataset.state = "in";
        observer.unobserve(e.target);
      }
    };
    const seen = new IntersectionObserver(play, { rootMargin: "0px 0px -12% 0px" });
    const mostlySeen = new IntersectionObserver(play, { threshold: 0.4 });
    document.querySelectorAll<HTMLElement>("[data-anim]:not([data-state])").forEach((el) => {
      // The campus is tall, so it waits until a good part of it is on screen.
      const campus = el.dataset.anim === "campus";
      if (el.getBoundingClientRect().top < window.innerHeight * (campus ? 0.6 : 1)) return;
      el.dataset.state = "wait";
      (campus ? mostlySeen : seen).observe(el);
    });
    return () => { seen.disconnect(); mostlySeen.disconnect(); };
  }, [path]);
  return null;
}

/** Big number whose digits spin like a counter. */
export function Odometer({ value }: { value: number }) {
  const chars = [...rankLabel(value)];
  return (
    <span className="odo">
      <span className="sr-only">{rankLabel(value)}</span>
      {chars.map((c, i) => (
        // Keyed from the right, so units stay units when the number gets longer.
        <span key={chars.length - i} aria-hidden="true" className="odo-slot">
          {/\d/.test(c) ? <span className="odo-reel" style={{ transform: `translateY(${-Number(c) * 10}%)` }}>{"0123456789".split("").map((d) => <span key={d}>{d}</span>)}</span> : c}
        </span>
      ))}
    </span>
  );
}

/** A number that rolls to its new value. With `onView` it counts up from 0 when it scrolls into view. */
export function CountUp({ value, onView }: { value: number; onView?: boolean }) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);
  const el = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let frame = 0;
    const run = (from: number) => {
      const start = performance.now(), ms = calm() ? 0 : 600;
      const tick = (now: number) => {
        const t = ms ? Math.min(1, (now - start) / ms) : 1;
        current.current = Math.round(from + (value - from) * (1 - (1 - t) ** 3));
        setShown(current.current);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    if (!onView) {
      if (current.current !== value) run(current.current);
      return () => cancelAnimationFrame(frame);
    }
    if (!el.current || calm() || el.current.getBoundingClientRect().top < window.innerHeight) return;
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); run(0); } });
    seen.observe(el.current);
    return () => { seen.disconnect(); cancelAnimationFrame(frame); };
  }, [value, onView]);

  return <span ref={el} className="tabular-nums">{rankLabel(shown)}</span>;
}
