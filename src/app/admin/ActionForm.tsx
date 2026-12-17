"use client";
import { useActionState, useEffect, useRef } from "react";
import { Submit } from "@/components/forms";

type R = { ok: true; msg?: string } | { ok: false; error: string } | null;

/** A form that runs a server action and shows its result underneath. */
export function ActionForm({ action, children, submit, reset, className = "grid gap-3" }: {
  action: (s: unknown, f: FormData) => Promise<Exclude<R, null>>; children: React.ReactNode; submit: string; reset?: boolean; className?: string;
}) {
  const [state, run] = useActionState<R, FormData>(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.ok && reset) ref.current?.reset(); }, [state, reset]);
  return (
    <form ref={ref} action={run} className={className}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Submit className="btn-dark min-h-[44px]">{submit}</Submit>
        {state && <span role="status" className={state.ok ? "text-sm font-bold text-[#16864f]" : "text-sm font-bold text-[#b42318]"}>{state.ok ? state.msg ?? "Done" : state.error}</span>}
      </div>
    </form>
  );
}
