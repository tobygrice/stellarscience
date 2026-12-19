import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronDown, Compass, Quote, Telescope } from "lucide-react";
import siteContent from "@/content/site.json";
import { SeasonalBanner } from "@/components/seasonal-banner";
import { SpotlightCard } from "@/components/spotlight-card";
import { BortleSkySlider } from "@/components/bortle-sky-slider";
import { CelestialGlobe } from "@/components/celestial-globe";

export const metadata: Metadata = {
  title: "Astronomy and Science Events for SA Schools | Stellar Science",
  description:
    "Stellar Science offers an amazing experience observing the night sky and science experiences on camps across South Australia and the Flinders Ranges.",
};

const FLINDERS_HIGHLIGHTS = [
  {
    title: "Guided astronomy tours",
    description:
      "Learn about the constellations, planets, and other celestial objects from our expert guides.",
    icon: Compass,
  },
  {
    title: "Telescope viewing",
    description:
      "Get up close and personal with the wonders of the universe through our powerful telescopes.",
    icon: Telescope,
  },
] as const;

const HOME_SERVICES = [
  {
    id: "astronomy",
    title: "Astronomy Programmes",
    description:
      "Bring the night sky alive for your students and give your students a camp night they will always remember.",
    ctaLabel: "Find out more",
    href: "/astronomy",
    image: "/images/services-stargazing.jpg",
    imagePosition: "object-[50%_32%]",
    tag: "Schools & Camps",
  },
  {
    id: "camp-shows",
    title: "Camp Shows",
    description:
      "For those evenings on camp where staff need some time for preparation, or your camp has a particular scientific focus, we can tailor amazing camp shows for the groups. We can do shows or experiences throughout the day or after the sun has gone down.",
    ctaLabel: "Find out more",
    href: "/camp-activities",
    image: "/images/camp-flare.jpg",
    imagePosition: "object-center",
    tag: "Day & Night",
  },
  {
    id: "science-incursions",
    title: "Science Incursions",
    description:
      "Our shows are aimed at providing the equipment and technical expertise that primary schools may not have access to. We will amaze your students and support your staff with carefully crafted shows or classroom experiences that will allow you to cover the science outcomes of the National Curriculum.",
    ctaLabel: "Find out more",
    href: "/junior-school",
    image: "/images/junior-laser.jpg",
    imagePosition: "object-center",
    tag: "National Curriculum",
  },
  {
    id: "holiday-bookings",
    title: "Holiday Bookings",
    description:
      "Want to see the wonders of the night sky whilst on holiday in the Flinders? Observe nebulae, star clusters, planets and other galaxies. Plus a photo of you with the milky way as a spectacular backdrop.",
    ctaLabel: "Book Here",
    href: "/book-online",
    image: "/images/flinders-sunset-scope.jpg",
    imagePosition: "object-[50%_24%]",
    tag: "Flinders Ranges",
  },
  {
    id: "hab",
    title: "High Altitude Ballooning (HAB)",
    description:
      "For a really incredible interactive science experience that results in brilliant pictures of the earth from the outer reaches of our atmosphere, we can run a High Altitude Balloon Experience!",
    ctaLabel: "Find out more",
    href: "/hab",
    image: "/images/hab-balloon.png",
    imagePosition: "object-[50%_30%]",
    tag: "40 km Stratosphere",
  },
] as const;

const ABOUT_PILLARS = [
  {
    title: "Exceptional Services",
    description:
      "We offer bespoke science experiences for your school, whether it is astronomy on camps, launching a balloon to the edge of space, or providing professional development in science education to your team.",
  },
  {
    title: "Highly Qualified Educators",
    description:
      "We know that learning is easier when you have an excellent teacher. That's why our educators have achieved an advanced degree in their field. Our instructors are passionate about science and STEM and they bring this enthusiasm into their seminars and courses.",
  },
  {
    title: "Wide Variety of Courses",
    description:
      "Whether you're looking for an experience that complements your existing programmes, or adds a new dimension, we can help. All of our courses are customizable for your needs to make sure you and your students leave with relevant science skills.",
  },
] as const;

