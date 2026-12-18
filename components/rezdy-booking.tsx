"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Script from "next/script";
import { ExternalLink, Mail, MessageCircle } from "lucide-react";
import flindersContent from "@/content/flinders.json";
import siteContent from "@/content/site.json";

interface RezdyCatalog {
  id: string;
  label: string;
  iframeUrl: string;
  directUrl: string;
}

function RezdyBookingContent({
  catalogs,
  urlCatalog = null,
}: {
  catalogs: RezdyCatalog[];
  urlCatalog?: string | null;
}) {
  const defaultId = catalogs.find((c) => c.id === urlCatalog)?.id ?? catalogs[0].id;
  const [selection, setSelection] = useState<{ forUrl: string | null; id: string } | null>(
    null
  );
  const activeId =
    selection && selection.forUrl === urlCatalog ? selection.id : defaultId;
  const current = catalogs.find((c) => c.id === activeId) ?? catalogs[0];

  return (
    <div className="space-y-4">
      <Script
        src={flindersContent.packages.rezdy.pluginScript}
        strategy="afterInteractive"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        {catalogs.length > 1 ? (
          <div className="flex flex-wrap items-center gap-2">
            {catalogs.map((cat) => {
              const active = cat.id === current.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelection({ forUrl: urlCatalog, id: cat.id })}
                  className={`whitespace-nowrap rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                    active
                      ? "border-accent bg-accent font-semibold text-background"
                      : "border-border bg-white/[0.03] text-foreground/80 hover:border-border-strong hover:text-foreground"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        ) : (
          <h2 className="font-serif text-3xl text-foreground">{current.label}</h2>
        )}

        <a
          href={current.directUrl}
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
            key={current.iframeUrl}
            title={`Stellar Science Online Booking — ${current.label}`}
            src={current.iframeUrl}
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

function MultiCatalogRezdyBooking({ catalogs }: { catalogs: RezdyCatalog[] }) {
  const searchParams = useSearchParams();
  return (
    <RezdyBookingContent
      catalogs={catalogs}
      urlCatalog={searchParams.get("catalog")}
    />
  );
}

export function RezdyBookingWidget({
  catalogs = flindersContent.packages.rezdy.catalogs,
}: {
  catalogs?: RezdyCatalog[];
}) {
  if (catalogs.length <= 1) {
    return <RezdyBookingContent catalogs={catalogs} />;
  }

  return (
    <Suspense fallback={<div className="min-h-[880px]" />}>
      <MultiCatalogRezdyBooking catalogs={catalogs} />
    </Suspense>
  );
}
