import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import habContent from "@/content/hab.json";
import { PageHero } from "@/components/page-hero";
import { StratosphereVisualizer } from "@/components/stratosphere-visualizer";

export const metadata: Metadata = {
  title: habContent.meta.title,
  description: habContent.meta.description,
};

export default function HabPage() {
  return (
    <div className="space-y-14 pb-16">
      <PageHero
        eyebrow={habContent.eyebrow}
        title={habContent.heading}
        subtitle="Launch student-built payloads, HD cameras, and Arduino data loggers up to 40 km into the stratosphere."
      >
        <Link
          href="/contact-us?topic=High%20Altitude%20Ballooning%20(HAB)"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background transition-all hover:brightness-110"
        >
          Plan a Launch
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </Link>
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
        <StratosphereVisualizer />

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
              From Classroom Payload Design to 40 km Recovery
            </h2>
            <div className="space-y-4 pt-1">
              {habContent.paragraphs.map((p) => (
                <p key={p} className="text-sm leading-relaxed text-foreground/85 sm:text-base">
                  {p}
                </p>
              ))}
            </div>
          </div>

          <figure className="space-y-2.5 lg:col-span-5">
            <div className="observatory-panel overflow-hidden rounded-3xl p-2">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black">
                <Image
                  src={habContent.image}
                  alt={habContent.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
            <figcaption className="text-center font-mono text-xs text-muted">
              {habContent.imageCaption}
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  );
}
