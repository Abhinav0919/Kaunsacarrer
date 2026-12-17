import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero, Floating } from "@/components/PageHero";
import { Checkout } from "./Checkout";
import { createClient } from "@/lib/supabase/server";
import { inr, cx } from "@/lib/format";
import { totalWithGst } from "@/lib/razorpay";

export async function generateMetadata(props: { params: Promise<{ plan: string }> }): Promise<Metadata> {
  const params = await props.params;
  return { title: `${params.plan.toUpperCase()} counselling` };
}

export default async function CounsellingPage(props: { params: Promise<{ plan: string }> }) {
  const params = await props.params;
  const supabase = await createClient();
  const { data: plans } = await supabase.from("counselling_plans").select("*").order("sort");
  const plan = plans?.find((p) => p.id === params.plan);
  if (!plan) notFound();
  const { data: { user } } = await supabase.auth.getUser();
  let paid = false;
  if (user) {
    const { data: b } = await supabase.from("bookings").select("id").eq("user_id", user.id).eq("plan_id", plan.id).eq("status", "paid").limit(1);
    paid = !!b?.length;
  }
  const steps = (plan.steps as string[]) ?? [];

  return (
    <>
      <PageHero bg="#e8f0ff" ink="#3f4b6b" crumb="Counselling" title="Expert counselling at one fixed price"
        intro="Pick your counselling, tell us about your rank, and pay once. Your counsellor calls you within a day."
        art={<div className="grid grid-cols-3 gap-2.5 p-5 rounded-3xl bg-white">
          {steps.slice(0, 6).map((s, i) => (
            <div key={s} className={cx("rounded-2xl p-3 text-center text-[13px] font-bold", i < 2 ? "bg-mint" : i === 2 ? "bg-[#dbeafe] a-pulse" : "bg-soft text-muted")}>{i < 2 ? "✓ " : ""}{s}</div>
          ))}
          <Floating className="a-bob -bottom-4 -left-3" dark>Counsellor on call</Floating>
        </div>}>
        <div className="flex flex-wrap gap-2 mt-2" role="tablist">
          {plans!.map((p) => (
            <Link key={p.id} href={`/counselling/${p.id}`} role="tab" aria-selected={p.id === plan.id}
              className={cx("min-h-[48px] inline-flex items-center px-5 rounded-2xl font-bold", p.id === plan.id ? "bg-ink text-white" : "bg-white")}>{p.name}</Link>
          ))}
        </div>
      </PageHero>

      <section className="px-4 sm:px-8 lg:px-12 py-8 sm:py-10 pb-20">
        <div className="max-w-[1100px] mx-auto flex flex-wrap gap-7 items-start">
          <div className="flex-[999_1_440px] grid gap-7">
            <div className="grid gap-2"><h2 className="text-[clamp(26px,3vw,36px)] font-extrabold">{plan.name} counselling</h2><p className="text-[17px] text-muted">{plan.description}</p></div>
            <div className="grid gap-2.5"><h3 className="text-xl">What you get</h3>
              {(plan.includes as string[]).map((x) => <p key={x} className="flex gap-3"><span className="grid place-items-center flex-none w-[26px] h-[26px] rounded-full bg-mint text-[#0d5c36] font-extrabold text-sm">✓</span>{x}</p>)}
            </div>
            <div className="grid gap-3"><h3 className="text-xl">How it runs</h3>
              <ol className="grid gap-2.5 grid-cols-[repeat(auto-fit,minmax(min(100%,150px),1fr))]">
                {steps.map((s, i) => <li key={s} className="a-up lift rounded-2xl p-4 bg-sky-tint"><span className="text-[13px] text-muted">Step {i + 1}</span><b className="block">{s}</b></li>)}
              </ol>
            </div>
          </div>
          <div className="flex-[1_1_320px] max-w-[400px] w-full">
            <Checkout planId={plan.id} planName={plan.name}
              price={plan.price_paise ? inr(plan.price_paise) : null}
              total={plan.price_paise ? inr(totalWithGst(plan.price_paise, Number(plan.gst_percent))) : null}
              gst={Number(plan.gst_percent)} signedIn={!!user} alreadyPaid={paid} />
          </div>
        </div>
      </section>
    </>
  );
}
