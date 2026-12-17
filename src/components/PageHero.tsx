import Link from "next/link";
import type { ReactNode } from "react";

/** Coloured page header used by every inner page: breadcrumb, title, intro and an illustration on the right. */
export function PageHero({ bg, ink, crumb, title, intro, art, children, padBottom }: {
  bg: string; ink: string; crumb: string; title: string; intro: string; art?: ReactNode; children?: ReactNode; padBottom?: boolean;
}) {
  return (
    <section style={{ background: bg }} className={`px-4 sm:px-8 lg:px-12 pt-8 sm:pt-12 ${padBottom ? "pb-20 sm:pb-24" : "pb-8 sm:pb-12"}`}>
      <div className="max-w-[1100px] mx-auto flex flex-wrap items-center gap-x-10 gap-y-6">
        <div className="a-up grid gap-3.5 flex-[999_1_440px]">
          <p className="text-sm" style={{ color: ink }}><Link href="/">Home</Link> › {crumb}</p>
          <h1 className="text-[clamp(34px,4.4vw,56px)] font-extrabold">{title}</h1>
          <p className="text-lg max-w-[600px]" style={{ color: ink }}>{intro}</p>
          {children}
        </div>
        {art && <div className="a-up a-d1 relative flex-[1_1_300px] max-w-[420px]">{art}</div>}
      </div>
    </section>
  );
}

export function Floating({ className, children, dark }: { className: string; children: ReactNode; dark?: boolean }) {
  return (
    <div className={`absolute rounded-2xl px-3 py-2 text-sm font-bold shadow-lift ${dark ? "bg-ink text-white" : "bg-white"} ${className}`}>
      {children}
    </div>
  );
}
