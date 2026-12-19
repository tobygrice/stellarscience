import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Check, Clock, Mail } from "lucide-react";
import flindersContent from "@/content/flinders.json";
import siteContent from "@/content/site.json";
import { PageHero } from "@/components/page-hero";
import { SeasonalBanner } from "@/components/seasonal-banner";
import { SpotlightCard } from "@/components/spotlight-card";

export const metadata: Metadata = {
  title: "Stargazing Experiences at Stellar Science",
  description:
    "Compare Flinders Experience, Flinders Sky Tour, and Flinders Jaunt telescope viewing packages in the Flinders Ranges.",
};

export default function MoreInformationPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero
        eyebrow="Holiday Experiences"
        title="Packages & Pricing"
        subtitle="Compare our three guided 10-inch Dobsonian telescope viewing options at Skytrek Willow Springs."
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        <SeasonalBanner />

        <div className="observatory-panel overflow-hidden rounded-3xl p-2">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-black sm:aspect-[21/9]">
            <Image
              src="/images/gallery-02-milkyway.jpg"
              alt="Guests gathered beneath the Milky Way in the Flinders Ranges."
              fill
              sizes="100vw"
              className="object-cover object-bottom"
              preload
            />
          </div>
        </div>

        <div className="space-y-8">
          {flindersContent.packages.map((pkg) => {
            const mailto = `mailto:${siteContent.contact.email}?subject=${encodeURIComponent(
              pkg.emailSubject
            )}&body=${encodeURIComponent(
              "Hello,\n\nI would like to book [number] telescope(s) on the evening of [date].\n\nThanks"
            )}`;

            return (
              <SpotlightCard key={pkg.id} className="p-7 sm:p-10">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
                  <div>
                    <div className="font-mono text-xs tracking-[0.18em] text-accent uppercase">
                      {pkg.badge}
                    </div>
                    <h2 className="mt-1.5 font-serif text-3xl text-foreground sm:text-4xl">
                      {pkg.name}
                    </h2>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="font-mono text-lg font-semibold text-accent-warm">
                      {pkg.priceSummary}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 font-mono text-xs text-muted sm:justify-end">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-accent" />
                      {pkg.duration} · {pkg.startTime}
                    </div>
                  </div>
                </div>

                <ul className="mt-6 grid grid-cols-1 gap-2 rounded-2xl border border-border/70 bg-background/45 p-4 sm:grid-cols-2 sm:p-5">
                  {pkg.includes.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-foreground/90 sm:text-sm"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 space-y-3.5">
                  {pkg.paragraphs.map((p) => (
                    <p key={p} className="text-sm leading-relaxed text-foreground/85 sm:text-base">
                      {p}
                    </p>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href={mailto}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background transition-all hover:brightness-110"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    Email to Book
                  </a>
                  <Link
                    href="/book-online"
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-5 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
                  >
                    Book Online
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}
