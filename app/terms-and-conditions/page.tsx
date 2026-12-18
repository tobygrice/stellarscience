import type { Metadata } from "next";
import termsContent from "@/content/terms.json";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = {
  title: termsContent.meta.title,
  description: termsContent.meta.description,
};

export default function TermsAndConditionsPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero eyebrow={termsContent.eyebrow} title={termsContent.heading} />

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="observatory-panel space-y-10 rounded-3xl p-7 sm:p-10">
          {termsContent.clauses.map((clause) => (
            <section key={clause.number} className="space-y-3 border-b border-border/60 pb-8 last:border-b-0 last:pb-0">
              <h2 className="font-mono text-xs font-semibold tracking-[0.2em] text-accent uppercase">
                {clause.number}. {clause.title}
              </h2>
              <div className="space-y-2.5">
                {clause.paragraphs.map((p) => (
                  <p key={p} className="text-sm leading-relaxed text-foreground/85">
                    {p}
                  </p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
