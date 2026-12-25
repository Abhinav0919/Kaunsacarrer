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
      {a.body && <div className="grid gap-4 text-[17px] leading-relaxed whitespace-pre-wrap">{a.body}</div>}
      <Link href="/counselling/josaa" className="btn-sun justify-self-start mt-4">Talk to a counsellor</Link>
    </article>
  );
}
