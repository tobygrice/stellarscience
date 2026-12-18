import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import astronomyContent from "@/content/astronomy.json";
import { PageHero } from "@/components/page-hero";
import { SpotlightCard } from "@/components/spotlight-card";

export const metadata: Metadata = {
  title: astronomyContent.meta.title,
  description: astronomyContent.meta.description,
};

export default function AstronomyPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero
        eyebrow={astronomyContent.eyebrow}
        title={astronomyContent.heading}
        subtitle="Guided school camp telescope evenings and local school oval astronomy nights across South Australia."
      >
        <Link
          href="/contact-us?topic=School%20Astronomy%20Programme"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background transition-all hover:brightness-110"
        >
          Enquire for Your School
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </Link>
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {astronomyContent.sections.map((section) => {
          const hasImage = "image" in section && section.image;
          return (
            <SpotlightCard key={section.id} className="p-7 sm:p-10">
              <div
                className={
                  hasImage ? "grid grid-cols-1 items-center gap-8 lg:grid-cols-12" : "space-y-4"
                }
              >
                <div className={hasImage ? "space-y-4 lg:col-span-7" : "max-w-4xl space-y-4"}>
                  <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
                    {section.title}
                  </h2>
                  {section.paragraphs.map((p) => (
                    <p key={p} className="text-sm leading-relaxed text-foreground/85 sm:text-base">
                      {p}
                    </p>
                  ))}
                </div>

                {hasImage && section.image && (
                  <figure className="space-y-2 lg:col-span-5">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-black">
                      <Image
                        src={section.image}
                        alt={section.imageCaption}
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="font-mono text-xs text-muted">
                      {section.imageCaption}
                    </figcaption>
                  </figure>
                )}
              </div>
            </SpotlightCard>
          );
        })}

        <div className="observatory-panel flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-2xl text-foreground">
              Looking for daytime camp science as well?
            </h2>
            <p className="mt-1 text-sm text-muted">
              Pair an astronomy evening with Australian Curriculum camp modules for Years 5–10.
            </p>
          </div>
          <Link
            href="/camp-activities"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-5 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            Camp Activities
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" />
          </Link>
        </div>
      </div>
    </div>
  );
}
