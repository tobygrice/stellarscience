import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarClock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Telescope,
} from "lucide-react";
import siteContent from "@/content/site.json";
import {
  isClosedForSummer,
  summerClosureHeading,
  summerClosureMessage,
  summerReturnDate,
} from "@/lib/summer-closure";
import { PageHero } from "@/components/page-hero";
import { RezdyBookingWidget } from "@/components/rezdy-booking";
import { SpotlightCard } from "@/components/spotlight-card";

export const metadata: Metadata = isClosedForSummer
  ? {
      title: "Closed for Summer — Book Online | Stellar Science",
      description: summerClosureMessage,
    }
  : {
      title: "Book Online for Flinders Stargazing | Stellar Science",
      description:
        "Reserve your 10-inch Dobsonian telescope and guided Flinders Stargazing experience with Stellar Science.",
    };

function ClosedForSummerBookingPage() {
  return (
    <div className="space-y-12 pb-16">
      <section className="relative pt-12 sm:pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="observatory-panel relative overflow-hidden rounded-3xl border-accent-warm/30 p-7 sm:p-10 lg:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 -right-28 h-80 w-80 rounded-full bg-accent-warm/12 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full opacity-45 blur-3xl"
              style={{ background: "var(--cosmos-glow)" }}
            />

            <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-accent-warm/35 bg-accent-warm/15 px-3.5 py-1 font-mono text-xs font-semibold tracking-[0.18em] text-accent-warm uppercase">
                  <CalendarClock className="h-3.5 w-3.5 shrink-0" />
                  {summerClosureHeading}
                </div>

                <div className="space-y-4">
                  <h1 className="text-balance font-serif text-4xl leading-[1.06] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                    Online Bookings Return {summerReturnDate}
                  </h1>
                  <p className="max-w-2xl text-base leading-relaxed text-foreground/85 sm:text-lg">
                    {summerClosureMessage}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                  <div className="rounded-2xl border border-border bg-background/55 px-4 py-3.5">
                    <div className="font-mono text-[11px] tracking-[0.16em] text-accent-warm uppercase">
                      Season Reopens
                    </div>
                    <div className="mt-1 font-serif text-2xl text-foreground">
                      {summerReturnDate}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-border bg-background/55 px-4 py-3.5">
                    <div className="font-mono text-[11px] tracking-[0.16em] text-accent uppercase">
                      Observatory Base
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-sm font-medium text-foreground">
                      <MapPin className="h-4 w-4 shrink-0 text-accent" />
                      <span>Skytrek Willow Springs · Flinders Ranges</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/contact-us?topic=Flinders%20Stargazing%20Booking"
                    className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-6 py-3 text-sm font-semibold text-background shadow-[0_0_28px_var(--cosmos-glow)] transition-all hover:brightness-110"
                  >
                    Enquire for Next Season
                    <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                  <a
                    href={`mailto:${siteContent.contact.email}?subject=${encodeURIComponent(
                      "Flinders Stargazing Enquiry — Next Season"
                    )}`}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong bg-background/50 px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-accent" />
                    Email Karl
                  </a>
                  <a
                    href={siteContent.contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong bg-background/50 px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 text-accent" />
                    WhatsApp
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="observatory-panel overflow-hidden rounded-3xl p-2">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black lg:aspect-[4/5]">
                    <Image
                      src="/images/flinders-sunset-scope.jpg"
                      alt="10-inch Dobsonian telescope silhouetted against a Flinders Ranges sunset at Skytrek Willow Springs."
                      fill
                      preload
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover object-center"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-background/85 via-transparent to-transparent" />
                    <div className="absolute inset-x-4 bottom-4 rounded-xl border border-border/70 bg-background/75 px-3.5 py-2.5 backdrop-blur-md">
                      <div className="font-mono text-[10px] tracking-[0.16em] text-accent-warm uppercase">
                        Bortle Class 1 Dark Skies
                      </div>
                      <p className="mt-0.5 text-xs text-foreground/85">
                        Online telescope reservations reopen from {summerReturnDate}.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <SpotlightCard>
            <div className="flex h-full flex-col justify-between p-7">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                  <Telescope className="h-5 w-5" />
                </div>
                <h2 className="font-serif text-2xl text-foreground">
                  Preview Flinders Packages
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  Compare our Flinders Experience, Flinders Sky Tour, and Flinders Jaunt telescope
                  packages ahead of our {summerReturnDate} reopening.
                </p>
              </div>
              <div className="mt-6 border-t border-border/50 pt-4">
                <Link
                  href="/more-information"
                  className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs font-semibold tracking-[0.14em] text-accent uppercase transition-all after:absolute after:inset-0 group-hover:gap-3"
                >
                  Packages &amp; Pricing
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard>
            <div className="flex h-full flex-col justify-between p-7">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h2 className="font-serif text-2xl text-foreground">
                  Schools, Camps &amp; Events
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  Planning a school astronomy night, STEM camp programme, High Altitude Balloon
                  launch, or winery stargazing evening? Get in touch anytime.
                </p>
              </div>
              <div className="mt-6 border-t border-border/50 pt-4">
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs font-semibold tracking-[0.14em] text-accent uppercase transition-all after:absolute after:inset-0 group-hover:gap-3"
                >
                  Explore Services
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </Link>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard>
            <div className="flex h-full flex-col justify-between p-7">
              <div className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent-warm/30 bg-accent-warm/10 text-accent-warm">
                  <Phone className="h-5 w-5" />
                </div>
                <h2 className="font-serif text-2xl text-foreground">
                  Speak with Karl Directly
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  Planning a Flinders Ranges trip from {summerReturnDate} onwards? Call or message
                  us to ask about upcoming dates or private group evenings.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border/50 pt-4">
                <a
                  href={siteContent.contact.phoneHref}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs font-semibold text-accent hover:underline"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  {siteContent.contact.phoneDisplay}
                </a>
                <span aria-hidden="true" className="text-border-strong">
                  ·
                </span>
                <Link
                  href="/contact-us"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs font-semibold tracking-[0.14em] text-foreground uppercase transition-colors hover:text-accent"
                >
                  Contact Page
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" />
                </Link>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </section>
    </div>
  );
}

export default function BookOnlinePage() {
  if (isClosedForSummer) {
    return <ClosedForSummerBookingPage />;
  }

  return (
    <div className="pb-16">
      <PageHero
        eyebrow="Flinders Ranges · Viewing Options"
        title="Book Online"
        subtitle="Check live telescope availability, official per-telescope pricing, and reserve your evening online."
      />

      <div className="mx-auto -mt-2 max-w-7xl px-4 sm:-mt-4 sm:px-6 lg:px-8">
        <RezdyBookingWidget />
      </div>
    </div>
  );
}
