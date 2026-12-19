import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import siteContent from "@/content/site.json";
import { PageHero } from "@/components/page-hero";
import { SeasonalBanner } from "@/components/seasonal-banner";
import { SpotlightCard } from "@/components/spotlight-card";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact Us | Stellar Science",
  description:
    "Get in touch with Karl Grice at Stellar Science to book Flinders Ranges stargazing, school astronomy camps, High Altitude Ballooning, or winery events.",
};

export default function ContactUsPage() {
  return (
    <div className="space-y-12 pb-16">
      <PageHero eyebrow="Direct Line to the Observatory" title="Contact Us" />

      <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        <SeasonalBanner />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <SpotlightCard className="p-7 sm:p-9 lg:col-span-7">
            <h2 className="font-serif text-3xl text-foreground">Send Message</h2>
            <div className="mt-6">
              <ContactForm />
            </div>
          </SpotlightCard>

          <div className="space-y-6 lg:col-span-5">
            <SpotlightCard className="p-7">
              <h2 className="font-serif text-3xl text-foreground">Let us help!</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted">
                <p>
                  Drop me a line here or on the email or telephone number below. Let us know what
                  date and package you are looking for, and the numbers in your party.
                </p>
                <p>Look forward to hearing from you.</p>
              </div>

              <div className="mt-6 space-y-3 border-t border-border pt-6">
                <a
                  href={siteContent.contact.phoneHref}
                  className="flex items-center gap-3 whitespace-nowrap rounded-xl border border-border bg-background/55 px-4 py-3 font-mono text-sm text-foreground transition-colors hover:border-accent hover:text-accent"
                >
                  <Phone className="h-4 w-4 shrink-0 text-accent" />
                  {siteContent.contact.phoneDisplay}
                </a>

                <a
                  href={`mailto:${siteContent.contact.email}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-background/55 px-4 py-3 text-sm text-foreground transition-colors hover:border-accent hover:text-accent"
                >
                  <Mail className="h-4 w-4 shrink-0 text-accent" />
                  <span className="truncate">{siteContent.contact.email}</span>
                </a>

                <a
                  href={siteContent.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 whitespace-nowrap rounded-xl border border-border bg-background/55 px-4 py-3 text-sm text-foreground transition-colors hover:border-accent hover:text-accent"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-accent" />
                  Message us on WhatsApp
                </a>
              </div>
            </SpotlightCard>

            <SpotlightCard className="p-7">
              <h3 className="font-serif text-2xl text-foreground">Better yet, see us in person!</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                We love our customers, so feel free to arrange a visit — just give us a ring on the
                number above.
              </p>
              <div className="mt-4 flex items-center gap-2 font-mono text-xs text-accent">
                <MapPin className="h-4 w-4 shrink-0" />
                <span>Skytrek Willow Springs · South Australia, Australia</span>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </div>
  );
}
