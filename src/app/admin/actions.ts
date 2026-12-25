"use server";
import { revalidatePath, updateTag } from "next/cache";
import { PUBLIC_TAG } from "@/lib/public-data";
import { requireStaff } from "@/lib/staff";

type Result = { ok: true; msg?: string } | { ok: false; error: string };
const done = (msg?: string): Result => { revalidatePath("/admin"); return { ok: true, msg }; };

// ---------- Bookings (admins and counsellors) ----------
export async function setProgress(bookingId: string, dir: -1 | 1) {
  const { db } = await requireStaff();
  const { data: b } = await db.from("bookings").select("progress, counselling_plans(steps)").eq("id", bookingId).single();
  if (!b) return;
  const steps = ((b.counselling_plans as unknown as { steps: string[] } | null)?.steps ?? []).length;
  const next = Math.max(0, Math.min(steps - 1, b.progress + dir));
  await db.from("bookings").update({ progress: next }).eq("id", bookingId);
  revalidatePath("/admin");
  revalidatePath("/dashboard");
}

export async function saveNote(_: unknown, form: FormData): Promise<Result> {
  const { db } = await requireStaff();
  const id = String(form.get("id") || "");
  const note = String(form.get("note") || "").slice(0, 2000);
  const { error } = await db.from("bookings").update({ staff_note: note || null }).eq("id", id);
  return error ? { ok: false, error: "Could not save the note." } : done("Note saved");
}

export async function markRefunded(bookingId: string) {
  const { db } = await requireStaff(true);
  // Record only. Issue the actual refund in the Razorpay dashboard first.
  await db.from("bookings").update({ status: "refunded" }).eq("id", bookingId).eq("status", "paid");
  revalidatePath("/admin");
}

// ---------- Call-back requests ----------
export async function toggleHandled(id: number, handled: boolean) {
  const { db } = await requireStaff();
  await db.from("callback_requests").update({ handled: !handled }).eq("id", id);
  revalidatePath("/admin");
}

// ---------- Plans (admins) ----------
export async function savePlan(_: unknown, form: FormData): Promise<Result> {
  const { db } = await requireStaff(true);
  const id = String(form.get("id"));
  const rupees = String(form.get("price") || "").trim();
  const gst = Number(form.get("gst"));
  const price = rupees === "" ? null : Math.round(Number(rupees) * 100);
  if (price !== null && (!Number.isFinite(price) || price < 100 || price > 10_000_000)) return { ok: false, error: "Enter a price between ₹1 and ₹1,00,000, or leave it empty." };
  if (!Number.isFinite(gst) || gst < 0 || gst > 28) return { ok: false, error: "GST must be between 0 and 28%." };
  const { error } = await db.from("counselling_plans").update({ price_paise: price, gst_percent: gst, active: form.get("active") === "on" }).eq("id", id);
  updateTag(PUBLIC_TAG);
  revalidatePath("/counselling/" + id);
  revalidatePath("/");
  return error ? { ok: false, error: "Could not save." } : done("Saved");
}

// ---------- Jobs (admins) ----------
const lines = (v: FormDataEntryValue | null) => String(v || "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 12);

export async function createJob(_: unknown, form: FormData): Promise<Result> {
  const { db } = await requireStaff(true);
  const title = String(form.get("title") || "").trim(), company = String(form.get("company") || "").trim(), location = String(form.get("location") || "").trim();
  const type = String(form.get("type"));
  if (!title || !company || !location) return { ok: false, error: "Title, company and location are required." };
  if (!["Internship", "Part-time", "Full-time"].includes(type)) return { ok: false, error: "Pick a job type." };
  const { error } = await db.from("jobs").insert({
    title, company, location, type, remote: form.get("remote") === "on",
    pay: String(form.get("pay") || "").trim() || null, duration: String(form.get("duration") || "").trim() || null,
    tasks: lines(form.get("tasks")), skills: String(form.get("skills") || "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 10),
  });
  updateTag(PUBLIC_TAG);
  revalidatePath("/jobs");
  return error ? { ok: false, error: "Could not add the job." } : done("Job posted");
}

export async function toggleJob(id: number, active: boolean) {
  const { db } = await requireStaff(true);
  await db.from("jobs").update({ active: !active }).eq("id", id);
  updateTag(PUBLIC_TAG);
  revalidatePath("/admin"); revalidatePath("/jobs");
}

export async function setApplicationStatus(jobId: number, userId: string, status: string) {
  const { db } = await requireStaff(true);
  if (!["applied", "shortlisted", "rejected", "hired"].includes(status)) return;
  await db.from("job_applications").update({ status }).eq("job_id", jobId).eq("user_id", userId);
  revalidatePath("/admin");
}

// ---------- News (admins) ----------
export async function createArticle(_: unknown, form: FormData): Promise<Result> {
  const { db } = await requireStaff(true);
  const title = String(form.get("title") || "").trim();
  const summary = String(form.get("summary") || "").trim();
  if (title.length < 5 || summary.length < 5) return { ok: false, error: "Add a title and a one-line summary." };
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) + "-" + Date.now().toString(36).slice(-4);
  const { error } = await db.from("articles").insert({
    slug, title, summary, tag: String(form.get("tag") || "JoSAA"), body: String(form.get("body") || ""),
    read_mins: Math.max(1, Math.min(30, Number(form.get("read_mins")) || 4)), published: form.get("published") === "on",
  });
  updateTag(PUBLIC_TAG);
  revalidatePath("/news"); revalidatePath("/");
  return error ? { ok: false, error: "Could not save the article." } : done("Article saved");
}

export async function togglePublished(id: number, published: boolean) {
  const { db } = await requireStaff(true);
  await db.from("articles").update({ published: !published, published_at: new Date().toISOString() }).eq("id", id);
  updateTag(PUBLIC_TAG);
  revalidatePath("/admin"); revalidatePath("/news"); revalidatePath("/");
}

// ---------- Community moderation ----------
export async function toggleSenior(postId: number, isSenior: boolean) {
  const { db } = await requireStaff();
  await db.from("posts").update({ is_senior: !isSenior }).eq("id", postId);
  revalidatePath("/admin"); revalidatePath("/community");
}

export async function deletePost(postId: number) {
  const { db } = await requireStaff();
  await db.from("posts").delete().eq("id", postId);
  revalidatePath("/admin"); revalidatePath("/community");
}

// ---------- Team (admins) ----------
export async function setRole(_: unknown, form: FormData): Promise<Result> {
  const { db, user } = await requireStaff(true);
  const digits = String(form.get("phone") || "").replace(/\D/g, "").slice(-10);
  const role = String(form.get("role"));
  if (digits.length !== 10) return { ok: false, error: "Enter a 10-digit mobile number." };
  if (!["student", "counsellor", "admin"].includes(role)) return { ok: false, error: "Pick a role." };
  const { data: p } = await db.from("profiles").select("id").eq("phone", "91" + digits).maybeSingle();
  if (!p) return { ok: false, error: "No account with that number. Ask them to log in once first." };
  if (p.id === user.id && role !== "admin") return { ok: false, error: "You can't remove your own admin access." };
  const { error } = await db.from("profiles").update({ role }).eq("id", p.id);
  return error ? { ok: false, error: "Could not change the role." } : done(`Role set to ${role}`);
}
