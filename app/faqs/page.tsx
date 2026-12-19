import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import faqsContent from "@/content/faqs.json";
import { PageHero } from "@/components/page-hero";
import { FaqAccordion } from "@/components/faq-accordion";

export const metadata: Metadata = {
  title: "Stargazing Experiences FAQs | Stellar Science",
  description:
    "Frequently asked questions about Stellar Science stargazing start times, cloudy weather refunds, telescopes, and memento photography.",
};

export default function FaqsPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero eyebrow="Observatory Guide" title="Frequently Asked Questions">
        <p className="text-base text-muted">
          Please reach us at{" "}
          <a
            href="mailto:karlgrice@gmail.com"
            className="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
          >
            karlgrice@gmail.com
          </a>{" "}
          if you cannot find an answer to your question.
        </p>
      </PageHero>

      <div className="mx-auto max-w-4xl space-y-10 px-4 sm:px-6 lg:px-8">
        <FaqAccordion items={faqsContent.items} />

        <div className="observatory-panel flex flex-col items-start justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-2xl text-foreground">Still have a question?</h2>
            <p className="mt-1 text-sm text-muted">
              Reach out directly by phone, email, or WhatsApp and Karl will help plan your evening.
            </p>
          </div>
          <Link
            href="/contact-us"
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-background transition-all hover:brightness-110"
          >
            Contact Us
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </Link>
        </div>
      </div>
    </div>
  );
}