export default function HomePage() {
  return (
    <div>
      {/* Full-Viewport Hero — keeps everything below cleanly off-screen on initial load */}
      <section className="relative isolate -mt-[65px] flex min-h-svh flex-col justify-between overflow-hidden pt-[65px]">
        {/* Atmospheric Milky Way & Flinders Horizon Backdrop */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
          <Image
            src="/images/hero-night-sky.jpg"
            alt=""
            fill
            preload
            fetchPriority="high"
            sizes="100vw"
            className="object-cover object-[50%_76%] opacity-85"
          />

          {/* Top blend for seamless transparent navbar */}
          <div className="absolute inset-x-0 top-0 h-44 bg-linear-to-b from-background/85 via-background/35 to-transparent" />

          {/* Subtle center radial cradle for razor-sharp typography without hiding the Milky Way */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 66% 52% at 50% 48%, color-mix(in srgb, var(--cosmos-bg) 72%, transparent) 0%, color-mix(in srgb, var(--cosmos-bg) 34%, transparent) 58%, transparent 100%)",
            }}
          />

          {/* Delicate upper starlight halo */}
          <div
            className="absolute inset-0 opacity-60"
            style={{
              background:
                "radial-gradient(ellipse 48% 32% at 50% 18%, var(--cosmos-glow), transparent 72%)",
            }}
          />

          {/* Seamless bottom dissolve into deep cosmic canvas */}
          <div className="absolute inset-x-0 bottom-0 h-52 bg-linear-to-t from-background via-background/72 to-transparent sm:h-60" />
        </div>

        {/* Centered Editorial Title Card (optically lifted to leave the Flinders horizon clear) */}
        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 pt-8 pb-14 text-center sm:px-6 sm:pt-10 sm:pb-20 lg:px-8">
          <div className="flex items-center justify-center gap-3.5">
            <span
              aria-hidden="true"
              className="hidden h-px w-9 bg-linear-to-r from-transparent to-accent/65 sm:block"
            />
            <span className="font-mono text-[11px] tracking-[0.2em] text-accent uppercase drop-shadow-[0_1px_12px_rgba(0,0,0,0.85)] sm:text-xs sm:tracking-[0.22em]">
              Flinders Ranges &amp; South Australia · Bortle Class 1 Dark Skies
            </span>
            <span
              aria-hidden="true"
              className="hidden h-px w-9 bg-linear-to-l from-transparent to-accent/65 sm:block"
            />
          </div>

          <h1 className="mt-5 max-w-4xl text-balance font-serif text-5xl leading-[0.98] tracking-[-0.015em] text-foreground drop-shadow-[0_6px_32px_rgba(0,0,0,0.65)] sm:text-7xl lg:text-[5.75rem] xl:text-[6.5rem]">
            Stargazing and Science
          </h1>

          <p className="mt-5 max-w-xl text-balance text-base leading-relaxed text-foreground/85 sm:mt-6 sm:text-lg lg:text-xl">
            Stellar Science offers an amazing experience observing the night sky and science
            experiences on camps.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5 sm:mt-9">
            <Link
              href="/flinders-stargazing"
              className="group inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-accent px-7 py-3.5 text-sm font-semibold text-background shadow-[0_0_32px_var(--cosmos-glow)] transition-all duration-200 hover:brightness-110"
            >
              Explore Flinders Stargazing
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>

            <Link
              href="/services"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong/75 bg-background/45 px-7 py-3.5 text-sm font-semibold text-foreground backdrop-blur-md transition-all duration-200 hover:border-accent hover:bg-background/70 hover:text-accent"
            >
              School &amp; Camp Programmes
            </Link>
          </div>

          {siteContent.seasonalNotice.active && (
            <div className="mt-7 flex w-full justify-center sm:mt-8">
              <SeasonalBanner variant="compact" />
            </div>
          )}
        </div>

        {/* Bottom Observatory Hairline Strip & Scroll Cue */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-6 sm:px-6 sm:pb-7 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-3 border-t border-border/55 pt-5 md:grid-cols-3">
            <div className="hidden items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-muted uppercase md:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-accent/80" />
              <span>Skytrek Willow Springs · Flinders Ranges</span>
            </div>

            <div className="flex justify-center">
              <a
                href="#flinders-stargazing"
                className="group inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[11px] tracking-[0.2em] text-foreground/75 uppercase transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>Scroll to explore</span>
                <ChevronDown className="animate-scroll-cue h-3.5 w-3.5 text-accent" />
              </a>
            </div>

            <div className="hidden justify-end font-mono text-[11px] tracking-[0.16em] text-muted uppercase md:flex">
              <span>10&quot; Telescopes · Schools &amp; Camps</span>
            </div>
          </div>
        </div>
      </section>

      {/* Flinders Stargazing Highlight + Light Pollution Comparison */}
      <section
        id="flinders-stargazing"
        className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8"
      >
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <div>
              <div className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
                Flinders Stargazing
              </div>
              <h2 className="mt-3 text-balance font-serif text-4xl leading-[1.08] tracking-tight text-foreground sm:text-5xl">
                Experience the wonders of the universe under a sky bursting with stars in the
                Flinders Ranges.
              </h2>
            </div>

            <p className="text-base leading-relaxed text-muted">
              Join us for a guided astronomy tour led by experienced expert who will help you unlock
              the secrets of the cosmos. Learn about the constellations, planets, and other
              celestial objects that pepper the night sky. Gaze through our powerful telescopes and
              be amazed by the sheer scale and beauty of the universe.
            </p>

            <p className="rounded-r-xl border-l-2 border-accent bg-accent/[0.04] py-3 pr-4 pl-4 text-sm font-medium leading-relaxed text-foreground/95 sm:text-base">
              This is a rare opportunity to experience the night sky as it was meant to be seen,
              free from the distractions of light pollution.
            </p>

            <div className="space-y-3 pt-1">
              <div className="font-mono text-xs tracking-[0.16em] text-accent-warm uppercase">
                You can experience:
              </div>
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {FLINDERS_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="observatory-panel rounded-2xl p-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Icon className="h-4 w-4 shrink-0 text-accent" />
                        <span>{item.title}</span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-1">
              <Link
                href="/flinders-stargazing"
                className="group inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs font-semibold tracking-[0.16em] text-accent uppercase transition-colors hover:text-foreground"
              >
                Explore Flinders Stargazing
                <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <BortleSkySlider />
          </div>
        </div>
      </section>

      {/* Interactive 3D Celestial Sphere */}
      <section className="mx-auto max-w-7xl border-t border-border/40 px-4 py-24 sm:px-6 sm:py-28 lg:px-8">
        <CelestialGlobe />
      </section>

      {/* Services Grid */}
      <section className="mx-auto max-w-7xl border-t border-border/40 px-4 py-24 sm:px-6 sm:py-28 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <div className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
              Services
            </div>
            <h2 className="mt-3 text-balance font-serif text-4xl leading-[1.08] tracking-tight text-foreground sm:text-5xl">
              From Dark-Sky Telescopes to the Edge of Space
            </h2>
          </div>
          <Link
            href="/services"
            className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border px-4 py-2 font-mono text-xs tracking-[0.16em] text-accent uppercase transition-colors hover:border-accent hover:bg-accent/10"
          >
            All Services
            <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
          {HOME_SERVICES.map((service, idx) => {
            const isSecondRow = idx >= 3;

            return (
              <SpotlightCard
                key={service.id}
                className={isSecondRow ? "lg:col-span-3" : "lg:col-span-2"}
              >
                <div className="flex h-full flex-col">
                  <div
                    className={`relative w-full overflow-hidden bg-background ${
                      isSecondRow ? "h-56 sm:h-60" : "h-52"
                    }`}
                  >
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      sizes={
                        isSecondRow
                          ? "(max-width: 768px) 100vw, 50vw"
                          : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      }
                      className={`object-cover ${service.imagePosition} transition-transform duration-700 group-hover:scale-105`}
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-background/95 via-background/20 to-transparent" />
                    <span className="absolute top-3.5 left-3.5 rounded-full border border-border/80 bg-background/75 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-accent uppercase backdrop-blur-md">
                      {service.tag}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <h3 className="font-serif text-2xl tracking-tight text-foreground sm:text-[1.65rem]">
                        {service.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted">
                        {service.description}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-border/50 pt-4">
                      <Link
                        href={service.href}
                        className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs font-semibold tracking-[0.14em] text-accent uppercase transition-all after:absolute after:inset-0 group-hover:gap-3"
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
      <section className="mx-auto max-w-5xl border-t border-border/40 px-4 py-24 sm:px-6 sm:py-28 lg:px-8">
        <SpotlightCard className="p-8 sm:p-12 lg:p-14">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-accent/30 bg-accent/10 text-accent">
              <Quote className="h-5 w-5" />
            </div>

            <blockquote className="mt-6 font-serif text-xl leading-[1.55] text-foreground/95 italic sm:text-2xl lg:text-[1.65rem]">
              &ldquo;Stellar Science is the perfect addition to complement a range of science
              curriculums and school camps. The team is highly professional, knowledgeable and
              engaging for students and teachers alike. I have experienced the astronomy program at
              our annual school camp multiple times and have been fascinated and impressed each and
              every time. The telescopes are easy for all students to operate and allow the viewing
              of a range of stars, galactic clusters and planets. If you are looking for something
              out of the ordinary (or out of this world) to create a memorable camp experience for
              your students, I highly recommend Stellar Science!&rdquo;
            </blockquote>

            <div aria-hidden="true" className="mx-auto mt-8 h-px w-12 bg-accent/50" />

            <div className="mt-5">
              <div className="text-sm font-semibold text-foreground">Ashlea Wellington</div>
              <div className="mt-1 font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
                Teacher
              </div>
            </div>
          </div>
        </SpotlightCard>
      </section>

      {/* About Us & Closing Call-to-Action */}
      <section className="mx-auto max-w-7xl border-t border-border/40 px-4 pt-24 pb-4 sm:px-6 sm:pt-28 lg:px-8">
        <div className="max-w-2xl">
          <div className="font-mono text-xs tracking-[0.2em] text-accent uppercase">About Us</div>
          <h2 className="mt-3 text-balance font-serif text-4xl leading-[1.08] tracking-tight text-foreground sm:text-5xl">
            Led by Scientists. Built to Inspire.
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ABOUT_PILLARS.map((pillar, idx) => (
            <SpotlightCard key={pillar.title} className="p-7 sm:p-8">
              <div className="font-mono text-xs tracking-[0.2em] text-accent/80">
                0{idx + 1}
              </div>
              <div aria-hidden="true" className="mt-4 h-px w-full bg-border/60" />
              <h3 className="mt-5 font-serif text-2xl tracking-tight text-foreground">
                {pillar.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{pillar.description}</p>
            </SpotlightCard>
          ))}
        </div>

        {/* Closing Observatory CTA */}
        <div className="observatory-panel relative mt-20 overflow-hidden rounded-3xl p-8 sm:mt-24 sm:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-55 blur-3xl"
            style={{ background: "var(--cosmos-glow)" }}
          />
          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="font-mono text-xs tracking-[0.2em] text-accent uppercase">
                Plan Your Experience
              </div>
              <h2 className="mt-2.5 font-serif text-3xl leading-tight text-foreground sm:text-4xl">
                Ready to experience the southern night sky?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                Book a guided dark-sky session in the Flinders Ranges or get in touch to tailor an
                astronomy or STEM programme for your school camp.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/book-online"
                className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-6 py-3 text-sm font-semibold text-background shadow-[0_0_28px_var(--cosmos-glow)] transition-all hover:brightness-110"
              >
                Book Online
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/contact-us"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong/75 bg-background/50 px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
