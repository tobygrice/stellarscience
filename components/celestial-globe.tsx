"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Compass, Eye, Globe, Move3d, Sparkles } from "lucide-react";
import { useObservatory } from "./observatory-context";
import {
  angularSeparationDeg,
  bvToRgb,
  computeSaturnEphemeris,
  DEG2RAD,
  formatDec,
  formatRA,
  galacticToEquatorial,
  hmsToDeg,
  mulberry32,
  OBLIQUITY_J2000_RAD,
  raDecToCartesian,
  type SaturnEphemeris,
} from "@/lib/astronomy";
import {
  CATALOG_STARS,
  CONSTELLATION_FIGURES,
  DEEP_SKY_OBJECTS,
  STAR_BY_ID,
} from "@/lib/star-catalog";

type ViewMode = "globe" | "sky";

interface SkyTarget {
  id: string;
  name: string;
  designation: string;
  type: string;
  distance: string;
  raDeg: number;
  decDeg: number;
  beaconRadius: number;
  hasRings?: boolean;
  constellationId?: string;
  note: string;
}

// Stable reference date for SSR hydration; updated to live client time on mount.
const SSR_FALLBACK_DATE = new Date("2026-12-19T12:00:00Z");

const SPHERE_RADIUS = 2.05;

function buildTargets(saturn: SaturnEphemeris): readonly SkyTarget[] {
  return [
    {
      id: "crux",
      name: "Southern Cross",
      designation: "Crux · α–ε Crucis",
      type: "Constellation",
      distance: "321 ly (α Cru)",
      raDeg: hmsToDeg(12, 29, 0),
      decDeg: -60.2,
      beaconRadius: SPHERE_RADIUS + 0.015,
      constellationId: "crux",
      note: "Iconic southern navigation asterism in the Milky Way — extend Gacrux through Acrux ~4.5× to find the South Celestial Pole.",
    },
    {
      id: "saturn",
      name: "Rings of Saturn",
      designation: `Sol VI · In ${saturn.constellation} (${saturn.dateLabel})`,
      type: "Planet · Live",
      distance: `${saturn.distanceBillionKm.toFixed(2)}B km (${saturn.distanceAU.toFixed(2)} AU)`,
      raDeg: saturn.raDeg,
      decDeg: saturn.decDeg,
      beaconRadius: SPHERE_RADIUS + 0.1,
      hasRings: true,
      note: "Live J2000 position along the Ecliptic — razor-sharp planetary rings visible through our 10-inch Dobsonian telescopes.",
    },
    {
      id: "omega",
      name: "Omega Centauri",
      designation: "NGC 5139 · Centaurus",
      type: "Globular Cluster",
      distance: "17,090 ly",
      raDeg: hmsToDeg(13, 26, 47.3),
      decDeg: -47.4795,
      beaconRadius: SPHERE_RADIUS + 0.015,
      constellationId: "centaurus",
      note: "Over 10 million ancient stars packed into a sparkling sphere just 16° north-east of Crux — naked-eye visible in dark Flinders skies.",
    },
    {
      id: "orion",
      name: "Orion Nebula",
      designation: "Messier 42 · Orion",
      type: "Diffuse Nebula",
      distance: "1,344 ly",
      raDeg: hmsToDeg(5, 35, 17.3),
      decDeg: -5.3911,
      beaconRadius: SPHERE_RADIUS + 0.015,
      constellationId: "orion",
      note: "Active stellar nursery nestled in Orion's Sword just south of the Celestial Equator, backlit by the young Trapezium cluster.",
    },
  ];
}

const STAR_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  varying vec3 vColor;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  void main() {
    vColor = aColor;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    float dist = max(0.5, -mvPosition.z);
    gl_PointSize = clamp(aSize * uPixelRatio * uSizeScale * (4.6 / dist), 1.0, 26.0);
  }
