import { CalendarClock } from "lucide-react";
import {
  isClosedForSummer,
  summerClosureHeading,
  summerClosureMessage,
} from "@/lib/summer-closure";

interface SeasonalBannerProps {
  variant?: "default" | "compact";
  className?: string;
}

export function SeasonalBanner({ variant = "default", className = "" }: SeasonalBannerProps) {
  if (!isClosedForSummer) return null;

  if (variant === "compact") {
    return (
      <div
        role="status"
        className={`flex w-full max-w-2xl flex-col items-start gap-2 rounded-2xl border border-accent-warm/30 bg-background/65 px-4 py-2.5 text-left shadow-[0_8px_32px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:w-auto sm:flex-row sm:items-center sm:gap-3.5 sm:px-5 sm:py-3 ${className}`.trim()}
      >
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-accent-warm/35 bg-accent-warm/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-accent-warm uppercase">
          <CalendarClock className="h-3 w-3 shrink-0" />
          {summerClosureHeading}
        </span>
        <p className="text-xs leading-relaxed text-foreground/85 sm:text-[13px]">
          {summerClosureMessage}
        </p>
      </div>
    );
  }

  return (
    <div
      role="status"
      className={`observatory-panel flex items-start gap-3.5 rounded-2xl border-accent-warm/35 bg-accent-warm/[0.06] px-5 py-4 ${className}`.trim()}
    >
      <CalendarClock className="mt-0.5 h-5 w-5 shrink-0 text-accent-warm" />
      <p className="text-sm leading-relaxed text-foreground/90">
        <span className="mr-2 font-mono text-xs font-semibold tracking-[0.18em] text-accent-warm uppercase">
          {summerClosureHeading}:
        </span>
        {summerClosureMessage}
      </p>
    </div>
  );
}
