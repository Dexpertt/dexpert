import { PageHero } from "@/components/shared/page-hero";

export const LEGAL_UPDATED = "19 December 2026";

type Section = { heading: string; body: React.ReactNode };

export function LegalPage({ title, path, intro, sections }: { title: string; path: string; intro: React.ReactNode; sections: Section[] }) {
  return (
    <>
      <PageHero eyebrow={`Last updated: ${LEGAL_UPDATED}`} title={title} description={intro} breadcrumbs={[{ name: title, path }]} />
      <section className="pb-24">
        <div className="container-x">
          <div className="glass mx-auto max-w-3xl rounded-[2rem] p-7 md:p-12">
            {sections.map((s, i) => (
              <div key={s.heading} className={i > 0 ? "mt-10" : ""}>
                <h2 className="text-xl font-semibold text-foreground md:text-2xl">
                  {i + 1}. {s.heading}
                </h2>
                <div className="mt-4 flex flex-col gap-3 leading-relaxed text-muted [&_a]:text-primary [&_a:hover]:underline [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-foreground">{s.body}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
