import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import servicesContent from "@/content/services.json";
import { PageHero } from "@/components/page-hero";
import { SpotlightCard } from "@/components/spotlight-card";

export const metadata: Metadata = {
  title: servicesContent.meta.title,
  description: servicesContent.meta.description,
};

export default function ServicesPage() {
  const lastIndex = servicesContent.items.length - 1;

  return (
    <div className="space-y-12 pb-16">
      <PageHero
        eyebrow={servicesContent.eyebrow}
        title={servicesContent.heading}
        subtitle="Tailored astronomy nights, stratospheric balloon launches, rocket cars, science incursions, and camp shows for South Australian schools."
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {servicesContent.items.map((item, idx) => {
            const isFullWidth = idx === lastIndex && servicesContent.items.length % 2 === 1;
            return (
              <SpotlightCard
                key={item.id}
                className={isFullWidth ? "md:col-span-2" : ""}
              >
                <div
                  className={
                    isFullWidth
                      ? "grid h-full grid-cols-1 md:grid-cols-12"
                      : "flex h-full flex-col"
                  }
                >
                  <div
                    className={
                      isFullWidth
                        ? "relative min-h-[240px] w-full overflow-hidden bg-black md:col-span-5"
                        : "relative h-52 w-full overflow-hidden bg-black"
                    }
                  >
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      sizes={
                        isFullWidth
                          ? "(max-width: 768px) 100vw, 42vw"
                          : "(max-width: 768px) 100vw, 50vw"
                      }
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-background via-background/25 to-transparent" />
                  </div>

                  <div
                    className={
                      isFullWidth
                        ? "flex flex-col justify-between p-6 sm:p-8 md:col-span-7"
                        : "flex flex-1 flex-col justify-between p-6 sm:p-8"
                    }
                  >
                    <div className="space-y-3">
                      <h2 className="font-serif text-3xl text-foreground">{item.title}</h2>
                      {item.paragraphs.map((p) => (
                        <p
                          key={p}
                          className="text-sm leading-relaxed text-foreground/85 sm:text-base"
                        >
                          {p}
                        </p>
                      ))}
                    </div>

                    <div className="mt-6">
                      <Link
                        href={item.href}
                        className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs font-semibold tracking-wider text-accent uppercase transition-all after:absolute after:inset-0 group-hover:gap-3"
                      >
                        {item.ctaLabel}
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                      </Link>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}
