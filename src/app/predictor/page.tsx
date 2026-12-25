import type { Metadata } from "next";
import { PageHero, Floating } from "@/components/PageHero";
import { GaugeArt } from "@/components/art";
import { PredictorClient } from "./PredictorClient";
import { getColleges } from "@/lib/public-data";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "JEE Main college predictor: JoSAA and UPTAC" };

export default async function PredictorPage(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  const searchParams = await props.searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let saved: string[] = [];
  let profile: { category: string | null; home_state: string | null } | null = null;
  if (user) {
    const [{ data: c }, { data: p }] = await Promise.all([
      supabase.from("choices").select("college_id, branch").eq("user_id", user.id),
      supabase.from("profiles").select("category, home_state").eq("id", user.id).single(),
    ]);
    saved = (c ?? []).map((x) => `${x.college_id}|${x.branch}`);
    profile = p;
  }
  const states = (await getColleges()).filter((c) => c.state);
  const stateList = Array.from(new Set([...states.map((s) => s.state as string), "Ladakh"])).sort();

  return (
    <>
      <PageHero bg="#e8f0ff" ink="#3f4b6b" crumb="College predictor" title="JEE Main college predictor"
        intro="Enter your rank to see the branches you can get in JoSAA (NITs, IIITs, GFTIs) or UPTAC (AKTU and Uttar Pradesh colleges), sorted by your chance."
        art={<><GaugeArt /><Floating className="a-bob -top-1 -left-2">Safe · Likely · Reach</Floating></>} />
      <PredictorClient
        initialRank={Number(searchParams.rank) || 14500}
        initialSeat={searchParams.seat || profile?.category || "OPEN"}
        initialCounselling={searchParams.c === "uptac" ? "uptac" : "josaa"}
        initialState={profile?.home_state || (searchParams.c === "uptac" ? "Uttar Pradesh" : "")}
        states={stateList}
        saved={saved}
        signedIn={!!user}
      />
    </>
  );
}
