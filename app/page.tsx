import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Quote } from "lucide-react";
import homeContent from "@/content/home.json";
import { SeasonalBanner } from "@/components/seasonal-banner";
import { SpotlightCard } from "@/components/spotlight-card";
import { BortleSkySlider } from "@/components/bortle-sky-slider";
import { CelestialGlobe } from "@/components/celestial-globe";

export const metadata: Metadata = {
  title: homeContent.meta.title,
  description: homeContent.meta.description,
};

export default function HomePage() {
  return (
    <div className="space-y-24 pb-16 sm:space-y-32">
      {/* Hero Section */}
      <section className="relative pt-12 sm:pt-18 lg:pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
                {homeContent.hero.eyebrow}
              </div>

              <h1 className="mt-4 font-serif text-5xl leading-[1.03] tracking-tight text-foreground sm:text-7xl">
                {homeContent.hero.title}
              </h1>

              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
                {homeContent.hero.subtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href={homeContent.hero.primaryCta.href}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-6 py-3 text-sm font-semibold text-background shadow-[0_0_28px_var(--cosmos-glow)] transition-all hover:brightness-110"
                >
                  {homeContent.hero.primaryCta.label}
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </Link>

                <Link
                  href={homeContent.hero.secondaryCta.href}
                  className="observatory-panel inline-flex items-center gap-2 whitespace-nowrap rounded-full px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
                >
                  {homeContent.hero.secondaryCta.label}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="observatory-panel overflow-hidden rounded-3xl p-2 shadow-2xl">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black">
                  <Image
                    src={homeContent.hero.image}
                    alt={homeContent.hero.imageAlt}
                    fill
                    preload
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover object-left"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <SeasonalBanner />
          </div>
        </div>
      </section>

      {/* Flinders Stargazing Highlight + Light Pollution Comparison */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <div className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
              {homeContent.flindersHighlight.sectionLabel}
            </div>
            <h2 className="font-serif text-4xl leading-tight text-foreground sm:text-5xl">
              {homeContent.flindersHighlight.lead}
            </h2>
            <p className="text-base leading-relaxed text-muted">
              {homeContent.flindersHighlight.body}
            </p>
            <p className="border-l-2 border-accent pl-4 text-sm font-medium text-foreground sm:text-base">
              {homeContent.flindersHighlight.emphasis}
            </p>

            <div className="space-y-2.5 pt-2">
              <div className="font-mono text-xs tracking-[0.16em] text-accent-warm uppercase">
                {homeContent.flindersHighlight.highlightsHeading}
              </div>
              <ul className="space-y-2 text-sm text-muted">
                {homeContent.flindersHighlight.highlights.map((item) => (
                  <li key={item.title} className="leading-relaxed">
                    <strong className="text-foreground">{item.title}:</strong> {item.description}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2">
              <Link
                href="/flinders-stargazing"
                className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs font-semibold tracking-wider text-accent uppercase hover:underline"
              >
                Explore Flinders Stargazing
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <BortleSkySlider />
          </div>
        </div>
      </section>

      {/* Interactive 3D Celestial Sphere */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CelestialGlobe />
      </section>

      {/* Services Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
              {homeContent.services.sectionLabel}
            </div>
            <h2 className="mt-2 font-serif text-4xl text-foreground sm:text-5xl">
              {homeContent.services.heading}
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs tracking-wider text-accent uppercase hover:underline"
          >
            All Services
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
          {homeContent.services.items.map((service, idx) => {
            const isSecondRow = idx >= 3;
            return (
              <SpotlightCard
                key={service.id}
                className={isSecondRow ? "lg:col-span-3" : "lg:col-span-2"}
              >
                <div className="flex h-full flex-col">
                  <div className="relative h-48 w-full overflow-hidden bg-black">
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      sizes={
                        isSecondRow
                          ? "(max-width: 768px) 100vw, 50vw"
                          : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      }
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-background via-background/20 to-transparent" />
                    <span className="absolute top-3 left-3 rounded-full border border-border bg-background/75 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-accent uppercase backdrop-blur-md">
                      {service.tag}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="font-serif text-2xl text-foreground">{service.title}</h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted">
                        {service.description}
                      </p>
                    </div>

                    <div className="mt-6">
                      <Link
                        href={service.href}
                        className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs font-semibold tracking-wider text-accent uppercase transition-all after:absolute after:inset-0 group-hover:gap-3"
                      >
                        {service.ctaLabel}
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                      </Link>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* Teacher Testimonial */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SpotlightCard className="p-8 sm:p-11">
          <Quote className="h-8 w-8 text-accent/45" />
          <blockquote className="mt-4 font-serif text-2xl leading-relaxed text-foreground italic sm:text-3xl">
            &ldquo;{homeContent.testimonial.quote}&rdquo;
          </blockquote>
          <div className="mt-6 font-mono text-xs tracking-[0.16em] text-accent uppercase">
            {homeContent.testimonial.author} — {homeContent.testimonial.role}
          </div>
        </SpotlightCard>
      </section>

      {/* About Us */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
            {homeContent.about.sectionLabel}
          </div>
          <h2 className="mt-2 font-serif text-4xl text-foreground sm:text-5xl">
            {homeContent.about.heading}
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {homeContent.about.pillars.map((pillar) => (
            <SpotlightCard key={pillar.title} className="p-7">
              <h3 className="font-serif text-2xl text-foreground">{pillar.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{pillar.description}</p>
            </SpotlightCard>
          ))}
        </div>
      </section>
    </div>
  );
}
