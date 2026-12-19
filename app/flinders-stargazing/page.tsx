import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ExternalLink } from "lucide-react";
import flindersContent from "@/content/flinders.json";
import { getImageFitClass } from "@/lib/image-fit";
import {
  isClosedForSummer,
  summerClosureHeading,
  summerClosureMessage,
  summerReturnDate,
} from "@/lib/summer-closure";
import { PageHero } from "@/components/page-hero";
import { SeasonalBanner } from "@/components/seasonal-banner";
import { SpotlightCard } from "@/components/spotlight-card";

export const metadata: Metadata = {
  title: "Flinders Stargazing | Stellar Science",
  description:
    "Guided dark-sky astronomy tours and 10-inch Dobsonian telescope viewings at Skytrek Willow Springs in the Flinders Ranges, South Australia.",
};

const MEMENTO_PREVIEW_PHOTOS = [
  {
    src: "/images/flinders-group-milkyway.jpg",
    alt: "Four people standing under a star-filled night sky with the Milky Way.",
    fit: "bottom",
  },
  {
    src: "/images/gallery-03-stargazing.jpg",
    alt: "Stargazers shining headlamps toward the Milky Way in the Flinders Ranges.",
    fit: "bottom",
  },
  {
    src: "/images/flinders-glyn.jpg",
    alt: "Astrophotography portrait with guitar beneath the Milky Way and Magellanic Clouds.",
    fit: "bottom",
  },
] as const;

const EXPERIENCE_HIGHLIGHTS = [
  {
    title: "Guided astronomy tours",
    description:
      "Learn about the constellations, planets, and other celestial objects from our expert guides.",
  },
  {
    title: "Telescope viewing",
    description:
      "Get up close and personal with the wonders of the universe through our powerful telescopes.",
  },
] as const;

export default function FlindersStargazingPage() {
  const { seasonalSchedule } = flindersContent;

  return (
    <div className="space-y-14 pb-16 sm:space-y-20">
      <PageHero
        eyebrow="Welcome"
        title="Flinders Stargazing"
        subtitle="Have you ever wondered about how to find the south from the southern cross, or why we have constellations?"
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
                  src="/images/flinders-sunset-scope.jpg"
                  alt="Telescope with sunset background at Skytrek Willow Springs."
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                  preload
                />
              </div>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <p className="text-base leading-relaxed text-foreground/85 sm:text-lg">
              All your questions and more will be answered by a guided tour of the night sky with an
              expert astronomer and physicist. You will have access to your own telescope for an
              entire evening, and we will guide you to amazing stellar objects.
            </p>
            <p className="text-base leading-relaxed text-foreground/85 sm:text-lg">
              Light pollution has limited our view of the night sky in towns and cities, but out
              here in the Flinders Ranges, the light pollution is virtually zero. We have positioned
              our telescopes away from as much light as possible on a secluded camp.
            </p>
            <p className="text-base text-foreground/90 sm:text-lg">
              We are based at{" "}
              <a
                href="https://www.skytrekwillowsprings.com.au/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
              >
                Skytrek Willow Springs.
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
            </p>

            <div className="space-y-4 border-t border-border pt-6">
              <h2 className="font-serif text-3xl text-foreground">
                Personalised Guidance Under Pristine Skies
              </h2>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                Using one of our 10-inch reflecting telescopes, like the one above, along with my
                personalised guidance, the night sky will be described and illuminated like never
                before.
              </p>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                I&apos;ll help you identify the key international constellations and some of the
                constellations of the traditional landowners. We will also observe some globular
                clusters, nebulae, and of course, the planets that are visible at the time, which in
                October will be Saturn, Venus and Mercury in the evening.
              </p>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                As a memento of the evening, we will capture an image of you with the night sky as a
                backdrop, have a look in the photo gallery for some examples.
              </p>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                We offer a choice of 3 services starting at $40 where you will get to see the stars
                and planets with your family and friends.
              </p>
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
          {MEMENTO_PREVIEW_PHOTOS.map((img) => (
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

        {/* Seasonal Schedule */}
        <SpotlightCard className="p-7 sm:p-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div
                className={`font-mono text-xs tracking-[0.2em] uppercase ${
                  isClosedForSummer ? "text-accent-warm" : "text-accent"
                }`}
              >
                {isClosedForSummer
                  ? `${summerClosureHeading} · Returning ${summerReturnDate}`
                  : seasonalSchedule.label}
              </div>
              <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
                Experience the wonders of the universe under a sky bursting with stars in the
                Flinders Ranges.
              </h2>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                {isClosedForSummer ? summerClosureMessage : seasonalSchedule.datesNote}
              </p>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                {isClosedForSummer
                  ? "Come and immerse yourself in the inky blackness of the Flinders Ranges, one of the darkest places easily accessible by car in Australia. With virtually no light pollution, the Flinders Ranges offers unparalleled views of the Milky Way, galaxies, nebulae, and countless stars."
                  : "Until then come and immerse yourself in the inky blackness of the Flinders Ranges, one of the darkest places easily accessible by car in Australia. With virtually no light pollution, the Flinders Ranges offers unparalleled views of the Milky Way, galaxies, nebulae, and countless stars."}
              </p>
              <p className="text-sm leading-relaxed text-muted sm:text-base">
                Join us for a guided astronomy tour led by experienced expert who will help you
                unlock the secrets of the cosmos. Learn about the constellations, planets, and other
                celestial objects that pepper the night sky. Gaze through our powerful telescopes
                and be amazed by the sheer scale and beauty of the universe.
              </p>
              <p className="border-l-2 border-accent pl-4 text-sm font-medium text-foreground sm:text-base">
                This is a rare opportunity to experience the night sky as it was meant to be seen,
                free from the distractions of light pollution.
              </p>
            </div>

            <div className="flex flex-col justify-between space-y-6 rounded-2xl border border-border bg-background/55 p-6 lg:col-span-5">
              <div>
                <div className="font-mono text-xs tracking-[0.16em] text-accent-warm uppercase">
                  You can experience:
                </div>
                <div className="mt-4 space-y-4">
                  {EXPERIENCE_HIGHLIGHTS.map((h) => (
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
