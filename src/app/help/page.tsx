import type { Metadata } from "next";
import { supportEmail, whatsappNumber } from "@/lib/format";
import { PageHero } from "@/components/PageHero";
import { HelpClient } from "./HelpClient";
import { CallbackForm } from "@/components/forms";

export const metadata: Metadata = { title: "Help and contact" };

export default function Help() {
  const wa = whatsappNumber();
  const email = supportEmail();
  return (
    <>
      <PageHero bg="#e8f0ff" ink="#3f4b6b" crumb="Help and contact" title="How can we help?" intro="Search common questions, or reach a real person on WhatsApp, phone or email." />
      <section className="px-4 sm:px-8 lg:px-12 py-8 pb-20">
        <div className="max-w-[1100px] mx-auto flex flex-wrap gap-6 items-start">
          <div className="flex-[1.5_1_440px]"><HelpClient /></div>
          <div className="flex-[1_1_320px] grid gap-3">
            <a href={`https://wa.me/${wa}`} className="a-up lift flex gap-3.5 items-center p-4 rounded-[20px] bg-[#1fae6a] text-white"><b className="text-[17px]">WhatsApp us</b><span className="text-sm">+{wa.replace(/^91(\d{5})(\d{5})$/, "91 $1 $2")}</span></a>
            {email && <a href={`mailto:${email}`} className="a-up a-d1 lift flex gap-3.5 items-center p-4 rounded-[20px] bg-white border-[1.5px] border-line"><b className="text-[17px]">Email</b><span className="text-sm text-muted">{email}</span></a>}
            <div className="a-up a-d2 grid gap-2.5 p-5 rounded-[20px] bg-ink text-white">
              <h2 className="text-xl text-white">Request a call back</h2>
              <CallbackForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
