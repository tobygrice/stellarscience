"use client";

import { useEffect, useRef } from "react";
import { useObservatory } from "./observatory-context";
import {
  angularSeparationDeg,
  bvToRgb,
  galacticToEquatorial,
  hmsToDeg,
  mulberry32,
  projectStereographic,
  type RGB,
} from "@/lib/astronomy";
import {
  CATALOG_STARS,
  CONSTELLATION_FIGURES,
  DEEP_SKY_OBJECTS,
  STAR_BY_ID,
} from "@/lib/star-catalog";

interface ProjectedBgStar {
  x: number;
  y: number;
  radius: number;
  baseAlpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  color: RGB;
}

interface ProjectedConstellationStar {
  id: string;
  x: number;
  y: number;
  mag: number;
  color: RGB;
  twinklePhase: number;
  twinkleSpeed: number;
}

interface ProjectedConstellation {
  id: string;
  name: string;
  labelX: number;
  labelY: number;
  stars: ProjectedConstellationStar[];
  edges: readonly (readonly [number, number])[];
}

interface ProjectedDso {
  x: number;
  y: number;
  radiusPx: number;
  color: RGB;
  alpha: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  length: number;
}

const NIGHT_STAR_RGB: RGB = [255, 92, 82];
const NIGHT_CONST_RGB: RGB = [255, 110, 96];

/**
 * Center of the continuous Flinders Ranges peak-season Southern Milky Way field:
 * RA 14h 44m (221°), Dec -49.5°, pure North-Up (roll = 0°) conformal stereographic projection.
 * Shows Sagittarius, Scorpius, Centaurus, Crux, Musca, Triangulum Australe, Lupus, Ara,
 * Carina, and Vela simultaneously in their true J2000 relative positions & orientations.
 */
const SKY_CENTER_RA_DEG = 221;
const SKY_CENTER_DEC_DEG = -49.5;
const SKY_ROLL_DEG = 0;

const SOUTHERN_MILKY_WAY_FIGURES = CONSTELLATION_FIGURES.filter((c) => c.southernMilkyWay);
const CONSTELLATION_STAR_IDS = new Set(
  SOUTHERN_MILKY_WAY_FIGURES.flatMap((c) => c.starIds)
);

interface RawBackgroundStar {
  raDeg: number;
  decDeg: number;
  mag: number;
  color: RGB;
  twinklePhase: number;
  twinkleSpeed: number;
}

// Deterministic real-Galactic Milky Way + isotropic faint field stars (computed once at module load)
const BACKGROUND_SKY_STARS: readonly RawBackgroundStar[] = (() => {
  const rand = mulberry32(31481386); // Flinders Ranges (~31.48°S, 138.68°E)
  const stars: RawBackgroundStar[] = [];
  const coalsackRa = hmsToDeg(12, 50, 0);
  const coalsackDec = -62.5;

  // 1. Extra real J2000 catalog stars that aren't part of the 10 highlighted stick figures
  for (const s of CATALOG_STARS) {
    if (CONSTELLATION_STAR_IDS.has(s.id)) continue;
    stars.push({
      raDeg: s.raDeg,
      decDeg: s.decDeg,
      mag: s.mag,
      color: bvToRgb(s.bv),
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 0.0007 + rand() * 0.0012,
    });
  }

  // 2. Faint Milky Way stars distributed along true IAU Galactic coordinates (l = 235°..35°)
  for (let i = 0; i < 420; i++) {
    const lDeg = (235 + rand() * 165) % 360;
    const distCore = Math.min(lDeg, 360 - lDeg);
    const sigmaB = distCore < 32 ? 7.5 : 10.5;
    const bDeg = ((rand() + rand() + rand() - 1.5) / 1.5) * sigmaB * 1.9;

    // Realistic Great Rift dust attenuation
    if ((lDeg > 348 || lDeg < 45) && Math.abs(bDeg) < 2.6 && rand() < 0.72) continue;

    const eq = galacticToEquatorial(lDeg, bDeg);
    // Coalsack Dark Nebula attenuation right beside Crux
    if (angularSeparationDeg(eq.raDeg, eq.decDeg, coalsackRa, coalsackDec) < 3.1 && rand() < 0.88) {
      continue;
    }

    const bv = -0.15 + rand() * 1.35;
    const mag = 4.3 + Math.pow(rand(), 0.52) * 2.2;
    stars.push({
      raDeg: eq.raDeg,
      decDeg: eq.decDeg,
      mag,
      color: bvToRgb(bv),
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 0.0008 + rand() * 0.0016,
    });
  }

  // 3. Equal-area isotropic field stars across the southern hemisphere
  for (let i = 0; i < 240; i++) {
    const raDeg = (100 + rand() * 210) % 360;
    // Uniform in sin(dec) between -88° and +15°
    const sinDec = -0.9994 + rand() * (0.2588 + 0.9994);
    const decDeg = Math.asin(sinDec) * (180 / Math.PI);
    const bv = -0.15 + rand() * 1.45;
    const mag = 4.4 + Math.pow(rand(), 0.55) * 2.1;
    stars.push({
      raDeg,
      decDeg,
      mag,
      color: bvToRgb(bv),
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 0.0008 + rand() * 0.0016,
    });
  }

  return stars;
})();

