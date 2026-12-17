import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/staff";
import { ActionForm } from "./ActionForm";
import {
  createArticle, createJob, deletePost, markRefunded, saveNote, savePlan, setApplicationStatus,
  setProgress, setRole, toggleHandled, toggleJob, togglePublished, toggleSenior,
} from "./actions";
import { cx, inr, timeAgo } from "@/lib/format";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const TABS = [
  ["bookings", "Bookings", false], ["callbacks", "Call-backs", false], ["community", "Community", false],
  ["plans", "Prices", true], ["jobs", "Jobs", true], ["news", "News", true], ["team", "Team", true],
] as const;

const STATUS: Record<string, string> = {
  paid: "bg-mint text-[#0d5c36]", pending: "bg-[#fff3c4] text-[#6b4e00]", failed: "bg-[#ffe0da] text-[#8a1c0c]", refunded: "bg-soft text-muted",
};

type Profile = { id: string; full_name: string | null; phone: string | null; category: string | null; home_state: string | null };

export default async function Admin(props: { searchParams: Promise<{ tab?: string; status?: string }> }) {
  const searchParams = await props.searchParams;
  const { db, role, name } = await requireStaff();
  const isAdmin = role === "admin";
  const tabs = TABS.filter(([, , adminOnly]) => isAdmin || !adminOnly);
  const tab = tabs.some(([k]) => k === searchParams.tab) ? searchParams.tab! : "bookings";

  // Headline numbers
  const [paid, pending, callbacks, students] = await Promise.all([
    db.from("bookings").select("amount_paise").eq("status", "paid"),
    db.from("bookings").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("callback_requests").select("id", { count: "exact", head: true }).eq("handled", false),
    db.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student"),
  ]);
  const revenue = (paid.data ?? []).reduce((s, b) => s + b.amount_paise, 0);

  const profilesFor = async (ids: string[]) => {
    if (!ids.length) return new Map<string, Profile>();
    const { data } = await db.from("profiles").select("id, full_name, phone, category, home_state").in("id", Array.from(new Set(ids)));
    return new Map((data ?? []).map((p) => [p.id, p as Profile]));
  };

  return (
    <div className="bg-[#f6f8fc] min-h-screen px-4 sm:px-8 py-6 sm:py-9">
      <div className="max-w-[1180px] mx-auto grid gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-sm text-muted">Signed in as {name} · {role}</p><h1 className="text-[clamp(28px,3.4vw,40px)] font-extrabold">Admin panel</h1></div>
          <Link href="/" className="btn-ghost min-h-[44px]">View site</Link>
        </div>

        <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))]">
          {[["Paid bookings", String(paid.data?.length ?? 0)], ["Money collected (incl. GST)", inr(revenue)], ["Unpaid checkouts", String(pending.count ?? 0)], ["Call-backs to make", String(callbacks.count ?? 0)], ["Students signed up", String(students.count ?? 0)]].map(([k, v]) => (
            <div key={k} className="p-4 rounded-[20px] bg-white"><p className="text-sm text-muted">{k}</p><p className="font-display font-extrabold text-[28px]">{v}</p></div>
          ))}
        </div>

        <nav className="flex flex-wrap gap-1.5" aria-label="Admin sections">
          {tabs.map(([k, n]) => <Link key={k} href={`/admin?tab=${k}`} aria-current={tab === k ? "page" : undefined} className={cx("grid place-items-center min-h-[44px] px-4 rounded-xl font-bold", tab === k ? "bg-ink text-white" : "bg-white")}>{n}</Link>)}
        </nav>

        {tab === "bookings" && <Bookings db={db} isAdmin={isAdmin} status={searchParams.status ?? "paid"} profilesFor={profilesFor} />}
        {tab === "callbacks" && <Callbacks db={db} />}
        {tab === "community" && <Community db={db} />}
        {tab === "plans" && isAdmin && <Plans db={db} />}
        {tab === "jobs" && isAdmin && <Jobs db={db} profilesFor={profilesFor} />}
        {tab === "news" && isAdmin && <News db={db} />}
        {tab === "team" && isAdmin && <Team db={db} />}
      </div>
    </div>
  );
}

type DB = Awaited<ReturnType<typeof requireStaff>>["db"];
const Card = ({ children, title, note }: { children: React.ReactNode; title: string; note?: string }) => (
  <section className="p-5 rounded-3xl bg-white grid gap-3.5">
    <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-xl">{title}</h2>{note && <p className="text-[13px] text-muted">{note}</p>}</div>
    {children}
  </section>
);

