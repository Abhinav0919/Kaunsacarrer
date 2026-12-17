import type { Metadata } from "next";
import { PageHero, Floating } from "@/components/PageHero";
import { ExamArt } from "@/components/art";
import { ExamsClient } from "./ExamsClient";
import { EXAMS } from "@/data/content";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Entrance exams" };

export default async function ExamsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data } = user ? await supabase.from("exam_reminders").select("exam_slug").eq("user_id", user.id) : { data: [] };
  const reminders = (data ?? []).map((r) => r.exam_slug);
  return (
    <>
      <PageHero bg="#e8f0ff" ink="#3f4b6b" crumb="Exams" title="Every entrance exam, and where it leads"
        intro="When each exam usually happens, who runs it, which colleges it opens and which counselling comes after."
        art={<><ExamArt /><Floating className="a-bob2 bottom-8 -right-2" dark>{EXAMS.length} exams covered</Floating></>} />
      <ExamsClient reminders={reminders} signedIn={!!user} />
    </>
  );
}
