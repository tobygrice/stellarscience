import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import campContent from "@/content/camp-activities.json";
import { PageHero } from "@/components/page-hero";
import { CampProgramBuilder } from "@/components/camp-program-builder";

export const metadata: Metadata = {
  title: campContent.meta.title,
  description: campContent.meta.description,
};

export default function CampActivitiesPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero eyebrow={campContent.eyebrow} title={campContent.heading}>
        <div className="space-y-3 text-base leading-relaxed text-foreground/85">
          {campContent.introParagraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-6">
          <Link
            href={campContent.astronomyCta.href}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background transition-all hover:brightness-110"
          >
            {campContent.astronomyCta.label}
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>
      </PageHero>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <CampProgramBuilder />
      </div>
    </div>
  );
}
