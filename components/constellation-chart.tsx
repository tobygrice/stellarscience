"use client";

import { useState } from "react";
import { Download, Eye, EyeOff, Sparkles } from "lucide-react";
import { useObservatory } from "./observatory-context";

interface StarNode {
  id: string;
  name: string;
  x: number;
  y: number;
  mag: number;
  color: string;
}

export interface ConstellationGuideItem {
  id: string;
  month: string;
  name: string;
  abbreviation: string;
  brightestStar: string;
  ra: string;
  dec: string;
  pdfHref: string;
  pdfLabel: string;
  stars: StarNode[];
  edges: string[][];
}

export function ConstellationChart({ guide }: { guide: ConstellationGuideItem }) {
  const { nightVision } = useObservatory();
  const [activeStar, setActiveStar] = useState<StarNode | null>(null);
  const [showLines, setShowLines] = useState(true);

  const starById = new Map(guide.stars.map((s) => [s.id, s]));

  return (
    <div className="observatory-panel group flex flex-col overflow-hidden rounded-3xl transition-colors hover:border-border-strong">
      <div className="flex items-center justify-between gap-3 border-b border-border px-6 py-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.22em] text-accent uppercase">
            {guide.month} · {guide.abbreviation}
          </span>
          <h2 className="mt-0.5 font-serif text-2xl text-foreground sm:text-3xl">
            {guide.name}
          </h2>
        </div>

        <button
          type="button"
          aria-pressed={showLines}
          onClick={() => setShowLines((prev) => !prev)}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-border px-3 py-1.5 font-mono text-[11px] text-muted transition-colors hover:border-accent hover:text-accent"
        >
          {showLines ? (
            <Eye className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <EyeOff className="h-3.5 w-3.5 shrink-0" />
          )}
          {showLines ? "Lines On" : "Stars Only"}
        </button>
      </div>

      {/* Interactive Celestial Plate */}
      <div className="bg-background/90">
        <div className="aspect-[16/11] w-full">
          <svg
            viewBox="-22 0 144 100"
            className="h-full w-full"
            role="img"
            aria-label={`Interactive star chart for ${guide.name}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveStar(null);
            }}
          >
            {/* Equatorial coordinate grid */}
            <g stroke="var(--cosmos-border)" strokeOpacity={0.55} strokeWidth="0.25">
              {[-10, 10, 30, 50, 70, 90, 110].map((x) => (
                <line key={`v-${x}`} x1={x} y1={0} x2={x} y2={100} />
              ))}
              {[20, 40, 60, 80].map((y) => (
                <line key={`h-${y}`} x1={-22} y1={y} x2={122} y2={y} />
              ))}
              <circle cx={50} cy={50} r={40} fill="none" strokeDasharray="1 1.5" />
            </g>

            {/* Asterism lines */}
            {showLines && (
              <g stroke="var(--cosmos-accent)" strokeWidth="0.55">
                {guide.edges.map(([fromId, toId]) => {
                  const a = starById.get(fromId);
                  const b = starById.get(toId);
                  if (!a || !b) return null;
                  const highlight =
                    activeStar && (activeStar.id === a.id || activeStar.id === b.id);
                  return (
                    <line
                      key={`${fromId}-${toId}`}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      strokeOpacity={highlight ? 0.95 : 0.45}
                      strokeWidth={highlight ? 0.85 : 0.5}
                    />
                  );
                })}
              </g>
            )}

            {/* Interactive star nodes */}
            {guide.stars.map((star) => {
              const isSelected = activeStar?.id === star.id;
              const r = Math.max(1.1, 2.5 - star.mag * 0.3);
              const fill = nightVision ? "#ff7a6e" : star.color;

              return (
                <g
                  key={star.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${star.name}, apparent magnitude ${star.mag.toFixed(1)}`}
                  className="cursor-pointer focus:outline-none"
                  onMouseEnter={() => setActiveStar(star)}
                  onMouseLeave={() => setActiveStar(null)}
                  onFocus={() => setActiveStar(star)}
                  onBlur={() => setActiveStar(null)}
                  onClick={() =>
                    setActiveStar((prev) => (prev?.id === star.id ? null : star))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveStar((prev) => (prev?.id === star.id ? null : star));
                    }
                  }}
                >
                  <circle
                    cx={star.x}
                    cy={star.y}
                    r={isSelected ? r * 3.8 : r * 2.4}
                    fill={fill}
                    fillOpacity={isSelected ? 0.28 : 0.14}
                  />
                  <circle
                    cx={star.x}
                    cy={star.y}
                    r={isSelected ? r * 1.45 : r}
                    fill={fill}
                  />
                  <circle cx={star.x} cy={star.y} r={5.5} fill="transparent" />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Dedicated star readout bar below chart (zero star overlap) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-y border-border bg-background/70 px-5 py-2.5 font-mono text-[11px]">
          {activeStar ? (
            <>
              <span className="flex items-center gap-1.5 text-foreground">
                <Sparkles className="h-3 w-3 shrink-0 text-accent" />
                {activeStar.name}
              </span>
              <span className="text-accent-warm">
                Apparent Mag {activeStar.mag.toFixed(1)}
              </span>
            </>
          ) : (
            <>
              <span className="text-muted">Hover or tap a star to inspect magnitude</span>
              <span className="text-accent">
                RA {guide.ra} · Dec {guide.dec}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
        <div className="font-mono text-xs text-muted">
          Principal star: <span className="text-foreground">{guide.brightestStar}</span>
        </div>

        <a
          href={guide.pdfHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-accent px-4 py-2 text-xs font-semibold text-background transition-all hover:brightness-110"
        >
          <Download className="h-3.5 w-3.5 shrink-0" />
          {guide.pdfLabel}
        </a>
      </div>
    </div>
  );
}
