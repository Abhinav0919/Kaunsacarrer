import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/ProfileForm";

export const metadata = { title: "Edit profile" };

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard/profile");
  const { data } = await supabase.from("profiles").select("full_name, class_level, exams, category, home_state").eq("id", user.id).single();
  return (
    <div className="px-4 sm:px-8 py-10 max-w-[520px] mx-auto grid gap-5">
      <h1 className="text-3xl font-extrabold">Your profile</h1>
      <p className="text-muted">We use this to pre-fill the predictor and send the right reminders.</p>
      <ProfileForm initial={data ?? undefined} next="/dashboard" cta="Save profile" />
    </div>
  );
}
