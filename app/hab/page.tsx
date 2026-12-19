import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { StratosphereVisualizer } from "@/components/stratosphere-visualizer";

export const metadata: Metadata = {
  title: "High Altitude Ballooning (HAB) | Stellar Science",
  description:
    "Launch a student-built STEM payload through the ozone layer to 40 km in the stratosphere with HD cameras, Arduino data loggers, and full launch support.",
};

export default function HabPage() {
  return (
    <div className="space-y-14 pb-16">
      <PageHero
        eyebrow="Edge of Space · 40 km Stratosphere"
        title="High Altitude Ballooning"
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
            <div className="space-y-4 pt-1 text-sm leading-relaxed text-foreground/85 sm:text-base">
              <p>
                This is a guided experience designed for a teacher leading classwork preparing a
                payload and mission statement.
              </p>
              <p>
                We have HD cameras to capture the incredible views as well as a range of data
                loggers that students can use to measure levels of CO2, O2, UV, temperature and
                atmospheric pressure, and we are always willing to add to our repertoire.
              </p>
              <p>
                Prior to launch an experienced balloonist will meet with staff, and help plan
                mission statement and payload. We are also delighted to be invited into the
                classroom to help students and teachers hit those key pre-launch targets.
              </p>
              <p>
                On launch day Stellar Science organises all paperwork and permissions, arrives with
                the equipment, and guides students through a balloon launch that can go through the
                Ozone Layer into the stratosphere reaching an impressive maximum altitude of 40 km.
              </p>
              <p>
                In addition to the excitement of launching, tracking and data retrieving (and a very
                cool space experience) it also gives students an opportunity to code Arduinos (mini
                pcs) and manage large amounts of data.
              </p>
              <p>
                Stellar Science will also produce pre-prepared press releases to keep your local
                media informed of the great work your school is doing in the cutting edge STEM field
                of Space.
              </p>
            </div>
          </div>

          <figure className="space-y-2.5 lg:col-span-5">
            <div className="observatory-panel overflow-hidden rounded-3xl p-2">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black">
                <Image
                  src="/images/hab-balloon.png"
                  alt="Large white high-altitude weather balloon against a blue sky, ready for launch."
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
            <figcaption className="text-center font-mono text-xs text-muted">
              Ready for launch!
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  );
}
