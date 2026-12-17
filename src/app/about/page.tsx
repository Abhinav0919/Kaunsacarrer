import type { Metadata } from "next";
import { supportEmail } from "@/lib/format";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "About us" };

const EMAIL = supportEmail();

const VALUES = [
  ["Honest predictions", "We show where our numbers come from and say clearly that predictions are estimates, not guarantees.", "#2b59ff"],
  ["One fixed price", "The counselling price you see is the price you pay. No upsells in the middle of a round.", "#ff6b4a"],
  ["Real seniors, real answers", "Senior badges go only to students we have verified at that college.", "#178a57"],
  ["Your data stays yours", "We never sell your number or rank to coaching centres or colleges.", "#6a4fd8"],
];

export default function About() {
  return (
    <>
      <PageHero bg="#e8f0ff" ink="#3f4b6b" crumb="About us" title="We help students choose the right college, not just any college"
        intro="KaunsaCareer brings degrees, colleges, rank prediction and expert counselling together, so every student gets the guidance that used to need connections." />
      <section className="px-4 sm:px-8 lg:px-12 py-10 sm:py-16">
        <div className="max-w-[1100px] mx-auto grid gap-8">
          <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))]">
            <div className="a-up lift p-6 rounded-3xl bg-sky grid gap-2"><h2 className="text-[22px]">Our mission</h2><p className="text-[#3f4b6b]">Every student in India deserves honest, expert help to choose a college and a career, whatever their rank, city or budget. KaunsaCareer turns cut-offs, fees and counselling rules into clear next steps, at one fixed price.</p></div>
            <div className="a-up a-d1 lift p-6 rounded-3xl bg-mint grid gap-2"><h2 className="text-[22px]">Who we help</h2><p className="text-[#2f5a46]">Class 11 and 12 students, droppers and parents choosing engineering, medical, design, law and management colleges.</p></div>
            <div className="a-up a-d2 lift p-6 rounded-3xl bg-[#dbeafe] grid gap-2"><h2 className="text-[22px]">How we&apos;re different</h2><p className="text-[#5c4a12]">One fixed counselling price, honest predictions with clear limits, and seniors who answer real questions.</p></div>
          </div>
          <div className="grid gap-3.5">
            <h2 className="text-[clamp(26px,3vw,36px)] font-extrabold">What we promise</h2>
            {VALUES.map(([t, d, c], i) => (
              <details key={t} open={i === 0} className="group rounded-[18px] bg-white border-[1.5px] border-line">
                <summary className="flex items-center gap-3.5 min-h-[62px] px-4 cursor-pointer list-none font-bold text-[17px]">
                  <span className="grid place-items-center flex-none w-9 h-9 rounded-[10px] text-white font-extrabold" style={{ background: c }}>✓</span>
                  <span className="flex-1">{t}</span><span className="text-2xl group-open:rotate-45 transition">+</span>
                </summary>
                <p className="px-4 pb-4 pl-[68px] text-muted">{d}</p>
              </details>
            ))}
          </div>
          <div className="flex flex-wrap gap-4 items-center justify-between p-6 rounded-[26px] bg-ink text-white">
            <div className="flex-[1_1_320px]"><h2 className="text-2xl text-white">Want to talk to us?</h2><p className="text-[#b8c2e0]">Students, parents, colleges and employers are all welcome. Email us at <a href={`mailto:${EMAIL}`} className="text-white font-bold underline">{EMAIL}</a></p></div>
            <Link href="/help" className="btn-sun">Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
