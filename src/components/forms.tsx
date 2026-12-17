"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { requestCallback, subscribeNewsletter } from "@/app/actions";

type R = { ok: true } | { ok: false; error: string } | null;

export function Submit({ children, className = "btn-dark" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className={`${className} disabled:opacity-60`}>{pending ? "Please wait…" : children}</button>;
}

export function NewsletterForm() {
  const [state, action] = useActionState<R, FormData>(subscribeNewsletter, null);
  if (state?.ok) return <p className="a-pop font-bold text-[17px]">You&apos;re on the list. We&apos;ll email you before each round.</p>;
  return (
    <form action={action} className="flex flex-wrap gap-2.5">
      <label htmlFor="nl-email" className="sr-only">Email</label>
      <input id="nl-email" name="email" type="email" required placeholder="Your email" className="input flex-[1_1_220px] border-0 min-h-[52px]" />
      <Submit>Get updates</Submit>
      <p className="basis-full text-[13px] text-[#3f4b6b]">{state && !state.ok ? state.error : "No spam. Unsubscribe anytime."}</p>
    </form>
  );
}

export function CallbackForm() {
  const [state, action] = useActionState<R, FormData>(requestCallback, null);
  if (state?.ok) return <p className="a-pop font-bold text-brandlight">Thanks! We&apos;ll call you within working hours.</p>;
  return (
    <form action={action} className="grid gap-2.5">
      <label className="label">Name<input name="name" required className="input border-0" autoComplete="name" /></label>
      <label className="label">Mobile<input name="phone" type="tel" inputMode="tel" required className="input border-0" autoComplete="tel" /></label>
      <Submit className="btn-sun">Call me back</Submit>
      {state && !state.ok && <p className="text-sm text-[#ffd9d0]">{state.error}</p>}
    </form>
  );
}
