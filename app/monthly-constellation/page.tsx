import type { Metadata } from "next";
import constellationsContent from "@/content/constellations.json";
import { PageHero } from "@/components/page-hero";
import { ConstellationChart } from "@/components/constellation-chart";

export const metadata: Metadata = {
  title: "Monthly Constellation Guide | Stellar Science",
  description:
    "Explore monthly Southern Hemisphere constellations with interactive star charts and downloadable PDF guides from Stellar Science.",
};

export default function MonthlyConstellationPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero
        eyebrow="Southern Hemisphere Sky Atlas"
        title="Monthly Constellation"
        subtitle="Explore our monthly constellation guides for South Australian skies. Hover or tap individual stars in the interactive charts below to inspect their apparent magnitude, or download Karl's printable PDF guide."
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {constellationsContent.guides.map((guide) => (
            <ConstellationChart key={guide.id} guide={guide} />
          ))}
        </div>
      </div>
    </div>
  );
}
