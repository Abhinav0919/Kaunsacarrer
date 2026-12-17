import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verifyWebhookSignature } from "@/lib/razorpay";

// Razorpay calls this even if the student closes the tab after paying.
// Dashboard > Webhooks: URL https://YOUR-SITE/api/payments/webhook, events payment.captured and payment.failed.
export async function POST(req: NextRequest) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!sig || !verifyWebhookSignature(raw, sig)) return NextResponse.json({ error: "bad signature" }, { status: 400 });

  const evt = JSON.parse(raw) as { event: string; payload?: { payment?: { entity?: { id: string; order_id: string } } } };
  const p = evt.payload?.payment?.entity;
  if (!p?.order_id) return NextResponse.json({ ok: true });

  const admin = createAdminClient();
  if (evt.event === "payment.captured") {
    await admin.from("bookings").update({ status: "paid", razorpay_payment_id: p.id, paid_at: new Date().toISOString() })
      .eq("razorpay_order_id", p.order_id).neq("status", "refunded");
  } else if (evt.event === "payment.failed") {
    await admin.from("bookings").update({ status: "failed" }).eq("razorpay_order_id", p.order_id).eq("status", "pending");
  }
  return NextResponse.json({ ok: true });
}
