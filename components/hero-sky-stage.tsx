"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ChevronDown,
  Compass,
  Crosshair,
  Maximize2,
  Minimize2,
  RotateCcw,
  Tag,
  X,
} from "lucide-react";
import { useObservatory } from "./observatory-context";
import { bvToHex, formatDec, formatRA } from "@/lib/astronomy";
import { STAR_BY_ID } from "@/lib/star-catalog";
import {
  CONSTELLATION_BY_ABBR,
  CONSTELLATION_BY_ID,
  CONSTELLATION_NOTES,
  DEFAULT_SKY_CENTER_DEC_DEG,
  DEFAULT_SKY_CENTER_RA_DEG,
  describeStarSpectral,
  DSO_BY_ID,
  DSO_NOTES,
  getConstellationCenter,
  HERO_SKY_PRESETS,
  type SkyInspectionTarget,
} from "@/lib/sky-guide";

function ConstellationIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3 11.5L7.5 8.5L13 10.5M7.5 8.5L9.5 3.5"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <circle cx="3" cy="11.5" r="1.5" fill="currentColor" />
      <circle cx="7.5" cy="8.5" r="1.65" fill="currentColor" />
      <circle cx="13" cy="10.5" r="1.4" fill="currentColor" />
      <circle cx="9.5" cy="3.5" r="1.55" fill="currentColor" />
    </svg>
  );
}

/**
 * Isolated zero-rerender J2000 coordinate telemetry readout subscribed directly
 * to the 60fps SkyBridge stream.
 */
function SkyCoordinateTelemetry() {
  const { skyBridge } = useObservatory();
  const coordRef = useRef<HTMLSpanElement | null>(null);
  const hintRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    return skyBridge.subscribeTelemetry((t) => {
      if (coordRef.current) {
        coordRef.current.textContent = `RA ${formatRA(t.raDeg)} · Dec ${formatDec(t.decDeg)}`;
      }
      if (hintRef.current) {
        hintRef.current.textContent = t.hoverClickable
          ? "Click to inspect"
          : "Drag sky · Click stars";
      }
    });
  }, [skyBridge]);

  return (
    <div className="pointer-events-none inline-flex items-center gap-2 rounded-full border border-border/55 bg-background/45 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] text-foreground/80 backdrop-blur-md sm:px-3.5 sm:text-[11px]">
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent shadow-[0_0_8px_var(--cosmos-accent)]"
      />
      <span ref={coordRef} className="tabular-nums text-foreground/90">
        RA {formatRA(DEFAULT_SKY_CENTER_RA_DEG)} · Dec {formatDec(DEFAULT_SKY_CENTER_DEC_DEG)}
      </span>
      <span aria-hidden="true" className="hidden text-border-strong md:inline">
        |
      </span>
      <span ref={hintRef} className="hidden text-muted md:inline">
        Drag sky · Click stars
      </span>
    </div>
  );
}

