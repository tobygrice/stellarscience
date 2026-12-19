"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useObservatory } from "./observatory-context";
import {
  angularSeparationDeg,
  bvToHex,
  galacticToEquatorial,
  hmsToDeg,
  mulberry32,
  projectStereographic,
} from "@/lib/astronomy";
import { CATALOG_STARS, DEEP_SKY_OBJECTS } from "@/lib/star-catalog";

interface SkyStar {
  raDeg: number;
  decDeg: number;
  mag: number;
  color: string;
}

/**
 * Center of the Flinders Ranges Southern Milky Way comparison field:
 * RA 14h 12m (213°), Dec -52° (pure North-Up stereographic projection).
 * Frames Crux, the Pointers (α & β Cen), Omega Centauri, Carina Nebula,
 * Triangulum Australe, and Scorpius across the same real sky on both sides of the slider.
 */
const FIELD_CENTER_RA = 213;
const FIELD_CENTER_DEC = -52;
const BORTLE_8_NELM = 4.2; // Authentic Bortle Class 8 city sky limiting magnitude (4.1–4.5)
const BORTLE_1_NELM = 7.8; // Authentic Bortle Class 1 dark-sky limiting magnitude (7.6–8.0)

const REAL_SKY_FIELD: readonly SkyStar[] = (() => {
  const rand = mulberry32(421901);
  const stars: SkyStar[] = [];
  const coalsackRa = hmsToDeg(12, 50, 0);
  const coalsackDec = -62.5;

  // 1. All verified J2000 bright catalog stars (visible in both Bortle 8 and Bortle 1 if mag <= NELM)
  for (const s of CATALOG_STARS) {
    stars.push({
      raDeg: s.raDeg,
      decDeg: s.decDeg,
      mag: s.mag,
      color: bvToHex(s.bv),
    });
  }

  // 2. Exponential magnitude distribution (N(<m) ~ 10^(0.48 m)) for faint stars mag 4.3 .. 7.8
  const sampleFaintMag = () => {
    const minM = 4.3;
    const maxM = BORTLE_1_NELM;
    const k = 0.48 * Math.LN10;
    const u = rand();
    return minM + Math.log(1 + u * (Math.exp(k * (maxM - minM)) - 1)) / k;
  };

  // Faint Milky Way disk stars along exact IAU J2000 Galactic coordinates
  for (let i = 0; i < 1150; i++) {
    const lDeg = (265 + rand() * 115) % 360;
    const distCore = Math.min(lDeg, 360 - lDeg);
    const sigmaB = distCore < 28 ? 6.8 : 9.2;
    const bDeg = ((rand() + rand() + rand() - 1.5) / 1.5) * sigmaB * 1.85;

    if ((lDeg > 348 || lDeg < 45) && Math.abs(bDeg) < 2.6 && rand() < 0.72) continue;

    const eq = galacticToEquatorial(lDeg, bDeg);
    if (angularSeparationDeg(eq.raDeg, eq.decDeg, coalsackRa, coalsackDec) < 3.1 && rand() < 0.88) {
      continue;
    }

    const bv = -0.15 + rand() * 1.45;
    stars.push({
      raDeg: eq.raDeg,
      decDeg: eq.decDeg,
      mag: sampleFaintMag(),
      color: bvToHex(bv),
    });
  }

  // Isotropic faint background field stars across the southern sky
  for (let i = 0; i < 550; i++) {
    const raDeg = (120 + rand() * 180) % 360;
    const sinDec = -0.996 + rand() * (0.0 + 0.996);
    const decDeg = Math.asin(sinDec) * (180 / Math.PI);
    const bv = -0.15 + rand() * 1.45;
    stars.push({
      raDeg,
      decDeg,
      mag: sampleFaintMag(),
      color: bvToHex(bv),
    });
  }

  return stars;
})();

