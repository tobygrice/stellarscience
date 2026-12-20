"use client";

import { useEffect, useRef } from "react";
import { useObservatory, type SkyCanvasHandlers } from "./observatory-context";
import {
  angularSeparationDeg,
  bvToRgb,
  DEG2RAD,
  galacticToEquatorial,
  hmsToDeg,
  mulberry32,
  RAD2DEG,
  type RGB,
} from "@/lib/astronomy";
import {
  CATALOG_STARS,
  CONSTELLATION_FIGURES,
  DEEP_SKY_OBJECTS,
  STAR_BY_ID,
  type CatalogStar,
} from "@/lib/star-catalog";
import {
  DEFAULT_SKY_CENTER_DEC_DEG,
  DEFAULT_SKY_CENTER_RA_DEG,
  type SkyInspectionTarget,
} from "@/lib/sky-guide";

interface UnitVec {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

interface SkyBasis {
  readonly fx: number;
  readonly fy: number;
  readonly fz: number;
  readonly ex: number;
  readonly ey: number;
  readonly ez: number;
  readonly nx: number;
  readonly ny: number;
  readonly nz: number;
}

interface RawBackgroundStar {
  readonly u: UnitVec;
  readonly mag: number;
  readonly radius: number;
  readonly baseAlpha: number;
  readonly color: RGB;
  readonly twinklePhase: number;
  readonly twinkleSpeed: number;
}

interface PrecomputedConstellationStar {
  readonly star: CatalogStar;
  readonly u: UnitVec;
  readonly color: RGB;
  readonly twinklePhase: number;
  readonly twinkleSpeed: number;
}

interface PrecomputedConstellation {
  readonly id: string;
  readonly name: string;
  readonly abbr: string;
  readonly southernMilkyWay: boolean;
  readonly labelU: UnitVec;
  readonly stars: readonly PrecomputedConstellationStar[];
  readonly edges: readonly (readonly [number, number])[];
}

interface PrecomputedDso {
  readonly id: string;
  readonly name: string;
  readonly designation: string;
  readonly type: string;
  readonly isDark: boolean;
  readonly u: UnitVec;
  readonly angularRadiusRad: number;
  readonly color: RGB;
  readonly baseAlpha: number;
}

interface MilkyWayCloud {
  readonly u: UnitVec;
  readonly coreBoost: number;
  readonly radiusFactor: number;
  readonly warmCore: boolean;
}

interface ProjectedStarPoint {
  id: string;
  name: string;
  bayer: string;
  constellationId: string;
  x: number;
  y: number;
  mag: number;
  magRadius: number;
  color: RGB;
  twinklePhase: number;
  twinkleSpeed: number;
  visible: boolean;
}

interface ProjectedDsoPoint {
  id: string;
  name: string;
  designation: string;
  isDark: boolean;
  x: number;
  y: number;
  radiusPx: number;
  color: RGB;
  baseAlpha: number;
  visible: boolean;
}

interface ProjectedConstellationFrame {
  id: string;
  name: string;
  southernMilkyWay: boolean;
  labelX: number;
  labelY: number;
  labelVisible: boolean;
  stars: ProjectedStarPoint[];
  edges: readonly (readonly [number, number])[];
  anyVisible: boolean;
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
  brightness: number;
}

const NIGHT_STAR_RGB: RGB = [255, 92, 82];
const NIGHT_CONST_RGB: RGB = [255, 114, 100];

function toIcrsUnit(raDeg: number, decDeg: number): UnitVec {
  const ra = raDeg * DEG2RAD;
  const dec = decDeg * DEG2RAD;
  const cosDec = Math.cos(dec);
  return {
    x: cosDec * Math.cos(ra),
    y: cosDec * Math.sin(ra),
    z: Math.sin(dec),
  };
}

function makeSkyBasis(ra0Deg: number, dec0Deg: number): SkyBasis {
  const ra0 = ra0Deg * DEG2RAD;
  const dec0 = dec0Deg * DEG2RAD;
  const cosR = Math.cos(ra0);
  const sinR = Math.sin(ra0);
  const cosD = Math.cos(dec0);
  const sinD = Math.sin(dec0);
  return {
    fx: cosD * cosR,
    fy: cosD * sinR,
    fz: sinD,
    ex: -sinR,
    ey: cosR,
    ez: 0,
    nx: -sinD * cosR,
    ny: -sinD * sinR,
    nz: cosD,
  };
}

function projectUnit(
  u: UnitVec,
  b: SkyBasis,
  cx: number,
  cy: number,
  sc: number
): { x: number; y: number; visible: boolean } {
  const cosC = u.x * b.fx + u.y * b.fy + u.z * b.fz;
  if (cosC <= -0.35) {
    return { x: 0, y: 0, visible: false };
  }
  const k = 2 / (1 + cosC);
  const x = cx - k * (u.x * b.ex + u.y * b.ey + u.z * b.ez) * sc;
  const y = cy - k * (u.x * b.nx + u.y * b.ny + u.z * b.nz) * sc;
  return { x, y, visible: true };
}

function unprojectScreen(
  screenX: number,
  screenY: number,
  b: SkyBasis,
  cx: number,
  cy: number,
  sc: number
): { raDeg: number; decDeg: number } {
  const sx = (screenX - cx) / sc;
  const sy = (screenY - cy) / sc;
  const rho2 = sx * sx + sy * sy;
  const denom = 4 + rho2;
  const uF = (4 - rho2) / denom;
  const uE = (-4 * sx) / denom;
  const uN = (-4 * sy) / denom;

  const ux = uF * b.fx + uE * b.ex + uN * b.nx;
  const uy = uF * b.fy + uE * b.ey + uN * b.ny;
  const uz = uF * b.fz + uE * b.ez + uN * b.nz;

  const decDeg = Math.asin(Math.max(-1, Math.min(1, uz))) * RAD2DEG;
  const raDeg = (((Math.atan2(uy, ux) * RAD2DEG) % 360) + 360) % 360;
  return { raDeg, decDeg };
}

function hexToRgb(hex: string): RGB {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ] as const;
}

function distToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-4) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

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