async function Bookings({ db, isAdmin, status, profilesFor }: { db: DB; isAdmin: boolean; status: string; profilesFor: (ids: string[]) => Promise<Map<string, Profile>> }) {
  let q = db.from("bookings").select("id, user_id, plan_id, status, amount_paise, progress, details, staff_note, created_at, paid_at, razorpay_payment_id, counselling_plans(name, steps)").order("created_at", { ascending: false }).limit(100);
  if (status !== "all") q = q.eq("status", status);
  const { data } = await q;
  const people = await profilesFor((data ?? []).map((b) => b.user_id));
  return (
    <Card title="Counselling bookings" note="Move a student along their steps after each call or round. They see it on their dashboard.">
      <div className="flex flex-wrap gap-1.5">
        {["paid", "pending", "failed", "refunded", "all"].map((s) => <Link key={s} href={`/admin?tab=bookings&status=${s}`} className={cx("chip capitalize", status === s && "chip-on")}>{s}</Link>)}
      </div>
      {(data ?? []).length === 0 && <p className="p-4 rounded-2xl bg-soft">No bookings here yet.</p>}
      {(data ?? []).map((b) => {
        const p = people.get(b.user_id);
        const plan = b.counselling_plans as unknown as { name: string; steps: string[] } | null;
        const steps = plan?.steps ?? [];
        const d = (b.details ?? {}) as Record<string, string>;
        const phone = p?.phone ? `+${p.phone}` : "—";
        return (
          <article key={b.id} className="grid gap-3 p-4 rounded-2xl border-[1.5px] border-line">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <div className="flex-[1_1_240px]"><b className="text-[17px]">{d.name || p?.full_name || "Student"}</b>
                <p className="text-sm text-muted">{phone} · rank {d.rank || "—"} · {d.category || p?.category || "—"} · {p?.home_state || "—"}</p></div>
              <span className="tag bg-sky">{plan?.name ?? b.plan_id}</span>
              <span className={cx("tag capitalize", STATUS[b.status])}>{b.status}</span>
              <b>{inr(b.amount_paise)}</b>
              <span className="text-sm text-muted">{timeAgo(b.created_at)} ago</span>
            </div>
            {b.status === "paid" && steps.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <form action={setProgress.bind(null, b.id, -1)}><button aria-label="Previous step" disabled={b.progress === 0} className="w-10 h-10 rounded-xl border-[1.5px] border-line font-extrabold disabled:opacity-40">←</button></form>
                <ol className="flex flex-wrap gap-1.5">{steps.map((s, i) => <li key={s} className={cx("px-2.5 py-1 rounded-lg text-[13px] font-bold", i < b.progress ? "bg-mint text-[#0d5c36]" : i === b.progress ? "bg-brand text-white" : "bg-soft text-muted")}>{s}</li>)}</ol>
                <form action={setProgress.bind(null, b.id, 1)}><button aria-label="Next step" disabled={b.progress >= steps.length - 1} className="w-10 h-10 rounded-xl border-[1.5px] border-line font-extrabold disabled:opacity-40">→</button></form>
                {p?.phone && <a href={`https://wa.me/${p.phone}`} className="btn min-h-[40px] bg-[#1fae6a] text-white text-sm">WhatsApp</a>}
              </div>
            )}
            <ActionForm action={saveNote} submit="Save note" className="flex flex-wrap items-end gap-2">
              <input type="hidden" name="id" value={b.id} />
              <label className="label flex-[1_1_320px]">Staff note (students don&apos;t see this)<textarea name="note" defaultValue={b.staff_note ?? ""} rows={2} className="input py-2" /></label>
            </ActionForm>
            {isAdmin && b.status === "paid" && (
              <details className="text-sm"><summary className="cursor-pointer text-muted font-semibold">Refund</summary>
                <p className="my-2 text-muted">First refund payment {b.razorpay_payment_id} in the Razorpay dashboard, then record it here.</p>
                <form action={markRefunded.bind(null, b.id)}><button className="btn-ghost min-h-[40px] text-sm">Mark as refunded</button></form>
              </details>
            )}
          </article>
        );
      })}
    </Card>
  );
}

