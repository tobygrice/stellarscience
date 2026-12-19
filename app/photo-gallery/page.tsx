import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import galleryContent from "@/content/gallery.json";
import { PageHero } from "@/components/page-hero";
import { PhotoLightbox } from "@/components/photo-lightbox";

export const metadata: Metadata = {
  title: "Photo Gallery | Stellar Science",
  description:
    "Astrophotography and Milky Way stargazing mementos captured under the dark skies of the Flinders Ranges.",
};

export default function PhotoGalleryPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero
        eyebrow="Flinders Ranges Astrophotography"
        title="Photo Gallery"
        subtitle="Real night-sky images and Milky Way mementos captured during Stellar Science evenings at Skytrek Willow Springs."
      >
        <Link
          href="/untamed-escapes"
          className="observatory-panel inline-flex items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
        >
          Untamed Escapes Gallery
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" />
        </Link>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PhotoLightbox photos={galleryContent.photos} />
      </div>
    </div>
  );
}
