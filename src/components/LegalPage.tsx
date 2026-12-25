import type { ReactNode } from "react";
import { PageHero } from "./PageHero";

/** Plain text page used by Terms and Privacy: a heading and a few paragraphs per section. */
export function LegalPage({ title, intro, updated, sections }: {
  title: string; intro: string; updated: string; sections: { h: string; body: ReactNode[] }[];
}) {
  return (
    <>
      <PageHero bg="#e8f0ff" ink="#3f4b6b" crumb={title} title={title} intro={intro} />
      <article className="px-4 sm:px-8 lg:px-12 py-10 pb-20">
        <div className="max-w-[1100px] mx-auto">
          <div className="max-w-[720px] grid gap-8 text-[17px] leading-relaxed">
            <p className="text-sm text-muted">Last updated {updated}</p>
            {sections.map((s) => (
              <section key={s.h} className="grid gap-2.5">
                <h2 className="text-2xl font-extrabold">{s.h}</h2>
                {s.body.map((p, i) => <p key={i}>{p}</p>)}
              </section>
            ))}
          </div>
        </div>
      </article>
    </>
  );
}
