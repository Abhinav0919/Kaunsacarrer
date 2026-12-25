import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://kaunsacarrer.vercel.app";
const PAGES = ["", "/predictor", "/colleges", "/degrees", "/exams", "/counselling/josaa", "/counselling/csab", "/counselling/aktu", "/counselling/neet", "/community", "/jobs", "/news", "/help", "/about", "/terms", "/privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((page) => ({ url: SITE + page }));
}
