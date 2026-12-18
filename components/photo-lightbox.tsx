"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { getImageFitClass } from "@/lib/image-fit";

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  caption: string;
  fit?: string;
}

export function PhotoLightbox({ photos }: { photos: GalleryPhoto[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const closeLightbox = () => {
    setActiveIndex(null);
    triggerRef.current?.focus();
  };

  const isOpen = activeIndex !== null;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
        triggerRef.current?.focus();
      } else if (photos.length > 1 && e.key === "ArrowRight") {
        setActiveIndex((i) => (i === null ? null : (i + 1) % photos.length));
      } else if (photos.length > 1 && e.key === "ArrowLeft") {
        setActiveIndex((i) => (i === null ? null : (i - 1 + photos.length) % photos.length));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, photos.length]);

  const current = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            type="button"
            onClick={(e) => {
              triggerRef.current = e.currentTarget;
              setActiveIndex(idx);
            }}
            className="observatory-panel group flex flex-col overflow-hidden rounded-2xl text-left transition-all duration-300 hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
              <Image
                src={photo.src}
                alt={photo.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className={`${getImageFitClass(photo.fit)} transition-transform duration-700 group-hover:scale-105`}
              />
              <div className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                <Expand className="h-3.5 w-3.5" />
              </div>
            </div>
            <div className="p-4">
              <h3 className="text-sm font-semibold text-foreground">{photo.title}</h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                {photo.caption}
              </p>
            </div>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {current && activeIndex !== null && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={current.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLightbox}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-xl sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex h-[86vh] max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-border-strong bg-background/95 shadow-2xl"
            >
              <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-3.5">
                <div className="font-mono text-xs text-muted">
                  <span className="text-accent">
                    {String(activeIndex + 1).padStart(2, "0")} /{" "}
                    {String(photos.length).padStart(2, "0")}
                  </span>{" "}
                  · {current.title}
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeLightbox}
                  aria-label="Close photo viewer"
                  className="rounded-full border border-border p-1.5 text-muted hover:border-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="relative min-h-0 flex-1 w-full bg-black">
                <Image
                  key={current.src}
                  src={current.src}
                  alt={current.title}
                  fill
                  sizes="90vw"
                  loading="eager"
                  className="object-contain"
                />
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() =>
                        setActiveIndex((activeIndex - 1 + photos.length) % photos.length)
                      }
                      className="absolute top-1/2 left-4 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white hover:border-accent"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() => setActiveIndex((activeIndex + 1) % photos.length)}
                      className="absolute top-1/2 right-4 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white hover:border-accent"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="shrink-0 border-t border-border px-6 py-4">
                <p className="text-sm text-foreground/90">{current.caption}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
