import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { NewsletterForm } from "@/components/forms";
import { createClient } from "@/lib/supabase/server";
import { cx } from "@/lib/format";

export const metadata: Metadata = { title: "News and updates" };

const TAGS: Record<string, [string, string]> = {
  JoSAA: ["#2b59ff", "#dbe8ff"], CSAB: ["#ff6b4a", "#ffe6cc"], NEET: ["#e0452b", "#ffe0da"], AKTU: ["#c28a00", "#dbeafe"], Exams: ["#00897b", "#e3f6f4"], "Cut-offs": ["#6a4fd8", "#ebe7ff"],
};

export default async function NewsPage(props: { searchParams: Promise<{ tag?: string }> }) {
  const searchParams = await props.searchParams;
  const tag = searchParams.tag ?? "All";
  let q = (await createClient()).from("articles").select("slug, tag, title, summary, body, read_mins, published_at").eq("published", true).order("published_at", { ascending: false });
  if (tag !== "All") q = q.eq("tag", tag);
  const { data: articles } = await q;
  const [feat, ...rest] = articles ?? [];

  return (
    <>
      <PageHero bg="#e8f0ff" ink="#3f4b6b" crumb="News" title="Admission updates you can act on"
        intro="Round results, cut-offs and counselling dates, explained in plain words with what to do next." />
      <section className="px-4 sm:px-8 lg:px-12 py-8 pb-20">
        <div className="max-w-[1100px] mx-auto grid gap-5">
          <div className="flex flex-wrap gap-1.5" role="tablist">
            {["All", ...Object.keys(TAGS)].map((t) => <Link key={t} href={t === "All" ? "/news" : `/news?tag=${encodeURIComponent(t)}`} role="tab" aria-selected={tag === t} className={cx("grid place-items-center min-h-[42px] px-3.5 rounded-xl text-sm font-bold", tag === t ? "bg-ink text-white" : "bg-soft")}>{t}</Link>)}
          </div>
          {feat && (
            <Link href={`/news/${feat.slug}`} className="a-up lift flex flex-wrap gap-5 items-center p-6 rounded-[26px] bg-ink text-white">
              <div className="flex-[1_1_360px] grid gap-2.5">
                <span className="tag bg-sun text-white justify-self-start">Featured · {feat.tag}</span>
                <h2 className="text-[clamp(24px,2.6vw,32px)] text-white">{feat.title}</h2>
                <p className="text-[#b8c2e0]">{feat.summary}</p>
                {feat.body && <p className="text-sm text-[#b8c2e0]">{feat.read_mins} min read</p>}
              </div>
              <span className="flex-[0_1_200px] aspect-[4/3] rounded-[18px] grid place-items-center font-display font-extrabold text-4xl" style={{ background: TAGS[feat.tag]?.[0] ?? "#2b59ff" }}>{feat.tag}</span>
            </Link>
          )}
          <div className="grid gap-3.5 grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))]">
            {rest.map((a) => (
              <Link key={a.slug} href={`/news/${a.slug}`} className="a-up lift grid gap-2.5 p-5 rounded-[20px] border-[1.5px] border-line bg-white">
                <span className="flex justify-between items-center"><span className="tag" style={{ background: TAGS[a.tag]?.[1] }}>{a.tag}</span>{a.body && <span className="text-[13px] text-muted">{a.read_mins} min read</span>}</span>
                <b className="font-display font-extrabold text-lg leading-snug">{a.title}</b>
                <span className="text-[15px] text-muted">{a.summary}</span>
                <span className="text-sm font-bold text-cobalt">Read update</span>
              </Link>
            ))}
          </div>
          {!feat && <p className="p-5 rounded-2xl bg-soft">No updates in this topic yet.</p>}
          <div className="rounded-[26px] bg-sky p-6 sm:p-10 grid gap-3">
            <h2 className="text-2xl font-extrabold">Get every update by email</h2>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  );
}
