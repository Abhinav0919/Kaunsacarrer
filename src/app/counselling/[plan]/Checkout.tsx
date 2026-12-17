"use client";
import Link from "next/link";
import { useState } from "react";
import { cx } from "@/lib/format";

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
declare global {
  interface Window { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: () => void) => void } }
}

function loadRazorpay() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export function Checkout({ planId, planName, price, total, gst, signedIn, alreadyPaid }: {
  planId: string; planName: string; price: string | null; total: string | null; gst: number; signedIn: boolean; alreadyPaid: boolean;
}) {
  const [step, setStep] = useState(alreadyPaid ? 3 : 1);
  const [details, setDetails] = useState({ name: "", rank: "", category: "OPEN" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pay() {
    setBusy(true); setError("");
    try {
      if (!(await loadRazorpay())) throw new Error("Could not load the payment window. Check your connection.");
      const r = await fetch("/api/payments/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ planId, details }) });
      const o = await r.json();
      if (!r.ok) throw new Error(o.error || "Could not start payment.");
      const rz = new window.Razorpay!({
        key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency,
        name: "KaunsaCareer", description: `${o.planName} counselling`,
        prefill: { name: details.name, contact: o.phone },
        theme: { color: "#0a0a0a" },
        handler: async (resp: RazorpayResponse) => {
          const v = await fetch("/api/payments/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resp) });
          if (v.ok) setStep(3); else setError("Payment received but not verified yet. We'll confirm on WhatsApp shortly.");
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on("payment.failed", () => setError("Payment failed. No money was taken, or it will be refunded by your bank."));
      rz.open();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="a-up a-d2 card p-6 grid gap-4">
      <div className="flex gap-1.5" aria-label="Checkout steps">{[1, 2, 3].map((n) => <span key={n} className={cx("flex-1 h-1.5 rounded-full", n <= step ? "bg-coral" : "bg-line")} />)}</div>
      <div className="flex justify-between items-baseline gap-2.5 font-display font-extrabold text-xl"><span>{planName}</span><span>{price ?? "Coming soon"}</span></div>

      {!price && step < 3 && <p className="p-3 rounded-xl bg-butter text-sm">Booking for this plan opens soon. Ask us on WhatsApp meanwhile.</p>}

      {price && step === 1 && (
        signedIn ? (
          <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
            <p className="text-sm font-bold text-muted">Step 1 of 3 · Your details</p>
            <label className="label">Student name<input required value={details.name} onChange={(e) => setDetails({ ...details, name: e.target.value })} className="input" autoComplete="name" /></label>
            <label className="label">Rank or score<input required inputMode="numeric" value={details.rank} onChange={(e) => setDetails({ ...details, rank: e.target.value })} className="input" /></label>
            <label className="label">Category<select value={details.category} onChange={(e) => setDetails({ ...details, category: e.target.value })} className="input">
              {["OPEN", "OBC-NCL", "EWS", "SC", "ST"].map((c) => <option key={c} value={c}>{c === "OPEN" ? "General" : c}</option>)}</select></label>
            <button type="submit" className="btn-dark min-h-[52px]">Continue to payment</button>
          </form>
        ) : (
          <div className="grid gap-3"><p className="text-muted">Log in with your mobile number to book. It takes 30 seconds.</p>
            <Link href={`/login?next=/counselling/${planId}`} className="btn-dark min-h-[52px]">Log in to book</Link></div>
        )
      )}

      {price && step === 2 && (
        <div className="grid gap-3">
          <p className="text-sm font-bold text-muted">Step 2 of 3 · Pay securely</p>
          <div className="grid gap-1.5 p-3.5 rounded-2xl bg-sky-tint text-[15px]">
            <p className="flex justify-between"><span>{planName} counselling</span><b>{price}</b></p>
            <p className="flex justify-between"><span>GST ({gst}%)</span><b>included in total</b></p>
            <p className="flex justify-between border-t border-[#d5dbef] pt-1.5"><span>Total</span><b>{total}</b></p>
          </div>
          <button type="button" onClick={pay} disabled={busy} className="btn-sun min-h-[54px] font-extrabold disabled:opacity-60">{busy ? "Opening payment…" : `Pay ${total} with Razorpay`}</button>
          <button type="button" onClick={() => setStep(1)} className="min-h-[44px] text-muted font-semibold">Back to details</button>
        </div>
      )}

      {step === 3 && (
        <div className="grid gap-3 text-center justify-items-center py-2.5">
          <span className="a-pop grid place-items-center w-16 h-16 rounded-full bg-mint text-[#0d5c36] text-3xl font-extrabold">✓</span>
          <h3 className="text-[22px]">Booking confirmed</h3>
          <p className="text-muted">Your {planName} counsellor will call you within 24 hours. Your receipt is in your dashboard.</p>
          <Link href="/dashboard" className="btn-dark w-full">Go to my dashboard</Link>
        </div>
      )}

      {error && <p className="p-3 rounded-xl bg-[#ffe0da] text-sm">{error}</p>}
      <p className="text-[13px] text-muted text-center">Payments by Razorpay: UPI, cards and net banking.</p>
    </div>
  );
}
