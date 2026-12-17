import type { Metadata } from "next";
import { PageHero, Floating } from "@/components/PageHero";
import { ChartArt } from "@/components/art";
import { DegreesClient } from "./DegreesClient";
import { DEGREES } from "@/data/content";

export const metadata: Metadata = { title: "Trending degrees" };

export default function DegreesPage() {
  return (
    <>
      <PageHero bg="#e8f0ff" ink="#3f4b6b" crumb="Trending degrees" title="Degrees students are choosing now, and why"
        intro="What you study, the exam that gets you in, the jobs it leads to and the colleges that teach it best."
        art={<><ChartArt /><Floating className="a-bob top-2 -left-1.5">{DEGREES.filter((d) => d.trend !== "Steady").length} rising degrees</Floating></>} />
      <DegreesClient />
    </>
  );
}
