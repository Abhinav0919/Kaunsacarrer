import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";

/** Data that is the same for every visitor. It is kept for five minutes, so most page views do not wait for the
 *  database. Admin changes clear it at once with `updateTag(PUBLIC_TAG)`. */
export const PUBLIC_TAG = "public-data";

/** Reads as a visitor, without cookies. */
export const publicClient = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });

function keep<T>(name: string, read: () => PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const cached = unstable_cache(async () => {
    const { data, error } = await read();
    if (error) throw new Error(error.message); // thrown, so a failed read is never kept
    return data ?? [];
  }, [name], { revalidate: 300, tags: [PUBLIC_TAG] });
  return () => cached().catch((e: Error) => { console.error(`Could not load ${name}:`, e.message); return [] as T[]; });
}

export const getColleges = keep("colleges", () => publicClient().from("colleges")
  .select("id, slug, short_code, name, type, city, state, established, admission, known_for, courses, fees, exams, placement, trending").order("name"));
export const getPlans = keep("plans", () => publicClient().from("counselling_plans").select("*").order("sort"));
export const getJobs = keep("jobs", () => publicClient().from("jobs").select("*").order("created_at", { ascending: false }));
export const getArticles = keep("articles", () => publicClient().from("articles").select("*").eq("published", true).order("published_at", { ascending: false }));
export const getCommunities = keep("communities", () => publicClient().from("communities").select("*").order("id"));
