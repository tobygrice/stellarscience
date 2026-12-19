import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { CampProgramBuilder } from "@/components/camp-program-builder";

export const metadata: Metadata = {
  title: "Camp Activities | Stellar Science",
  description:
    "Tailored Australian Curriculum STEM camp programs for Year 5 through Year 10, plus mix-and-match outdoor science challenges.",
};

export default function CampActivitiesPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero eyebrow="Australian Curriculum Aligned" title="Camp Activities">
        <div className="space-y-3 text-base leading-relaxed text-foreground/85">
          <p>
            Here are some tailored programs for various year groups to complete on camp. All are
            tied to the Australian Curriculum.
          </p>
          <p>
            If you wish to build your own program feel free to pick and choose from the complete set
            below. We are happy to help you mix and match.
          </p>
          <p>
            Of course the astronomy nights are also available, please feel free to contact us and
            discuss your options.
          </p>
        </div>
        <div className="mt-6">
          <Link
            href="/astronomy"
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background transition-all hover:brightness-110"
          >
            Go to Astronomy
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