async function Callbacks({ db }: { db: DB }) {
  const { data } = await db.from("callback_requests").select("*").order("handled").order("created_at", { ascending: false }).limit(100);
  return (
    <Card title="Call-back requests" note="From the Help page.">
      {(data ?? []).length === 0 && <p className="p-4 rounded-2xl bg-soft">No requests yet.</p>}
      {(data ?? []).map((c) => (
        <div key={c.id} className={cx("flex flex-wrap items-center gap-3 p-3.5 rounded-2xl border-[1.5px] border-line", c.handled && "opacity-60")}>
          <div className="flex-[1_1_220px]"><b>{c.name}</b><p className="text-sm text-muted">+91 {c.phone} · {timeAgo(c.created_at)} ago</p></div>
          <a href={`tel:+91${c.phone}`} className="btn-ghost min-h-[40px] text-sm">Call +91 {c.phone}</a>
          <form action={toggleHandled.bind(null, c.id, c.handled)}><button className={cx("btn min-h-[40px] text-sm", c.handled ? "bg-soft" : "bg-brand text-white")}>{c.handled ? "Mark not done" : "Mark done"}</button></form>
        </div>
      ))}
    </Card>
  );
}

async function Community({ db }: { db: DB }) {
  const { data } = await db.from("posts").select("id, body, author_name, author_role, is_senior, created_at, communities(name)").order("created_at", { ascending: false }).limit(60);
  return (
    <Card title="Latest community posts" note="Give the senior badge only after checking the student is at that college.">
      {(data ?? []).length === 0 && <p className="p-4 rounded-2xl bg-soft">No posts yet.</p>}
      {(data ?? []).map((p) => (
        <div key={p.id} className="grid gap-2 p-3.5 rounded-2xl border-[1.5px] border-line">
          <p className="text-sm text-muted"><b className="text-ink">{p.author_name}</b> · {p.author_role} · {(p.communities as unknown as { name: string } | null)?.name} · {timeAgo(p.created_at)} ago</p>
          <p className="whitespace-pre-wrap">{p.body}</p>
          <div className="flex flex-wrap gap-2">
            <form action={toggleSenior.bind(null, p.id, p.is_senior)}><button className={cx("btn min-h-[38px] text-sm", p.is_senior ? "bg-mint text-[#0d5c36]" : "bg-soft")}>{p.is_senior ? "✓ Senior badge" : "Give senior badge"}</button></form>
            <form action={deletePost.bind(null, p.id)}><button className="btn min-h-[38px] text-sm bg-[#ffe0da] text-[#8a1c0c]">Delete post</button></form>
          </div>
        </div>
      ))}
    </Card>
  );
}

async function Plans({ db }: { db: DB }) {
  const { data } = await db.from("counselling_plans").select("*").order("sort");
  return (
    <Card title="Counselling prices" note="Price before GST. Leave empty to keep booking closed for that plan. Set GST to 0 if you are not GST-registered.">
      <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))]">
        {(data ?? []).map((p) => (
          <ActionForm key={p.id} action={savePlan} submit={`Save ${p.name}`} className="grid gap-2.5 p-4 rounded-2xl border-[1.5px] border-line">
            <input type="hidden" name="id" value={p.id} />
            <b className="text-lg">{p.name}</b>
            <label className="label">Price (₹, before GST)<input name="price" type="number" min={1} step="1" defaultValue={p.price_paise ? p.price_paise / 100 : ""} placeholder="Not set" className="input" /></label>
            <label className="label">GST %<input name="gst" type="number" min={0} max={28} step="0.01" defaultValue={Number(p.gst_percent)} className="input" /></label>
            <label className="flex items-center gap-2 text-sm font-semibold"><input name="active" type="checkbox" defaultChecked={p.active} className="w-5 h-5" />Show on site</label>
          </ActionForm>
        ))}
      </div>
    </Card>
  );
}

