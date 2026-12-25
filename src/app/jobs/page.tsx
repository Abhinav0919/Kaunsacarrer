import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Floating } from "@/components/PageHero";
import { BriefcaseArt } from "@/components/art";
import { createClient } from "@/lib/supabase/server";
import { applyJob } from "@/app/actions";
import { cx } from "@/lib/format";

export const metadata: Metadata = { title: "Jobs and internships" };
const TYPES = ["All", "Internship", "Part-time", "Full-time"];

export default async function JobsPage(props: { searchParams: Promise<{ q?: string; type?: string; remote?: string; job?: string }> }) {
  const searchParams = await props.searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const q = (searchParams.q ?? "").trim();
  const type = searchParams.type ?? "All";
  const remote = searchParams.remote === "1";

  let query = supabase.from("jobs").select("*").order("created_at", { ascending: false });
  if (type !== "All") query = query.eq("type", type);
  if (remote) query = query.eq("remote", true);
  if (q) query = query.or(`title.ilike.%${q.replace(/[%,()]/g, "")}%,company.ilike.%${q.replace(/[%,()]/g, "")}%`);
  const { data: jobs } = await query;
  const { data: apps } = user ? await supabase.from("job_applications").select("job_id").eq("user_id", user.id) : { data: [] };
  const applied = new Set((apps ?? []).map((a) => a.job_id));
  const cur = jobs?.find((j) => String(j.id) === searchParams.job) ?? jobs?.[0];
  const qs = (o: Record<string, string>) => "?" + new URLSearchParams({ q, type, remote: remote ? "1" : "0", ...(cur ? { job: String(cur.id) } : {}), ...o }).toString();

  return (
    <>
      <PageHero bg="#e8f0ff" ink="#3f4b6b" crumb="Jobs board" title="Internships and first jobs, picked for students" padBottom
        intro="Remote internships, part-time roles and fresher jobs. Apply in one tap with your KaunsaCareer profile."
        art={<><BriefcaseArt />{applied.size > 0 && <Floating className="a-bob top-0 -left-1.5">{applied.size} applied</Floating>}</>} />

      <section className="px-4 sm:px-8 lg:px-12">
        <form className="a-up a-d2 card max-w-[1100px] mx-auto -mt-14 relative z-10 p-4 flex flex-wrap gap-2.5 items-center">
          <label className="flex-[2_1_260px] flex items-center gap-2.5 min-h-[52px] px-3.5 rounded-2xl bg-soft">
            <span className="sr-only">Search jobs</span>
            <input name="q" defaultValue={q} type="search" placeholder="Role, skill or company" className="flex-1 bg-transparent outline-none min-h-[48px]" />
          </label>
          <input type="hidden" name="type" value={type} />
          <button className="btn-dark min-h-[52px]">Search</button>
          <div className="flex flex-wrap gap-1.5">
            {TYPES.map((t) => <Link key={t} href={qs({ type: t })} className={cx("grid place-items-center min-h-[44px] px-3.5 rounded-xl text-sm font-bold", type === t ? "bg-ink text-white" : "bg-soft")}>{t}</Link>)}
            <Link href={qs({ remote: remote ? "0" : "1" })} aria-pressed={remote} className={cx("grid place-items-center min-h-[44px] px-3.5 rounded-xl border-2 text-sm font-bold", remote ? "bg-butter border-[#c28a00]" : "border-line")}>Remote only</Link>
          </div>
        </form>
      </section>

      <section className="px-4 sm:px-8 lg:px-12 py-8 pb-20">
        <div className="max-w-[1100px] mx-auto flex flex-wrap gap-6 items-start">
          <div className="flex-[1_1_360px] grid gap-2.5">
            {!!jobs?.length && <p className="font-semibold">{jobs.length} {jobs.length === 1 ? "role" : "roles"}</p>}
            {jobs?.map((j) => (
              <Link key={j.id} href={qs({ job: String(j.id) })} className={cx("a-up lift flex gap-3.5 p-4 rounded-[18px] border-2", cur?.id === j.id ? "border-ink bg-[#fffdf3]" : "border-line bg-white")}>
                <span className="grid place-items-center flex-none w-12 h-12 rounded-[14px] bg-[#c28a00] text-white font-display font-extrabold">{j.company.slice(0, 2).toUpperCase()}</span>
                <span className="flex-1 grid gap-1"><b>{j.title}</b><span className="text-sm text-muted">{j.company} · {j.location}</span>
                  <span className="flex flex-wrap gap-1.5"><span className="tag bg-butter">{j.type}</span>{j.pay && <span className="tag bg-soft font-semibold">{j.pay}</span>}<span className="tag bg-mint text-[#0d5c36]">{applied.has(j.id) ? "Applied" : "Open"}</span></span></span>
              </Link>
            ))}
            {jobs?.length === 0 && <p className="p-4 rounded-2xl bg-soft">{q || remote || type !== "All" ? "No roles match. Try another word or turn off Remote only." : "No open roles right now. New internships and fresher jobs are posted here."}</p>}
          </div>

          {cur && (
            <div className="a-up a-d2 flex-[1.3_1_420px] card p-6 grid gap-4">
              <div className="flex gap-3.5 items-center">
                <span className="grid place-items-center w-[60px] h-[60px] rounded-[18px] bg-[#c28a00] text-white font-display font-extrabold text-xl">{cur.company.slice(0, 2).toUpperCase()}</span>
                <div><h2 className="text-2xl">{cur.title}</h2><p className="text-muted">{cur.company} · {cur.location}</p></div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[["Type", cur.type], ["Pay", cur.pay ?? "—"], ["Duration", cur.duration ?? "—"]].map(([k, v]) => <div key={k} className="p-3 rounded-2xl bg-soft"><p className="text-[13px] text-muted">{k}</p><b>{v}</b></div>)}
              </div>
              {cur.tasks.length > 0 && <div className="grid gap-2"><h3 className="text-lg">What you&apos;ll do</h3>{cur.tasks.map((t: string) => <p key={t} className="flex gap-2.5"><span className="text-coral font-extrabold">•</span>{t}</p>)}</div>}
              {cur.skills.length > 0 && <div className="grid gap-2"><h3 className="text-lg">Skills</h3><div className="flex flex-wrap gap-1.5">{cur.skills.map((s: string) => <span key={s} className="px-3 py-1 rounded-[10px] bg-soft text-sm font-semibold">{s}</span>)}</div></div>}
              {applied.has(cur.id) ? (
                <div className="a-pop flex items-center gap-3 p-4 rounded-2xl bg-mint text-[#0d5c36] font-bold"><span className="grid place-items-center w-[34px] h-[34px] rounded-full bg-[#1fae6a] text-white">✓</span>Applied. Track it in your dashboard.</div>
              ) : user ? (
                <form action={applyJob.bind(null, cur.id)}><button className="btn-sun w-full min-h-[54px] text-[17px] font-extrabold">Apply with my profile</button></form>
              ) : (
                <Link href={`/login?next=/jobs`} className="btn-sun min-h-[54px] text-[17px]">Log in to apply</Link>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
