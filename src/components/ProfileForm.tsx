"use client";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { saveProfile } from "@/app/actions";
import { Submit } from "./forms";
import { cx } from "@/lib/format";

const WHO = ["Class 11", "Class 12", "Dropper", "Parent"];
const EXAMS = ["JEE Main", "JEE Advanced", "NEET UG", "UCEED", "CLAT", "CUET"];
export const STATES = ["Uttar Pradesh", "Bihar", "Rajasthan", "Maharashtra", "Madhya Pradesh", "Delhi", "Haryana", "Punjab", "West Bengal", "Odisha", "Tamil Nadu", "Karnataka", "Telangana", "Kerala", "Gujarat", "Other"];

type P = { full_name?: string | null; class_level?: string | null; exams?: string[] | null; category?: string | null; home_state?: string | null };

export function ProfileForm({ initial, next, cta = "Save" }: { initial?: P; next: string; cta?: string }) {
  const router = useRouter();
  const [who, setWho] = useState(initial?.class_level || "Class 12");
  const [exams, setExams] = useState<string[]>(initial?.exams?.length ? initial.exams : ["JEE Main"]);
  const [state, action] = useActionState<{ ok: true } | { ok: false; error: string } | null, FormData>(saveProfile, null);
  useEffect(() => { if (state?.ok) { router.replace(next); router.refresh(); } }, [state, next, router]);

  return (
    <form action={action} className="a-up grid gap-3.5">
      <label className="label">Your name<input name="full_name" required defaultValue={initial?.full_name ?? ""} autoComplete="name" className="input" /></label>
      <fieldset className="grid gap-1.5"><legend className="text-sm font-bold mb-1">I am</legend>
        <input type="hidden" name="class_level" value={who} />
        <div className="flex flex-wrap gap-1.5">{WHO.map((w) => <button key={w} type="button" aria-pressed={who === w} onClick={() => setWho(w)} className={cx("chip", who === w && "chip-on")}>{w}</button>)}</div>
      </fieldset>
      <fieldset className="grid gap-1.5"><legend className="text-sm font-bold mb-1">Preparing for</legend>
        {exams.map((x) => <input key={x} type="hidden" name="exams" value={x} />)}
        <div className="flex flex-wrap gap-1.5">{EXAMS.map((x) => { const on = exams.includes(x); return <button key={x} type="button" aria-pressed={on} onClick={() => setExams(on ? exams.filter((y) => y !== x) : [...exams, x])} className={cx("chip rounded-xl", on && "chip-on")}>{x}</button>; })}</div>
      </fieldset>
      <div className="grid grid-cols-2 gap-2.5">
        <label className="label">Category<select name="category" defaultValue={initial?.category ?? "OPEN"} className="input">{["OPEN", "OBC-NCL", "EWS", "SC", "ST"].map((c) => <option key={c} value={c}>{c === "OPEN" ? "General" : c}</option>)}</select></label>
        <label className="label">Home state<select name="home_state" defaultValue={initial?.home_state ?? "Uttar Pradesh"} className="input">{STATES.map((s) => <option key={s}>{s}</option>)}</select></label>
      </div>
      <Submit className="btn-sun min-h-[54px] text-[17px]">{cta}</Submit>
      {state && !state.ok && <p className="text-sm text-[#b42318]">{state.error}</p>}
    </form>
  );
}
