import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Smartphone } from "lucide-react";
import hospitalityContent from "@/content/hospitality.json";
import { PageHero } from "@/components/page-hero";
import { SpotlightCard } from "@/components/spotlight-card";

export const metadata: Metadata = {
  title: hospitalityContent.meta.title,
  description: hospitalityContent.meta.description,
};

export default function HospitalityPage() {
  return (
    <div className="space-y-16 pb-16">
      <PageHero
        eyebrow={hospitalityContent.eyebrow}
        title={hospitalityContent.heading}
        subtitle="Pair fine dining and South Australian wine with guided telescope tours of planets, nebulae, and southern constellations."
      >
        <Link
          href="/contact-us?topic=Winery%20%2F%20Hospitality%20Stargazing"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background transition-all hover:brightness-110"
        >
          Enquire for Your Venue
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </Link>
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="font-mono text-xs tracking-[0.22em] text-accent uppercase">
              {hospitalityContent.subheading}
            </div>
            <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
              Between Courses or Under the After-Dinner Sky
            </h2>
            {hospitalityContent.paragraphs.map((p) => (
              <p key={p} className="text-sm leading-relaxed text-foreground/85 sm:text-base">
                {p}
              </p>
            ))}
          </div>

          <figure className="space-y-2.5 lg:col-span-5">
            <div className="observatory-panel overflow-hidden rounded-3xl p-2">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black">
                <Image
                  src={hospitalityContent.setupImage.src}
                  alt={hospitalityContent.setupImage.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                  preload
                />
              </div>
            </div>
            <figcaption className="font-mono text-xs text-muted">
              {hospitalityContent.setupImage.caption}
            </figcaption>
          </figure>
        </div>

        {/* Eyepiece Smartphone Captures */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-accent uppercase">
                <Smartphone className="h-4 w-4" />
                Captured on a Samsung Mobile via Eyepiece Cradle
              </div>
              <h2 className="mt-1 font-serif text-3xl text-foreground">
                Guest Telescope Photography
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {hospitalityContent.eyepiecePhotos.map((photo) => (
              <SpotlightCard key={photo.title}>
                <div className="relative aspect-square w-full bg-black">
                  <Image
                    src={photo.src}
                    alt={photo.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-contain p-3"
                  />
                </div>
                <div className="p-5">
                  <h3 className="font-serif text-2xl text-foreground">{photo.title}</h3>
                  <p className="mt-1 text-xs text-muted">{photo.caption}</p>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
