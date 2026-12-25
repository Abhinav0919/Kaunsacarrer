import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Floating } from "@/components/PageHero";
import { NetworkArt } from "@/components/art";
import { PostBox } from "./PostBox";
import { getCommunities } from "@/lib/public-data";
import { createClient } from "@/lib/supabase/server";
import { toggleMembership, toggleVote } from "@/app/actions";
import { cx, timeAgo } from "@/lib/format";

export const metadata: Metadata = { title: "Communities" };

const TOPICS = ["All", "JEE", "NEET", "Counselling", "Seniors", "Design", "Mentorship"];

export default async function CommunityPage(props: { searchParams: Promise<{ g?: string; topic?: string; view?: string }> }) {
  const searchParams = await props.searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const all = await getCommunities();
  const { data: mine } = user ? await supabase.from("community_members").select("community_id").eq("user_id", user.id) : { data: [] };
  const joined = new Set((mine ?? []).map((m) => m.community_id));

  const topic = searchParams.topic ?? "All";
  const view = searchParams.view === "mine" ? "mine" : "all";
  const list = (all ?? []).filter((c) => (topic === "All" || c.topic === topic) && (view === "all" || joined.has(c.id)));
  const cur = (all ?? []).find((c) => c.slug === searchParams.g) ?? list[0] ?? all?.[0];

  const { data: posts } = cur
    ? await supabase.from("post_feed").select("*").eq("community_id", cur.id).order("created_at", { ascending: false }).limit(30)
    : { data: [] };
  const { data: myVotes } = user && posts?.length
    ? await supabase.from("post_votes").select("post_id").eq("user_id", user.id).in("post_id", posts.map((p) => p.id))
    : { data: [] };
  const voted = new Set((myVotes ?? []).map((v) => v.post_id));
  const qs = (o: Record<string, string>) => "?" + new URLSearchParams({ topic, view, ...(cur ? { g: cur.slug } : {}), ...o }).toString();

  return (
    <>
      <PageHero bg="#e8f0ff" ink="#3f4b6b" crumb="Communities" title="Find your people. Ask, share, get through it together."
        intro="Groups for aspirants, droppers and college seniors. Ask a doubt and get answers from students who have been there."
        art={<><NetworkArt />{joined.size > 0 && <Floating className="a-bob2 bottom-1 -right-1 !bg-sun !text-white">{joined.size} groups joined</Floating>}</>} />

      <section className="px-4 sm:px-8 lg:px-12 py-8 sm:py-10 pb-20">
        <div className="max-w-[1100px] mx-auto flex flex-wrap gap-7 items-start">
          <div className="flex-[1_1_380px] grid gap-3.5">
            <div className="flex gap-1.5 p-1.5 rounded-2xl bg-soft" role="tablist">
              {[["all", "Discover"], ["mine", `My groups (${joined.size})`]].map(([v, n]) => (
                <Link key={v} href={qs({ view: v })} role="tab" aria-selected={view === v} className={cx("flex-1 grid place-items-center min-h-[44px] rounded-xl font-bold", view === v && "bg-white shadow")}>{n}</Link>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TOPICS.map((t) => <Link key={t} href={qs({ topic: t })} className={cx("chip", topic === t && "chip-on")}>{t}</Link>)}
            </div>
            {list.map((c) => {
              const on = joined.has(c.id), sel = cur?.id === c.id;
              return (
                <div key={c.id} className="a-up lift flex items-center gap-3.5 p-3.5 rounded-[20px] border-2 bg-white" style={sel ? { borderColor: c.color } : { borderColor: "#e3e8f3" }}>
                  <Link href={qs({ g: c.slug })} className="flex-1 flex items-center gap-3.5 min-h-[52px]">
                    <span className="relative grid place-items-center flex-none w-[52px] h-[52px] rounded-2xl text-white font-display font-extrabold text-xl" style={{ background: c.color }}>
                      {c.name[0]}<span className="absolute -right-1 -top-1 w-3 h-3 rounded-full bg-[#1fae6a] border-2 border-white a-pulse" />
                    </span>
                    <span><b className="block">{c.name}</b><span className="text-sm text-muted">{c.description}</span></span>
                  </Link>
                  <form action={toggleMembership.bind(null, c.id)}>
                    <button aria-pressed={on} className={cx("min-h-[42px] px-3.5 rounded-xl border-2 border-ink font-bold text-sm", on ? "bg-ink text-white" : "bg-white")}>{on ? "Joined" : "Join"}</button>
                  </form>
                </div>
              );
            })}
            {list.length === 0 && <p className="p-4 rounded-2xl bg-soft">No groups here yet. Switch to Discover to find one.</p>}
          </div>

          {cur && (
            <div className="a-up a-d2 flex-[1.4_1_440px] card overflow-hidden flex flex-col">
              <div className="flex items-center gap-3.5 px-5 py-4" style={{ background: "#f4f6fb" }}>
                <span className="grid place-items-center w-12 h-12 rounded-[14px] text-white font-display font-extrabold text-lg" style={{ background: cur.color }}>{cur.name[0]}</span>
                <div className="flex-1"><h2 className="text-xl">{cur.name}</h2><p className="text-sm text-muted">{cur.description}</p></div>
              </div>
              <PostBox communityId={cur.id} canPost={!!user && joined.has(cur.id)} signedIn={!!user} />
              <div>
                {(posts ?? []).map((p) => (
                  <article key={p.id} className="flex gap-3 px-5 py-4 border-b border-[#eef1f7]">
                    <span className="grid place-items-center flex-none w-[38px] h-[38px] rounded-full bg-cobalt text-white font-extrabold text-sm">{String(p.author_name).slice(0, 2).toUpperCase()}</span>
                    <div className="flex-1 grid gap-1.5">
                      <p className="text-sm text-muted"><b className="text-ink">{p.author_name}</b> · {p.author_role} · {timeAgo(p.created_at)}</p>
                      <p className="whitespace-pre-wrap">{p.body}</p>
                      <div className="flex gap-2 flex-wrap">
                        <form action={toggleVote.bind(null, p.id)}>
                          <button aria-pressed={voted.has(p.id)} className={cx("min-h-[36px] px-3 rounded-[10px] border-[1.5px] border-line text-sm font-bold", voted.has(p.id) ? "bg-[#dbeafe]" : "bg-white")}>▲ Helpful {p.votes}</button>
                        </form>
                        {p.is_senior && <span className="inline-flex items-center min-h-[36px] px-3 rounded-[10px] bg-mint text-[#0d5c36] text-sm font-bold">✓ College senior</span>}
                      </div>
                    </div>
                  </article>
                ))}
                {(posts ?? []).length === 0 && <p className="px-5 py-8 text-muted">No posts yet. Be the first to ask.</p>}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