function drawDiffractionSpike(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rgb: RGB,
  alpha: number
) {
  ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ] as const;
}

export function ConstellationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { nightVision } = useObservatory();
  const nightVisionRef = useRef(nightVision);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    nightVisionRef.current = nightVision;
    redrawRef.current?.();
  }, [nightVision]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let skyScale = 500;
    let backdropCanvas: HTMLCanvasElement | null = null;
    let backdropNv: boolean | null = null;

    let projectedBgStars: ProjectedBgStar[] = [];
    let projectedConstellations: ProjectedConstellation[] = [];
    let projectedDsos: ProjectedDso[] = [];

    const pointer = { x: -9999, y: -9999, active: false };
    let scrollY = window.scrollY;
    const ripples: Ripple[] = [];
    const meteors: Meteor[] = [];
    let nextMeteorAt = performance.now() + 6500 + Math.random() * 7500;

    const projectToScreen = (raDeg: number, decDeg: number, w: number, h: number, sc: number) => {
      const p = projectStereographic(
        raDeg,
        decDeg,
        SKY_CENTER_RA_DEG,
        SKY_CENTER_DEC_DEG,
        SKY_ROLL_DEG
      );
      return {
        x: w * 0.5 + p.x * sc,
        y: h * 0.5 + p.y * sc,
        visible: p.visible,
      };
    };

    const rebuildProjection = (w: number, h: number) => {
      // Aspect-preserving conformal scale: keeps all local constellation angles 1:1 exact
      skyScale = Math.min(w * 0.44, h * 0.68);
      if (w < 640) {
        skyScale = Math.max(w * 0.72, h * 0.44);
      }

      const margin = 120;
      const bg: ProjectedBgStar[] = [];
      for (const s of BACKGROUND_SKY_STARS) {
        const p = projectToScreen(s.raDeg, s.decDeg, w, h, skyScale);
        if (!p.visible) continue;
        if (p.x < -margin || p.x > w + margin || p.y < -margin || p.y > h + margin) continue;
        const radius = Math.max(0.55, Math.min(2.1, 2.5 - s.mag * 0.3));
        const baseAlpha = Math.max(0.22, Math.min(0.88, 1.08 - s.mag * 0.13));
        bg.push({
          x: p.x,
          y: p.y,
          radius,
          baseAlpha,
          twinklePhase: s.twinklePhase,
          twinkleSpeed: s.twinkleSpeed,
          color: s.color,
        });
      }
      projectedBgStars = bg;

      const rand = mulberry32(4207);
      projectedConstellations = SOUTHERN_MILKY_WAY_FIGURES.map((fig) => {
        const idxById = new Map<string, number>();
        const stars: ProjectedConstellationStar[] = [];

        fig.starIds.forEach((starId) => {
          const st = STAR_BY_ID.get(starId);
          if (!st) return;
          const p = projectToScreen(st.raDeg, st.decDeg, w, h, skyScale);
          if (!p.visible) return;
          idxById.set(starId, stars.length);
          stars.push({
            id: starId,
            x: p.x,
            y: p.y,
            mag: st.mag,
            color: bvToRgb(st.bv),
            twinklePhase: rand() * Math.PI * 2,
            twinkleSpeed: 0.0007 + rand() * 0.001,
          });
        });

        const edges: [number, number][] = [];
        for (const [aId, bId] of fig.edges) {
          const a = idxById.get(aId);
          const b = idxById.get(bId);
          if (a !== undefined && b !== undefined) edges.push([a, b]);
        }

        const lp = projectToScreen(fig.labelRaDeg, fig.labelDecDeg, w, h, skyScale);
        return {
          id: fig.id,
          name: fig.name,
          labelX: lp.x,
          labelY: lp.y,
          stars,
          edges,
        };
      });

      const dsos: ProjectedDso[] = [];
      for (const d of DEEP_SKY_OBJECTS) {
        if (d.type === "Dark Nebula") continue;
        const p = projectToScreen(d.raDeg, d.decDeg, w, h, skyScale);
        if (!p.visible || p.x < -80 || p.x > w + 80 || p.y < -80 || p.y > h + 80) continue;
        dsos.push({
          x: p.x,
          y: p.y,
          radiusPx: Math.max(9, (d.angularRadiusDeg * Math.PI) / 180 * skyScale * 1.8),
          color: hexToRgb(d.colorHex),
          alpha: d.id === "omega-centauri" || d.id === "carina-nebula" ? 0.16 : 0.11,
        });
      }
      projectedDsos = dsos;
    };

    /**
     * Pre-render the deep cosmic sky and true IAU J2000 Galactic Milky Way band onto an
     * offscreen canvas (rebuilt only on resize or Night Vision toggle).
     */
    const ensureBackdrop = (nv: boolean) => {
      if (backdropCanvas && backdropNv === nv && backdropCanvas.width === width && backdropCanvas.height === height) {
        return backdropCanvas;
      }
      const off = document.createElement("canvas");
      off.width = Math.max(1, width);
      off.height = Math.max(1, height);
      const octx = off.getContext("2d", { alpha: false });
      if (!octx) return null;

      octx.fillStyle = nv ? "#080102" : "#02040a";
      octx.fillRect(0, 0, width, height);

      // True projected Milky Way luminous clouds along Galactic longitudes l = 240° .. 28°
      for (let step = 0; step < 34; step++) {
        const lDeg = (240 + (step / 33) * 148) % 360;
        const distCore = Math.min(lDeg, 360 - lDeg);
        const eq = galacticToEquatorial(lDeg, 0);
        const p = projectToScreen(eq.raDeg, eq.decDeg, width, height, skyScale);
        if (!p.visible) continue;
        if (p.x < -260 || p.x > width + 260 || p.y < -260 || p.y > height + 260) continue;

        const coreBoost = distCore < 28 ? 1.45 : lDeg > 280 && lDeg < 325 ? 1.15 : 0.9;
        const rad = skyScale * (distCore < 28 ? 0.28 : 0.22);
        const g = octx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);

        if (nv) {
          g.addColorStop(0, `rgba(110, 18, 22, ${0.06 * coreBoost})`);
          g.addColorStop(0.55, `rgba(74, 10, 14, ${0.03 * coreBoost})`);
          g.addColorStop(1, "rgba(0, 0, 0, 0)");
        } else {
          const warmCore = distCore < 25;
          g.addColorStop(
            0,
            warmCore
              ? `rgba(76, 62, 118, ${0.068 * coreBoost})`
              : `rgba(38, 68, 124, ${0.062 * coreBoost})`
          );
          g.addColorStop(0.55, `rgba(26, 48, 94, ${0.03 * coreBoost})`);
          g.addColorStop(1, "rgba(0, 0, 0, 0)");
        }

        octx.fillStyle = g;
        octx.beginPath();
        octx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        octx.fill();
      }

      // Subtle Coalsack Dark Nebula dust absorption right beside Acrux & Mimosa
      const coal = projectToScreen(hmsToDeg(12, 50, 0), -62.5, width, height, skyScale);
      if (coal.visible) {
        const cr = (3.4 * Math.PI) / 180 * skyScale;
        const cg = octx.createRadialGradient(coal.x, coal.y, 0, coal.x, coal.y, cr);
        cg.addColorStop(0, nv ? "rgba(8, 1, 2, 0.55)" : "rgba(2, 4, 10, 0.58)");
        cg.addColorStop(1, "rgba(0, 0, 0, 0)");
        octx.fillStyle = cg;
        octx.beginPath();
        octx.arc(coal.x, coal.y, cr, 0, Math.PI * 2);
        octx.fill();
      }

      backdropCanvas = off;
      backdropNv = nv;
      return off;
    };

    const resize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (nextW <= 0 || nextH <= 0) return;

      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(nextW * dpr);
      canvas.height = Math.floor(nextH * dpr);
      canvas.style.width = `${nextW}px`;
      canvas.style.height = `${nextH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      width = nextW;
      height = nextH;
      backdropCanvas = null;
      rebuildProjection(width, height);
      if (prefersReducedMotion) drawFrame(performance.now(), 0);
    };

    const drawFrame = (now: number, dt: number) => {
      if (width <= 0 || height <= 0) return;
      const nv = nightVisionRef.current;

      // Rigid vertical scroll parallax (entire sky moves together — zero constellation distortion)
      const skyShiftY = -Math.min(scrollY * 0.045, 70);

      const bg = ensureBackdrop(nv);
      if (bg) {
        ctx.fillStyle = nv ? "#080102" : "#02040a";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(bg, 0, skyShiftY, width, height);
      } else {
        ctx.fillStyle = nv ? "#080102" : "#02040a";
        ctx.fillRect(0, 0, width, height);
      }

      // Subtle pointer illumination halo
      if (pointer.active) {
        const halo = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 220);
        halo.addColorStop(0, nv ? "rgba(255, 65, 54, 0.065)" : "rgba(110, 195, 255, 0.06)");
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.fillRect(pointer.x - 220, pointer.y - 220, 440, 440);
      }

      // Click observatory ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 5.0 * dt;
        r.alpha *= Math.pow(0.96, dt);
        if (r.radius >= r.maxRadius || r.alpha < 0.01) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = nv
          ? `rgba(255, 92, 82, ${r.alpha * 0.36})`
          : `rgba(130, 206, 255, ${r.alpha * 0.32})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Subtle Bortle-1 Deep-Sky glows (Omega Centauri, Carina Nebula, Lagoon, Jewel Box, M6, M7)
      for (const d of projectedDsos) {
        const dy = d.y + skyShiftY;
        const rgb = nv ? NIGHT_CONST_RGB : d.color;
        const g = ctx.createRadialGradient(d.x, dy, 0, d.x, dy, d.radiusPx);
        g.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${d.alpha})`);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(d.x, dy, d.radiusPx, 0, Math.PI * 2);
        ctx.fill();
      }

      // Real projected Milky Way & isotropic faint background stars (fixed positions, natural scintillation)
      const hoverBoostRadius = 190;
      for (const s of projectedBgStars) {
        const sx = s.x;
        const sy = s.y + skyShiftY;
        if (sy < -16 || sy > height + 16) continue;

        let prox = 0;
        if (pointer.active) {
          const dist = Math.hypot(pointer.x - sx, pointer.y - sy);
          if (dist < hoverBoostRadius) prox = 1 - dist / hoverBoostRadius;
        }

        let rippleBoost = 0;
        for (const r of ripples) {
          const d = Math.abs(Math.hypot(r.x - sx, r.y - sy) - r.radius);
          if (d < 34) rippleBoost = Math.max(rippleBoost, (1 - d / 34) * r.alpha);
        }

        const twinkle = prefersReducedMotion
          ? 0.88
          : 0.72 + 0.28 * Math.sin(now * s.twinkleSpeed + s.twinklePhase);
        const alpha = Math.min(1, s.baseAlpha * twinkle + prox * 0.35 + rippleBoost * 0.6);
        const radius = s.radius * (1 + prox * 0.3 + rippleBoost * 0.5);
        const rgb = nv ? NIGHT_STAR_RGB : s.color;

        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
        ctx.fill();

        if (rippleBoost > 0.35 && radius > 1.2) {
          drawDiffractionSpike(ctx, sx, sy, radius * 3.6, rgb, rippleBoost * 0.45);
        }
      }

      // 10 Real Southern Milky Way Constellations (exact conformal J2000 positions, zero warp)
      for (const c of projectedConstellations) {
        let minDistToPointer = Infinity;
        if (pointer.active) {
          for (const st of c.stars) {
            const d = Math.hypot(pointer.x - st.x, pointer.y - (st.y + skyShiftY));
            if (d < minDistToPointer) minDistToPointer = d;
          }
        }

        const hoverStrength =
          pointer.active && minDistToPointer < 175
            ? Math.max(0, 1 - minDistToPointer / 175)
            : 0;

        // Asterism stick-figure lines
        const lineAlpha = Math.min(0.68, 0.055 + hoverStrength * 0.56);
        ctx.save();
        ctx.strokeStyle = nv
          ? `rgba(255, 98, 88, ${lineAlpha})`
          : `rgba(142, 208, 255, ${lineAlpha})`;
        ctx.lineWidth = 0.75 + hoverStrength * 0.55;
        ctx.setLineDash(hoverStrength > 0.22 ? [] : [3, 4]);
        ctx.beginPath();
        for (const [aIdx, bIdx] of c.edges) {
          const a = c.stars[aIdx];
          const b = c.stars[bIdx];
          ctx.moveTo(a.x, a.y + skyShiftY);
          ctx.lineTo(b.x, b.y + skyShiftY);
        }
        ctx.stroke();
        ctx.restore();

        // Constellation catalog stars (exact true positions, physical blackbody colors & magnitudes)
        for (const st of c.stars) {
          const sx = st.x;
          const sy = st.y + skyShiftY;
          if (sx < -24 || sx > width + 24 || sy < -24 || sy > height + 24) continue;

          const twinkle = prefersReducedMotion
            ? 0.92
            : 0.84 + 0.16 * Math.sin(now * st.twinkleSpeed + st.twinklePhase);
          const magRadius =
            Math.max(1.25, 2.95 - st.mag * 0.42) * (1 + hoverStrength * 0.28);
          const rgb = nv ? NIGHT_CONST_RGB : st.color;

          if (st.mag < 1.9 || hoverStrength > 0.2) {
            const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, magRadius * 4.8);
            glow.addColorStop(
              0,
              `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.28 + hoverStrength * 0.26) * twinkle})`
            );
            glow.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(sx, sy, magRadius * 4.8, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(sx, sy, magRadius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.68 + hoverStrength * 0.32) * twinkle})`;
          ctx.fill();

          if (st.mag < 1.3 || hoverStrength > 0.35) {
            drawDiffractionSpike(
              ctx,
              sx,
              sy,
              magRadius * (3.2 + hoverStrength * 2.1),
              rgb,
              (0.24 + hoverStrength * 0.44) * twinkle
            );
          }
        }

        // Reveal official IAU constellation name on proximity hover
        if (hoverStrength > 0.22) {
          const lx = Math.max(64, Math.min(width - 64, c.labelX));
          const ly = Math.max(24, Math.min(height - 24, c.labelY + skyShiftY));
          ctx.save();
          ctx.font = '500 10px "JetBrains Mono", ui-monospace, monospace';
          ctx.textAlign = "center";
          ctx.fillStyle = nv
            ? `rgba(255, 130, 120, ${hoverStrength * 0.85})`
            : `rgba(182, 222, 255, ${hoverStrength * 0.85})`;
          ctx.fillText(c.name, lx, ly);
          ctx.restore();
        }
      }

      // Sporadic meteors
      if (!prefersReducedMotion) {
        if (now > nextMeteorAt) {
          nextMeteorAt = now + 8000 + Math.random() * 9000;
          const angle = Math.PI * (0.68 + Math.random() * 0.16);
          const speed = 11 + Math.random() * 6;
          meteors.push({
            x: Math.random() * width * 0.85 + width * 0.1,
            y: Math.random() * height * 0.35,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            maxLife: 34 + Math.random() * 18,
            length: 95 + Math.random() * 65,
          });
        }

        for (let i = meteors.length - 1; i >= 0; i--) {
          const m = meteors[i];
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          m.life += dt;
          if (m.life >= m.maxLife) {
            meteors.splice(i, 1);
            continue;
          }
          const fade = Math.sin((m.life / m.maxLife) * Math.PI);
          const tailX = m.x - (m.vx / 14) * m.length;
          const tailY = m.y - (m.vy / 14) * m.length;
          const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
          grad.addColorStop(
            0,
            nv
              ? `rgba(255, 160, 148, ${fade * 0.85})`
              : `rgba(235, 246, 255, ${fade * 0.85})`
          );
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        }
      }
    };

    let rafId = 0;
    let lastNow = performance.now();

    const startLoop = () => {
      if (prefersReducedMotion || rafId !== 0 || document.hidden) return;
      lastNow = performance.now();
      const tick = (now: number) => {
        const dt = Math.min((now - lastNow) / 16.667, 3);
        lastNow = now;
        drawFrame(now, dt);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    redrawRef.current = () => {
      backdropCanvas = null;
      if (prefersReducedMotion) {
        drawFrame(performance.now(), 0);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 8,
        maxRadius: 260,
        alpha: 0.45,
      });
    };

    const onScroll = () => {
      scrollY = window.scrollY;
      if (prefersReducedMotion) drawFrame(performance.now(), 0);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!prefersReducedMotion) {
        startLoop();
      }
    };

    resize();
    if (prefersReducedMotion) {
      drawFrame(performance.now(), 0);
    } else {
      startLoop();
    }

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("pointercancel", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      redrawRef.current = null;
      stopLoop();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("pointercancel", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