async function Jobs({ db, profilesFor }: { db: DB; profilesFor: (ids: string[]) => Promise<Map<string, Profile>> }) {
  const [{ data: jobs }, { data: apps }] = await Promise.all([
    db.from("jobs").select("*").order("created_at", { ascending: false }),
    db.from("job_applications").select("job_id, user_id, status, created_at").order("created_at", { ascending: false }).limit(200),
  ]);
  const people = await profilesFor((apps ?? []).map((a) => a.user_id));
  return (
    <>
      <Card title="Post a job">
        <ActionForm action={createJob} submit="Post job" reset className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))]">
          <label className="label">Job title<input name="title" required className="input" /></label>
          <label className="label">Company<input name="company" required className="input" /></label>
          <label className="label">Location<input name="location" required className="input" placeholder="Remote, Lucknow…" /></label>
          <label className="label">Type<select name="type" className="input"><option>Internship</option><option>Part-time</option><option>Full-time</option></select></label>
          <label className="label">Pay<input name="pay" className="input" placeholder="₹10,000 a month" /></label>
          <label className="label">Duration<input name="duration" className="input" placeholder="3 months" /></label>
          <label className="label">What they&apos;ll do (one per line)<textarea name="tasks" rows={3} className="input py-2" /></label>
          <label className="label">Skills (comma separated)<input name="skills" className="input" placeholder="React, CSS" /></label>
          <label className="flex items-center gap-2 text-sm font-semibold"><input name="remote" type="checkbox" className="w-5 h-5" />Remote</label>
        </ActionForm>
      </Card>
      <Card title="Jobs and applicants">
        {(jobs ?? []).map((j) => {
          const list = (apps ?? []).filter((a) => a.job_id === j.id);
          return (
            <div key={j.id} className={cx("grid gap-2.5 p-4 rounded-2xl border-[1.5px] border-line", !j.active && "opacity-60")}>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex-[1_1_220px]"><b>{j.title}</b><p className="text-sm text-muted">{j.company} · {j.location} · {j.type}</p></div>
                <span className="tag bg-sky">{list.length} applicants</span>
                <form action={toggleJob.bind(null, j.id, j.active)}><button className="btn-ghost min-h-[40px] text-sm">{j.active ? "Hide job" : "Show job"}</button></form>
              </div>
              {list.map((a) => {
                const p = people.get(a.user_id);
                return (
                  <div key={a.user_id} className="flex flex-wrap items-center gap-2 pl-3 border-l-2 border-line">
                    <span className="flex-[1_1_200px] text-sm"><b>{p?.full_name ?? "Student"}</b> · {p?.phone ? `+${p.phone}` : "—"}</span>
                    {["applied", "shortlisted", "rejected", "hired"].map((s) => (
                      <form key={s} action={setApplicationStatus.bind(null, a.job_id, a.user_id, s)}><button className={cx("chip capitalize min-h-[34px] text-xs", a.status === s && "chip-on")}>{s}</button></form>
                    ))}
                  </div>
                );
              })}
            </div>
          );
        })}
      </Card>
    </>
  );
}

async function News({ db }: { db: DB }) {
  const { data } = await db.from("articles").select("id, slug, tag, title, published, published_at").order("published_at", { ascending: false });
  return (
    <>
      <Card title="Write an update">
        <ActionForm action={createArticle} submit="Save article" reset>
          <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))]">
            <label className="label">Title<input name="title" required className="input" /></label>
            <label className="label">Topic<select name="tag" className="input">{["JoSAA", "CSAB", "NEET", "AKTU", "Exams", "Cut-offs"].map((t) => <option key={t}>{t}</option>)}</select></label>
            <label className="label">Minutes to read<input name="read_mins" type="number" min={1} max={30} defaultValue={4} className="input" /></label>
          </div>
          <label className="label">One-line summary<input name="summary" required className="input" /></label>
          <label className="label">Article<textarea name="body" rows={8} className="input py-2" placeholder="Write in plain words. Leave a blank line between paragraphs." /></label>
          <label className="flex items-center gap-2 text-sm font-semibold"><input name="published" type="checkbox" defaultChecked className="w-5 h-5" />Publish now</label>
        </ActionForm>
      </Card>
      <Card title="All updates">
        {(data ?? []).map((a) => (
          <div key={a.id} className="flex flex-wrap items-center gap-3 p-3.5 rounded-2xl border-[1.5px] border-line">
            <span className="tag bg-sky">{a.tag}</span>
            <Link href={`/news/${a.slug}`} className="flex-[1_1_240px] font-bold">{a.title}</Link>
            <form action={togglePublished.bind(null, a.id, a.published)}><button className={cx("btn min-h-[40px] text-sm", a.published ? "bg-mint text-[#0d5c36]" : "bg-soft")}>{a.published ? "Published · unpublish" : "Draft · publish"}</button></form>
          </div>
        ))}
      </Card>
    </>
  );
}

async function Team({ db }: { db: DB }) {
  const { data } = await db.from("profiles").select("full_name, phone, role").in("role", ["admin", "counsellor"]).order("role");
  return (
    <Card title="Team" note="Counsellors can see bookings, call-backs and community. Admins can do everything.">
      {(data ?? []).map((p) => <div key={p.phone} className="flex items-center gap-3 p-3 rounded-2xl bg-soft"><b className="flex-1">{p.full_name ?? "—"}</b><span className="text-sm text-muted">+{p.phone}</span><span className="tag bg-sky capitalize">{p.role}</span></div>)}
      <ActionForm action={setRole} submit="Set role" reset className="flex flex-wrap items-end gap-2.5">
        <label className="label flex-[1_1_200px]">Mobile number (they must log in once first)<input name="phone" type="tel" inputMode="numeric" required className="input" /></label>
        <label className="label">Role<select name="role" className="input"><option value="counsellor">Counsellor</option><option value="admin">Admin</option><option value="student">Remove access</option></select></label>
      </ActionForm>
    </Card>
  );
}
