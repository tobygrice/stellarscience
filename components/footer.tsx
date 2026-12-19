import Link from "next/link";
import Image from "next/image";
import { Mail, MessageCircle, Phone } from "lucide-react";
import siteContent from "@/content/site.json";

const FOOTER_COLUMNS = [
  {
    heading: "Flinders Stargazing",
    links: [
      { label: "Overview", href: "/flinders-stargazing" },
      { label: "Packages & Pricing", href: "/more-information" },
      { label: "Book Online", href: "/book-online" },
      { label: "Monthly Constellation", href: "/monthly-constellation" },
      { label: "Photo Gallery", href: "/photo-gallery" },
      { label: "Untamed Escapes", href: "/untamed-escapes" },
      { label: "FAQs", href: "/faqs" },
    ],
  },
  {
    heading: "Schools & Events",
    links: [
      { label: "All Services", href: "/services" },
      { label: "Astronomy Programmes", href: "/astronomy" },
      { label: "Camp Activities", href: "/camp-activities" },
      { label: "Junior School", href: "/junior-school" },
      { label: "High Altitude Ballooning", href: "/hab" },
      { label: "Hospitality & Wineries", href: "/hospitality" },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="relative z-10 mt-24 border-t border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 whitespace-nowrap">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-strong bg-white/95 p-1">
                <Image
                  src="/images/logo.png"
                  alt="Stellar Science"
                  width={32}
                  height={32}
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="text-sm font-semibold tracking-wider text-foreground uppercase">
                Stellar Science
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-muted">
              Stellar Science offers an amazing experience observing the night sky and science
              experiences on camps across South Australia and the Flinders Ranges.
            </p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.heading}>
              <h3 className="font-mono text-xs font-semibold tracking-[0.18em] text-accent uppercase">
                {column.heading}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-muted transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h3 className="font-mono text-xs font-semibold tracking-[0.18em] text-accent uppercase">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={siteContent.contact.phoneHref}
                  className="inline-flex items-center gap-2.5 whitespace-nowrap text-foreground/90 transition-colors hover:text-accent"
                >
                  <Phone className="h-4 w-4 shrink-0 text-accent" />
                  <span className="font-mono">{siteContent.contact.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteContent.contact.email}`}
                  className="inline-flex items-center gap-2.5 text-foreground/90 transition-colors hover:text-accent"
                >
                  <Mail className="h-4 w-4 shrink-0 text-accent" />
                  <span>{siteContent.contact.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={siteContent.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 whitespace-nowrap text-foreground/90 transition-colors hover:text-accent"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-accent" />
                  <span>WhatsApp</span>
                </a>
              </li>
            </ul>

            <div className="mt-5 flex items-center gap-2.5">
              <a
                href={siteContent.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="whitespace-nowrap rounded-full border border-border px-3.5 py-1.5 font-mono text-xs text-muted transition-colors hover:border-accent hover:text-accent"
              >
                Facebook
              </a>
              <a
                href={siteContent.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="whitespace-nowrap rounded-full border border-border px-3.5 py-1.5 font-mono text-xs text-muted transition-colors hover:border-accent hover:text-accent"
              >
                Instagram
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-6 text-xs text-muted sm:flex-row">
          <p>Copyright &copy; 2026 Stellar Science - All Rights Reserved.</p>
          <div className="flex items-center gap-6">
            <Link
              href="/contact-us"
              className="whitespace-nowrap transition-colors hover:text-foreground"
            >
              Contact Us
            </Link>
            <Link
              href="/terms-and-conditions"
              className="whitespace-nowrap transition-colors hover:text-foreground"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