export function BortleSkySlider() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const { nightVision } = useObservatory();
  const [splitPercent, setSplitPercent] = useState(50);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { w, h } = sizeRef.current;
    if (!ctx || w <= 0 || h <= 0) return;

    const splitX = (splitPercent / 100) * w;
    const scale = Math.min(w * 0.62, h * 0.82);

    const project = (raDeg: number, decDeg: number) => {
      const p = projectStereographic(raDeg, decDeg, FIELD_CENTER_RA, FIELD_CENTER_DEC, 0);
      return { x: w * 0.5 + p.x * scale, y: h * 0.5 + p.y * scale, visible: p.visible };
    };

    // ── RIGHT SIDE: Flinders Ranges · Bortle Class 1 (NELM ~7.8) ──────────────
    ctx.fillStyle = nightVision ? "#080102" : "#02040b";
    ctx.fillRect(0, 0, w, h);

    // Real projected Milky Way luminous clouds along IAU Galactic Plane (b = 0°)
    for (let step = 0; step < 26; step++) {
      const lDeg = (270 + (step / 25) * 105) % 360;
      const distCore = Math.min(lDeg, 360 - lDeg);
      const eq = galacticToEquatorial(lDeg, 0);
      const p = project(eq.raDeg, eq.decDeg);
      if (!p.visible || p.x < -160 || p.x > w + 160 || p.y < -160 || p.y > h + 160) continue;

      const coreBoost = distCore < 24 ? 1.45 : lDeg > 282 && lDeg < 322 ? 1.15 : 0.9;
      const rad = scale * (distCore < 24 ? 0.3 : 0.23);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);

      if (nightVision) {
        g.addColorStop(0, `rgba(148, 28, 26, ${0.16 * coreBoost})`);
        g.addColorStop(0.55, `rgba(92, 14, 16, ${0.075 * coreBoost})`);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
      } else {
        const warmCore = distCore < 24;
        g.addColorStop(
          0,
          warmCore
            ? `rgba(128, 108, 178, ${0.16 * coreBoost})`
            : `rgba(58, 102, 172, ${0.15 * coreBoost})`
        );
        g.addColorStop(0.55, `rgba(34, 62, 118, ${0.075 * coreBoost})`);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Coalsack Dark Nebula silhouetted against the Milky Way right beside Crux
    const coal = project(hmsToDeg(12, 50, 0), -62.5);
    if (coal.visible) {
      const cr = ((3.4 * Math.PI) / 180) * scale;
      const cg = ctx.createRadialGradient(coal.x, coal.y, 0, coal.x, coal.y, cr);
      cg.addColorStop(0, nightVision ? "rgba(8, 1, 2, 0.78)" : "rgba(2, 4, 11, 0.82)");
      cg.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(coal.x, coal.y, cr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Naked-eye Bortle-1 deep-sky landmarks (Omega Centauri, Carina Nebula, Jewel Box, M6, M7)
    for (const dso of DEEP_SKY_OBJECTS) {
      if (dso.type === "Dark Nebula" || dso.mag > 6.2) continue;
      const p = project(dso.raDeg, dso.decDeg);
      if (!p.visible || p.x < -30 || p.x > w + 30 || p.y < -30 || p.y > h + 30) continue;
      const rad = Math.max(6, ((dso.angularRadiusDeg * Math.PI) / 180) * scale * 2.2);
      const dg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
      dg.addColorStop(0, nightVision ? "rgba(255, 116, 102, 0.42)" : "rgba(220, 232, 255, 0.36)");
      dg.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bortle 1 stars (all stars down to mag 7.8)
    for (const s of REAL_SKY_FIELD) {
      if (s.mag > BORTLE_1_NELM) continue;
      const p = project(s.raDeg, s.decDeg);
      if (!p.visible || p.x < -6 || p.x > w + 6 || p.y < -6 || p.y > h + 6) continue;
      const r = Math.max(0.45, Math.min(2.7, 2.35 - s.mag * 0.25));
      const alpha = Math.max(0.16, Math.min(1, (BORTLE_1_NELM + 0.6 - s.mag) / 6.2));
      ctx.fillStyle = nightVision ? "#ff8278" : s.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // ── LEFT SIDE: City Suburbs · Bortle Class 8 (NELM ~4.2, washed-out skyglow) ─
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();

    const cityGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (nightVision) {
      cityGrad.addColorStop(0, "#240a0a");
      cityGrad.addColorStop(0.65, "#3d1210");
      cityGrad.addColorStop(1, "#5c1d18");
    } else {
      cityGrad.addColorStop(0, "#1c2333");
      cityGrad.addColorStop(0.65, "#3a3234");
      cityGrad.addColorStop(1, "#6b4c38");
    }
    ctx.fillStyle = cityGrad;
    ctx.fillRect(0, 0, splitX, h);

    // Bortle 8 stars: authentic NELM ~4.2 (Milky Way & faint stars washed out; bright constellations survive)
    for (const s of REAL_SKY_FIELD) {
      if (s.mag > BORTLE_8_NELM) continue;
      const p = project(s.raDeg, s.decDeg);
      if (!p.visible || p.x < -6 || p.x > splitX + 6 || p.y < -6 || p.y > h + 6) continue;
      const visibility = Math.max(0, (BORTLE_8_NELM - s.mag) / 3.8);
      // Lower stars fade further into horizon light dome
      const domeFade = 1 - (p.y / h) * 0.45;
      const alpha = Math.min(0.95, Math.pow(visibility, 1.25) * domeFade);
      if (alpha < 0.08) continue;
      const r = Math.max(0.6, Math.min(2.2, (2.1 - s.mag * 0.28) * 0.88));
      ctx.fillStyle = nightVision ? "#ff9e94" : s.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // Divider line
    ctx.strokeStyle = nightVision ? "rgba(255, 86, 74, 0.85)" : "rgba(116, 197, 255, 0.85)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, h);
    ctx.stroke();
  }, [splitPercent, nightVision]);

  const drawRef = useRef(draw);
  useEffect(() => {
    drawRef.current = draw;
    draw();
  }, [draw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      if (w === sizeRef.current.w && h === sizeRef.current.h) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h };
      drawRef.current();
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="observatory-panel overflow-hidden rounded-3xl">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3.5">
        <span className="font-mono text-xs tracking-[0.16em] text-accent uppercase">
          Light Pollution Comparison · Southern Milky Way
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs text-muted">
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-accent" />
          Drag slider
        </span>
      </div>

      <div className="relative h-[300px] w-full select-none sm:h-[380px] lg:h-[420px]">
        <canvas
          ref={canvasRef}
          aria-label="Comparison of the Southern Milky Way (Crux, Centaurus, Scorpius) under Bortle Class 8 city skies versus Bortle Class 1 Flinders Ranges dark skies"
          className="block h-full w-full"
        />

        <div className="pointer-events-none absolute bottom-3.5 left-3.5 whitespace-nowrap rounded-lg border border-accent-warm/35 bg-background/75 px-3 py-1 font-mono text-[11px] text-accent-warm backdrop-blur-md">
          City · Bortle 8 (Mag ≤ 4.2)
        </div>

        <div className="pointer-events-none absolute right-3.5 bottom-3.5 whitespace-nowrap rounded-lg border border-accent/40 bg-background/75 px-3 py-1 font-mono text-[11px] text-accent backdrop-blur-md">
          Flinders Ranges · Bortle 1 (Mag ≤ 7.8)
        </div>

        <input
          type="range"
          min={4}
          max={96}
          value={splitPercent}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label="Compare City Suburbs Bortle 8 light pollution with Flinders Ranges Bortle 1 dark skies"
          className="peer absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />

        <div
          aria-hidden="true"
          style={{ left: `${splitPercent}%` }}
          className="pointer-events-none absolute top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-accent bg-background/90 text-accent shadow-[0_0_24px_var(--cosmos-glow)] peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background"
        >
          <span className="font-mono text-xs font-bold">↔</span>
        </div>
      </div>
    </div>
  );
}
