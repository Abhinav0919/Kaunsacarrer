import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { createClient } from "@/lib/supabase/server";

const display = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: { default: "KaunsaCareer: find the college that fits your rank", template: "%s · KaunsaCareer" },
  description: "Trending degrees, colleges and courses, JEE Main college predictor, and expert JoSAA, CSAB, AKTU and NEET counselling at one fixed price.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#e8f0ff" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let account: { name: string; detail: string; staff: boolean } | null = null;
  if (user) {
    const { data: p } = await supabase.from("profiles").select("full_name, exams, category, role").eq("id", user.id).single();
    account = {
      name: p?.full_name || "Student",
      detail: [p?.exams?.[0], p?.category].filter(Boolean).join(" · ") || "Complete your profile",
      staff: p?.role === "admin" || p?.role === "counsellor",
    };
  }

  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <div className="lg:flex min-h-screen">
          <Sidebar user={account} />
          <main className="flex-1 min-w-0 pb-20">{children}</main>
        </div>
        {process.env.NEXT_PUBLIC_WHATSAPP_NUMBER && (
          <a href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER}`} title="Chat with us on WhatsApp" aria-label="Chat with us on WhatsApp"
            className="fixed right-4 bottom-4 z-30 grid place-items-center w-14 h-14 rounded-full bg-[#1fae6a] text-white shadow-lift hover:scale-105 transition">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 20l1.5-4A8 8 0 1 1 9 19.5z" /></svg>
          </a>
        )}
      </body>
    </html>
  );
}
