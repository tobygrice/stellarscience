import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Smartphone } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { SpotlightCard } from "@/components/spotlight-card";

export const metadata: Metadata = {
  title: "Hospitality — Star Gazing at Wineries | Stellar Science",
  description:
    "Bring 8-inch Dobsonian telescopes and an expert astronomer to your winery or restaurant for unforgettable stargazing dining events.",
};

const EYEPIECE_PHOTOS = [
  {
    src: "/images/hospitality-moon.png",
    title: "The Moon",
    caption: "Lunar craters captured through the telescope eyepiece on a Samsung mobile",
  },
  {
    src: "/images/hospitality-saturn.jpg",
    title: "Saturn",
    caption: "Rings of Saturn captured via eyepiece phone cradle on a Samsung mobile",
  },
  {
    src: "/images/hospitality-jupiter.jpg",
    title: "Jupiter",
    caption: "Jupiter and its cloud bands captured on a Samsung mobile",
  },
] as const;

export default function HospitalityPage() {
  return (
    <div className="space-y-16 pb-16">
      <PageHero
        eyebrow="Wineries, Restaurants & Private Events"
        title="Star Gazing at Wineries"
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
              Star Gazing Events
            </div>
            <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
              Between Courses or Under the After-Dinner Sky
            </h2>
            <p className="text-sm leading-relaxed text-foreground/85 sm:text-base">
              Stellar Science can bring a range of telescopes and an expert to your restaurant or
              winery to make that tasting or meal extra special.
            </p>
            <p className="text-sm leading-relaxed text-foreground/85 sm:text-base">
              We will give every guest the opportunity to see the planets and stars through high
              quality telescopes. They will work with an expert (who is also a physics teacher for
              those really difficult questions) to demonstrate how the telescopes work. Then, in a
              way that suits you and your guests, either between courses or after dinner, we will
              give a bespoke tour of the night sky that evening, viewing and explaining
              constellations, nebulae, galaxies, planets and stellar distances. Your guests will be
              star stuck by the magnificence of your food and wine.
            </p>
            <p className="text-sm leading-relaxed text-foreground/85 sm:text-base">
              We use 8 inch Dobsonian reflecting telescopes, which are easy for guests to guide and
              to aim at stellar objects. There are additional telescopes that auto-find objects for
              those guests who have difficulty in aiming!
            </p>
            <p className="text-sm leading-relaxed text-foreground/85 sm:text-base">
              We can also provide mobile phone cradles to go over the telescope eyepieces to allow
              photographs to be taken. The photographs of the moon, Saturn and Jupiter below, were
              all taken on a Samsung mobile.
            </p>
          </div>

          <figure className="space-y-2.5 lg:col-span-5">
            <div className="observatory-panel overflow-hidden rounded-3xl p-2">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black">
                <Image
                  src="/images/hospitality-telescopes.jpg"
                  alt="Telescopes set up at Mt. Crawford for an evening's viewing."
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                  preload
                />
              </div>
            </div>
            <figcaption className="font-mono text-xs text-muted">
              Telescopes set up for an evening&apos;s viewing.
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
            {EYEPIECE_PHOTOS.map((photo) => (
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
