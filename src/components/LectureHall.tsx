"use client";
import { useEffect, useRef, useState } from "react";
import { HL } from "@/vendor/hairline";

/*
 * A tiered lecture hall of twenty chairs, drawn with Hairline. The chair under the pointer rises and the
 * others duck, spreading out from it. Until someone points at it, the hall picks a few seats by itself.
 */
const {
  Cam, facing, fit, prism, proj, rings, unproj,
  tdone, tset, tval, tween, disposer, mk, pointer, put, register, solid,
} = HL;

const ROWS = 4, COLS = 5, PX = 27, PY = 30, STEP = 15, LIFT = 20, DUCK = -3, MINE = 12;
const W = COLS * PX + 8, tier = (r: number) => (ROWS - r) * STEP;

type Point = [number, number];
type Seat = { r: number; c: number; x: number; y: number; z: number; i: number; drawn: number } & Record<"back" | "pan" | "backRings" | "panRings" | "up", any>;

/** Draws the hall into `svg` and returns the clean-up. */
function mount(stage: HTMLElement, svg: SVGElement, say: (seat: string) => void) {
  const bag = disposer();
  const stag = 45;
  const C = Cam(45, 0.5, 1.36);
  fit(C, [[0, 0, 0], [W, 0, 0], [0, ROWS * PY, 0], [W, ROWS * PY, 0], [0, 0, tier(0) + 24 + LIFT], [W, 0, tier(0) + 24 + LIFT]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const seats: Seat[] = [];

  // Row by row from the back of the hall, so each tier is painted over the one behind it.
  for (let r = 0; r < ROWS; r++) {
    const [ring, inner] = rings(0, r * PY, W, (r + 1) * PY, 4, 1.4);
    put(solid(g), prism(P, front, ring, inner, 0, tier(r)));
    for (let c = 0; c < COLS; c++) {
      const x = 4 + c * PX + 3, y = r * PY + 6, z = tier(r), i = r * COLS + c;
      const grp = mk("g", {}, g);
      seats.push({
        r, c, x, y, z, i, back: solid(grp), pan: solid(grp), drawn: NaN,
        backRings: rings(x, y, x + 21, y + 5, 2.4, 0.8), panRings: rings(x, y + 5.5, x + 21, y + 19, 3, 1.1),
        up: tween(i === MINE ? 9 : 0),
      });
    }
  }

  /** The chair whose resting seat is nearest under the pointer, or -1 outside the hall. */
  function hit([sx, sy]: Point) {
    let best = -1, near = 17;
    for (const s of seats) {
      const [wx, wy] = unproj(C, sx, sy, s.z + 9), d = Math.hypot(wx - s.x - 10.5, wy - s.y - 10);
      if (d < near) { near = d; best = s.i; }
    }
    return best;
  }

  function draw(s: Seat, up: number) {
    if (up === s.drawn) return;
    s.drawn = up;
    const z = s.z + Math.max(up, 0), low = Math.min(up, 0);
    put(s.back, prism(P, front, ...s.backRings, z, z + 22 + low));
    put(s.pan, prism(P, front, ...s.panRings, z, z + 8 + low));
  }

  const B = register(stage, (_dt: number, now: number) => {
    let moving = false;
    for (const s of seats) { draw(s, tval(s.up, now)); if (!tdone(s.up, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);

  let act = -1;
  const light = (a: number) => seats.forEach((s) => { const on = s.i === (a < 0 ? MINE : a); s.back.sil.classList.toggle("hi", on); s.pan.sil.classList.toggle("hi", on); });
  function choose(a: number) {
    if (a === act) return;
    const now = performance.now(), from = seats[a >= 0 ? a : act];
    act = a;
    for (const s of seats) {
      const to = a < 0 ? (s.i === MINE ? 9 : 0) : s.i === a ? LIFT : DUCK;
      tset(s.up, to, now, Math.hypot(s.r - from.r, s.c - from.c) * stag);
    }
    light(a);
    say(a < 0 ? "" : `Row ${ROWS - seats[a].r}, seat ${seats[a].c + 1}`);
    B.wake();
  }
  light(-1);

  bag.add(pointer(stage, { move: (p: Point) => choose(hit(p)), leave: () => choose(-1) }));
  bag.add(() => svg.replaceChildren());
  return bag.dispose as () => void;
}

const TOUR = [[189, 97], [208, 246], [183, 189], null];

export function LectureHall() {
  const stage = useRef<HTMLDivElement>(null);
  const [seat, setSeat] = useState("");

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    HL.inject(document);
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, el);
    const destroy = mount(el, svg, setSeat);
    const tour = HL.reducedMotion() ? null : HL.tour(el, TOUR);
    return () => { tour?.stop(); destroy(); svg.remove(); };
  }, []);

  return (
    <figure className="hall">
      <div ref={stage} data-hairline="seats" role="img" aria-label="Line drawing of a lecture hall with twenty chairs" />
      <figcaption aria-hidden="true">{seat || "Pick a seat"}</figcaption>
    </figure>
  );
}
