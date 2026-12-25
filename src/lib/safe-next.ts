/** Only paths on this site are allowed after login, so a link cannot send a student to a fake page. */
export function safeNext(next: string | null | undefined, fallback = "/dashboard") {
  if (!next?.startsWith("/")) return fallback;
  try {
    const url = new URL(next, "https://site.invalid");
    return url.origin === "https://site.invalid" && !url.pathname.startsWith("//") ? url.pathname + url.search : fallback;
  } catch {
    return fallback;
  }
}
