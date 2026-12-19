import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { SpotlightCard } from "@/components/spotlight-card";

export const metadata: Metadata = {
  title: "Our Services | Stellar Science",
  description:
    "Astronomy programmes, High Altitude Ballooning, Rocket Cars, Science Incursions, and Camp Shows for South Australian schools.",
};

const SERVICES = [
  {
    id: "astronomy",
    title: "Astronomy Programmes",
    paragraphs: [
      "Bring the night sky alive for your students and give your students a camp night they will always remember.",
    ],
    ctaLabel: "Find out more",
    href: "/astronomy",
    image: "/images/astronomy-telescope-size.jpg",
  },
  {
    id: "hab",
    title: "High Altitude Ballooning",
    paragraphs: [
      "For a really incredible interactive science experience, that results in brilliant pictures of the earth from the outer reaches of our atmosphere, we can run a High Altitude Balloon Experience!",
    ],
    ctaLabel: "Find out more",
    href: "/hab",
    image: "/images/hab-balloon.png",
  },
  {
    id: "rocket-cars",
    title: "Rocket Cars",
    paragraphs: [
      "Getting out of the Lab for experimenting is great!",
      "Getting out of the lab and setting off rocket cars is beyond awesome!!",
    ],
    ctaLabel: "Enquire about Rocket Cars",
    href: "/contact-us?topic=Rocket%20Cars",
    image: "/images/camp-flare.jpg",
  },
  {
    id: "science-incursions",
    title: "Science Incursions",
    paragraphs: [
      "Excite your students about science again with our range of shows aimed at years 5 through to 10. We have some seriously exciting demonstrations, including hypersonic ping-pong balls that break the sound barrier with an ear shattering bang, extracting liquid oxygen from the air, and lots and lots of explosions, smoke and lights.",
    ],
    ctaLabel: "Find out more",
    href: "/junior-school",
    image: "/images/junior-elephant-toothpaste.jpg",
  },
  {
    id: "camp-shows",
    title: "Camp Shows",
    paragraphs: [
      "For those evenings on camp where staff need some time to set up. Or perhaps you wish to focus on a particular area of science, we will tailor amazing camp shows for the groups. We fit these shows or experiences into your timetable whether it is throughout the day or after the sun has gone down.",
    ],
    ctaLabel: "Explore Camp Activities",
    href: "/camp-activities",
    image: "/images/camp-arc-light.jpg",
  },
] as const;

export default function ServicesPage() {
  const lastIndex = SERVICES.length - 1;

  return (
    <div className="space-y-12 pb-16">
      <PageHero
        eyebrow="STEM Education & Experiences"
        title="Our Services"
        subtitle="Tailored astronomy nights, stratospheric balloon launches, rocket cars, science incursions, and camp shows for South Australian schools."
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {SERVICES.map((item, idx) => {
            const isFullWidth = idx === lastIndex && SERVICES.length % 2 === 1;
            return (
              <SpotlightCard key={item.id} className={isFullWidth ? "md:col-span-2" : ""}>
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
