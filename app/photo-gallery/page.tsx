import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import galleryContent from "@/content/gallery.json";
import { PageHero } from "@/components/page-hero";
import { PhotoLightbox } from "@/components/photo-lightbox";

export const metadata: Metadata = {
  title: galleryContent.mainGallery.meta.title,
  description: galleryContent.mainGallery.meta.description,
};

export default function PhotoGalleryPage() {
  const { mainGallery } = galleryContent;

  return (
    <div className="space-y-12 pb-16">
      <PageHero
        eyebrow={mainGallery.eyebrow}
        title={mainGallery.heading}
        subtitle={mainGallery.subtitle}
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
        <PhotoLightbox photos={mainGallery.photos} />
      </div>
    </div>
  );
}
