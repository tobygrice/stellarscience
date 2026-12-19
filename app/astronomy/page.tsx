import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { SpotlightCard } from "@/components/spotlight-card";

export const metadata: Metadata = {
  title: "Astronomy Programmes | Telescopes, Camps, Stars, Star Gazing | Stellar Science",
  description:
    "Guided telescope evenings for school camps and local school ovals across South Australia using 10-inch Dobsonian telescopes.",
};

interface AstronomySection {
  id: string;
  title: string;
  paragraphs: string[];
  image?: string;
  imageCaption?: string;
}

const SECTIONS: AstronomySection[] = [
  {
    id: "camp-experiences",
    title: "Camp Experiences",
    paragraphs: [
      "Light pollution has destroyed our ability to see the wonders of the stars at night from our city suburbs. But here at Stellar Science we offer the chance for your students on camp to see the universe in all its brilliance! Students can see the Rings of Saturn and marvel at the stars that ancient civilizations told stories about. It’s an astronomical experience!",
      "Stellar Science integrates seamlessly into your camp experience, filling those long evenings with something that will stay with the students forever. We give everyone the chance to see the planets and stars through high quality telescopes. They will work with an expert (who is also a physics teacher for those really difficult questions) to demonstrate how the telescopes work. They will then give a bespoke guided tour of the night sky; viewing and explaining constellations, nebulae, galaxies, planets and stellar distances, and experiencing real astronomy first hand. Your students (and staff) will literally be star stuck by the magnificence.",
    ],
    image: "/images/astronomy-telescope-size.jpg",
    imageCaption: "The size of the telescope used.",
  },
  {
    id: "school-experiences",
    title: "School Experiences",
    paragraphs: [
      "Don't worry if your school can't offer camp experiences, we are happy to set up the telescopes on your oval, for a local experience. This has the benefit that parents can be a part of the evening, should they wish to join in.",
    ],
    image: "/images/astronomy-staff-scope.jpg",
    imageCaption: "Teacher looking through a dedicated staff scope.",
  },
  {
    id: "technical-stuff",
    title: "The Technical Stuff",
    paragraphs: [
      "We use 10 inch Dobsonian reflecting telescopes, these are easy for students to guide and to aim at stellar objects.",
      "We also have additional telescopes that auto-find objects for those students who have difficulty in aiming! Although we find the best year groups for viewing are Year 8 and up.",
      "We are self-sufficient in any camp environment and will run observations at a time that suits your schedule. We run both pre-dawn and evening observations, or both if that is your preference. We just need a space to set up the telescopes that gives a clear view of the sky, and does not impede your campground space. If the weather is unsuitable for viewing we will run a dynamic show, with interactive activities and spectacular visuals to explain how stars are born, how we can generate light and the amazing world of astro-physics that will enthrall students in that time before bed.",
    ],
  },
];

export default function AstronomyPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero
        eyebrow="Schools & Camps"
        title="Astronomy"
        subtitle="Guided school camp telescope evenings and local school oval astronomy nights across South Australia."
      >
        <Link
          href="/contact-us?topic=School%20Astronomy%20Programme"
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background transition-all hover:brightness-110"
        >
          Enquire for Your School
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </Link>
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        {SECTIONS.map((section) => {
          const hasImage = Boolean(section.image);
          return (
            <SpotlightCard key={section.id} className="p-7 sm:p-10">
              <div
                className={
                  hasImage ? "grid grid-cols-1 items-center gap-8 lg:grid-cols-12" : "space-y-4"
                }
              >
                <div className={hasImage ? "space-y-4 lg:col-span-7" : "max-w-4xl space-y-4"}>
                  <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
                    {section.title}
                  </h2>
                  {section.paragraphs.map((p) => (
                    <p key={p} className="text-sm leading-relaxed text-foreground/85 sm:text-base">
                      {p}
                    </p>
                  ))}
                </div>

                {section.image && section.imageCaption && (
                  <figure className="space-y-2 lg:col-span-5">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-black">
                      <Image
                        src={section.image}
                        alt={section.imageCaption}
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover"
                      />
                    </div>
                    <figcaption className="font-mono text-xs text-muted">
                      {section.imageCaption}
                    </figcaption>
                  </figure>
                )}
              </div>
            </SpotlightCard>
          );
        })}

        <div className="observatory-panel flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-2xl text-foreground">
              Looking for daytime camp science as well?
            </h2>
            <p className="mt-1 text-sm text-muted">
              Pair an astronomy evening with Australian Curriculum camp modules for Years 5–10.
            </p>
          </div>
          <Link
            href="/camp-activities"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong px-5 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            Camp Activities
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" />
          </Link>
        </div>
      </div>
    </div>
  );
}
