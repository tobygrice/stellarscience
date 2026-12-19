import Script from "next/script";
import { ExternalLink, Mail, MessageCircle } from "lucide-react";
import flindersContent from "@/content/flinders.json";
import siteContent from "@/content/site.json";

interface RezdyCatalog {
  label: string;
  iframeUrl: string;
  directUrl: string;
}

export function RezdyBookingWidget({
  catalog = flindersContent.rezdy.defaultCatalog,
  heading,
}: {
  catalog?: RezdyCatalog;
  heading?: string;
}) {
  return (
    <div className="space-y-3">
      <Script
        src={flindersContent.rezdy.pluginScript}
        strategy="afterInteractive"
      />

      <div
        className={`flex flex-wrap items-center gap-3 ${
          heading ? "justify-between" : "justify-end"
        }`}
      >
        {heading && <h2 className="font-serif text-3xl text-foreground">{heading}</h2>}

        <a
          href={catalog.directUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs text-accent hover:underline"
        >
          Open Booking Page
          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
        </a>
      </div>

      <div className="observatory-panel overflow-hidden rounded-3xl p-2">
        <div className="overflow-hidden rounded-2xl bg-white">
          <iframe
            title={`Stellar Science Online Booking — ${catalog.label}`}
            src={catalog.iframeUrl}
            className="rezdy block min-h-[820px] w-full border-0"
            allow="payment"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-background/55 px-5 py-4 text-xs text-muted">
        <span>
          Prefer to enquire directly about group bookings or private evenings?
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={`mailto:${siteContent.contact.email}?subject=${encodeURIComponent(
              "Stargazing Booking Enquiry"
            )}`}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border-strong px-3.5 py-1.5 font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <Mail className="h-3.5 w-3.5 shrink-0 text-accent" />
            Email Karl
          </a>
          <a
            href={siteContent.contact.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border-strong px-3.5 py-1.5 font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0 text-accent" />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
