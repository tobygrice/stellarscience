import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { SpotlightCard } from "@/components/spotlight-card";

export const metadata: Metadata = {
  title: "Junior School Science Incursions | Stellar Science",
  description:
    "High-energy primary school science incursions and camp shows aligned to the Australian National Curriculum for Years 5 and 6.",
};

const SHOWS = [
  {
    id: "camp-shows",
    title: "Camp Shows",
    yearLevel: "Primary & Middle",
    image: "/images/junior-microscope.jpg",
    imageAlt: "Children exploring science with a microscope and colourful liquids in a classroom",
    paragraphs: [
      "For those evenings on camp where staff need some time for preparation, or your camp has a particular scientific focus, let us tailor amazing camp shows for your camps. We can produce shows or experiences throughout the day or after the sun has gone down.",
    ],
  },
  {
    id: "solids-liquids-gases",
    title: "Solids Liquids Gases (Year 5)",
    yearLevel: "Year 5",
    image: "/images/junior-liquid-nitrogen.png",
    imageAlt: "Liquid nitrogen vapour demonstration showing states of matter",
    paragraphs: [
      "This show is all about fizzes and bangs, showing that gases have mass, and that a gas takes a lot more volume than a liquid.",
      "Solids are not always as solid as they seem and can behave like liquids.",
    ],
  },
  {
    id: "light",
    title: "Light (Year 5)",
    yearLevel: "Year 5",
    image: "/images/junior-laser.jpg",
    imageAlt: "Total internal reflection of a green laser beam in a water stream",
    paragraphs: [
      "This is a packed morning!",
      "This event is aimed at individual classes and will give your students the opportunity to make a functional eye model, and a periscope.",
      "We demonstrate laser light and if facilities allow we will make fibre-optic cable for your classroom.",
    ],
  },
  {
    id: "chemical-physical-changes",
    title: "Chemical & Physical Changes (Year 6)",
    yearLevel: "Year 6",
    image: "/images/junior-elephant-toothpaste.jpg",
    imageAlt: "Large-scale exothermic elephant toothpaste chemical reaction",
    paragraphs: [
      "This show is all about what a chemical change is, and how it is different from changing states. There will be lots of irreversible chemical reactions that give out heat, sound and light.",
    ],
  },
  {
    id: "electrical-energy",
    title: "Electrical Energy (Year 6)",
    yearLevel: "Year 6",
    image: "/images/junior-electric.jpg",
    imageAlt: "High-voltage electrical spark arcing between electrodes",
    paragraphs: [
      "There will be demonstrations to amaze and engage your class before setting them on to the challenge of making their own windmill or water turbine to generate electricity to power a miniature house. Every student will get the chance to build circuits to see how many lights their machine can light.",
    ],
  },
] as const;

export default function JuniorSchoolPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero
        eyebrow="National Curriculum · Years 5 & 6"
        title="Science Incursions"
        subtitle="Our shows are aimed at providing the equipment and technical expertise that primary schools may not have access to. We will amaze your students and support your staff with carefully crafted shows or classroom experiences that will allow you to cover the science outcomes of the National Curriculum."
      >
        <Link
          href="/contact-us?topic=Junior%20School%20Incursion"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background transition-all hover:brightness-110"
        >
          Book an Incursion
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </Link>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {SHOWS.map((show, idx) => (
            <SpotlightCard key={show.id} className={idx === 0 ? "md:col-span-2" : ""}>
              <div
                className={
                  idx === 0
                    ? "grid h-full grid-cols-1 md:grid-cols-12"
                    : "flex h-full flex-col"
                }
              >
                <div
                  className={
                    idx === 0
                      ? "relative min-h-[240px] overflow-hidden bg-black md:col-span-5"
                      : "relative h-52 w-full overflow-hidden bg-black"
                  }
                >
                  <Image
                    src={show.image}
                    alt={show.imageAlt}
                    fill
                    sizes={
                      idx === 0
                        ? "(max-width: 768px) 100vw, 42vw"
                        : "(max-width: 768px) 100vw, 50vw"
                    }
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>

                <div
                  className={
                    idx === 0
                      ? "flex flex-col justify-between p-7 sm:p-9 md:col-span-7"
                      : "flex flex-1 flex-col justify-between p-6 sm:p-7"
                  }
                >
                  <div className="space-y-3">
                    <div className="font-mono text-[11px] tracking-[0.18em] text-accent uppercase">
                      {show.yearLevel}
                    </div>
                    <h2 className="font-serif text-3xl text-foreground">{show.title}</h2>
                    {show.paragraphs.map((p) => (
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
                      href="/contact-us?topic=Junior%20School%20Incursion"
                      className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-xs font-semibold tracking-wider text-accent uppercase transition-all after:absolute after:inset-0 group-hover:gap-3"
                    >
                      Curriculum Guide &amp; Booking
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </Link>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </div>
  );
}
