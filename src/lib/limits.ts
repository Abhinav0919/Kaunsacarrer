import crypto from "crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/server";

/** A short fingerprint of the visitor's IP address, so the address itself is never stored. */
export async function visitorId() {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return crypto.createHash("sha256").update(ip).digest("hex").slice(0, 24);
}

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
