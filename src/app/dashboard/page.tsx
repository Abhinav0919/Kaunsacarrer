import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { moveChoice, signOut, toggleChecklist, toggleChoice } from "@/app/actions";
import { EXAMS, REPORT_CHECKLIST } from "@/data/content";
import { cx, inr } from "@/lib/format";

export const metadata: Metadata = { title: "My dashboard" };
export const dynamic = "force-dynamic";

function greeting() {
  const h = Number(new Intl.DateTimeFormat("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" }).format(new Date()));
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

  const [{ data: profile }, { data: choices }, { data: bookings }, { data: apps }, { data: groups }, { data: reminders }, { data: checklist }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("choices").select("college_id, branch, position, colleges(name, short_code)").eq("user_id", user.id).order("position"),
    supabase.from("bookings").select("id, plan_id, status, amount_paise, progress, created_at, counselling_plans(name, steps)").eq("user_id", user.id).order("created_at", { ascending: false }),
    supabase.from("job_applications").select("status, jobs(title, company)").eq("user_id", user.id),
    supabase.from("community_members").select("communities(name, slug, color)").eq("user_id", user.id),
    supabase.from("exam_reminders").select("exam_slug").eq("user_id", user.id),
    supabase.from("report_checklist").select("item").eq("user_id", user.id),
  ]);

  const fields = [profile?.full_name, profile?.class_level, profile?.category, profile?.home_state, profile?.exams?.length ? 1 : null];
  const pct = Math.round((fields.filter(Boolean).length / fields.length) * 100);
  const active = bookings?.find((b) => b.status === "paid");
  const activePlan = active?.counselling_plans as unknown as { name: string; steps: string[] } | null;
  const done = new Set((checklist ?? []).map((c) => c.item));
  const remindedExams = EXAMS.filter((e) => reminders?.some((r) => r.exam_slug === e.slug));
  const colleges = (choices ?? []).filter((c) => c.branch !== "");
  const savedColleges = (choices ?? []).filter((c) => c.branch === "");

  return (
    <div className="bg-[#f6f8fc] min-h-screen px-4 sm:px-8 lg:px-10 py-6 sm:py-9 pb-16">
      <div className="max-w-[1120px] mx-auto grid gap-5">
        <div className="a-up flex flex-wrap gap-5 items-center justify-between p-6 rounded-[26px] bg-sky">
          <div className="flex-[1_1_360px] grid gap-2">
            <h1 className="text-[clamp(28px,3.4vw,40px)] font-extrabold">{greeting()}, {profile?.full_name || "there"}</h1>
            <p className="text-[#3f4b6b]">{active ? `Your ${activePlan?.name} counselling is active.` : colleges.length ? "Your choice list is taking shape. Book counselling to get it checked." : "Start by predicting your colleges."}</p>
          </div>
          <div className="flex items-center gap-4 rounded-[20px] bg-white px-4 py-3.5">
            <svg width="96" height="96" viewBox="0 0 100 100" role="img" aria-label={`Profile ${pct}% complete`}>
              <circle cx="50" cy="50" r="42" fill="none" stroke="#e3e8f3" strokeWidth="10" />
              <circle className="a-ring" cx="50" cy="50" r="42" fill="none" stroke="#ff6b4a" strokeWidth="10" strokeLinecap="round" strokeDasharray="264" strokeDashoffset={264 - (264 * pct) / 100} transform="rotate(-90 50 50)" />
              <text x="50" y="57" textAnchor="middle" fontWeight="800" fontSize="22" fill="#0a0a0a">{pct}%</text>
            </svg>
            <div className="grid gap-1"><b>Profile complete</b><Link href="/dashboard/profile" className="text-sm font-bold text-cobalt">Edit profile →</Link>
              <form action={signOut}><button className="text-sm text-muted font-semibold">Log out</button></form></div>
          </div>
        </div>

        <div className="a-up a-d1 grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))]">
          {[["/predictor", "Choice list", String(colleges.length), "Branches saved"],
            ["/colleges", "Saved colleges", String(savedColleges.length), "From the colleges page"],
            ["/counselling/josaa", "Counselling", active ? activePlan?.name ?? "Active" : "None yet", active ? "Booked and paid" : "Book a plan"],
            ["/exams", "Exam reminders", String(remindedExams.length), remindedExams[0] ? `Next: ${remindedExams[0].name}, ${remindedExams[0].when}` : "Set reminders"]].map(([h, t, v, s]) => (
            <Link key={t} href={h} className="lift p-4 rounded-[20px] bg-white grid gap-1"><span className="text-sm text-muted">{t}</span><b className="font-display font-extrabold text-[30px]">{v}</b><span className="text-[13px] font-bold text-muted">{s}</span></Link>
          ))}
        </div>

        <div className="flex flex-wrap gap-5 items-start">
          <div className="flex-[1.5_1_460px] grid gap-5">
            {active && activePlan && (
              <section className="a-up a-d2 p-5 rounded-3xl bg-white grid gap-4">
                <div className="flex justify-between items-center gap-2.5 flex-wrap"><h2 className="text-xl">{activePlan.name} counselling tracker</h2><span className="tag bg-peach">Paid {inr(active.amount_paise)}</span></div>
                <ol className="flex overflow-x-auto pb-2">
                  {activePlan.steps.map((s, i) => {
                    const cur = active.progress;
                    return (
                      <li key={s} className="relative flex-[1_0_82px] grid justify-items-center gap-1.5">
                        {i < activePlan.steps.length - 1 && <span className={cx("absolute top-[17px] left-1/2 w-full h-1", i < cur ? "bg-[#1fae6a]" : "bg-line")} />}
                        <span className={cx("relative z-10 grid place-items-center w-[38px] h-[38px] rounded-full font-extrabold text-sm", i < cur ? "bg-[#1fae6a] text-white" : i === cur ? "bg-coral text-white a-pulse" : "bg-[#eef1f7] text-muted")}>{i < cur ? "✓" : i + 1}</span>
                        <span className="text-[13px] font-semibold text-center leading-tight">{s}</span>
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}

            <section className="a-up a-d2 p-5 rounded-3xl bg-white grid gap-3">
              <div className="flex justify-between items-baseline gap-2.5 flex-wrap"><h2 className="text-xl">My choice list</h2><span className="text-[13px] text-muted">Top = most wanted</span></div>
              {colleges.length === 0 && <p className="p-4 rounded-2xl bg-soft">No choices yet. Save branches from the predictor.</p>}
              {colleges.map((c, i) => {
                const col = c.colleges as unknown as { name: string; short_code: string } | null;
                return (
                  <div key={c.college_id + c.branch} className="flex items-center gap-3 p-2.5 rounded-2xl border-[1.5px] border-line">
                    <span className="grid place-items-center flex-none w-[34px] h-[34px] rounded-[10px] bg-ink text-white font-extrabold text-sm">{i + 1}</span>
                    <div className="flex-1"><b className="text-[15px]">{col?.name}</b><p className="text-[13px] text-muted">{c.branch}</p></div>
                    <form action={moveChoice.bind(null, c.college_id, c.branch, -1)}><button aria-label="Move up" disabled={i === 0} className="w-10 h-10 rounded-[10px] border-[1.5px] border-line font-extrabold disabled:opacity-40">↑</button></form>
                    <form action={moveChoice.bind(null, c.college_id, c.branch, 1)}><button aria-label="Move down" disabled={i === colleges.length - 1} className="w-10 h-10 rounded-[10px] border-[1.5px] border-line font-extrabold disabled:opacity-40">↓</button></form>
                    <form action={toggleChoice.bind(null, c.college_id, c.branch, "/dashboard")}><button aria-label="Remove" className="w-10 h-10 rounded-[10px] border-[1.5px] border-line">×</button></form>
                  </div>
                );
              })}
              <Link href="/predictor" className="font-bold text-cobalt">+ Add colleges from the predictor</Link>
            </section>
          </div>

          <div className="flex-[1_1_320px] grid gap-5">
            <section className="a-up a-d2 p-5 rounded-3xl bg-ink text-white grid gap-3">
              <div className="flex justify-between items-center"><h2 className="text-xl text-white">Before you report</h2><b>{done.size}/{REPORT_CHECKLIST.length}</b></div>
              <div className="h-2.5 rounded-full bg-white/15 overflow-hidden"><span className="block h-full bg-sun transition-all" style={{ width: `${(done.size / REPORT_CHECKLIST.length) * 100}%` }} /></div>
              {REPORT_CHECKLIST.map((item) => {
                const on = done.has(item);
                return (
                  <form key={item} action={toggleChecklist.bind(null, item)}>
                    <button aria-pressed={on} className="w-full flex items-center gap-3 min-h-[44px] px-2.5 rounded-xl bg-white/5 text-left">
                      <span className={cx("grid place-items-center flex-none w-[26px] h-[26px] rounded-lg font-extrabold text-sm text-white", on ? "bg-sun" : "bg-white/20")}>{on ? "✓" : ""}</span>
                      <span className={on ? "opacity-60" : ""}>{item}</span>
                    </button>
                  </form>
                );
              })}
            </section>

            <section className="p-5 rounded-3xl bg-white grid gap-2.5">
              <h2 className="text-xl">Job applications</h2>
              {(apps ?? []).length === 0 && <Link href="/jobs" className="text-cobalt font-bold">Browse jobs →</Link>}
              {apps?.map((a, i) => {
                const j = a.jobs as unknown as { title: string; company: string } | null;
                return <div key={i} className="flex items-center gap-3 p-2.5 rounded-2xl bg-soft"><span className="flex-1"><b className="block text-[15px]">{j?.title}</b><span className="text-[13px] text-muted">{j?.company}</span></span><span className="tag bg-[#dbe8ff] text-[#123f8c] capitalize">{a.status}</span></div>;
              })}
            </section>

            <section className="p-5 rounded-3xl bg-white grid gap-2.5">
              <h2 className="text-xl">My groups</h2>
              {(groups ?? []).length === 0 && <Link href="/community" className="text-cobalt font-bold">Find a group →</Link>}
              {groups?.map((g, i) => {
                const c = g.communities as unknown as { name: string; slug: string; color: string } | null;
                return c && <Link key={i} href={`/community?g=${c.slug}`} className="lift flex items-center gap-3 p-2.5 rounded-2xl bg-soft"><span className="grid place-items-center w-[38px] h-[38px] rounded-[10px] text-white font-extrabold" style={{ background: c.color }}>{c.name[0]}</span><b className="flex-1 text-[15px]">{c.name}</b></Link>;
              })}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
