"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { visitorId, withinLimit } from "@/lib/limits";

type Result = { ok: true } | { ok: false; error: string };

async function requireUser(next = "/") {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return { supabase, user: data.user };
}

// ---------- Public forms ----------
/** Forms are saved with the server key. Without it (a local copy, say) they fall back to the visitor's own access. */
const formsClient = async () => process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : createClient();

export async function subscribeNewsletter(_: unknown, form: FormData): Promise<Result> {
  const email = String(form.get("email") || "").trim().toLowerCase();
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "Enter a valid email." };
  if (!(await withinLimit("newsletter", await visitorId(), 5, 3600))) return { ok: false, error: "Too many tries. Please try again in an hour." };
  const { error } = await (await formsClient()).from("newsletter").insert({ email });
  if (error && !error.message.includes("duplicate")) return { ok: false, error: "Could not subscribe. Try again." };
  return { ok: true };
}

export async function requestCallback(_: unknown, form: FormData): Promise<Result> {
  const name = String(form.get("name") || "").trim().slice(0, 80);
  const phone = String(form.get("phone") || "").replace(/\D/g, "");
  if (name.length < 2 || phone.length < 10) return { ok: false, error: "Enter your name and a 10-digit mobile number." };
  if (!(await withinLimit("callback", await visitorId(), 5, 3600))) return { ok: false, error: "You have already asked a few times. We'll call you soon." };
  const { error } = await (await formsClient()).from("callback_requests").insert({ name, phone: phone.slice(-10), topic: String(form.get("topic") || "").slice(0, 80) || null });
  if (error) return { ok: false, error: "Could not send. Try WhatsApp instead." };
  return { ok: true };
}

// ---------- Profile ----------
export async function saveProfile(_: unknown, form: FormData): Promise<Result> {
  const { supabase, user } = await requireUser("/login");
  const exams = form.getAll("exams").map(String).slice(0, 8);
  const { error } = await supabase.from("profiles").update({
    full_name: String(form.get("full_name") || "").trim().slice(0, 80) || null,
    class_level: String(form.get("class_level") || "") || null,
    category: String(form.get("category") || "") || null,
    home_state: String(form.get("home_state") || "") || null,
    exams,
  }).eq("id", user.id);
  if (error) return { ok: false, error: "Could not save your profile." };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function signOut() {
  await (await createClient()).auth.signOut();
  redirect("/");
}

// ---------- Choice list ----------
export async function toggleChoice(collegeId: number, branch: string, path = "/predictor") {
  const { supabase, user } = await requireUser(path);
  const { data } = await supabase.from("choices").select("college_id").eq("user_id", user.id).eq("college_id", collegeId).eq("branch", branch).maybeSingle();
  if (data) {
    await supabase.from("choices").delete().eq("user_id", user.id).eq("college_id", collegeId).eq("branch", branch);
  } else {
    const { count } = await supabase.from("choices").select("*", { count: "exact", head: true }).eq("user_id", user.id);
    await supabase.from("choices").insert({ user_id: user.id, college_id: collegeId, branch, position: count ?? 0 });
  }
  revalidatePath(path);
  revalidatePath("/dashboard");
}

export async function moveChoice(collegeId: number, branch: string, dir: -1 | 1) {
  const { supabase, user } = await requireUser("/dashboard");
  const { data: list } = await supabase.from("choices").select("college_id, branch, position").eq("user_id", user.id).order("position");
  if (!list) return;
  const i = list.findIndex((c) => c.college_id === collegeId && c.branch === branch);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  await Promise.all(list.map((c, pos) =>
    supabase.from("choices").update({ position: pos }).eq("user_id", user.id).eq("college_id", c.college_id).eq("branch", c.branch)));
  revalidatePath("/dashboard");
}

// ---------- Reminders and checklist ----------
export async function toggleReminder(examSlug: string) {
  const { supabase, user } = await requireUser("/exams");
  const { data } = await supabase.from("exam_reminders").select("exam_slug").eq("user_id", user.id).eq("exam_slug", examSlug).maybeSingle();
  if (data) await supabase.from("exam_reminders").delete().eq("user_id", user.id).eq("exam_slug", examSlug);
  else await supabase.from("exam_reminders").insert({ user_id: user.id, exam_slug: examSlug });
  revalidatePath("/exams");
  revalidatePath("/dashboard");
}

export async function toggleChecklist(item: string) {
  const { supabase, user } = await requireUser("/dashboard");
  const { data } = await supabase.from("report_checklist").select("item").eq("user_id", user.id).eq("item", item).maybeSingle();
  if (data) await supabase.from("report_checklist").delete().eq("user_id", user.id).eq("item", item);
  else await supabase.from("report_checklist").insert({ user_id: user.id, item });
  revalidatePath("/dashboard");
}

// ---------- Community ----------
export async function toggleMembership(communityId: number) {
  const { supabase, user } = await requireUser("/community");
  const { data } = await supabase.from("community_members").select("user_id").eq("community_id", communityId).eq("user_id", user.id).maybeSingle();
  if (data) await supabase.from("community_members").delete().eq("community_id", communityId).eq("user_id", user.id);
  else await supabase.from("community_members").insert({ community_id: communityId, user_id: user.id });
  revalidatePath("/community");
  revalidatePath("/dashboard");
}

export async function createPost(_: unknown, form: FormData): Promise<Result> {
  const { supabase, user } = await requireUser("/community");
  const communityId = Number(form.get("community_id"));
  const body = String(form.get("body") || "").trim();
  if (body.length < 3) return { ok: false, error: "Write a little more." };
  if (body.length > 2000) return { ok: false, error: "Keep it under 2000 characters." };
  const { data: p } = await supabase.from("profiles").select("full_name, class_level").eq("id", user.id).single();
  const { error } = await supabase.from("posts").insert({
    community_id: communityId, user_id: user.id, body,
    author_name: p?.full_name || "Student", author_role: p?.class_level || "Aspirant",
  });
  if (error?.message.includes("Too many posts")) return { ok: false, error: "You've posted a lot just now. Wait 10 minutes and try again." };
  if (error) return { ok: false, error: "Join the group before posting." };
  revalidatePath("/community");
  return { ok: true };
}

export async function toggleVote(postId: number) {
  const { supabase, user } = await requireUser("/community");
  const { data } = await supabase.from("post_votes").select("post_id").eq("post_id", postId).eq("user_id", user.id).maybeSingle();
  if (data) await supabase.from("post_votes").delete().eq("post_id", postId).eq("user_id", user.id);
  else await supabase.from("post_votes").insert({ post_id: postId, user_id: user.id });
  revalidatePath("/community");
}

// ---------- Jobs ----------
export async function applyJob(jobId: number) {
  const { supabase, user } = await requireUser("/jobs");
  await supabase.from("job_applications").insert({ job_id: jobId, user_id: user.id });
  revalidatePath("/jobs");
  revalidatePath("/dashboard");
}
