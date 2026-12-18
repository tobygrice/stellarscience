import type { Metadata } from "next";
import constellationsContent from "@/content/constellations.json";
import { PageHero } from "@/components/page-hero";
import { ConstellationChart } from "@/components/constellation-chart";

export const metadata: Metadata = {
  title: constellationsContent.meta.title,
  description: constellationsContent.meta.description,
};

export default function MonthlyConstellationPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero
        eyebrow={constellationsContent.eyebrow}
        title={constellationsContent.heading}
        subtitle={constellationsContent.intro}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          {constellationsContent.items.map((guide) => (
            <ConstellationChart key={guide.id} guide={guide} />
          ))}
        </div>
      </div>
    </div>
  );
}
