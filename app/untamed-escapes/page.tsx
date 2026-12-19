import type { Metadata } from "next";
import { CalendarClock, Mail, MessageCircle } from "lucide-react";
import galleryContent from "@/content/gallery.json";
import flindersContent from "@/content/flinders.json";
import siteContent from "@/content/site.json";
import {
  isClosedForSummer,
  summerClosureHeading,
  summerClosureMessage,
  summerReturnDate,
} from "@/lib/summer-closure";
import { PageHero } from "@/components/page-hero";
import { SeasonalBanner } from "@/components/seasonal-banner";
import { PhotoLightbox } from "@/components/photo-lightbox";
import { RezdyBookingWidget } from "@/components/rezdy-booking";

export const metadata: Metadata = {
  title: "Untamed Escapes with Stellar Science - Explore the Night Sky",
  description:
    "Untamed Escapes Photo Gallery — stargazing portraits and live eVscope deep-space captures from the Flinders Ranges.",
};

export default function UntamedEscapesPage() {
  const { untamedCatalog } = flindersContent.rezdy;

  return (
    <div className="space-y-14 pb-16">
      <PageHero
        eyebrow="Partner Expedition Archives"
        title="Untamed Escapes Photo Gallery"
        subtitle="Night-sky portraits and live Unistellar eVscope deep-space captures from Untamed Escapes evenings."
      />

      <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
        <SeasonalBanner />

        {galleryContent.untamedSessions.map((session) => (
          <section key={session.id} className="space-y-5">
            <div className="flex items-center gap-3">
              <h2 className="font-serif text-3xl text-foreground">{session.title}</h2>
              <span className="h-px flex-1 bg-border" />
              <span className="whitespace-nowrap font-mono text-xs text-muted">
                {session.photos.length} {session.photos.length === 1 ? "capture" : "captures"}
              </span>
            </div>
            <PhotoLightbox photos={session.photos} />
          </section>
        ))}

        <section className="pt-4">
          {isClosedForSummer ? (
            <div className="observatory-panel rounded-3xl border-accent-warm/30 bg-accent-warm/[0.05] p-7 sm:p-9">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-2xl space-y-3">
                  <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.18em] text-accent-warm uppercase">
                    <CalendarClock className="h-4 w-4 shrink-0" />
                    {summerClosureHeading} · Returning {summerReturnDate}
                  </div>
                  <h2 className="font-serif text-3xl text-foreground">{untamedCatalog.label}</h2>
                  <p className="text-sm leading-relaxed text-foreground/85 sm:text-base">
                    {summerClosureMessage}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${siteContent.contact.email}?subject=${encodeURIComponent(
                      "Untamed Explorers Stargazing Enquiry"
                    )}`}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background transition-all hover:brightness-110"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0" />
                    Email Karl
                  </a>
                  <a
                    href={siteContent.contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong bg-background/50 px-5 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0 text-accent" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          ) : (
            <RezdyBookingWidget
              catalog={untamedCatalog}
              heading={untamedCatalog.label}
            />
          )}
        </section>
      </div>
    </div>
  );
}
