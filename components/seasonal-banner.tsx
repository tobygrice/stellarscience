import { CalendarClock } from "lucide-react";
import siteContent from "@/content/site.json";

export function SeasonalBanner() {
  const { seasonalNotice } = siteContent;
  if (!seasonalNotice.active) return null;

  return (
    <div
      role="status"
      className="observatory-panel flex items-start gap-3.5 rounded-2xl border-accent-warm/35 bg-accent-warm/[0.06] px-5 py-4"
    >
      <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-accent-warm" />
      <p className="text-sm leading-relaxed text-foreground/90">
        <span className="mr-2 font-mono text-xs font-semibold tracking-[0.18em] text-accent-warm uppercase">
          {seasonalNotice.heading}:
        </span>
        {seasonalNotice.message}
      </p>
    </div>
  );
}