function drawObservatoryReticle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  rgb: RGB,
  alpha: number,
  rotationRad: number,
  locked: boolean
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotationRad);
  ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
  ctx.lineWidth = locked ? 1.25 : 0.95;

  // Four precision arc brackets
  const span = locked ? 0.56 : 0.42;
  for (let i = 0; i < 4; i++) {
    const start = (i * Math.PI) / 2 + (Math.PI / 4 - span / 2);
    ctx.beginPath();
    ctx.arc(0, 0, radius, start, start + span);
    ctx.stroke();
  }

  // Cardinal hairline ticks when locked
  if (locked) {
    const inner = radius + 2.5;
    const outer = radius + 6.5;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(inner, 0);
    ctx.lineTo(outer, 0);
    ctx.moveTo(-inner, 0);
    ctx.lineTo(-outer, 0);
    ctx.moveTo(0, inner);
    ctx.lineTo(0, outer);
    ctx.moveTo(0, -inner);
    ctx.lineTo(0, -outer);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCanvasCallout(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  offsetRadius: number,
  text: string,
  subtext: string | null,
  nv: boolean,
  alpha: number,
  viewportW: number,
  viewportH: number
) {
  if (alpha <= 0.04) return;
  ctx.save();
  ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
  const mainWidth = ctx.measureText(text).width;
  const subWidth = subtext ? ctx.measureText(subtext).width : 0;
  const padX = 9;
  const boxW = Math.max(mainWidth, subWidth) + padX * 2;
  const boxH = subtext ? 34 : 22;

  // Prefer right-above the star; flip neatly if near screen edges
  let bx = anchorX + offsetRadius + 10;
  let by = anchorY - boxH * 0.5;
  if (bx + boxW > viewportW - 16) {
    bx = anchorX - offsetRadius - 10 - boxW;
  }
  bx = Math.max(12, Math.min(viewportW - boxW - 12, bx));
  by = Math.max(76, Math.min(viewportH - boxH - 16, by));

  // Subtle leader tick from reticle toward pill
  const edgeX = bx > anchorX ? bx : bx + boxW;
  const edgeY = by + boxH * 0.5;
  const dirX = edgeX - anchorX;
  const dirY = edgeY - anchorY;
  const len = Math.hypot(dirX, dirY);
  if (len > offsetRadius + 2) {
    ctx.strokeStyle = nv
      ? `rgba(255, 96, 86, ${alpha * 0.45})`
      : `rgba(116, 197, 255, ${alpha * 0.45})`;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(anchorX + (dirX / len) * (offsetRadius + 2), anchorY + (dirY / len) * (offsetRadius + 2));
    ctx.lineTo(edgeX, edgeY);
    ctx.stroke();
  }

  // Pill surface
  ctx.fillStyle = nv
    ? `rgba(18, 3, 4, ${alpha * 0.82})`
    : `rgba(5, 9, 19, ${alpha * 0.8})`;
  ctx.strokeStyle = nv
    ? `rgba(255, 92, 82, ${alpha * 0.42})`
    : `rgba(148, 198, 255, ${alpha * 0.34})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = nv
    ? `rgba(255, 206, 200, ${alpha})`
    : `rgba(243, 246, 255, ${alpha})`;
  ctx.fillText(text, bx + padX, subtext ? by + 11.5 : by + boxH * 0.5);

  if (subtext) {
    ctx.font = '400 9.5px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = nv
      ? `rgba(255, 130, 118, ${alpha * 0.88})`
      : `rgba(116, 197, 255, ${alpha * 0.88})`;
    ctx.fillText(subtext, bx + padX, by + 24);
  }
  ctx.restore();
}

// ── Precomputed Static Celestial Sphere Data (computed once at module load) ──

const CONSTELLATION_STAR_IDS = new Set(CONSTELLATION_FIGURES.flatMap((c) => c.starIds));

const PRECOMPUTED_CONSTELLATIONS: readonly PrecomputedConstellation[] = (() => {
  const rand = mulberry32(4207);
  return CONSTELLATION_FIGURES.map((fig) => {
    const idxById = new Map<string, number>();
    const stars: PrecomputedConstellationStar[] = [];

    for (const starId of fig.starIds) {
      const st = STAR_BY_ID.get(starId);
      if (!st) continue;
      idxById.set(starId, stars.length);
      stars.push({
        star: st,
        u: toIcrsUnit(st.raDeg, st.decDeg),
        color: bvToRgb(st.bv),
        twinklePhase: rand() * Math.PI * 2,
        twinkleSpeed: 0.0007 + rand() * 0.001,
      });
    }

    const edges: [number, number][] = [];
    for (const [aId, bId] of fig.edges) {
      const a = idxById.get(aId);
      const b = idxById.get(bId);
      if (a !== undefined && b !== undefined) edges.push([a, b]);
    }

    return {
      id: fig.id,
      name: fig.name,
      abbr: fig.abbr,
      southernMilkyWay: fig.southernMilkyWay,
      labelU: toIcrsUnit(fig.labelRaDeg, fig.labelDecDeg),
      stars,
      edges,
    };
  });
})();

const PRECOMPUTED_DSOS: readonly PrecomputedDso[] = DEEP_SKY_OBJECTS.map((d) => ({
  id: d.id,
  name: d.name,
  designation: d.designation,
  type: d.type,
  isDark: d.type === "Dark Nebula",
  u: toIcrsUnit(d.raDeg, d.decDeg),
  angularRadiusRad: d.angularRadiusDeg * DEG2RAD,
  color: hexToRgb(d.colorHex),
  baseAlpha:
    d.id === "omega-centauri" || d.id === "carina-nebula"
      ? 0.19
      : d.id === "lmc" || d.id === "smc"
        ? 0.14
        : 0.13,
}));

const MILKY_WAY_CLOUDS: readonly MilkyWayCloud[] = (() => {
  const clouds: MilkyWayCloud[] = [];
  const total = 60;
  for (let i = 0; i < total; i++) {
    const lDeg = (i / total) * 360;
    const distCore = Math.min(lDeg, 360 - lDeg);
    const eq = galacticToEquatorial(lDeg, 0);
    const coreBoost =
      distCore < 28 ? 1.5 : lDeg > 275 && lDeg < 332 ? 1.2 : lDeg > 50 && lDeg < 105 ? 1.05 : 0.72;
    clouds.push({
      u: toIcrsUnit(eq.raDeg, eq.decDeg),
      coreBoost,
      radiusFactor: distCore < 28 ? 0.3 : 0.23,
      warmCore: distCore < 25,
    });
  }
  return clouds;
})();

const COALSACK_UNIT = toIcrsUnit(hmsToDeg(12, 50, 0), -62.5);
const COALSACK_RADIUS_RAD = 3.4 * DEG2RAD;

const PRECOMPUTED_STANDALONE_STARS: readonly PrecomputedConstellationStar[] = (() => {
  const rand = mulberry32(9117);
  const out: PrecomputedConstellationStar[] = [];
  for (const st of CATALOG_STARS) {
    if (CONSTELLATION_STAR_IDS.has(st.id)) continue;
    out.push({
      star: st,
      u: toIcrsUnit(st.raDeg, st.decDeg),
      color: bvToRgb(st.bv),
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 0.0007 + rand() * 0.0011,
    });
  }
  return out;
})();

const BACKGROUND_SKY_STARS: readonly RawBackgroundStar[] = (() => {
  const rand = mulberry32(31481386); // Flinders Ranges (~31.48°S, 138.68°E)
  const stars: RawBackgroundStar[] = [];
  const coalsackRa = hmsToDeg(12, 50, 0);
  const coalsackDec = -62.5;

  // 1. Faint Milky Way stars distributed around the full 360° IAU Galactic plane
  for (let i = 0; i < 660; i++) {
    const lDeg = rand() * 360;
    const distCore = Math.min(lDeg, 360 - lDeg);
    const sigmaB = distCore < 32 ? 7.5 : 10.5;
    const bDeg = ((rand() + rand() + rand() - 1.5) / 1.5) * sigmaB * 1.9;

    // Great Rift dust attenuation
    if ((lDeg > 348 || lDeg < 48) && Math.abs(bDeg) < 2.6 && rand() < 0.7) continue;

    const eq = galacticToEquatorial(lDeg, bDeg);
    if (angularSeparationDeg(eq.raDeg, eq.decDeg, coalsackRa, coalsackDec) < 3.1 && rand() < 0.88) {
      continue;
    }

    const bv = -0.15 + rand() * 1.35;
    const mag = 4.2 + Math.pow(rand(), 0.52) * 2.3;
    stars.push({
      u: toIcrsUnit(eq.raDeg, eq.decDeg),
      mag,
      radius: Math.max(0.55, Math.min(1.9, 2.45 - mag * 0.3)),
      baseAlpha: Math.max(0.22, Math.min(0.84, 1.06 - mag * 0.13)),
      color: bvToRgb(bv),
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 0.0008 + rand() * 0.0016,
    });
  }

  // 3. Equal-area isotropic field stars across the entire celestial sphere
  for (let i = 0; i < 480; i++) {
    const raDeg = rand() * 360;
    const sinDec = -1 + rand() * 2;
    const decDeg = Math.asin(sinDec) * RAD2DEG;
    const bv = -0.15 + rand() * 1.45;
    const mag = 4.35 + Math.pow(rand(), 0.55) * 2.15;
    stars.push({
      u: toIcrsUnit(raDeg, decDeg),
      mag,
      radius: Math.max(0.52, Math.min(1.85, 2.42 - mag * 0.3)),
      baseAlpha: Math.max(0.2, Math.min(0.8, 1.04 - mag * 0.13)),
      color: bvToRgb(bv),
      twinklePhase: rand() * Math.PI * 2,
      twinkleSpeed: 0.0008 + rand() * 0.0016,
    });
  }

  return stars;
})();

export function ConstellationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const {
    nightVision,
    heroActive,
    showLines,
    showLabels,
    selectedTarget,
    setIsPanned,
    skyBridge,
  } = useObservatory();

  const nightVisionRef = useRef(nightVision);
  const heroActiveRef = useRef(heroActive);
  const showLinesRef = useRef(showLines);
  const showLabelsRef = useRef(showLabels);
  const selectedTargetRef = useRef<SkyInspectionTarget | null>(selectedTarget);
  const setIsPannedRef = useRef(setIsPanned);
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    nightVisionRef.current = nightVision;
    redrawRef.current?.();
  }, [nightVision]);

  useEffect(() => {
    heroActiveRef.current = heroActive;
    if (!heroActive) {
      skyBridge.resetCamera();
    }
    redrawRef.current?.();
  }, [heroActive, skyBridge]);

  useEffect(() => {
    showLinesRef.current = showLines;
    redrawRef.current?.();
  }, [showLines]);

  useEffect(() => {
    showLabelsRef.current = showLabels;
    redrawRef.current?.();
  }, [showLabels]);

  useEffect(() => {
    selectedTargetRef.current = selectedTarget;
    redrawRef.current?.();
  }, [selectedTarget]);

  useEffect(() => {
    setIsPannedRef.current = setIsPanned;
  }, [setIsPanned]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let skyScale = 520;

    // Half-res offscreen canvas for silky, fast Milky Way clouds
    const mwCanvas = document.createElement("canvas");
    const mwCtx = mwCanvas.getContext("2d", { alpha: false });
    let mwDirty = true;
    let lastMwRa = -999;
    let lastMwDec = -999;
    let lastMwNv: boolean | null = null;
    let lastMwHero = -1;

    // Interactive spherical camera state
    let camRaDeg = DEFAULT_SKY_CENTER_RA_DEG;
    let camDecDeg = DEFAULT_SKY_CENTER_DEC_DEG;
    let velRaDeg = 0;
    let velDecDeg = 0;
    let slewTarget: { raDeg: number; decDeg: number } | null = null;
    let reportedPanned = false;

    // Smooth per-constellation hover crossfade state
    const hoverLerpById = new Map<string, number>();

    // Cached current frame projected geometry for zero-latency click hit-testing
    let latestConstellations: ProjectedConstellationFrame[] = [];
    let latestStandaloneStars: ProjectedStarPoint[] = [];
    let latestDsos: ProjectedDsoPoint[] = [];
    let latestSkyShiftY = 0;

    const pointer = { x: -9999, y: -9999, active: false };
    let scrollY = window.scrollY;
    const ripples: Ripple[] = [];
    const meteors: Meteor[] = [];
    let nextMeteorAt = performance.now() + 6500 + Math.random() * 7500;
    let lastTelemetryPublishedAt = 0;

    const getCenterY = (h: number, isHero: boolean) => {
      if (!isHero) return h * 0.5;
      return width < 640 ? h * 0.35 : h * 0.43;
    };

    const computeScale = (w: number, h: number, isHero: boolean) => {
      if (w < 640) {
        return isHero ? Math.max(w * 0.68, h * 0.36) : Math.max(w * 0.72, h * 0.44);
      }
      return isHero ? Math.min(w * 0.42, h * 0.64) : Math.min(w * 0.44, h * 0.68);
    };

    const syncPannedFlag = () => {
      const sep = angularSeparationDeg(
        camRaDeg,
        camDecDeg,
        DEFAULT_SKY_CENTER_RA_DEG,
        DEFAULT_SKY_CENTER_DEC_DEG
      );
      const next = sep > 3.2;
      if (next !== reportedPanned) {
        reportedPanned = next;
        setIsPannedRef.current(next);
      }
    };

    const spawnRandomMeteor = () => {
      if (prefersReducedMotion || width <= 0 || height <= 0) return;
      const angle = Math.PI * (0.64 + Math.random() * 0.22);
      const speed = 12 + Math.random() * 6;
      meteors.push({
        x: Math.random() * width * 0.8 + width * 0.12,
        y: Math.random() * height * 0.32 + height * 0.05,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 32 + Math.random() * 18,
        length: 105 + Math.random() * 70,
        brightness: 0.85,
      });
    };

    const hitTestScreen = (clientX: number, clientY: number): SkyInspectionTarget | null => {
      const hitY = clientY;
      // 1. Check bright catalog stars (constellation + standalone landmarks like Achernar & Polaris Australis)
      let bestStarId: string | null = null;
      let bestStarScore = Infinity;
      let bestStarDist = Infinity;

      const checkStar = (st: ProjectedStarPoint) => {
        if (!st.visible) return;
        const sy = st.y + latestSkyShiftY;
        const d = Math.hypot(clientX - st.x, hitY - sy);
        const threshold = st.mag < 1.8 ? 24 : 19;
        if (d <= threshold) {
          const score = d - Math.max(0, 2.5 - st.mag) * 1.8;
          if (score < bestStarScore) {
            bestStarId = st.id;
            bestStarScore = score;
            bestStarDist = d;
          }
        }
      };

      for (const c of latestConstellations) {
        if (!c.anyVisible) continue;
        for (const st of c.stars) checkStar(st);
      }
      for (const st of latestStandaloneStars) checkStar(st);

      // 2. Check Deep-Sky Objects
      let bestDsoId: string | null = null;
      let bestDsoDist = Infinity;
      for (const dso of latestDsos) {
        if (!dso.visible) continue;
        const dy = dso.y + latestSkyShiftY;
        const d = Math.hypot(clientX - dso.x, hitY - dy);
        const threshold = Math.max(24, Math.min(54, dso.radiusPx * 1.15));
        if (d <= threshold && d < bestDsoDist) {
          bestDsoId = dso.id;
          bestDsoDist = d;
        }
      }

      if (bestStarId !== null && (bestDsoId === null || bestStarDist <= 14 || bestStarDist < bestDsoDist)) {
        return { kind: "star", id: bestStarId };
      }
      if (bestDsoId !== null) {
        return { kind: "dso", id: bestDsoId };
      }

      // 3. Check constellation edges & star neighborhood
      let bestConst: { id: string; dist: number } | null = null;
      for (const c of latestConstellations) {
        if (!c.anyVisible) continue;
        let minDist = Infinity;
        for (const [aIdx, bIdx] of c.edges) {
          const a = c.stars[aIdx];
          const b = c.stars[bIdx];
          if (!a.visible || !b.visible) continue;
          const d = distToSegment(
            clientX,
            hitY,
            a.x,
            a.y + latestSkyShiftY,
            b.x,
            b.y + latestSkyShiftY
          );
          if (d < minDist) minDist = d;
        }
        for (const st of c.stars) {
          if (!st.visible) continue;
          const d = Math.hypot(clientX - st.x, hitY - (st.y + latestSkyShiftY));
          if (d < minDist) minDist = d;
        }
        if (minDist <= 38 && (!bestConst || minDist < bestConst.dist)) {
          bestConst = { id: c.id, dist: minDist };
        }
      }

      if (bestConst) {
        return { kind: "constellation", id: bestConst.id };
      }
      return null;
    };

    const ensureMilkyWayBackdrop = (
      basis: SkyBasis,
      cx: number,
      cy: number,
      sc: number,
      nv: boolean,
      heroBlend: number
    ) => {
      if (!mwCtx || width <= 0 || height <= 0) return;

      const quantHero = Math.round(heroBlend * 20) / 20;
      const moved =
        Math.abs(camRaDeg - lastMwRa) > 0.04 ||
        Math.abs(camDecDeg - lastMwDec) > 0.04 ||
        lastMwNv !== nv ||
        Math.abs(quantHero - lastMwHero) > 0.04;

      if (!mwDirty && !moved) return;

      const halfW = Math.max(1, Math.ceil(width * 0.5));
      const halfH = Math.max(1, Math.ceil(height * 0.5));
      if (mwCanvas.width !== halfW || mwCanvas.height !== halfH) {
        mwCanvas.width = halfW;
        mwCanvas.height = halfH;
      }

      mwCtx.fillStyle = nv ? "#080102" : "#02040a";
      mwCtx.fillRect(0, 0, halfW, halfH);

      const hCx = cx * 0.5;
      const hCy = cy * 0.5;
      const hSc = sc * 0.5;
      const lumScale = 1 + heroBlend * 0.55;

      for (const cloud of MILKY_WAY_CLOUDS) {
        const p = projectUnit(cloud.u, basis, hCx, hCy, hSc);
        if (!p.visible) continue;
        const rad = hSc * cloud.radiusFactor;
        if (
          p.x < -rad ||
          p.x > halfW + rad ||
          p.y < -rad ||
          p.y > halfH + rad
        ) {
          continue;
        }

        const g = mwCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
        const boost = cloud.coreBoost * lumScale;

        if (nv) {
          g.addColorStop(0, `rgba(116, 19, 22, ${0.062 * boost})`);
          g.addColorStop(0.55, `rgba(74, 10, 14, ${0.03 * boost})`);
          g.addColorStop(1, "rgba(0, 0, 0, 0)");
        } else {
          g.addColorStop(
            0,
            cloud.warmCore
              ? `rgba(82, 68, 128, ${0.072 * boost})`
              : `rgba(40, 74, 134, ${0.066 * boost})`
          );
          g.addColorStop(0.55, `rgba(26, 50, 98, ${0.032 * boost})`);
          g.addColorStop(1, "rgba(0, 0, 0, 0)");
        }

        mwCtx.fillStyle = g;
        mwCtx.beginPath();
        mwCtx.arc(p.x, p.y, rad, 0, Math.PI * 2);
        mwCtx.fill();
      }

      // Coalsack Dark Nebula silhouette beside Acrux & Mimosa
      const coal = projectUnit(COALSACK_UNIT, basis, hCx, hCy, hSc);
      if (coal.visible) {
        const cr = COALSACK_RADIUS_RAD * hSc;
        if (coal.x > -cr && coal.x < halfW + cr && coal.y > -cr && coal.y < halfH + cr) {
          const cg = mwCtx.createRadialGradient(coal.x, coal.y, 0, coal.x, coal.y, cr);
          cg.addColorStop(0, nv ? "rgba(8, 1, 2, 0.62)" : "rgba(2, 4, 10, 0.65)");
          cg.addColorStop(1, "rgba(0, 0, 0, 0)");
          mwCtx.fillStyle = cg;
          mwCtx.beginPath();
          mwCtx.arc(coal.x, coal.y, cr, 0, Math.PI * 2);
          mwCtx.fill();
        }
      }

      mwDirty = false;
      lastMwRa = camRaDeg;
      lastMwDec = camDecDeg;
      lastMwNv = nv;
      lastMwHero = quantHero;
    };

    const drawFrame = (now: number, dt: number) => {
      if (width <= 0 || height <= 0) return;

      const nv = nightVisionRef.current;
      const isHero = heroActiveRef.current;
      const showLines = showLinesRef.current;
      const showLabels = showLabelsRef.current;
      const selected = selectedTargetRef.current;

      // Update camera inertia or smooth slewing
      if (slewTarget) {
        const dRa = ((slewTarget.raDeg - camRaDeg + 540) % 360) - 180;
        const dDec = slewTarget.decDeg - camDecDeg;
        if (prefersReducedMotion || (Math.abs(dRa) < 0.03 && Math.abs(dDec) < 0.03)) {
          camRaDeg = ((slewTarget.raDeg % 360) + 360) % 360;
          camDecDeg = slewTarget.decDeg;
          slewTarget = null;
        } else {
          const ease = 1 - Math.exp(-0.11 * Math.max(dt, 0.5));
          camRaDeg = (((camRaDeg + dRa * ease) % 360) + 360) % 360;
          camDecDeg = Math.max(-80, Math.min(80, camDecDeg + dDec * ease));
        }
        syncPannedFlag();
      } else if (!prefersReducedMotion && (Math.abs(velRaDeg) > 0.002 || Math.abs(velDecDeg) > 0.002)) {
        camRaDeg = (((camRaDeg + velRaDeg * dt) % 360) + 360) % 360;
        camDecDeg = Math.max(-80, Math.min(80, camDecDeg + velDecDeg * dt));
        const damping = Math.pow(0.91, dt);
        velRaDeg *= damping;
        velDecDeg *= damping;
        if (Math.abs(velRaDeg) < 0.002) velRaDeg = 0;
        if (Math.abs(velDecDeg) < 0.002) velDecDeg = 0;
        syncPannedFlag();
      }

      const heroBlend = isHero ? Math.max(0, 1 - scrollY / Math.max(height * 0.78, 420)) : 0;
      const skyShiftY = -Math.min(scrollY * 0.045, 70);
      const cx = width * 0.5;
      const cy = getCenterY(height, isHero);
      skyScale = computeScale(width, height, isHero);

      const basis = makeSkyBasis(camRaDeg, camDecDeg);
      latestSkyShiftY = skyShiftY;

      // 1. Deep cosmos & Galactic Milky Way band
      ensureMilkyWayBackdrop(basis, cx, cy, skyScale, nv, heroBlend);
      ctx.fillStyle = nv ? "#080102" : "#02040a";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(mwCanvas, 0, skyShiftY, width, height);

      // 2. Subtle pointer illumination halo
      if (pointer.active) {
        const haloRadius = 210 + heroBlend * 40;
        const halo = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          haloRadius
        );
        halo.addColorStop(
          0,
          nv
            ? `rgba(255, 65, 54, ${0.055 + heroBlend * 0.03})`
            : `rgba(110, 195, 255, ${0.052 + heroBlend * 0.028})`
        );
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.fillRect(
          pointer.x - haloRadius,
          pointer.y - haloRadius,
          haloRadius * 2,
          haloRadius * 2
        );
      }

      // 3. Click observatory ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 5.0 * dt;
        r.alpha *= Math.pow(0.958, dt);
        if (r.radius >= r.maxRadius || r.alpha < 0.01) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = nv
          ? `rgba(255, 92, 82, ${r.alpha * 0.42})`
          : `rgba(130, 206, 255, ${r.alpha * 0.38})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        if (r.radius > 28) {
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius * 0.68, 0, Math.PI * 2);
          ctx.strokeStyle = nv
            ? `rgba(255, 92, 82, ${r.alpha * 0.2})`
            : `rgba(130, 206, 255, ${r.alpha * 0.18})`;
          ctx.lineWidth = 0.75;
          ctx.stroke();
        }
      }

      // 4. Project Deep-Sky Objects
      const margin = 90;
      const projectedDsos: ProjectedDsoPoint[] = [];
      for (const d of PRECOMPUTED_DSOS) {
        const p = projectUnit(d.u, basis, cx, cy, skyScale);
        if (!p.visible) continue;
        const onScreen =
          p.x >= -margin && p.x <= width + margin && p.y + skyShiftY >= -margin && p.y + skyShiftY <= height + margin;
        if (!onScreen) continue;
        const radiusPx = Math.max(10, d.angularRadiusRad * skyScale * 1.9);
        projectedDsos.push({
          id: d.id,
          name: d.name,
          designation: d.designation,
          isDark: d.isDark,
          x: p.x,
          y: p.y,
          radiusPx,
          color: d.color,
          baseAlpha: d.baseAlpha,
          visible: true,
        });
      }
      latestDsos = projectedDsos;

      // Render luminous Bortle-1 Deep-Sky glows
      for (const d of projectedDsos) {
        if (d.isDark) continue;
        const dy = d.y + skyShiftY;
        const rgb = nv ? NIGHT_CONST_RGB : d.color;
        const isSelDso = selected?.kind === "dso" && selected.id === d.id;
        const glowAlpha = d.baseAlpha * (1 + heroBlend * 0.55) + (isSelDso ? 0.14 : 0);
        const g = ctx.createRadialGradient(d.x, dy, 0, d.x, dy, d.radiusPx);
        g.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${glowAlpha})`);
        g.addColorStop(0.55, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${glowAlpha * 0.35})`);
        g.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(d.x, dy, d.radiusPx, 0, Math.PI * 2);
        ctx.fill();

        // Subtle astronomical DSO marker ring in hero mode
        if (heroBlend > 0.2 && (d.id === "omega-centauri" || d.id === "carina-nebula" || d.id === "lagoon-nebula" || d.id === "lmc" || d.id === "orion-nebula" || isSelDso)) {
          ctx.save();
          ctx.setLineDash([2, 3]);
          ctx.strokeStyle = nv
            ? `rgba(255, 114, 100, ${(isSelDso ? 0.65 : 0.18) * heroBlend})`
            : `rgba(148, 206, 255, ${(isSelDso ? 0.65 : 0.16) * heroBlend})`;
          ctx.lineWidth = isSelDso ? 1 : 0.7;
          ctx.beginPath();
          ctx.arc(d.x, dy, Math.max(10, Math.min(28, d.radiusPx * 0.65)), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // 5. Real projected Milky Way & isotropic faint background stars
      const hoverBoostRadius = 185;
      for (const s of BACKGROUND_SKY_STARS) {
        const p = projectUnit(s.u, basis, cx, cy, skyScale);
        if (!p.visible) continue;
        const sx = p.x;
        const sy = p.y + skyShiftY;
        if (sx < -12 || sx > width + 12 || sy < -12 || sy > height + 12) continue;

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
        const alpha = Math.min(
          1,
          s.baseAlpha * (1 + heroBlend * 0.12) * twinkle + prox * 0.34 + rippleBoost * 0.62
        );
        const radius = s.radius * (1 + prox * 0.28 + rippleBoost * 0.5);
        const rgb = nv ? NIGHT_STAR_RGB : s.color;

        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
        ctx.fill();

        if (rippleBoost > 0.35 && radius > 1.15) {
          drawDiffractionSpike(ctx, sx, sy, radius * 3.6, rgb, rippleBoost * 0.45);
        }
      }

      // 6. Project all 26 Constellations + 15 standalone bright catalog landmarks
      const projectedStandalone: ProjectedStarPoint[] = [];
      for (const st of PRECOMPUTED_STANDALONE_STARS) {
        const p = projectUnit(st.u, basis, cx, cy, skyScale);
        if (!p.visible) continue;
        if (
          p.x < -30 ||
          p.x > width + 30 ||
          p.y + skyShiftY < -30 ||
          p.y + skyShiftY > height + 30
        ) {
          continue;
        }
        projectedStandalone.push({
          id: st.star.id,
          name: st.star.name,
          bayer: st.star.bayer,
          constellationId: "",
          x: p.x,
          y: p.y,
          mag: st.star.mag,
          magRadius: Math.max(1.25, 3.0 - st.star.mag * 0.42),
          color: st.color,
          twinklePhase: st.twinklePhase,
          twinkleSpeed: st.twinkleSpeed,
          visible: true,
        });
      }
      latestStandaloneStars = projectedStandalone;

      const projectedConstellations: ProjectedConstellationFrame[] = [];
      for (const fig of PRECOMPUTED_CONSTELLATIONS) {
        // When off the hero (subpages), keep the classic 10 Southern Milky Way constellations for calm consistency
        if (!isHero && !fig.southernMilkyWay) continue;

        let anyVisible = false;
        const stars: ProjectedStarPoint[] = [];
        for (const st of fig.stars) {
          const p = projectUnit(st.u, basis, cx, cy, skyScale);
          const onScreen =
            p.visible &&
            p.x >= -80 &&
            p.x <= width + 80 &&
            p.y + skyShiftY >= -80 &&
            p.y + skyShiftY <= height + 80;
          if (onScreen) anyVisible = true;
          const magRadius = Math.max(1.3, 3.05 - st.star.mag * 0.42);
          stars.push({
            id: st.star.id,
            name: st.star.name,
            bayer: st.star.bayer,
            constellationId: fig.id,
            x: p.x,
            y: p.y,
            mag: st.star.mag,
            magRadius,
            color: st.color,
            twinklePhase: st.twinklePhase,
            twinkleSpeed: st.twinkleSpeed,
            visible: p.visible,
          });
        }

        const lp = projectUnit(fig.labelU, basis, cx, cy, skyScale);
        projectedConstellations.push({
          id: fig.id,
          name: fig.name,
          southernMilkyWay: fig.southernMilkyWay,
          labelX: lp.x,
          labelY: lp.y,
          labelVisible: lp.visible,
          stars,
          edges: fig.edges,
          anyVisible,
        });
      }
      latestConstellations = projectedConstellations;

      // Determine precise hovered target in hero mode
      const hoveredHit =
        isHero && heroBlend > 0.15 && pointer.active ? hitTestScreen(pointer.x, pointer.y) : null;

      // Publish live 60fps J2000 cursor telemetry to SkyBridge (throttled ~30fps, zero React re-renders)
      if (isHero && now - lastTelemetryPublishedAt > 30) {
        lastTelemetryPublishedAt = now;
        if (pointer.active) {
          const coords = unprojectScreen(
            pointer.x,
            pointer.y - skyShiftY,
            basis,
            cx,
            cy,
            skyScale
          );
          skyBridge.publishTelemetry({
            raDeg: coords.raDeg,
            decDeg: coords.decDeg,
            active: true,
            hoverClickable: hoveredHit !== null,
          });
        } else {
          skyBridge.publishTelemetry({
            raDeg: camRaDeg,
            decDeg: camDecDeg,
            active: false,
            hoverClickable: false,
          });
        }
      }

      // Resolve selected constellation (either direct constellation selection or parent of selected star)
      let selectedConstellationId: string | null = null;
      if (selected?.kind === "constellation") {
        selectedConstellationId = selected.id;
      } else if (selected?.kind === "star") {
        const starOwner = projectedConstellations.find((c) =>
          c.stars.some((s) => s.id === selected.id)
        );
        selectedConstellationId = starOwner?.id ?? null;
      }

      let hoveredConstellationId: string | null = null;
      if (hoveredHit?.kind === "constellation") {
        hoveredConstellationId = hoveredHit.id;
      } else if (hoveredHit?.kind === "star") {
        const starOwner = projectedConstellations.find((c) =>
          c.stars.some((s) => s.id === hoveredHit.id)
        );
        hoveredConstellationId = starOwner?.id ?? null;
      }

      // 7. Render all visible constellations with star-gap trimmed lines & smooth hover crossfade
      for (const c of projectedConstellations) {
        if (!c.anyVisible) continue;

        let minDistToPointer = Infinity;
        if (pointer.active) {
          for (const st of c.stars) {
            if (!st.visible) continue;
            const d = Math.hypot(pointer.x - st.x, pointer.y - (st.y + skyShiftY));
            if (d < minDistToPointer) minDistToPointer = d;
          }
        }

        const proxHover =
          pointer.active && minDistToPointer < 175
            ? Math.max(0, 1 - minDistToPointer / 175)
            : 0;
        const isDirectlyHovered = hoveredConstellationId === c.id;
        const isSelectedConst = selectedConstellationId === c.id && heroBlend > 0.1;

        const targetFocus = isSelectedConst
          ? 1
          : isDirectlyHovered
            ? Math.max(0.78, proxHover)
            : proxHover;

        const prevGlow = hoverLerpById.get(c.id) ?? 0;
        const focus = prefersReducedMotion
          ? targetFocus
          : prevGlow + (targetFocus - prevGlow) * Math.min(1, 0.18 * Math.max(dt, 0.5));
        hoverLerpById.set(c.id, focus);

        // Star-gap trimmed asterism stick-figure lines
        const restingHeroAlpha = showLines ? 0.22 * heroBlend : 0;
        const restingAmbientAlpha = 0.055 * (1 - heroBlend);
        const lineAlpha = Math.min(
          0.84,
          restingHeroAlpha + restingAmbientAlpha + focus * (0.58 + heroBlend * 0.14)
        );

        if (lineAlpha > 0.015) {
          ctx.save();
          ctx.strokeStyle = nv
            ? `rgba(255, 102, 92, ${lineAlpha})`
            : isSelectedConst
              ? `rgba(128, 208, 255, ${lineAlpha})`
              : `rgba(148, 210, 255, ${lineAlpha})`;
          ctx.lineWidth = (isHero ? 0.85 : 0.75) + focus * 0.55;
          // Solid crisp atlas lines in hero mode or when focused; dashed gently in ambient mode
          ctx.setLineDash(heroBlend > 0.35 || focus > 0.22 ? [] : [3, 4]);
          ctx.beginPath();
          for (const [aIdx, bIdx] of c.edges) {
            const a = c.stars[aIdx];
            const b = c.stars[bIdx];
            if (!a.visible || !b.visible) continue;
            const ax = a.x;
            const ay = a.y + skyShiftY;
            const bx = b.x;
            const by = b.y + skyShiftY;
            const dx = bx - ax;
            const dy = by - ay;
            const len = Math.hypot(dx, dy);
            const gapA = a.magRadius + 4.5;
            const gapB = b.magRadius + 4.5;
            if (len > gapA + gapB + 3) {
              const ux = dx / len;
              const uy = dy / len;
              ctx.moveTo(ax + ux * gapA, ay + uy * gapA);
              ctx.lineTo(bx - ux * gapB, by - uy * gapB);
            }
          }
          ctx.stroke();
          ctx.restore();
        }

        // Catalog stars (true J2000 positions, physical blackbody colors & magnitudes)
        for (const st of c.stars) {
          if (!st.visible) continue;
          const sx = st.x;
          const sy = st.y + skyShiftY;
          if (sx < -24 || sx > width + 24 || sy < -24 || sy > height + 24) continue;

          const twinkle = prefersReducedMotion
            ? 0.92
            : 0.84 + 0.16 * Math.sin(now * st.twinkleSpeed + st.twinklePhase);

          const isSelectedStar = selected?.kind === "star" && selected.id === st.id && heroBlend > 0.1;
          const isHoveredStar = hoveredHit?.kind === "star" && hoveredHit.id === st.id;
          const starBoost = isSelectedStar ? 1 : isHoveredStar ? 0.85 : focus;

          const r = st.magRadius * (1 + starBoost * 0.28 + heroBlend * 0.08);
          const rgb = nv ? NIGHT_CONST_RGB : st.color;

          if (st.mag < 2.0 || starBoost > 0.2) {
            const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 5.0);
            glow.addColorStop(
              0,
              `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.28 + starBoost * 0.28 + heroBlend * 0.06) * twinkle})`
            );
            glow.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(sx, sy, r * 5.0, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.72 + starBoost * 0.28) * twinkle})`;
          ctx.fill();

          if (st.mag < 1.35 || starBoost > 0.35) {
            drawDiffractionSpike(
              ctx,
              sx,
              sy,
              r * (3.3 + starBoost * 2.2),
              rgb,
              (0.26 + starBoost * 0.45) * twinkle
            );
          }
        }

        // Reveal official IAU constellation name (when atlas labels enabled, hovered, or selected)
        const labelBaseAlpha = showLabels && heroBlend > 0.1 ? 0.52 * heroBlend : 0;
        const labelAlpha = Math.max(labelBaseAlpha, focus > 0.22 ? focus * 0.92 : 0);
        if (labelAlpha > 0.05 && c.labelVisible) {
          const lyRaw = c.labelY + skyShiftY;
          if (c.labelX >= -40 && c.labelX <= width + 40 && lyRaw >= 70 && lyRaw <= height - 24) {
            const lx = Math.max(68, Math.min(width - 68, c.labelX));
            const ly = Math.max(82, Math.min(height - 28, lyRaw));
            ctx.save();
            ctx.font = `${isSelectedConst ? "600" : "500"} 10px "JetBrains Mono", ui-monospace, monospace`;
            ctx.textAlign = "center";
            ctx.fillStyle = nv
              ? `rgba(255, 138, 126, ${labelAlpha})`
              : isSelectedConst
                ? `rgba(148, 214, 255, ${labelAlpha})`
                : `rgba(186, 224, 255, ${labelAlpha})`;
            ctx.fillText(c.name, lx, ly);
            ctx.restore();
          }
        }
      }

      // Render standalone bright catalog stars (Achernar, Fomalhaut, Polaris Australis, Capella, etc.)
      for (const st of projectedStandalone) {
        const sx = st.x;
        const sy = st.y + skyShiftY;
        const twinkle = prefersReducedMotion
          ? 0.92
          : 0.84 + 0.16 * Math.sin(now * st.twinkleSpeed + st.twinklePhase);
        const isSelectedStar = selected?.kind === "star" && selected.id === st.id && heroBlend > 0.1;
        const isHoveredStar = hoveredHit?.kind === "star" && hoveredHit.id === st.id;
        const starBoost = isSelectedStar ? 1 : isHoveredStar ? 0.85 : 0;
        const r = st.magRadius * (1 + starBoost * 0.28 + heroBlend * 0.08);
        const rgb = nv ? NIGHT_CONST_RGB : st.color;

        if (st.mag < 2.2 || starBoost > 0.2) {
          const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 4.8);
          glow.addColorStop(
            0,
            `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.26 + starBoost * 0.28 + heroBlend * 0.06) * twinkle})`
          );
          glow.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 4.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(0.72 + starBoost * 0.28) * twinkle})`;
        ctx.fill();

        if (st.mag < 1.35 || starBoost > 0.35) {
          drawDiffractionSpike(
            ctx,
            sx,
            sy,
            r * (3.2 + starBoost * 2.1),
            rgb,
            (0.24 + starBoost * 0.45) * twinkle
          );
        }
      }

      // 8. Precision Observatory Reticles & Canvas Callouts (Hero Mode)
      if (isHero && heroBlend > 0.15) {
        const reticleRgb: RGB = nv ? [255, 96, 86] : [116, 197, 255];
        const slowSpin = prefersReducedMotion ? 0 : now * 0.00022;

        const renderTargetIndicator = (target: SkyInspectionTarget, locked: boolean) => {
          if (target.kind === "star") {
            let st: ProjectedStarPoint | undefined = projectedStandalone.find(
              (s) => s.id === target.id && s.visible
            );
            if (!st) {
              for (const c of projectedConstellations) {
                const found = c.stars.find((s) => s.id === target.id && s.visible);
                if (found) {
                  st = found;
                  break;
                }
              }
            }
            if (!st) return;
            const sy = st.y + skyShiftY;
            if (st.x < -30 || st.x > width + 30 || sy < -30 || sy > height + 30) return;
            const rad = Math.max(12, st.magRadius * 3.8);
            drawObservatoryReticle(
              ctx,
              st.x,
              sy,
              rad,
              reticleRgb,
              (locked ? 0.88 : 0.62) * heroBlend,
              locked ? slowSpin : 0,
              locked
            );
            drawCanvasCallout(
              ctx,
              st.x,
              sy,
              rad + (locked ? 6 : 2),
              st.name,
              `${st.bayer} · Mag ${st.mag.toFixed(1)}`,
              nv,
              (locked ? 0.96 : 0.86) * heroBlend,
              width,
              height
            );
            return;
          } else if (target.kind === "dso") {
            const dso = projectedDsos.find((d) => d.id === target.id && d.visible);
            if (!dso) return;
            const dy = dso.y + skyShiftY;
            if (dso.x < -40 || dso.x > width + 40 || dy < -40 || dy > height + 40) return;
            const rad = Math.max(15, Math.min(34, dso.radiusPx * 0.78));
            drawObservatoryReticle(
              ctx,
              dso.x,
              dy,
              rad,
              reticleRgb,
              (locked ? 0.88 : 0.62) * heroBlend,
              locked ? slowSpin : 0,
              locked
            );
            drawCanvasCallout(
              ctx,
              dso.x,
              dy,
              rad + (locked ? 6 : 2),
              dso.name,
              dso.designation,
              nv,
              (locked ? 0.96 : 0.86) * heroBlend,
              width,
              height
            );
          }
        };

        // Render hovered indicator (unless identical to locked selection)
        if (
          hoveredHit &&
          hoveredHit.kind !== "constellation" &&
          (!selected || selected.kind !== hoveredHit.kind || selected.id !== hoveredHit.id)
        ) {
          renderTargetIndicator(hoveredHit, false);
        }

        // Render locked selection indicator
        if (selected && selected.kind !== "constellation") {
          renderTargetIndicator(selected, true);
        }
      }

      // 9. Sporadic meteors on a random timer
      if (!prefersReducedMotion) {
        if (now > nextMeteorAt) {
          nextMeteorAt = now + 7000 + Math.random() * 9000;
          spawnRandomMeteor();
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
          const fade = Math.sin((m.life / m.maxLife) * Math.PI) * m.brightness;
          const speed = Math.hypot(m.vx, m.vy) || 14;
          const tailX = m.x - (m.vx / speed) * m.length;
          const tailY = m.y - (m.vy / speed) * m.length;
          const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
          grad.addColorStop(
            0,
            nv ? `rgba(255, 168, 152, ${fade})` : `rgba(240, 248, 255, ${fade})`
          );
          grad.addColorStop(
            0.35,
            nv ? `rgba(255, 96, 86, ${fade * 0.55})` : `rgba(116, 197, 255, ${fade * 0.55})`
          );
          grad.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();

          // Bright meteor head glint
          ctx.beginPath();
          ctx.arc(m.x, m.y, 1.5, 0, Math.PI * 2);
          ctx.fillStyle = nv
            ? `rgba(255, 220, 214, ${fade})`
            : `rgba(255, 255, 255, ${fade})`;
          ctx.fill();
        }
      }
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
      mwDirty = true;
      if (prefersReducedMotion) drawFrame(performance.now(), 0);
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
      mwDirty = true;
      if (prefersReducedMotion) {
        drawFrame(performance.now(), 0);
      }
    };

    const canvasHandlers: SkyCanvasHandlers = {
      panByPixels(dx, dy) {
        slewTarget = null;
        velRaDeg = 0;
        velDecDeg = 0;
        const cosDec = Math.max(0.22, Math.cos(camDecDeg * DEG2RAD));
        const dRa = (dx / (2 * Math.max(skyScale, 120)) / cosDec) * RAD2DEG;
        const dDec = (dy / (2 * Math.max(skyScale, 120))) * RAD2DEG;
        camRaDeg = (((camRaDeg + dRa) % 360) + 360) % 360;
        camDecDeg = Math.max(-80, Math.min(80, camDecDeg + dDec));
        syncPannedFlag();
        if (prefersReducedMotion) drawFrame(performance.now(), 0);
      },
      endPan(vxPxPerFrame, vyPxPerFrame) {
        if (prefersReducedMotion) return;
        const cosDec = Math.max(0.22, Math.cos(camDecDeg * DEG2RAD));
        const rawRa = (vxPxPerFrame / (2 * Math.max(skyScale, 120)) / cosDec) * RAD2DEG;
        const rawDec = (vyPxPerFrame / (2 * Math.max(skyScale, 120))) * RAD2DEG;
        velRaDeg = Math.max(-4.5, Math.min(4.5, rawRa));
        velDecDeg = Math.max(-2.6, Math.min(2.6, rawDec));
      },
      inspectAtPoint(clientX, clientY) {
        if (!prefersReducedMotion) {
          ripples.push({
            x: clientX,
            y: clientY,
            radius: 6,
            maxRadius: 230,
            alpha: 0.52,
          });
        }
        const hit = hitTestScreen(clientX, clientY);
        if (prefersReducedMotion) {
          // Ensure updated selection reticle draws immediately
          requestAnimationFrame(() => drawFrame(performance.now(), 0));
        }
        return hit;
      },
      slewTo(raDeg, decDeg) {
        velRaDeg = 0;
        velDecDeg = 0;
        slewTarget = {
          raDeg: ((raDeg % 360) + 360) % 360,
          decDeg: Math.max(-80, Math.min(80, decDeg)),
        };
        if (prefersReducedMotion) {
          drawFrame(performance.now(), 0);
        }
      },
      resetCamera() {
        velRaDeg = 0;
        velDecDeg = 0;
        slewTarget = {
          raDeg: DEFAULT_SKY_CENTER_RA_DEG,
          decDeg: DEFAULT_SKY_CENTER_DEC_DEG,
        };
        if (prefersReducedMotion) {
          drawFrame(performance.now(), 0);
        }
      },
      nudgeCamera(dRaDeg, dDecDeg) {
        velRaDeg = 0;
        velDecDeg = 0;
        const baseRa = slewTarget ? slewTarget.raDeg : camRaDeg;
        const baseDec = slewTarget ? slewTarget.decDeg : camDecDeg;
        slewTarget = {
          raDeg: (((baseRa + dRaDeg) % 360) + 360) % 360,
          decDeg: Math.max(-80, Math.min(80, baseDec + dDecDeg)),
        };
        if (prefersReducedMotion) {
          drawFrame(performance.now(), 0);
        }
      },
    };

    skyBridge.registerCanvas(canvasHandlers);

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      if (prefersReducedMotion && heroActiveRef.current) {
        drawFrame(performance.now(), 0);
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
      if (heroActiveRef.current) {
        skyBridge.publishTelemetry({
          raDeg: camRaDeg,
          decDeg: camDecDeg,
          active: false,
          hoverClickable: false,
        });
      }
      if (prefersReducedMotion && heroActiveRef.current) {
        drawFrame(performance.now(), 0);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      // On subpages (or once scrolled past the hero stage), keep the subtle observatory click ripple
      if (prefersReducedMotion || (heroActiveRef.current && scrollY < height * 0.85)) return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 8,
        maxRadius: 260,
        alpha: 0.42,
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
      skyBridge.unregisterCanvas(canvasHandlers);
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
  }, [skyBridge]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
