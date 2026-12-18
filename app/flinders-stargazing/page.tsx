import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ExternalLink } from "lucide-react";
import flindersContent from "@/content/flinders.json";
import { getImageFitClass } from "@/lib/image-fit";
import { PageHero } from "@/components/page-hero";
import { SeasonalBanner } from "@/components/seasonal-banner";
import { SpotlightCard } from "@/components/spotlight-card";

export const metadata: Metadata = {
  title: flindersContent.meta.title,
  description: flindersContent.meta.description,
};

export default function FlindersStargazingPage() {
  const { welcome, telescopeDetails, springSchedule } = flindersContent;

  return (
    <div className="space-y-14 pb-16 sm:space-y-20">
      <PageHero
        eyebrow={welcome.sectionLabel}
        title={welcome.heading}
        subtitle={welcome.leadQuestion}
      >
        <Link
          href="/more-information"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background transition-all hover:brightness-110"
        >
          Packages &amp; Pricing
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </Link>
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
        <SeasonalBanner />

        {/* Welcome & Telescope Details */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="observatory-panel overflow-hidden rounded-3xl p-2">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-black">
                <Image
                  src={welcome.heroImage}
                  alt={welcome.heroImageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                  preload
                />
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            {welcome.paragraphs.map((p) => (
              <p key={p} className="text-base leading-relaxed text-foreground/85 sm:text-lg">
                {p}
              </p>
            ))}
            <p className="text-base text-foreground/90 sm:text-lg">
              {welcome.locationPrefix}{" "}
              <a
                href={welcome.locationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
              >
                {welcome.locationName}
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </p>

            <div className="space-y-4 border-t border-border pt-6">
              <h2 className="font-serif text-3xl text-foreground">
                {telescopeDetails.heading}
              </h2>
              {telescopeDetails.paragraphs.map((p) => (
                <p key={p} className="text-sm leading-relaxed text-muted sm:text-base">
                  {p}
                </p>
              ))}
              <div className="pt-1">
                <Link
                  href="/photo-gallery"
                  className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs tracking-wider text-accent uppercase hover:underline"
                >
                  Photo Gallery
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Memento Preview Strip */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {telescopeDetails.galleryPreview.map((img) => (
            <div key={img.src} className="observatory-panel overflow-hidden rounded-2xl p-1.5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-black">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className={getImageFitClass(img.fit)}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Spring Schedule */}
        <SpotlightCard className="p-7 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
                {springSchedule.sectionLabel}
              </div>
              <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
                {springSchedule.lead}
              </h2>
              {springSchedule.paragraphs.map((p) => (
                <p key={p} className="text-sm leading-relaxed text-muted sm:text-base">
                  {p}
                </p>
              ))}
              <p className="border-l-2 border-accent pl-4 text-sm font-medium text-foreground sm:text-base">
                {springSchedule.emphasis}
              </p>
            </div>

            <div className="flex flex-col justify-between space-y-6 rounded-2xl border border-border bg-background/55 p-6 lg:col-span-5">
              <div>
                <div className="font-mono text-xs tracking-[0.16em] text-accent-warm uppercase">
                  {springSchedule.highlightsHeading}
                </div>
                <div className="mt-4 space-y-4">
                  {springSchedule.highlights.map((h) => (
                    <div key={h.title}>
                      <h3 className="text-sm font-semibold text-foreground">{h.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted">{h.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <Link
                href="/more-information"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-3 text-xs font-semibold text-background transition-all hover:brightness-110"
              >
                Compare Packages
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
}
