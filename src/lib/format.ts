export const inr = (paise: number) =>
  "₹" + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 });

export const rankLabel = (n: number) => n.toLocaleString("en-IN");

export const chanceColors: Record<string, string> = {
  Safe: "bg-mint text-[#0d5c36]",
  Likely: "bg-[#dbe8ff] text-[#123f8c]",
  Reach: "bg-[#ffe6cc] text-[#7a3a00]",
};

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function timeAgo(iso: string) {
  const s = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.round(h / 24)}d`;
}

/** Support email: the env value, unless it is still an old placeholder. */
export function supportEmail() {
  const e = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim();
  return !e || /example\.com$|@kaunsacareer\.in$/.test(e) ? "kaunsacarrer@gmail.com" : e;
}

/** Digits only, with the country code, as wa.me needs it. */
export function whatsappNumber() {
  return process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") || "918595948615";
}
