import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function Article(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const { data: a } = await (await createClient()).from("articles").select("*").eq("slug", params.slug).eq("published", true).single();
  if (!a) notFound();
  return (
    <article className="px-4 sm:px-8 py-10 sm:py-14 max-w-[720px] mx-auto grid gap-4">
      <p className="text-sm text-muted"><Link href="/news">News</Link> › {a.tag}</p>
      <h1 className="text-[clamp(30px,4vw,46px)] font-extrabold">{a.title}</h1>
      <p className="text-lg text-muted">{a.summary}</p>
      <p className="text-sm text-muted">{a.body ? `${a.read_mins} min read · ` : ""}{new Date(a.published_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
      {a.body && <Body text={a.body} />}
      <Link href="/counselling/josaa" className="btn-sun justify-self-start mt-4">Talk to a counsellor</Link>
    </article>
  );
}

/** Article text: "## " starts a heading, "- " a list item, and a blank line starts a new paragraph. */
function Body({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let list: string[] = [];
  const flush = () => { if (list.length) out.push(<ul key={out.length} className="list-disc pl-6 grid gap-1.5">{list.map((l) => <li key={l}>{l}</li>)}</ul>); list = []; };
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith("- ")) { list.push(line.slice(2)); continue; }
    flush();
    if (line.startsWith("## ")) out.push(<h2 key={out.length} className="text-2xl font-extrabold mt-4">{line.slice(3)}</h2>);
    else if (line.trim()) out.push(<p key={out.length}>{line}</p>);
  }
  flush();
  return <div className="grid gap-3.5 text-[17px] leading-relaxed">{out}</div>;
}
