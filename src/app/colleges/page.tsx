import type { Metadata } from "next";
import { PageHero, Floating } from "@/components/PageHero";
import { BuildingsArt } from "@/components/art";
import { CollegesClient, type College } from "./CollegesClient";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Explore colleges" };

export default async function CollegesPage(props: { searchParams: Promise<Record<string, string | undefined>> }) {
  const searchParams = await props.searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data } = await supabase.from("colleges").select("id, slug, short_code, name, type, city, state, established, admission, known_for, courses, fees, exams, placement, trending").order("name");
  let saved: number[] = [];
  if (user) {
    const { data: c } = await supabase.from("choices").select("college_id").eq("user_id", user.id).eq("branch", "");
    saved = (c ?? []).map((x) => x.college_id);
  }
  const colleges = (data ?? []) as College[];
  return (
    <>
      <PageHero bg="#e8f0ff" ink="#3f4b6b" crumb="Colleges" title="Explore colleges and what they offer" padBottom
        intro="Search IITs, NITs, IIITs, state and private colleges, MBA and PGDM schools, and medical, design and law colleges. Save the ones you like and compare up to three side by side."
        art={<><BuildingsArt /><Floating className="a-bob -top-1 -left-2">{colleges.length} colleges listed</Floating></>} />
      <CollegesClient colleges={colleges} saved={saved} signedIn={!!user}
        initial={{ q: searchParams.q ?? "", type: searchParams.type ?? "All", course: searchParams.course ?? "All courses" }} />
    </>
  );
}
