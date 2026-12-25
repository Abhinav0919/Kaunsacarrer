import type { SupabaseClient } from "@supabase/supabase-js";

export type Chance = "Safe" | "Likely" | "Reach";
export type Counselling = "josaa" | "uptac";

export type PredictInput = {
  counselling?: Counselling;
  rank: number;              // CRL rank for OPEN, category rank otherwise
  seatType: string;          // OPEN | EWS | OBC-NCL | SC | ST
  gender: "Gender-Neutral" | "Female-only";
  homeState?: string;
  branches?: string[];       // short labels, e.g. ['CSE','ECE']
};

export type PredictRow = {
  collegeId: number;
  college: string;
  slug: string;
  state: string | null;
  branch: string;
  program: string;
  quota: string;
  closingRank: number;
  chance: Chance;
  year: number;
  round: number;
  isSample: boolean;
  source: string | null;
};

export const SEAT_TYPES = ["OPEN", "OBC-NCL", "EWS", "SC", "ST"] as const;
export const BRANCHES = ["CSE", "AIDS", "IT", "ECE", "EEE", "Mechanical", "Civil", "Chemical", "MnC"] as const;
export const BRANCH_LABEL: Record<string, string> = {
  CSE: "CSE", AIDS: "AI / Data Science", IT: "IT", ECE: "ECE", EEE: "Electrical", Mechanical: "Mechanical",
  Civil: "Civil", Chemical: "Chemical", MnC: "Maths & Computing",
};
export const COUNSELLING: Record<Counselling, { name: string; short: string; data: string; check: string; plan: string }> = {
  josaa: {
    name: "JoSAA (NITs, IIITs, GFTIs)", short: "JoSAA",
    data: "JoSAA 2026 round 5, the final round (official opening and closing ranks)",
    check: "josaa.nic.in", plan: "josaa",
  },
  uptac: {
    name: "UPTAC (AKTU, Uttar Pradesh)", short: "UPTAC",
    data: "the official UPTAC 2026-27 opening and closing ranks (HBTU and MMMUT run their own counselling, so theirs are from 2025)",
    check: "uptac.samarth.edu.in", plan: "aktu",
  },
};

/** Safe: rank well inside last year's closing rank. Likely: inside it. Reach: up to 20% past it. */
export function chanceFor(rank: number, closing: number): Chance | null {
  const r = rank / closing;
  if (r <= 0.8) return "Safe";
  if (r <= 1) return "Likely";
  if (r <= 1.2) return "Reach";
  return null;
}

/** Which quotas a student can use. JoSAA: HS only in your own state, OS everywhere else; Goa, Jammu and Kashmir and
 *  Ladakh have seats of their own. UPTAC: HS is for students from UP (class 12 there, or a parent's domicile);
 *  AI rows are open to every state. */
export function quotaApplies(counselling: Counselling, quota: string, collegeState: string | null, homeState?: string) {
  if (quota === "AI") return true;
  if (counselling === "uptac") return quota === "HS" && homeState === "Uttar Pradesh";
  if (quota === "GO") return homeState === "Goa";
  if (quota === "JK") return homeState === "Jammu and Kashmir";
  if (quota === "LA") return homeState === "Ladakh";
  const isHome = !!homeState && collegeState === homeState;
  if (quota === "HS") return isHome && homeState !== "Goa";
  if (quota === "OS") return !isHome && !(homeState === "Ladakh" && collegeState === "Jammu and Kashmir");
  return false;
}

export function quotaLabel(counselling: Counselling, quota: string, year: number) {
  if (counselling === "uptac") return quota === "HS" ? "UP students" : year > 2025 ? "Special round, all states" : "All India";
  return quota === "AI" ? "All India" : quota === "OS" ? "Other state" : "Home state";
}

type CutoffJoin = {
  branch: string; program: string; quota: string; gender: string; closing_rank: number; year: number; round: number;
  is_sample: boolean; source: string | null;
  colleges: { id: number; name: string; slug: string; state: string | null } | null;
};

const PAGE = 1000;

export async function predict(supabase: SupabaseClient, input: PredictInput): Promise<PredictRow[]> {
  const counselling = input.counselling ?? "josaa";
  // Female candidates can take gender-neutral seats too, so look at both pools for them.
  const genders = input.gender === "Female-only" ? ["Gender-Neutral", "Female-only"] : ["Gender-Neutral"];
  const page = (from: number) => {
    let q = supabase
      .from("cutoffs")
      .select("branch, program, quota, gender, closing_rank, year, round, is_sample, source, colleges!inner(id, name, slug, state)")
      .eq("counselling", counselling)
      .eq("seat_type", input.seatType)
      .in("gender", genders)
      .gte("closing_rank", Math.floor(input.rank / 1.2))
      .order("closing_rank", { ascending: true }).order("id")
      .range(from, from + PAGE - 1);
    if (input.branches?.length) q = q.in("branch", input.branches);
    return q;
  };
  // The table holds one year per college. The API returns at most 1,000 rows at a time, so read page by page.
  const data: CutoffJoin[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data: rows, error } = await page(from);
    if (error) throw error;
    data.push(...(rows as unknown as CutoffJoin[]));
    if (rows.length < PAGE) break;
  }

  // One row per college + program + quota: the last round, and the better of the two seat pools.
  const best = new Map<string, PredictRow>();
  for (const c of data) {
    if (!c.colleges) continue;
    if (!quotaApplies(counselling, c.quota, c.colleges.state, input.homeState)) continue;
    const chance = chanceFor(input.rank, c.closing_rank);
    if (!chance) continue;
    const key = `${c.colleges.id}|${c.program}|${c.quota}`;
    const old = best.get(key);
    if (old && (old.round > c.round || (old.round === c.round && old.closingRank >= c.closing_rank))) continue;
    best.set(key, {
      collegeId: c.colleges.id, college: c.colleges.name, slug: c.colleges.slug, state: c.colleges.state,
      branch: c.branch, program: c.program, quota: c.quota, closingRank: c.closing_rank, chance,
      year: c.year, round: c.round, isSample: c.is_sample, source: c.source,
    });
  }
  return [...best.values()].sort((a, b) => a.closingRank - b.closingRank);
}