function CelestialInspectorCard({
  target,
  onClose,
  onSelectTarget,
  onCenter,
}: {
  target: SkyInspectionTarget;
  onClose: () => void;
  onSelectTarget: (next: SkyInspectionTarget, slew?: { raDeg: number; decDeg: number }) => void;
  onCenter: (raDeg: number, decDeg: number) => void;
}) {
  const { nightVision } = useObservatory();

  const resolved = useMemo(() => {
    if (target.kind === "star") {
      const star = STAR_BY_ID.get(target.id);
      if (!star) return null;
      const parentConst = CONSTELLATION_BY_ABBR.get(star.constellation);
      const constNote = parentConst ? CONSTELLATION_NOTES[parentConst.id] : undefined;
      const spectral = describeStarSpectral(star.bv);
      return {
        kind: "star" as const,
        badge: `Star · ${star.bayer}${parentConst ? ` · ${parentConst.abbr}` : ""}`,
        title: star.name,
        subtitle: parentConst
          ? `In ${constNote?.displayName ?? parentConst.name}`
          : star.constellation === "Oct"
            ? "South Celestial Pole Star"
            : null,
        raDeg: star.raDeg,
        decDeg: star.decDeg,
        swatchHex: bvToHex(star.bv),
        metrics: [
          { label: "Mag", value: star.mag.toFixed(2) },
          { label: "Temp", value: `~${spectral.tempK.toLocaleString()} K` },
          { label: "Class", value: spectral.spectralLabel },
        ],
        note:
          constNote?.note ??
          "Verified Hipparcos / J2000 catalog star rendered at its true celestial position and physical blackbody color.",
        parentConst,
        hasMonthlyGuide: constNote?.hasMonthlyGuide ?? false,
        quickStars: [] as { id: string; name: string; raDeg: number; decDeg: number }[],
      };
    }

    if (target.kind === "dso") {
      const dso = DSO_BY_ID.get(target.id);
      if (!dso) return null;
      const isDark = dso.type === "Dark Nebula";
      return {
        kind: "dso" as const,
        badge: `${dso.type} · ${dso.designation}`,
        title: dso.name,
        subtitle: null,
        raDeg: dso.raDeg,
        decDeg: dso.decDeg,
        swatchHex: isDark ? null : dso.colorHex,
        metrics: [
          { label: "Distance", value: dso.distance },
          ...(!isDark ? [{ label: "Mag", value: dso.mag.toFixed(1) }] : []),
          { label: "RA / Dec", value: `${formatRA(dso.raDeg)} · ${formatDec(dso.decDeg)}` },
        ],
        note:
          DSO_NOTES[dso.id] ??
          "Deep-sky landmark observable under the Bortle Class 1 skies of the Flinders Ranges.",
        parentConst: undefined,
        hasMonthlyGuide: dso.id === "orion-nebula" || dso.id === "pleiades",
        quickStars: [] as { id: string; name: string; raDeg: number; decDeg: number }[],
      };
    }

    const fig = CONSTELLATION_BY_ID.get(target.id);
    if (!fig) return null;
    const noteInfo = CONSTELLATION_NOTES[fig.id];
    const center = getConstellationCenter(fig);
    const catalogStars = fig.starIds
      .map((id) => STAR_BY_ID.get(id))
      .filter((s): s is NonNullable<typeof s> => Boolean(s))
      .sort((a, b) => a.mag - b.mag);
    const brightest = catalogStars[0];

    return {
      kind: "constellation" as const,
      badge: `Constellation · ${fig.abbr}`,
      title: noteInfo?.displayName ?? fig.name,
      subtitle: noteInfo?.epithet ?? null,
      raDeg: center.raDeg,
      decDeg: center.decDeg,
      swatchHex: null,
      metrics: [
        ...(brightest
          ? [{ label: "Principal", value: `${brightest.name} (${brightest.mag.toFixed(1)})` }]
          : []),
        ...(noteInfo ? [{ label: "Viewing", value: noteInfo.season }] : []),
      ],
      note:
        noteInfo?.note ??
        "Authentic J2000 constellation pattern rendered in conformal stereographic projection.",
      parentConst: undefined,
      hasMonthlyGuide: noteInfo?.hasMonthlyGuide ?? false,
      quickStars: catalogStars.slice(0, 4).map((s) => ({
        id: s.id,
        name: s.name,
        raDeg: s.raDeg,
        decDeg: s.decDeg,
      })),
    };
  }, [target]);

  if (!resolved) return null;

  return (
    <motion.div
      key={`${target.kind}-${target.id}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="observatory-panel rounded-2xl p-4 shadow-[0_16px_48px_rgba(0,0,0,0.5)] sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
            {resolved.badge}
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h2 className="flex items-center gap-2 font-serif text-2xl leading-tight text-foreground sm:text-[1.7rem]">
              {resolved.swatchHex && (
                <span
                  aria-hidden="true"
                  className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: nightVision ? "var(--cosmos-accent)" : resolved.swatchHex,
                    boxShadow: `0 0 10px ${nightVision ? "var(--cosmos-accent)" : resolved.swatchHex}`,
                  }}
                />
              )}
              <span>{resolved.title}</span>
            </h2>
            {resolved.subtitle && (
              <span className="text-xs text-muted">{resolved.subtitle}</span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onCenter(resolved.raDeg, resolved.decDeg)}
            title="Center in sky"
            aria-label={`Center ${resolved.title} in sky`}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-border/80 bg-background/50 text-muted transition-colors hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Crosshair className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close celestial inspector"
            className="flex h-7 w-7 items-center justify-center rounded-full border border-border/80 bg-background/50 text-muted transition-colors hover:border-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Monospace astronomical telemetry chips */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {resolved.metrics.map((metric) => (
          <span
            key={metric.label}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-background/55 px-2.5 py-1 font-mono text-[10px] tabular-nums"
          >
            <span className="text-muted uppercase">{metric.label}</span>
            <span className="text-foreground/95">{metric.value}</span>
          </span>
        ))}
        {resolved.kind === "star" && (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-background/55 px-2.5 py-1 font-mono text-[10px] tabular-nums text-muted">
            {formatRA(resolved.raDeg)} · {formatDec(resolved.decDeg)}
          </span>
        )}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-foreground/80 sm:text-[13px]">
        {resolved.note}
      </p>

      {/* Clickable constituent stars when inspecting a constellation */}
      {resolved.quickStars.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-3">
          <span className="mr-0.5 font-mono text-[10px] tracking-[0.14em] text-muted uppercase">
            Stars:
          </span>
          {resolved.quickStars.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => onSelectTarget({ kind: "star", id: st.id })}
              className="rounded-full border border-border/75 bg-background/50 px-2.5 py-0.5 font-mono text-[10px] text-foreground/85 transition-colors hover:border-accent hover:bg-accent/10 hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {st.name}
            </button>
          ))}
        </div>
      )}

      {/* Footer cross-links */}
      {(resolved.parentConst || resolved.hasMonthlyGuide) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
          {resolved.parentConst ? (
            <button
              type="button"
              onClick={() => {
                const center = getConstellationCenter(resolved.parentConst!);
                onSelectTarget(
                  { kind: "constellation", id: resolved.parentConst!.id },
                  center
                );
              }}
              className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-muted uppercase transition-colors hover:text-accent"
            >
              <Compass className="h-3 w-3 text-accent" />
              Inspect{" "}
              {CONSTELLATION_NOTES[resolved.parentConst.id]?.displayName ??
                resolved.parentConst.name}
            </button>
          ) : (
            <span />
          )}

          {resolved.hasMonthlyGuide && (
            <Link
              href="/monthly-constellation"
              className="group inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-accent uppercase transition-colors hover:text-foreground"
            >
              Interactive Star Chart &amp; PDF
              <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>
      )}
    </motion.div>
  );
}

interface HeroSkyStageProps {
  seasonalBanner?: ReactNode;
}

export function HeroSkyStage({ seasonalBanner }: HeroSkyStageProps) {
  const {
    showLines,
    toggleShowLines,
    showLabels,
    toggleShowLabels,
    selectedTarget,
    setSelectedTarget,
    isPanned,
    slewToTarget,
    resetSkyView,
    skyBridge,
  } = useObservatory();

  const [skyFocusMode, setSkyFocusMode] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    pointerType: string;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    vx: number;
    vy: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: -1,
    pointerType: "mouse",
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    vx: 0,
    vy: 0,
    moved: false,
  });

  // Update interactive cursor directly on stage element without re-rendering
  useEffect(() => {
    return skyBridge.subscribeTelemetry((t) => {
      const el = stageRef.current;
      if (!el || dragRef.current.active) return;
      el.style.cursor = t.hoverClickable ? "pointer" : "grab";
    });
  }, [skyBridge]);

  // Escape exits full-sky mode or closes selection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (skyFocusMode) {
          setSkyFocusMode(false);
        } else if (selectedTarget) {
          setSelectedTarget(null);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [skyFocusMode, selectedTarget, setSelectedTarget]);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const now = performance.now();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: now,
      vx: 0,
      vy: 0,
      moved: false,
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d.active || d.pointerId !== e.pointerId) return;

      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      const totalDist = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);

      if (!d.moved && totalDist >= 5) {
        d.moved = true;
        if (d.pointerType === "mouse" || skyFocusMode) {
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        if (stageRef.current) {
          stageRef.current.style.cursor = "grabbing";
        }
      }

      if (d.moved) {
        const now = performance.now();
        const dtMs = Math.max(4, now - d.lastTime);
        const frameScale = 16.667 / dtMs;
        // On touch in normal scroll mode, allow horizontal RA pan while letting vertical swipes scroll naturally
        const panDy = d.pointerType === "touch" && !skyFocusMode ? 0 : dy;
        skyBridge.panByPixels(dx, panDy);
        d.vx = d.vx * 0.45 + dx * frameScale * 0.55;
        d.vy = d.vy * 0.45 + panDy * frameScale * 0.55;
        d.lastTime = now;
      }

      d.lastX = e.clientX;
      d.lastY = e.clientY;
    },
    [skyBridge, skyFocusMode]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const d = dragRef.current;
      if (!d.active || d.pointerId !== e.pointerId) return;
      d.active = false;

      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      if (stageRef.current) {
        const last = skyBridge.getLastTelemetry();
        stageRef.current.style.cursor = last.hoverClickable ? "pointer" : "grab";
      }

      if (d.moved) {
        if (performance.now() - d.lastTime < 90) {
          skyBridge.endPan(d.vx, d.vy);
        }
      } else {
        const hit = skyBridge.inspectAtPoint(e.clientX, e.clientY);
        setSelectedTarget(hit);
      }
    },
    [setSelectedTarget, skyBridge]
  );

  const handlePointerCancel = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || d.pointerId !== e.pointerId) return;
    d.active = false;
    if (stageRef.current) {
      stageRef.current.style.cursor = "grab";
    }
  }, []);

  const handleStageKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      const step = 12;
      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          skyBridge.nudgeCamera(step, 0);
          break;
        case "ArrowRight":
          e.preventDefault();
          skyBridge.nudgeCamera(-step, 0);
          break;
        case "ArrowUp":
          e.preventDefault();
          skyBridge.nudgeCamera(0, step * 0.75);
          break;
        case "ArrowDown":
          e.preventDefault();
          skyBridge.nudgeCamera(0, -step * 0.75);
          break;
        case "l":
        case "L":
          toggleShowLines();
          break;
      }
    },
    [skyBridge, toggleShowLines]
  );

  const handleSelectFromCard = useCallback(
    (next: SkyInspectionTarget, slew?: { raDeg: number; decDeg: number }) => {
      if (slew) {
        slewToTarget(slew.raDeg, slew.decDeg, next);
      } else {
        setSelectedTarget(next);
      }
    },
    [setSelectedTarget, slewToTarget]
  );

  const showReset = isPanned || selectedTarget !== null;

  return (
    <section
      aria-label="Interactive Southern Hemisphere Night Sky"
      className="relative isolate -mt-[65px] flex min-h-svh flex-col justify-between overflow-hidden pt-[65px]"
    >
      {/* Direct Interactive Sky Hit Stage — captures drag, click/tap, and arrow navigation */}
      <div
        ref={stageRef}
        role="application"
        tabIndex={0}
        aria-label="Interactive J2000 constellations sky. Drag or use arrow keys to pan the night sky, or click or tap any star, constellation, or nebula to inspect it."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onKeyDown={handleStageKeyDown}
        style={{ touchAction: skyFocusMode ? "none" : "pan-y" }}
        className="absolute inset-0 z-0 cursor-grab select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/60"
      />

      {/* Whisper-subtle edge vignettes (keep upper 70%+ sky completely clear & luminous) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 h-28 bg-linear-to-b from-background/70 via-background/20 to-transparent"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 z-0 h-72 bg-linear-to-t from-background/92 via-background/48 to-transparent transition-opacity duration-500 sm:h-80 ${
          skyFocusMode ? "opacity-20" : "opacity-100"
        }`}
      />

      {/* Top Sky Instrument Bar */}
      <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 pt-2.5 sm:px-6 sm:pt-3.5 lg:px-8">
        <SkyCoordinateTelemetry />

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={showLines}
            onClick={toggleShowLines}
            title={
              showLines
                ? "Hide resting constellation lines (Stars Only)"
                : "Show constellation lines"
            }
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 font-mono text-[10px] tracking-[0.12em] uppercase backdrop-blur-md transition-colors sm:text-[11px] ${
              showLines
                ? "border-accent/55 bg-accent/14 text-accent"
                : "border-border/70 bg-background/50 text-muted hover:border-border-strong hover:text-foreground"
            }`}
          >
            <ConstellationIcon className="h-3.5 w-3.5 shrink-0" />
            <span>{showLines ? "Lines" : "Stars Only"}</span>
          </button>

          <button
            type="button"
            aria-pressed={showLabels}
            onClick={toggleShowLabels}
            title={
              showLabels ? "Show labels on hover only" : "Show all visible constellation names"
            }
            aria-label={showLabels ? "Hide constellation labels" : "Show all constellation labels"}
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 font-mono text-[10px] tracking-[0.12em] uppercase backdrop-blur-md transition-colors sm:px-3 sm:text-[11px] ${
              showLabels
                ? "border-accent/55 bg-accent/14 text-accent"
                : "border-border/70 bg-background/50 text-muted hover:border-border-strong hover:text-foreground"
            }`}
          >
            <Tag className="h-3 w-3 shrink-0" />
            <span className="hidden sm:inline">Labels</span>
          </button>

          <AnimatePresence>
            {showReset && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.16 }}
                onClick={resetSkyView}
                title="Return to Flinders Southern Milky Way view"
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-accent-warm/45 bg-background/60 px-3 font-mono text-[10px] tracking-[0.12em] text-accent-warm uppercase backdrop-blur-md transition-colors hover:border-accent-warm hover:bg-accent-warm/12 sm:text-[11px]"
              >
                <RotateCcw className="h-3 w-3 shrink-0" />
                <span>Reset</span>
              </motion.button>
            )}
          </AnimatePresence>

          <button
            type="button"
            aria-pressed={skyFocusMode}
            onClick={() => setSkyFocusMode((prev) => !prev)}
            title={
              skyFocusMode ? "Restore landing page overlay" : "Hide overlay to explore full sky"
            }
            aria-label={
              skyFocusMode ? "Restore landing page overlay" : "Explore full sky unobstructed"
            }
            className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 font-mono text-[10px] tracking-[0.12em] uppercase backdrop-blur-md transition-colors sm:px-3 sm:text-[11px] ${
              skyFocusMode
                ? "border-accent bg-accent/20 text-accent"
                : "border-border/70 bg-background/50 text-muted hover:border-border-strong hover:text-foreground"
            }`}
          >
            {skyFocusMode ? (
              <>
                <Minimize2 className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">Show Text</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden md:inline">Full Sky</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Open Unobstructed Constellation Sky Window */}
      <div
        aria-hidden="true"
        className="pointer-events-none min-h-[34svh] flex-1 sm:min-h-[38svh] lg:min-h-[42svh]"
      />

      {/* Lower Editorial & Interactive Sky Explorer Deck */}
      <div className="pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-4 pb-5 sm:px-6 sm:pb-6 lg:px-8">
        <div className="grid grid-cols-1 items-end gap-5 lg:grid-cols-12 lg:gap-8">
          {/* Editorial Title & Primary Actions (anchored low-left to keep the sky center clear) */}
          <div
            className={`transition-all duration-300 lg:col-span-7 ${
              skyFocusMode
                ? "pointer-events-none translate-y-4 opacity-0"
                : "pointer-events-auto translate-y-0 opacity-100"
            }`}
          >
            <div className="inline-flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-px w-6 bg-linear-to-r from-accent/80 to-transparent"
              />
              <span className="font-mono text-[11px] tracking-[0.2em] text-accent uppercase drop-shadow-[0_1px_12px_rgba(0,0,0,0.9)] sm:text-xs">
                Flinders Ranges &amp; South Australia · Bortle Class 1
              </span>
            </div>

            <h1 className="mt-2.5 max-w-2xl text-balance font-serif text-4xl leading-[0.98] tracking-[-0.015em] text-foreground drop-shadow-[0_4px_28px_rgba(0,0,0,0.85)] sm:text-6xl lg:text-[4.35rem] xl:text-[5rem]">
              Stargazing and Science
            </h1>

            <p className="mt-3 max-w-xl text-balance text-sm leading-relaxed text-foreground/82 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] sm:text-base lg:text-[17px]">
              Stellar Science offers an amazing experience observing the night sky and science
              experiences on camps.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/flinders-stargazing"
                className="group inline-flex items-center gap-2.5 whitespace-nowrap rounded-full bg-accent px-6 py-3 text-sm font-semibold text-background shadow-[0_0_28px_var(--cosmos-glow)] transition-all duration-200 hover:brightness-110"
              >
                Explore Flinders Stargazing
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/services"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border-strong/75 bg-background/50 px-6 py-3 text-sm font-semibold text-foreground backdrop-blur-md transition-all duration-200 hover:border-accent hover:bg-background/75 hover:text-accent"
              >
                School &amp; Camp Programmes
              </Link>
            </div>

            {seasonalBanner}
          </div>

          {/* Interactive Celestial Inspector + Persistent Quick-Slew Target Dock */}
          <div className="order-first space-y-2.5 lg:order-none lg:col-span-5">
            <AnimatePresence mode="wait">
              {selectedTarget && (
                <div className="pointer-events-auto">
                  <CelestialInspectorCard
                    key={`inspector-${selectedTarget.kind}-${selectedTarget.id}`}
                    target={selectedTarget}
                    onClose={() => setSelectedTarget(null)}
                    onSelectTarget={handleSelectFromCard}
                    onCenter={(raDeg, decDeg) => skyBridge.slewTo(raDeg, decDeg)}
                  />
                </div>
              )}
            </AnimatePresence>

            <div
              className={`observatory-panel rounded-2xl p-3.5 transition-all duration-300 sm:p-4 ${
                skyFocusMode
                  ? "pointer-events-none translate-y-4 opacity-0"
                  : "pointer-events-auto translate-y-0 opacity-100"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.18em] text-accent uppercase">
                  <Compass className="h-3.5 w-3.5 shrink-0" />
                  <span>Explore Constellations</span>
                </div>
                <span className="font-mono text-[10px] text-muted">
                  Click sky or jump to target
                </span>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {HERO_SKY_PRESETS.map((preset) => {
                  const isActive =
                    selectedTarget?.kind === preset.target.kind &&
                    selectedTarget?.id === preset.target.id;

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() =>
                        slewToTarget(preset.raDeg, preset.decDeg, preset.target)
                      }
                      className={`rounded-full border px-2.5 py-1 font-mono text-[10px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:px-3 sm:text-[11px] ${
                        isActive
                          ? "border-accent bg-accent/18 text-accent shadow-[0_0_14px_var(--cosmos-glow)]"
                          : "border-border/80 bg-background/55 text-foreground/85 hover:border-accent hover:bg-accent/12 hover:text-accent"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Observatory Hairline Strip & Scroll Cue */}
        <div
          className={`mt-5 border-t border-border/45 pt-4 transition-opacity duration-300 ${
            skyFocusMode ? "pointer-events-none opacity-0" : "pointer-events-auto opacity-100"
          }`}
        >
          <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-3">
            <div className="hidden items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-muted uppercase md:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-accent/80" />
              <span>Skytrek Willow Springs · Flinders Ranges</span>
            </div>

            <div className="flex justify-center">
              <a
                href="#flinders-stargazing"
                className="group inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[11px] tracking-[0.2em] text-foreground/75 uppercase transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span>Scroll to explore</span>
                <ChevronDown className="animate-scroll-cue h-3.5 w-3.5 text-accent" />
              </a>
            </div>

            <div className="hidden justify-end font-mono text-[11px] tracking-[0.16em] text-muted uppercase md:flex">
              <span>10&quot; Telescopes · Schools &amp; Camps</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
