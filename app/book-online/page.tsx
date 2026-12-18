import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { SeasonalBanner } from "@/components/seasonal-banner";
import { RezdyBookingWidget } from "@/components/rezdy-booking";

export const metadata: Metadata = {
  title: "Book Online for Flinders Stargazing | Stellar Science",
  description:
    "Reserve your 10-inch Dobsonian telescope and guided Flinders Stargazing experience with Stellar Science.",
};

export default function BookOnlinePage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero
        eyebrow="Flinders Ranges · Viewing Options"
        title="Book Online"
        subtitle="Check live telescope availability, official per-telescope pricing, and reserve your evening online."
      />

      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        <SeasonalBanner />
        <RezdyBookingWidget />
      </div>
    </div>
  );
}
