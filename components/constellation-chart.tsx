"use client";

import { useMemo, useState } from "react";
import { Compass, Download, Eye, EyeOff, Sparkles } from "lucide-react";
import { useObservatory } from "./observatory-context";

interface StarNode {
  id: string;
  name: string;
  x: number;
  y: number;
  ra?: string;
  dec?: string;
  mag: number;
  color: string;
  isDso?: boolean;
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
  // Pure 180° rotation (never mirror-reversed): North-Up (standard atlas) vs South-Up (Southern Hemisphere facing North)
  const [southUp, setSouthUp] = useState(false);

  const starById = useMemo(() => new Map(guide.stars.map((s) => [s.id, s])), [guide.stars]);

  // Compute safe hit-target radii so authentic close pairs (e.g. Shaula/Lesath, M42/Hatysa) remain individually selectable
  const hitRadiusById = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of guide.stars) {
      let minDist = Infinity;
      for (const b of guide.stars) {
        if (a.id === b.id) continue;
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < minDist) minDist = d;
      }
      map.set(a.id, Math.max(1.8, Math.min(5.4, minDist * 0.48)));
    }
    return map;
  }, [guide.stars]);

  const tx = (x: number) => (southUp ? 100 - x : x);
  const ty = (y: number) => (southUp ? 100 - y : y);

  return (
    <div className="observatory-panel group flex flex-col overflow-hidden rounded-3xl transition-colors hover:border-border-strong">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
        <div>
          <span className="font-mono text-[11px] tracking-[0.22em] text-accent uppercase">
            {guide.month} · {guide.abbreviation}
          </span>
          <h2 className="mt-0.5 font-serif text-2xl text-foreground sm:text-3xl">
            {guide.name}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={southUp}
            title="Rotate 180° between Standard Star Atlas (North Up) and Southern Hemisphere Sky View (South Up)"
            onClick={() => setSouthUp((prev) => !prev)}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors ${
              southUp
                ? "border-accent bg-accent/15 text-accent"
                : "border-border text-muted hover:border-accent hover:text-accent"
            }`}
          >
            <Compass className="h-3.5 w-3.5 shrink-0" />
            {southUp ? "S ↑ View" : "N ↑ Atlas"}
          </button>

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
      </div>

      {/* Interactive Celestial Plate (true J2000 gnomonic tangent-plane projection) */}
      <div className="bg-background/90">
        <div className="relative aspect-[16/11] w-full">
          <svg
            viewBox="-22 0 144 100"
            className="h-full w-full"
            role="img"
            aria-label={`Interactive J2000 star chart for ${guide.name} (${southUp ? "South up, East right" : "North up, East left"})`}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveStar(null);
            }}
          >
            {/* Tangent-plane reference graticule */}
            <g stroke="var(--cosmos-border)" strokeOpacity={0.55} strokeWidth="0.25">
              {[-10, 10, 30, 50, 70, 90, 110].map((x) => (
                <line key={`v-${x}`} x1={x} y1={0} x2={x} y2={100} />
              ))}
              {[20, 40, 60, 80].map((y) => (
                <line key={`h-${y}`} x1={-22} y1={y} x2={122} y2={y} />
              ))}
              <circle cx={50} cy={50} r={40} fill="none" strokeDasharray="1 1.5" />
            </g>

            {/* Celestial orientation compass indicator */}
            <g
              fontSize="3.1"
              fill="var(--cosmos-muted)"
              fillOpacity={0.75}
              fontFamily="var(--font-jetbrains-mono), ui-monospace, monospace"
            >
              <text x={-18} y={6.5}>
                {southUp ? "S ↑ · E →" : "N ↑ · E ←"}
              </text>
              <text x={118} y={6.5} textAnchor="end">
                J2000 GNOMONIC
              </text>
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
                      x1={tx(a.x)}
                      y1={ty(a.y)}
                      x2={tx(b.x)}
                      y2={ty(b.y)}
                      strokeOpacity={highlight ? 0.95 : 0.45}
                      strokeWidth={highlight ? 0.85 : 0.5}
                    />
                  );
                })}
              </g>
            )}

            {/* Interactive star & deep-sky nodes */}
            {guide.stars.map((star) => {
              const isSelected = activeStar?.id === star.id;
              const sx = tx(star.x);
              const sy = ty(star.y);
              const r = star.isDso ? 1.55 : Math.max(1.05, 2.45 - star.mag * 0.3);
              const fill = nightVision ? "#ff7a6e" : star.color;
              const hitR = hitRadiusById.get(star.id) ?? 5;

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
                    cx={sx}
                    cy={sy}
                    r={isSelected ? r * 3.8 : r * 2.4}
                    fill={fill}
                    fillOpacity={isSelected ? 0.3 : 0.16}
                  />
                  {star.isDso && (
                    <circle
                      cx={sx}
                      cy={sy}
                      r={isSelected ? 3.4 : 2.6}
                      fill="none"
                      stroke={fill}
                      strokeOpacity={isSelected ? 0.9 : 0.65}
                      strokeWidth="0.35"
                      strokeDasharray="0.9 0.7"
                    />
                  )}
                  <circle cx={sx} cy={sy} r={isSelected ? r * 1.45 : r} fill={fill} />
                  <circle cx={sx} cy={sy} r={hitR} fill="transparent" />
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
              <span className="flex items-center gap-2.5 tabular-nums">
                {activeStar.ra && activeStar.dec && (
                  <span className="hidden text-muted sm:inline">
                    {activeStar.ra} · {activeStar.dec}
                  </span>
                )}
                <span className="text-accent-warm">
                  Mag {activeStar.mag.toFixed(1)}
                </span>
              </span>
            </>
          ) : (
            <>
              <span className="text-muted">Hover or tap a star to inspect J2000 data</span>
              <span className="tabular-nums text-accent">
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