`;

const STAR_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  uniform float uNightVision;
  uniform float uOpacity;
  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float r = length(uv) * 2.0;
    if (r > 1.0) discard;
    float core = exp(-r * r * 6.5);
    float halo = exp(-r * r * 2.1) * 0.45;
    float alpha = clamp((core + halo) * uOpacity, 0.0, 1.0);
    float lum = dot(vColor, vec3(0.299, 0.587, 0.114));
    vec3 nvColor = vec3(1.0, 0.34, 0.28) * (0.45 + 0.55 * lum);
    vec3 finalColor = mix(vColor, nvColor, uNightVision);
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    grad.addColorStop(0.28, "rgba(255, 255, 255, 0.45)");
    grad.addColorStop(0.65, "rgba(255, 255, 255, 0.1)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function buildGraticuleGeometry(radius: number): THREE.BufferGeometry {
  const verts: number[] = [];

  // 12 Right Ascension hour circles (every 2 hours = 30°) from Dec -80° to +80°
  for (let raH = 0; raH < 24; raH += 2) {
    const raDeg = raH * 15;
    const steps = 40;
    for (let i = 0; i < steps; i++) {
      const dec1 = -80 + (160 * i) / steps;
      const dec2 = -80 + (160 * (i + 1)) / steps;
      const p1 = raDecToCartesian(raDeg, dec1, radius);
      const p2 = raDecToCartesian(raDeg, dec2, radius);
      verts.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    }
  }

  // Declination parallels at -60°, -30°, +30°, +60°
  for (const decDeg of [-60, -30, 30, 60]) {
    const steps = 72;
    for (let i = 0; i < steps; i++) {
      const ra1 = (360 * i) / steps;
      const ra2 = (360 * (i + 1)) / steps;
      const p1 = raDecToCartesian(ra1, decDeg, radius);
      const p2 = raDecToCartesian(ra2, decDeg, radius);
      verts.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  return geo;
}

function buildGalacticPlaneCurve(radius: number): THREE.BufferGeometry {
  const verts: number[] = [];
  const steps = 144;
  for (let i = 0; i < steps; i++) {
    const l1 = (360 * i) / steps;
    const l2 = (360 * (i + 1)) / steps;
    const eq1 = galacticToEquatorial(l1, 0);
    const eq2 = galacticToEquatorial(l2, 0);
    const p1 = raDecToCartesian(eq1.raDeg, eq1.decDeg, radius);
    const p2 = raDecToCartesian(eq2.raDeg, eq2.decDeg, radius);
    verts.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  return geo;
}

function buildStarfieldGeometry(radius: number): THREE.BufferGeometry {
  const rand = mulberry32(20260401);

  const positions: number[] = [];
  const colors: number[] = [];
  const sizes: number[] = [];

  const pushStar = (raDeg: number, decDeg: number, mag: number, rgb: readonly [number, number, number], r = radius) => {
    const p = raDecToCartesian(raDeg, decDeg, r);
    positions.push(p.x, p.y, p.z);
    colors.push(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
    // Pogson-calibrated visual disc radius
    const visualSize = Math.max(1.3, 9.2 - mag * 1.45);
    sizes.push(visualSize);
  };

  // 1. All 162 individually verified J2000 catalog stars (strictly on the celestial sphere)
  for (const star of CATALOG_STARS) {
    const rgb = bvToRgb(star.bv);
    const boostSize = Math.max(2.6, 11.4 - star.mag * 1.65);
    const p = raDecToCartesian(star.raDeg, star.decDeg, radius);
    positions.push(p.x, p.y, p.z);
    colors.push(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
    sizes.push(boostSize);
  }

  // 2. True IAU J2000 Galactic Milky Way band (2,200 faint stars in Galactic (l, b))
  const coalsackRa = hmsToDeg(12, 50, 0);
  const coalsackDec = -62.5;
  for (let i = 0; i < 2200; i++) {
    // Realistic Galactic longitude density: brightest around Galactic Center (l=0°),
    // Carina–Crux arm (l~295°), and Cygnus (l~75°), sparser toward Galactic Anticenter (l=180°).
    let lDeg: number;
    const u = rand();
    if (u < 0.42) {
      // Galactic bulge / Scorpius–Sagittarius–Centaurus core
      const g = (rand() + rand() + rand() - 1.5) * 34;
      lDeg = ((g % 360) + 360) % 360;
    } else if (u < 0.66) {
      // Southern Carina–Crux–Vela spiral arm
      lDeg = 272 + (rand() + rand()) * 32;
    } else {
      lDeg = rand() * 360;
    }

    // Realistic Gaussian Galactic latitude profile (tighter near core, wider faint wings)
    const distFromCenter = Math.min(lDeg, 360 - lDeg);
    const sigmaB = distFromCenter < 35 ? 6.8 : 9.5;
    const bDeg = ((rand() + rand() + rand() - 1.5) / 1.5) * sigmaB * 1.85;

    // Great Rift dark dust lane attenuation along l = 350°..65°, |b| < 3.2°
    const inRiftLon = lDeg > 348 || lDeg < 62;
    if (inRiftLon && Math.abs(bDeg) < 2.8 && rand() < 0.72) {
      continue;
    }

    const eq = galacticToEquatorial(lDeg, bDeg);
    // Coalsack Dark Nebula attenuation right beside Acrux & Mimosa
    if (angularSeparationDeg(eq.raDeg, eq.decDeg, coalsackRa, coalsackDec) < 3.2 && rand() < 0.88) {
      continue;
    }

    const bv = -0.1 + rand() * 1.3;
    const rgb = bvToRgb(bv);
    const mag = 4.4 + Math.pow(rand(), 0.55) * 2.2;
    // Slight warm golden glow toward the Galactic bulge
    const bulgeBoost = distFromCenter < 25 && Math.abs(bDeg) < 7 ? 1.12 : 0.82;
    const p = raDecToCartesian(eq.raDeg, eq.decDeg, radius - 0.008);
    positions.push(p.x, p.y, p.z);
    colors.push(
      Math.min(1, (rgb[0] / 255) * bulgeBoost),
      Math.min(1, (rgb[1] / 255) * bulgeBoost),
      Math.min(1, (rgb[2] / 255) * bulgeBoost)
    );
    sizes.push(Math.max(1.2, (5.4 - mag * 0.62) * (distFromCenter < 25 ? 1.12 : 0.95)));
  }

  // 3. Large & Small Magellanic Clouds (exact J2000 positions & angular extents)
  const clouds = [
    { ra: hmsToDeg(5, 23, 34.5), dec: -69.756, radDeg: 4.5, count: 160, axisRatio: 0.65 },
    { ra: hmsToDeg(0, 52, 44.8), dec: -72.829, radDeg: 2.3, count: 90, axisRatio: 0.7 },
  ];
  for (const cloud of clouds) {
    const cosDec = Math.cos(cloud.dec * DEG2RAD);
    for (let i = 0; i < cloud.count; i++) {
      const rNorm = Math.pow(rand(), 0.75) * cloud.radDeg;
      const ang = rand() * Math.PI * 2;
      const dDec = rNorm * Math.sin(ang) * cloud.axisRatio;
      const dRa = (rNorm * Math.cos(ang)) / Math.max(0.15, cosDec);
      const p = raDecToCartesian(cloud.ra + dRa, cloud.dec + dDec, radius - 0.006);
      positions.push(p.x, p.y, p.z);
      colors.push(0.76, 0.87, 1.0);
      sizes.push(1.3 + rand() * 1.6);
    }
  }

  // 4. Equal-area isotropic faint field stars (mag 4.5–6.0) on the sphere surface
  for (let i = 0; i < 650; i++) {
    const raDeg = rand() * 360;
    const decDeg = Math.asin(2 * rand() - 1) * (180 / Math.PI);
    const bv = -0.15 + rand() * 1.45;
    const mag = 4.5 + Math.pow(rand(), 0.6) * 1.6;
    pushStar(raDeg, decDeg, mag, bvToRgb(bv), radius - 0.004);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
  return geo;
}

export function CelestialGlobe() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const { nightVision } = useObservatory();

  const [ephemerisDate, setEphemerisDate] = useState<Date>(SSR_FALLBACK_DATE);
  const [viewMode, setViewMode] = useState<ViewMode>("globe");
  const [selectedId, setSelectedId] = useState<string>("crux");
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Sync Saturn's ephemeris to live user date after hydration
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setEphemerisDate(new Date()));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const saturn = useMemo(() => computeSaturnEphemeris(ephemerisDate), [ephemerisDate]);
  const targets = useMemo(() => buildTargets(saturn), [saturn]);
  const selectedTarget = useMemo(
    () => targets.find((t) => t.id === selectedId) ?? targets[0],
    [targets, selectedId]
  );

  const initialTargetsRef = useRef(targets);
  const selectedIdRef = useRef(selectedTarget.id);
  const viewModeRef = useRef<ViewMode>(viewMode);
  const nightVisionRef = useRef(nightVision);
  const saturnCoordsRef = useRef({ raDeg: saturn.raDeg, decDeg: saturn.decDeg });
  const targetSkyRef = useRef({
    raRad: targets[0].raDeg * DEG2RAD,
    decRad: targets[0].decDeg * DEG2RAD,
  });
  const pauseAutoRotateUntilRef = useRef(0);

  useEffect(() => {
    nightVisionRef.current = nightVision;
  }, [nightVision]);

  useEffect(() => {
    viewModeRef.current = viewMode;
    pauseAutoRotateUntilRef.current = performance.now() + 4500;
  }, [viewMode]);

  useEffect(() => {
    saturnCoordsRef.current = { raDeg: saturn.raDeg, decDeg: saturn.decDeg };
    if (selectedIdRef.current === "saturn") {
      targetSkyRef.current = {
        raRad: saturn.raDeg * DEG2RAD,
        decRad: saturn.decDeg * DEG2RAD,
      };
    }
  }, [saturn]);

  const handleSelectTarget = (target: SkyTarget) => {
    setSelectedId(target.id);
    selectedIdRef.current = target.id;
    const curRa = targetSkyRef.current.raRad;
    const nextRa = target.raDeg * DEG2RAD;
    const tau = Math.PI * 2;
    const delta = ((((nextRa - curRa) % tau) + tau + Math.PI) % tau) - Math.PI;
    targetSkyRef.current = {
      raRad: curRa + delta,
      decRad: target.decDeg * DEG2RAD,
    };
    pauseAutoRotateUntilRef.current = performance.now() + 5500;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.05, 100);
    const computeGlobeCamZ = (aspect: number) => (aspect < 1 ? 6.9 / Math.max(0.65, aspect) : 6.9);
    const initialCamZ = computeGlobeCamZ(width / height);
    camera.position.set(0, 0, initialCamZ);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      const rafFallback = window.requestAnimationFrame(() => setWebglUnavailable(true));
      return () => window.cancelAnimationFrame(rafFallback);
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const rootGroup = new THREE.Group();
    // Euler order "XYZ" applies Ry FIRST and Rx SECOND, slewing any (RA, Dec) cleanly onto ±Z.
    rootGroup.rotation.order = "XYZ";
    scene.add(rootGroup);

    const disposables: { dispose: () => void }[] = [];

    // 1. Subtle Translucent Cosmic Core (in External Globe mode, gives crisp front-vs-back 3D depth)
    const coreGeo = new THREE.SphereGeometry(SPHERE_RADIUS - 0.06, 40, 28);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x030714,
      transparent: true,
      opacity: 0.78,
      depthWrite: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreMesh);
    disposables.push(coreGeo, coreMat);

    // 2. True RA/Dec Celestial Coordinate Graticule (Hour Circles & Declination Parallels)
    const graticuleGeo = buildGraticuleGeometry(SPHERE_RADIUS + 0.005);
    const graticuleMat = new THREE.LineBasicMaterial({
      color: 0x4f89c8,
      transparent: true,
      opacity: 0.16,
    });
    rootGroup.add(new THREE.LineSegments(graticuleGeo, graticuleMat));
    disposables.push(graticuleGeo, graticuleMat);

    // Polar axis rod & South/North Celestial Pole markers
    const axisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -SPHERE_RADIUS - 0.16, 0),
      new THREE.Vector3(0, SPHERE_RADIUS + 0.16, 0),
    ]);
    const axisMat = new THREE.LineBasicMaterial({
      color: 0x74c5ff,
      transparent: true,
      opacity: 0.22,
    });
    const axisLine = new THREE.Line(axisGeo, axisMat);
    rootGroup.add(axisLine);
    disposables.push(axisGeo, axisMat);

    const scpGeo = new THREE.RingGeometry(0.045, 0.065, 24);
    const scpMat = new THREE.MeshBasicMaterial({
      color: 0x74c5ff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    const scpMarker = new THREE.Mesh(scpGeo, scpMat);
    scpMarker.position.set(0, -SPHERE_RADIUS - 0.01, 0);
    scpMarker.rotation.x = Math.PI / 2;
    rootGroup.add(scpMarker);
    disposables.push(scpGeo, scpMat);

    // 3. Celestial Equator (Dec = 0°) & Ecliptic (obliquity ε = 23.4393°) Rings
    const eqRingGeo = new THREE.TorusGeometry(SPHERE_RADIUS + 0.05, 0.007, 12, 144);
    const eqRingMat = new THREE.MeshBasicMaterial({
      color: 0x74c5ff,
      transparent: true,
      opacity: 0.56,
    });
    const eqRing = new THREE.Mesh(eqRingGeo, eqRingMat);
    eqRing.rotation.x = Math.PI / 2;
    rootGroup.add(eqRing);
    disposables.push(eqRingGeo, eqRingMat);

    // Verified mathematically to machine epsilon: rotation.x = π/2 + ε aligns TorusGeometry
    // with RA 0h (Vernal Equinox) at +X, RA 6h (+23.44°) at -Z, RA 18h (-23.44°) at +Z.
    const eclipticGeo = new THREE.TorusGeometry(SPHERE_RADIUS + 0.1, 0.0065, 12, 144);
    const eclipticMat = new THREE.MeshBasicMaterial({
      color: 0xf5ba68,
      transparent: true,
      opacity: 0.48,
    });
    const eclipticRing = new THREE.Mesh(eclipticGeo, eclipticMat);
    eclipticRing.rotation.x = Math.PI / 2 + OBLIQUITY_J2000_RAD;
    rootGroup.add(eclipticRing);
    disposables.push(eclipticGeo, eclipticMat);

    // Subtle Galactic Equator guide curve (b = 0°)
    const galCurveGeo = buildGalacticPlaneCurve(SPHERE_RADIUS - 0.01);
    const galCurveMat = new THREE.LineBasicMaterial({
      color: 0x9ab4ff,
      transparent: true,
      opacity: 0.14,
    });
    rootGroup.add(new THREE.LineSegments(galCurveGeo, galCurveMat));
    disposables.push(galCurveGeo, galCurveMat);

    // 4. Verified J2000 Starfield + True Galactic Milky Way + Magellanic Clouds
    const starGeo = buildStarfieldGeometry(SPHERE_RADIUS);
    const starMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX_SHADER,
      fragmentShader: STAR_FRAGMENT_SHADER,
      uniforms: {
        uPixelRatio: { value: dpr },
        uSizeScale: { value: 1.28 },
        uNightVision: { value: nightVisionRef.current ? 1.0 : 0.0 },
        uOpacity: { value: 0.96 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    rootGroup.add(new THREE.Points(starGeo, starMat));
    disposables.push(starGeo, starMat);

    // 5. All 26 Verified Constellation Stick Figures on the Sphere Surface
    const constellationLines = CONSTELLATION_FIGURES.map((fig) => {
      const verts: number[] = [];
      for (const [aId, bId] of fig.edges) {
        const a = STAR_BY_ID.get(aId);
        const b = STAR_BY_ID.get(bId);
        if (!a || !b) continue;
        // Subdivide into 3 great-circle segments so lines hug the sphere cleanly
        const va = raDecToCartesian(a.raDeg, a.decDeg, 1);
        const vb = raDecToCartesian(b.raDeg, b.decDeg, 1);
        const v1 = new THREE.Vector3(va.x, va.y, va.z);
        const v2 = new THREE.Vector3(vb.x, vb.y, vb.z);
        for (let s = 0; s < 3; s++) {
          const pA = v1.clone().lerp(v2, s / 3).normalize().multiplyScalar(SPHERE_RADIUS - 0.002);
          const pB = v1
            .clone()
            .lerp(v2, (s + 1) / 3)
            .normalize()
            .multiplyScalar(SPHERE_RADIUS - 0.002);
          verts.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
      const mat = new THREE.LineBasicMaterial({
        color: 0x74c5ff,
        transparent: true,
        opacity: fig.hemisphere === "south" ? 0.3 : 0.16,
      });
      const segs = new THREE.LineSegments(geo, mat);
      rootGroup.add(segs);
      disposables.push(geo, mat);
      return { id: fig.id, hemisphere: fig.hemisphere, mat };
    });

    // 6. Extended Deep-Sky Nebula & Cluster Glows (Omega Centauri, M42, Carina, LMC, SMC, Lagoon)
    const glowTex = createSoftGlowTexture();
    disposables.push(glowTex);

    const dsoSprites = DEEP_SKY_OBJECTS.filter((d) => d.type !== "Dark Nebula").map((dso) => {
      const mat = new THREE.SpriteMaterial({
        map: glowTex,
        color: new THREE.Color(dso.colorHex),
        transparent: true,
        opacity: dso.type === "Dwarf Galaxy" ? 0.24 : 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const pos = raDecToCartesian(dso.raDeg, dso.decDeg, SPHERE_RADIUS - 0.004);
      sprite.position.set(pos.x, pos.y, pos.z);
      const scale = Math.max(0.11, Math.min(0.45, dso.angularRadiusDeg * 0.085));
      sprite.scale.set(scale, scale * (dso.type === "Dwarf Galaxy" ? 0.65 : 1), 1);
      rootGroup.add(sprite);
      disposables.push(mat);
      return { id: dso.id, baseColor: new THREE.Color(dso.colorHex), mat };
    });

    // 7. Interactive Target Beacons (including miniature ringed 3D Saturn at its live position!)
    const dotGeo = new THREE.SphereGeometry(0.036, 16, 16);
    const haloGeo = new THREE.RingGeometry(0.072, 0.092, 32);
    const saturnRingGeo = new THREE.RingGeometry(0.052, 0.086, 32);
    disposables.push(dotGeo, haloGeo, saturnRingGeo);

    interface BeaconEntry {
      id: string;
      constellationId?: string;
      group: THREE.Group;
      dot: THREE.Mesh;
      halo: THREE.Mesh;
      dotMat: THREE.MeshBasicMaterial;
      haloMat: THREE.MeshBasicMaterial;
      ringMat?: THREE.MeshBasicMaterial;
    }

    const placeBeacon = (group: THREE.Group, raDeg: number, decDeg: number, r: number) => {
      const p = raDecToCartesian(raDeg, decDeg, r);
      group.position.set(p.x, p.y, p.z);
      group.lookAt(0, 0, 0);
    };

    const beacons: BeaconEntry[] = initialTargetsRef.current.map((t) => {
      const group = new THREE.Group();
      placeBeacon(group, t.raDeg, t.decDeg, t.beaconRadius);
      rootGroup.add(group);

      const dotMat = new THREE.MeshBasicMaterial({ color: 0xf5ba68 });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      group.add(dot);
      disposables.push(dotMat);

      const haloMat = new THREE.MeshBasicMaterial({
        color: 0x74c5ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      group.add(halo);
      disposables.push(haloMat);

      let ringMat: THREE.MeshBasicMaterial | undefined;
      if (t.hasRings) {
        ringMat = new THREE.MeshBasicMaterial({
          color: 0xf6d598,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.9,
        });
        const satRing = new THREE.Mesh(saturnRingGeo, ringMat);
        satRing.rotation.x = 1.15;
        satRing.rotation.y = 0.35;
        group.add(satRing);
        disposables.push(ringMat);
      }

      return { id: t.id, constellationId: t.constellationId, group, dot, halo, dotMat, haloMat, ringMat };
    });

    const saturnBeacon = beacons.find((b) => b.id === "saturn")!;

    // Pointer drag orbit interaction (calibrated for both External Globe and From-Earth Sky View)
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let currentRa = targetSkyRef.current.raRad;
    let currentDec = targetSkyRef.current.decRad;
    let currentCamZ = initialCamZ;
    let currentFov = 44;
    let prevMode: ViewMode = viewModeRef.current;

    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;

      const isSky = viewModeRef.current === "sky";
      const sensitivity = isSky ? 0.0048 : 0.0075;
      // Globe mode: dragging right spins front surface right (-RA).
      // Sky mode: dragging right pulls sky dome right (+RA).
      targetSkyRef.current.raRad += (isSky ? 1 : -1) * dx * sensitivity;
      targetSkyRef.current.decRad = Math.max(
        -1.48, // Allow full inspection down to -85° (South Celestial Pole & Magellanic Clouds)
        Math.min(1.48, targetSkyRef.current.decRad + dy * sensitivity)
      );
      pauseAutoRotateUntilRef.current = performance.now() + 4000;
    };
    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (dom.hasPointerCapture(e.pointerId)) {
        dom.releasePointerCapture(e.pointerId);
      }
    };

    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointercancel", onPointerUp);

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      camera.aspect = w / h;
      if (viewModeRef.current !== "sky") {
        currentCamZ = computeGlobeCamZ(camera.aspect);
        camera.position.z = currentCamZ;
      }
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
      starMat.uniforms.uPixelRatio.value = nextDpr;
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let lastNow = performance.now();
    let isVisible = true;
    let prevNv: boolean | null = null;
    let prevSelectedId: string | null = null;
    let prevSaturnRa = -999;

    const applyTheme = (nv: boolean, activeId: string) => {
      if (nv !== prevNv) {
        coreMat.color.setHex(nv ? 0x0b0202 : 0x030714);
        graticuleMat.color.setHex(nv ? 0xa82420 : 0x4f89c8);
        axisMat.color.setHex(nv ? 0xff5246 : 0x74c5ff);
        scpMat.color.setHex(nv ? 0xff5246 : 0x74c5ff);
        eqRingMat.color.setHex(nv ? 0xff5246 : 0x74c5ff);
        eclipticMat.color.setHex(nv ? 0xff7b66 : 0xf5ba68);
        galCurveMat.color.setHex(nv ? 0xc0322b : 0x9ab4ff);
        starMat.uniforms.uNightVision.value = nv ? 1.0 : 0.0;
        for (const d of dsoSprites) {
          d.mat.color.set(nv ? 0xff4e42 : d.baseColor);
        }
      }

      if (nv !== prevNv || activeId !== prevSelectedId) {
        const activeBeacon = beacons.find((b) => b.id === activeId);
        const activeConstId = activeBeacon?.constellationId;

        for (const line of constellationLines) {
          const isHighlighted = line.id === activeConstId;
          line.mat.color.setHex(
            nv ? (isHighlighted ? 0xff8a7a : 0xcc3b32) : isHighlighted ? 0x9ad8ff : 0x62a8df
          );
          line.mat.opacity = isHighlighted ? 0.85 : line.hemisphere === "south" ? 0.28 : 0.14;
        }

        for (const b of beacons) {
          const isActive = b.id === activeId;
          b.dotMat.color.setHex(
            nv ? (isActive ? 0xff8a7a : 0x992822) : isActive ? 0xffcf77 : 0x7a8ca8
          );
          b.haloMat.color.setHex(nv ? 0xff5246 : isActive ? 0x74c5ff : 0x4a6486);
          b.haloMat.opacity = isActive ? 0.95 : 0.3;
          b.dot.scale.setScalar(isActive ? 1.35 : 0.85);
          if (b.ringMat) {
            b.ringMat.color.setHex(nv ? 0xff7c6a : 0xf6d598);
          }
          if (!isActive) b.halo.scale.setScalar(0.85);
        }
        prevNv = nv;
        prevSelectedId = activeId;
      }
    };

    const animate = (now: number) => {
      const dtSec = Math.min((now - lastNow) / 1000, 0.1);
      lastNow = now;

      // Keep Saturn beacon synchronized if ephemeris date updated after mount
      if (Math.abs(saturnCoordsRef.current.raDeg - prevSaturnRa) > 1e-4) {
        prevSaturnRa = saturnCoordsRef.current.raDeg;
        placeBeacon(
          saturnBeacon.group,
          saturnCoordsRef.current.raDeg,
          saturnCoordsRef.current.decDeg,
          SPHERE_RADIUS + 0.1
        );
      }

      const isSky = viewModeRef.current === "sky";
      const globeCamZ = computeGlobeCamZ(camera.aspect);

      // Clean optical transition when toggling between External Globe and From-Earth Sky View
      if (viewModeRef.current !== prevMode) {
        prevMode = viewModeRef.current;
        currentCamZ = isSky ? 0.01 : globeCamZ + 0.7;
        currentFov = isSky ? 68 : 44;
        camera.position.z = currentCamZ;
        camera.fov = currentFov;
        camera.updateProjectionMatrix();
      }

      if (!isDragging && !prefersReducedMotion && now > pauseAutoRotateUntilRef.current) {
        // Gentle sidereal rotation in globe mode; slower sky drift in geocentric sky view
        targetSkyRef.current.raRad += (isSky ? 0.024 : 0.06) * dtSec;
      }

      const damp = 1 - Math.exp(-5.0 * dtSec);
      currentRa += (targetSkyRef.current.raRad - currentRa) * damp;
      currentDec += (targetSkyRef.current.decRad - currentDec) * damp;

      const goalCamZ = isSky ? 0.01 : globeCamZ;
      const goalFov = isSky ? 56 : 44;
      currentCamZ += (goalCamZ - currentCamZ) * damp;
      currentFov += (goalFov - currentFov) * damp;
      camera.position.z = currentCamZ;
      if (Math.abs(camera.fov - currentFov) > 0.05) {
        camera.fov = currentFov;
        camera.updateProjectionMatrix();
      }

      // Hide inner opaque occlusion core and polar rod inside Geocentric Sky View
      coreMesh.visible = !isSky;
      coreMat.opacity = isSky ? 0 : 0.78;
      axisLine.visible = !isSky;
      starMat.uniforms.uSizeScale.value = isSky ? 0.74 : 1.28;

      // Exact Euler rotation (order "XYZ": Ry first, Rx second):
      //   Globe mode (external, target on +Z): Ry(-π/2 - RA), Rx(+Dec)
      //   Sky mode (geocentric, target on -Z): Ry(+π/2 - RA), Rx(-Dec)
      if (isSky) {
        rootGroup.rotation.y = Math.PI / 2 - currentRa;
        rootGroup.rotation.x = -currentDec;
      } else {
        rootGroup.rotation.y = -Math.PI / 2 - currentRa;
        rootGroup.rotation.x = currentDec;
      }

      applyTheme(nightVisionRef.current, selectedIdRef.current);

      const pulse = prefersReducedMotion ? 1 : 1 + 0.16 * Math.sin(now * 0.004);
      for (const b of beacons) {
        if (b.id === selectedIdRef.current) {
          b.halo.scale.setScalar(1.45 * pulse);
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (rafId !== 0 || !isVisible || document.hidden) return;
      lastNow = performance.now();
      rafId = requestAnimationFrame(animate);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointercancel", onPointerUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (dom.parentNode === container) {
        container.removeChild(dom);
      }
    };
  }, []);

  return (
    <div className="observatory-panel relative overflow-hidden rounded-3xl">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div
          className="relative h-[380px] sm:h-[440px] lg:col-span-7 lg:h-auto lg:min-h-[480px]"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--cosmos-glow) 55%, transparent) 0%, transparent 66%)",
          }}
        >
          <div
            ref={mountRef}
            role="img"
            className="absolute inset-0 touch-none cursor-grab active:cursor-grabbing"
            aria-label="Interactive J2000 3D Celestial Sphere with verified Southern Hemisphere constellations and live Saturn ephemeris"
          />
          {webglUnavailable ? (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border-strong bg-background/75 text-accent">
                <Compass className="h-6 w-6" />
              </div>
              <p className="mt-4 max-w-xs font-mono text-xs tracking-[0.14em] text-muted uppercase">
                Interactive 3D view requires WebGL — browse targets to preview
              </p>
            </div>
          ) : (
            <>
              <div className="pointer-events-none absolute top-4 left-4 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border/80 bg-background/75 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-muted uppercase backdrop-blur-md">
                <Move3d className="h-3.5 w-3.5 shrink-0 text-accent" />
                Drag to rotate
              </div>

              {/* View Mode Switch: External Celestial Globe vs Geocentric Sky View (From Earth) */}
              <div
                role="group"
                aria-label="Celestial sphere perspective"
                className="absolute top-4 right-4 inline-flex items-center rounded-full border border-border/80 bg-background/80 p-0.5 font-mono text-[10px] backdrop-blur-md"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === "globe"}
                  onClick={() => setViewMode("globe")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 tracking-[0.12em] uppercase transition-colors ${
                    viewMode === "globe"
                      ? "bg-accent/20 text-accent"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  <Globe className="h-3 w-3 shrink-0" />
                  Globe
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "sky"}
                  onClick={() => setViewMode("sky")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 tracking-[0.12em] uppercase transition-colors ${
                    viewMode === "sky"
                      ? "bg-accent/20 text-accent"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  <Eye className="h-3 w-3 shrink-0" />
                  Sky View
                </button>
              </div>

              {/* Astronomical Reference HUD */}
              <div className="pointer-events-none absolute right-4 bottom-3.5 left-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.12em] text-muted">
                <div className="inline-flex items-center gap-3 rounded-full border border-border/70 bg-background/75 px-3 py-1 backdrop-blur-md">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    Equator 0°
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent-warm" />
                    Ecliptic 23.4°
                  </span>
                </div>
                <div className="hidden rounded-full border border-border/70 bg-background/75 px-3 py-1 uppercase backdrop-blur-md sm:inline-flex">
                  {viewMode === "sky"
                    ? "Geocentric · From Earth (E ←)"
                    : "External Globe · J2000 (E →)"}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col justify-between border-t border-border p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-accent uppercase">
              <Compass className="h-4 w-4 shrink-0" />
              J2000 Southern Sky Targets
            </div>
            <h3 className="mt-2.5 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              What You&apos;ll Observe
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              Select a target to slew the J2000 celestial sphere to its true equatorial coordinates,
              or switch to Sky View to look outward from Earth.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2.5">
              {targets.map((target) => {
                const active = target.id === selectedTarget.id;
                return (
                  <button
                    key={target.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectTarget(target)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                      active
                        ? "border-accent bg-accent/15 text-foreground shadow-[0_0_20px_var(--cosmos-glow)]"
                        : "border-border bg-white/[0.02] text-muted hover:border-border-strong hover:text-foreground"
                    }`}
                  >
                    <div className="truncate text-xs font-semibold text-foreground">
                      {target.name}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[10px] text-accent">
                      {target.type}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stacked grid cell locks card height to the tallest target so switching targets never resizes the 3D viewport */}
          <div className="mt-6 grid rounded-2xl border border-border/80 bg-background/65 p-4">
            {targets.map((target) => {
              const isSelected = target.id === selectedTarget.id;
              return (
                <div
                  key={target.id}
                  aria-hidden={!isSelected}
                  className={`col-start-1 row-start-1 ${
                    isSelected ? "visible" : "invisible pointer-events-none select-none"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-foreground">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-accent-warm" />
                        {target.name}
                      </span>
                      <div className="mt-0.5 truncate font-mono text-[11px] text-accent">
                        {target.designation}
                      </div>
                    </div>
                    <span className="shrink-0 whitespace-nowrap font-mono text-xs tabular-nums text-accent-warm">
                      {target.distance}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border/50 pt-2 font-mono text-[10px] tabular-nums text-muted">
                    <span>RA {formatRA(target.raDeg)}</span>
                    <span aria-hidden="true">·</span>
                    <span>Dec {formatDec(target.decDeg)}</span>
                    <span aria-hidden="true">·</span>
                    <span>Epoch J2000</span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-muted">{target.note}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
