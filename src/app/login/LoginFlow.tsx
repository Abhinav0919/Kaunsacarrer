"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cx } from "@/lib/format";
import { safeNext } from "@/lib/safe-next";
import { ProfileForm } from "@/components/ProfileForm";


export function LoginFlow() {
  const supabase = createClient();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [wait, setWait] = useState(0);

  useEffect(() => { if (wait > 0) { const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); } }, [wait]);

  const e164 = "+91" + phone.replace(/\D/g, "").slice(-10);

  async function sendOtp(e?: React.FormEvent) {
    e?.preventDefault(); setError("");
    if (phone.replace(/\D/g, "").length !== 10) { setError("Enter your 10-digit mobile number."); return; }
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({ phone: e164 });
    setBusy(false);
    if (error?.code === "phone_provider_disabled") { setError("Mobile login is opening soon. Until then, leave your number on the Help page and we'll call you."); return; }
    if (error) { setError(error.status === 429 ? "Too many codes requested. Wait a few minutes and try again." : "Could not send the code. Check the number and try again."); return; }
    setStep(2); setWait(30);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault(); setError(""); setBusy(true);
    const { data, error } = await supabase.auth.verifyOtp({ phone: e164, token: code, type: "sms" });
    if (error || !data.user) { setBusy(false); setError(error?.message?.toLowerCase().includes("expired") ? "That code has expired. Tap Resend code." : "That code didn't match. Check it and try again."); return; }
    const { data: p } = await supabase.from("profiles").select("full_name").eq("id", data.user.id).single();
    setBusy(false);
    if (p?.full_name) { router.replace(next); router.refresh(); } else setStep(3);
  }

  const digits = code.replace(/\D/g, "").slice(0, 6);

  return (
    <div className="w-full max-w-[420px] grid gap-5">
      <div className="flex gap-1.5" aria-label="Progress">{[1, 2, 3].map((n) => <span key={n} className={cx("flex-1 h-1.5 rounded-full transition-colors", n <= step ? "bg-coral" : "bg-line")} />)}</div>

      {step === 1 && (
        <form onSubmit={sendOtp} className="a-up grid gap-4">
          <div className="grid gap-1.5"><h2 className="text-3xl font-extrabold">Log in or sign up</h2><p className="text-muted">We&apos;ll send a 6-digit code to your mobile.</p></div>
          <label className="label" htmlFor="ph">Mobile number
            <span className="flex items-stretch rounded-2xl border-[1.5px] border-[#cfd9ec] overflow-hidden">
              <span className="grid place-items-center px-3.5 bg-soft font-bold">+91</span>
              <input id="ph" type="tel" inputMode="numeric" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98765 43210" className="flex-1 min-h-[54px] px-3.5 text-lg outline-none" />
            </span>
          </label>
          <button type="submit" disabled={busy} className="btn-dark min-h-[54px] text-[17px] disabled:opacity-60">{busy ? "Sending…" : "Send code"}</button>
          <p className="text-[13px] text-muted">By continuing you agree to our <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy policy</Link>.</p>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={verify} className="a-up grid gap-4">
          <div className="grid gap-1.5"><h2 className="text-3xl font-extrabold">Enter the code</h2>
            <p className="text-muted">Sent to {e164}. <button type="button" onClick={() => { setStep(1); setCode(""); }} className="text-cobalt font-bold">Change</button></p></div>
          <label htmlFor="code" className="relative grid grid-cols-6 gap-2">
            <span className="sr-only">6-digit code</span>
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} aria-hidden="true" className={cx("grid place-items-center min-h-[58px] rounded-2xl border-2 bg-soft font-display font-extrabold text-2xl", i === digits.length ? "border-coral" : digits[i] ? "border-ink" : "border-line")}>{digits[i] ?? ""}</span>
            ))}
            <input id="code" autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={digits} onChange={(e) => setCode(e.target.value)}
              className="absolute inset-0 opacity-0 text-base" />
          </label>
          <button type="submit" disabled={busy || digits.length !== 6} className="btn-dark min-h-[54px] text-[17px] disabled:opacity-60">{busy ? "Checking…" : "Verify"}</button>
          <button type="button" disabled={wait > 0 || busy} onClick={() => sendOtp()} className="text-sm text-muted font-semibold disabled:opacity-70">{wait > 0 ? `Resend in 0:${String(wait).padStart(2, "0")}` : "Resend code"}</button>
        </form>
      )}

      {step === 3 && (
        <div className="grid gap-3.5">
          <div className="grid gap-1.5"><h2 className="text-3xl font-extrabold">Tell us about you</h2><p className="text-muted">So we can show the right colleges and reminders.</p></div>
          <ProfileForm next={next} cta="Create my account" />
        </div>
      )}

      {error && <p className="p-3 rounded-xl bg-[#ffe0da] text-sm" role="alert">{error}</p>}
    </div>
  );
}
