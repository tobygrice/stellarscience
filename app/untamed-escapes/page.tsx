import type { Metadata } from "next";
import galleryContent from "@/content/gallery.json";
import flindersContent from "@/content/flinders.json";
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
          <RezdyBookingWidget
            catalogs={[
              {
                id: "untamed-explorers",
                label: untamedCatalog.label,
                iframeUrl: untamedCatalog.iframeUrl,
                directUrl: untamedCatalog.directUrl,
              },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
