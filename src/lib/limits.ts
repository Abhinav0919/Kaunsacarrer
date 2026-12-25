import { createAdminClient } from "@/lib/supabase/server";

/**
 * False once `who` has done `action` more than `max` times in `seconds`. Counts live in the database
 * (migration 0005). If the counter cannot be reached the visitor is let through, so a fault never locks students out.
 */
export async function withinLimit(action: string, who: string, max: number, seconds: number) {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return true;
  const { data, error } = await createAdminClient().rpc("within_rate_limit", { p_key: `${action}:${who}`, p_max: max, p_seconds: seconds });
  if (error) console.error("Rate limit check failed:", error.message);
  return data !== false;
}
