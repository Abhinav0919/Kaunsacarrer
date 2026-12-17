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
    data: "JoSAA 2025 final round (official opening and closing ranks)",
    check: "josaa.nic.in", plan: "josaa",
  },
  uptac: {
    name: "UPTAC (AKTU, Uttar Pradesh)", short: "UPTAC",
    data: "UPTAC 2025 closing ranks from the last round reported for each college, compiled from public copies of the official OR-CR",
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

/** Which quotas a student can use. JoSAA: HS only in your own state, OS everywhere else.
 *  UPTAC: Home State quota is for UP domicile; All India seats are open to everyone. */
export function quotaApplies(counselling: Counselling, quota: string, collegeState: string | null, homeState?: string) {
  if (quota === "AI") return true;
  if (counselling === "uptac") return quota === "HS" && homeState === "Uttar Pradesh";
  const isHome = !!homeState && collegeState === homeState;
  if (quota === "HS") return isHome;
  if (quota === "OS") return !isHome;
  return false;
}

type CutoffJoin = {
  branch: string; program: string; quota: string; gender: string; closing_rank: number; year: number; round: number;
  is_sample: boolean; source: string | null;
  colleges: { id: number; name: string; slug: string; state: string | null } | null;
};

export async function predict(supabase: SupabaseClient, input: PredictInput): Promise<PredictRow[]> {
  const counselling = input.counselling ?? "josaa";
  // Use the latest year we have for this counselling.
  const { data: latest } = await supabase
    .from("cutoffs").select("year").eq("counselling", counselling).order("year", { ascending: false }).limit(1);
  if (!latest?.length) return [];
  const year = latest[0].year;

  // Female candidates can take gender-neutral seats too, so look at both pools for them.
  const genders = input.gender === "Female-only" ? ["Gender-Neutral", "Female-only"] : ["Gender-Neutral"];
  let q = supabase
    .from("cutoffs")
    .select("branch, program, quota, gender, closing_rank, year, round, is_sample, source, colleges!inner(id, name, slug, state)")
    .eq("counselling", counselling)
    .eq("year", year)
    .eq("seat_type", input.seatType)
    .in("gender", genders)
    .gte("closing_rank", Math.floor(input.rank / 1.2))
    .order("closing_rank", { ascending: true })
    .limit(1000);
  if (input.branches?.length) q = q.in("branch", input.branches);

  const { data, error } = await q;
  if (error) throw error;

  // One row per college + program + quota: the last round, and the better of the two seat pools.
  const best = new Map<string, PredictRow>();
  for (const c of (data ?? []) as unknown as CutoffJoin[]) {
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
