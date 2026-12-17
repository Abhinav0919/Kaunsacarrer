import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginFlow } from "./LoginFlow";

export const metadata: Metadata = { title: "Log in or sign up" };

export default function LoginPage() {
  return (
    <div className="flex flex-wrap min-h-[calc(100vh-64px)] lg:min-h-screen">
      <div className="flex-[1_1_460px] bg-sky p-6 sm:p-14 flex flex-col gap-7 overflow-hidden">
        <div className="a-up grid gap-3 max-w-[520px]">
          <h1 className="text-[clamp(34px,4vw,52px)] font-extrabold">Your rank, your colleges, your counsellor. All in one account.</h1>
          <p className="text-lg text-[#3f4b6b]">Save colleges, track counselling rounds, get exam reminders and apply for internships.</p>
        </div>
        <div className="a-up a-d1 relative max-w-[560px]">
          <svg viewBox="0 0 520 340" className="block w-full h-auto" aria-hidden="true">
            <g className="a-drift"><ellipse cx="90" cy="50" rx="40" ry="14" fill="#fff" /><ellipse cx="116" cy="40" rx="24" ry="15" fill="#fff" /></g>
            <path className="a-pulse" d="M440 40 l6 14 15 2 -11 10 3 15 -13 -8 -13 8 3 -15 -11 -10 15 -2z" fill="#ffd23f" />
            <ellipse cx="260" cy="318" rx="200" ry="14" fill="#0a0a0a" opacity=".08" />
            <rect x="180" y="40" width="160" height="276" rx="26" fill="#0a0a0a" /><rect x="192" y="58" width="136" height="240" rx="16" fill="#fff" />
            <circle cx="260" cy="110" r="24" fill="#dbe8ff" /><path d="M250 112 l7 7 13-14" stroke="#2b59ff" strokeWidth="4" fill="none" strokeLinecap="round" />
            <rect x="208" y="148" width="104" height="10" rx="5" fill="#0a0a0a" /><rect x="220" y="166" width="80" height="8" rx="4" fill="#cfd9ec" />
            {[206, 226, 246, 266, 286].map((x, i) => <rect key={x} x={x} y="190" width="18" height="24" rx="5" fill="#f4f6fb" stroke={i === 2 ? "#ff6b4a" : "#cfd9ec"} strokeWidth={i === 2 ? 2 : 1} />)}
            <rect x="206" y="234" width="108" height="30" rx="10" fill="#2563eb" />
          </svg>
          <div className="a-bob absolute top-[24%] left-[2%] rounded-2xl bg-white px-3.5 py-2.5 text-sm shadow-lift"><b className="block">Saved colleges</b><span className="text-muted">On every device</span></div>
          <div className="a-bob2 absolute bottom-[22%] right-[2%] rounded-2xl bg-ink text-white px-3.5 py-2.5 text-sm font-bold shadow-lift">Round reminders on WhatsApp</div>
        </div>
      </div>
      <div className="flex-[1_1_420px] p-6 sm:p-14 flex items-center justify-center">
        <Suspense><LoginFlow /></Suspense>
      </div>
    </div>
  );
}
