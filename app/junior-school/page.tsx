import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import juniorContent from "@/content/junior-school.json";
import { PageHero } from "@/components/page-hero";
import { SpotlightCard } from "@/components/spotlight-card";

export const metadata: Metadata = {
  title: juniorContent.meta.title,
  description: juniorContent.meta.description,
};

export default function JuniorSchoolPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero
        eyebrow={juniorContent.eyebrow}
        title={juniorContent.heading}
        subtitle={juniorContent.intro}
      >
        <Link
          href="/contact-us?topic=Junior%20School%20Incursion"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background transition-all hover:brightness-110"
        >
          Book an Incursion
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </Link>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {juniorContent.shows.map((show, idx) => (
            <SpotlightCard
              key={show.id}
              className={idx === 0 ? "md:col-span-2" : ""}
            >
              <div
                className={
                  idx === 0
                    ? "grid h-full grid-cols-1 md:grid-cols-12"
                    : "flex h-full flex-col"
                }
              >
                <div
                  className={
                    idx === 0
                      ? "relative min-h-[240px] overflow-hidden bg-black md:col-span-5"
                      : "relative h-52 w-full overflow-hidden bg-black"
                  }
                >
                  <Image
                    src={show.image}
                    alt={show.imageAlt}
                    fill
                    sizes={
                      idx === 0
                        ? "(max-width: 768px) 100vw, 42vw"
                        : "(max-width: 768px) 100vw, 50vw"
                    }
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>

                <div
                  className={
                    idx === 0
                      ? "flex flex-col justify-between p-7 sm:p-9 md:col-span-7"
                      : "flex flex-1 flex-col justify-between p-6 sm:p-7"
                  }
                >
                  <div className="space-y-3">
                    <div className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
                      {show.yearLevel}
                    </div>
                    <h2 className="font-serif text-3xl text-foreground">{show.title}</h2>
                    {show.paragraphs.map((p) => (
                      <p
                        key={p}
                        className="text-sm leading-relaxed text-foreground/85 sm:text-base"
                      >
                        {p}
                      </p>
                    ))}
                  </div>

                  <div className="mt-6">
                    <Link
                      href="/contact-us?topic=Junior%20School%20Incursion"
                      className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs font-semibold tracking-wider text-accent uppercase transition-all after:absolute after:inset-0 group-hover:gap-3"
                    >
                      Curriculum Guide &amp; Booking
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </Link>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </div>
  );
}
