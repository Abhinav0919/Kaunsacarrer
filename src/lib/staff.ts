import { redirect } from "next/navigation";
import { createAdminClient, createClient } from "@/lib/supabase/server";

export type StaffRole = "admin" | "counsellor";

/**
 * Lets only admins and counsellors through. Returns a service-role client for staff work:
 * every admin page and action must call this first, because the service client bypasses RLS.
 */
export async function requireStaff(adminOnly = false) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/admin");
  const { data: p } = await supabase.from("profiles").select("role, full_name").eq("id", user.id).single();
  const role = p?.role as string | undefined;
  const ok = adminOnly ? role === "admin" : role === "admin" || role === "counsellor";
  if (!ok) redirect("/");
  return { user, role: role as StaffRole, name: p?.full_name ?? "Staff", db: createAdminClient() };
}
