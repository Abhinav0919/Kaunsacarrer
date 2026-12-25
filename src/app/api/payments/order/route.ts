import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { withinLimit } from "@/lib/limits";
import { createOrder, totalWithGst } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  if (!(await withinLimit("order", user.id, 10, 3600))) return NextResponse.json({ error: "Too many tries. Please wait an hour or message us." }, { status: 429 });

  const body = await req.json().catch(() => null) as { planId?: string; details?: Record<string, string> } | null;
  if (!body?.planId) return NextResponse.json({ error: "Choose a plan." }, { status: 400 });

  // Price always comes from the database, never from the browser.
  const { data: plan } = await supabase.from("counselling_plans").select("id, name, price_paise, gst_percent, active").eq("id", String(body.planId)).single();
  if (!plan?.active) return NextResponse.json({ error: "This plan is not available." }, { status: 404 });
  if (!plan.price_paise) return NextResponse.json({ error: "Booking opens soon for this plan." }, { status: 409 });

  const amount = totalWithGst(plan.price_paise, Number(plan.gst_percent));
  const details = {
    name: String(body.details?.name ?? "").slice(0, 80),
    rank: String(body.details?.rank ?? "").slice(0, 12),
    category: String(body.details?.category ?? "").slice(0, 12),
  };

  const admin = createAdminClient();
  const { data: booking, error } = await admin.from("bookings")
    .insert({ user_id: user.id, plan_id: plan.id, amount_paise: amount, details }).select("id").single();
  if (error || !booking) return NextResponse.json({ error: "Could not start booking." }, { status: 500 });

  try {
    const order = await createOrder(amount, booking.id.slice(0, 40), { booking_id: booking.id, plan: plan.id });
    await admin.from("bookings").update({ razorpay_order_id: order.id }).eq("id", booking.id);
    return NextResponse.json({
      orderId: order.id, amount: order.amount, currency: order.currency, bookingId: booking.id,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, planName: plan.name, phone: user.phone ?? "",
    });
  } catch {
    await admin.from("bookings").update({ status: "failed" }).eq("id", booking.id);
    return NextResponse.json({ error: "Payment service is busy. Try again." }, { status: 502 });
  }
}
