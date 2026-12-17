"use client";
import { useState } from "react";
import { FAQS } from "@/data/content";
import { cx } from "@/lib/format";

const TOPICS = ["All", "Counselling", "Payments", "Predictor", "Account"];

export function HelpClient() {
  const [q, setQ] = useState("");
  const [t, setT] = useState("All");
  const [open, setOpen] = useState(0);
  const s = q.trim().toLowerCase();
  const list = FAQS.map((f, i) => ({ ...f, i })).filter((f) => (t === "All" || f.topic === t) && (!s || `${f.q} ${f.a}`.toLowerCase().includes(s)));

  return (
    <div className="grid gap-3">
      <label className="flex items-center gap-2.5 min-h-[56px] px-3.5 rounded-2xl bg-soft">
        <span className="sr-only">Search help</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search: refund, OTP, choice list…" className="flex-1 bg-transparent outline-none text-[17px] min-h-[52px]" />
      </label>
      <div className="flex flex-wrap gap-1.5">{TOPICS.map((x) => <button key={x} type="button" aria-pressed={t === x} onClick={() => setT(x)} className={cx("chip", t === x && "chip-on")}>{x}</button>)}</div>
      {list.map((f) => (
        <div key={f.i} className="rounded-[18px] bg-white border-[1.5px] border-line">
          <button type="button" aria-expanded={open === f.i} onClick={() => setOpen(open === f.i ? -1 : f.i)} className="w-full flex justify-between items-center gap-3 min-h-[60px] px-4 text-left font-bold">
            {f.q}<span className="text-2xl flex-none" aria-hidden>{open === f.i ? "−" : "+"}</span>
          </button>
          {open === f.i && <p className="px-4 pb-4 text-muted">{f.a}</p>}
        </div>
      ))}
      {list.length === 0 && <p className="p-4 rounded-2xl bg-soft">No answers match. Ask us directly.</p>}
    </div>
  );
}
