"use client";

import { useEffect, useRef } from "react";
import { useObservatory } from "./observatory-context";

type RGB = readonly [number, number, number];

interface FieldStar {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  driftX: number;
  driftY: number;
  radius: number;
  depth: number;
  twinklePhase: number;
  twinkleSpeed: number;
  color: RGB;
}

interface ConstellationStarDef {
  nx: number;
  ny: number;
  mag: number;
  color: RGB;
}

interface ConstellationDef {
  name: string;
  anchorX: number;
  anchorY: number;
  scale: number;
  stars: readonly ConstellationStarDef[];
  edges: readonly (readonly [number, number])[];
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

const SPECTRAL_PALETTE: readonly RGB[] = [
  [162, 202, 255],
  [196, 220, 255],
  [240, 245, 255],
  [255, 244, 224],
  [255, 218, 168],
  [255, 174, 128],
];

const CONSTELLATIONS: readonly ConstellationDef[] = [
  {
    name: "CRUX",
    anchorX: 0.14,
    anchorY: 0.24,
    scale: 135,
    stars: [
      { nx: 0.02, ny: -0.52, mag: 1.6, color: [255, 198, 152] }, // 0 gacrux
      { nx: -0.04, ny: 0.54, mag: 0.8, color: [176, 214, 255] }, // 1 acrux
      { nx: 0.42, ny: -0.06, mag: 1.3, color: [172, 210, 255] }, // 2 mimosa
      { nx: -0.38, ny: -0.1, mag: 2.8, color: [198, 222, 255] }, // 3 imai
      { nx: -0.18, ny: 0.18, mag: 3.6, color: [255, 214, 168] }, // 4 ginan
    ],
    edges: [
      [0, 1],
      [2, 3],
      [3, 4],
      [4, 1],
    ],
  },
  {
    name: "ORION",
    anchorX: 0.84,
    anchorY: 0.28,
    scale: 165,
    stars: [
      { nx: -0.34, ny: -0.46, mag: 0.5, color: [255, 156, 114] }, // 0 betelgeuse
      { nx: 0.3, ny: -0.4, mag: 1.6, color: [184, 216, 255] }, // 1 bellatrix
      { nx: -0.14, ny: 0.04, mag: 1.8, color: [170, 208, 255] }, // 2 alnitak
      { nx: 0.0, ny: 0.0, mag: 1.7, color: [176, 212, 255] }, // 3 alnilam
      { nx: 0.14, ny: -0.04, mag: 2.2, color: [190, 220, 255] }, // 4 mintaka
      { nx: -0.26, ny: 0.52, mag: 2.1, color: [190, 220, 255] }, // 5 saiph
      { nx: 0.34, ny: 0.48, mag: 0.1, color: [164, 204, 255] }, // 6 rigel
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 4],
      [2, 3],
      [3, 4],
      [2, 5],
      [4, 6],
      [5, 6],
    ],
  },
  {
    name: "SCORPIUS",
    anchorX: 0.8,
    anchorY: 0.76,
    scale: 180,
    stars: [
      { nx: -0.56, ny: -0.42, mag: 2.6, color: [180, 212, 255] }, // 0 acrab
      { nx: -0.5, ny: -0.24, mag: 2.3, color: [186, 216, 255] }, // 1 dschubba
      { nx: -0.54, ny: -0.04, mag: 2.9, color: [194, 220, 255] }, // 2 pi
      { nx: -0.24, ny: -0.14, mag: 1.0, color: [255, 146, 98] }, // 3 antares
      { nx: -0.02, ny: 0.14, mag: 2.3, color: [255, 210, 158] }, // 4 epsilon
      { nx: 0.16, ny: 0.44, mag: 3.4, color: [255, 220, 178] }, // 5 zeta
      { nx: 0.44, ny: 0.4, mag: 1.9, color: [255, 240, 206] }, // 6 sargas
      { nx: 0.52, ny: 0.14, mag: 2.4, color: [182, 214, 255] }, // 7 kappa
      { nx: 0.36, ny: 0.04, mag: 1.6, color: [172, 208, 255] }, // 8 shaula
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
      [7, 8],
    ],
  },
  {
    name: "CANIS MAJOR",
    anchorX: 0.18,
    anchorY: 0.76,
    scale: 145,
    stars: [
      { nx: 0.05, ny: -0.44, mag: -1.46, color: [216, 238, 255] }, // 0 sirius
      { nx: 0.42, ny: -0.34, mag: 2.0, color: [176, 212, 255] }, // 1 mirzam
      { nx: -0.22, ny: -0.48, mag: 4.1, color: [194, 222, 255] }, // 2 muliphein
      { nx: -0.06, ny: 0.1, mag: 1.8, color: [255, 242, 206] }, // 3 wezen
      { nx: 0.1, ny: 0.48, mag: 1.5, color: [174, 210, 255] }, // 4 adhara
      { nx: 0.44, ny: 0.5, mag: 3.0, color: [188, 218, 255] }, // 5 furud
      { nx: -0.42, ny: 0.3, mag: 2.4, color: [194, 222, 255] }, // 6 aludra
    ],
    edges: [
      [2, 0],
      [0, 1],
      [0, 3],
      [3, 4],
      [4, 5],
      [3, 6],
    ],
  },
];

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
    let cachedGrad: CanvasGradient | null = null;
    let cachedGradNv: boolean | null = null;
    let fieldStars: FieldStar[] = [];

    const pointer = { x: -9999, y: -9999, active: false };
    let scrollY = window.scrollY;
    const ripples: Ripple[] = [];
    const meteors: Meteor[] = [];
    let nextMeteorAt = performance.now() + 6000 + Math.random() * 7000;

    const createStars = (w: number, h: number) => {
      const count = Math.max(95, Math.min(200, Math.floor((w * h) / 8400)));
      fieldStars = Array.from({ length: count }, () => {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const depth = 0.25 + Math.random() * 0.75;
        return {
          baseX: x,
          baseY: y,
          x,
          y,
          vx: 0,
          vy: 0,
          driftX: (Math.random() - 0.5) * 0.13 * depth,
          driftY: (Math.random() - 0.5) * 0.1 * depth,
          radius: 0.65 + Math.pow(Math.random(), 2.2) * 1.85 * depth,
          depth,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.0008 + Math.random() * 0.0018,
          color: SPECTRAL_PALETTE[Math.floor(Math.random() * SPECTRAL_PALETTE.length)],
        };
      });
    };

    const getMilkyWayGradient = (nv: boolean) => {
      if (cachedGrad && cachedGradNv === nv) return cachedGrad;
      const g = ctx.createLinearGradient(0, height * 0.85, width, height * 0.1);
      if (nv) {
        g.addColorStop(0, "rgba(65, 8, 12, 0)");
        g.addColorStop(0.5, "rgba(90, 14, 18, 0.1)");
        g.addColorStop(1, "rgba(40, 5, 8, 0)");
      } else {
        g.addColorStop(0, "rgba(18, 36, 74, 0)");
        g.addColorStop(0.42, "rgba(28, 54, 104, 0.12)");
        g.addColorStop(0.58, "rgba(64, 42, 108, 0.08)");
        g.addColorStop(1, "rgba(12, 24, 52, 0)");
      }
      cachedGrad = g;
      cachedGradNv = nv;
      return g;
    };

    const resize = () => {
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (nextW <= 0 || nextH <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(nextW * dpr);
      canvas.height = Math.floor(nextH * dpr);
      canvas.style.width = `${nextW}px`;
      canvas.style.height = `${nextH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (fieldStars.length === 0 || Math.abs(nextW - width) > 220) {
        createStars(nextW, nextH);
      } else if (width > 0 && height > 0) {
        const sx = nextW / width;
        const sy = nextH / height;
        for (const s of fieldStars) {
          s.baseX *= sx;
          s.baseY *= sy;
          s.x *= sx;
          s.y *= sy;
        }
      }

      width = nextW;
      height = nextH;
      cachedGrad = null;
      if (prefersReducedMotion) drawFrame(performance.now(), 0);
    };

    const drawFrame = (now: number, dt: number) => {
      if (width <= 0 || height <= 0) return;
      const nv = nightVisionRef.current;

      ctx.fillStyle = nv ? "#080102" : "#02040a";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = getMilkyWayGradient(nv);
      ctx.fillRect(0, 0, width, height);

      if (pointer.active) {
        const halo = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 230);
        halo.addColorStop(0, nv ? "rgba(255, 65, 54, 0.075)" : "rgba(110, 195, 255, 0.07)");
        halo.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = halo;
        ctx.fillRect(pointer.x - 230, pointer.y - 230, 460, 460);
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 5.2 * dt;
        r.alpha *= Math.pow(0.96, dt);
        if (r.radius >= r.maxRadius || r.alpha < 0.01) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = nv
          ? `rgba(255, 92, 82, ${r.alpha * 0.4})`
          : `rgba(130, 206, 255, ${r.alpha * 0.35})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      const influenceRadius = 215;
      const connectRadius = 128;
      const damping = Math.pow(0.84, dt);
      const activeNodes: { x: number; y: number; prox: number }[] = [];

      for (const s of fieldStars) {
        if (!prefersReducedMotion && dt > 0) {
          s.baseX += s.driftX * dt;
          s.baseY += s.driftY * dt;
          if (s.baseX < -20) s.baseX = width + 20;
          else if (s.baseX > width + 20) s.baseX = -20;
          if (s.baseY < -20) s.baseY = height + 20;
          else if (s.baseY > height + 20) s.baseY = -20;
        }

        const parallaxOffset = (((scrollY * 0.12 * s.depth) % height) + height) % height;
        const targetX = s.baseX;
        const targetY = (((s.baseY - parallaxOffset) % height) + height) % height;

        if (prefersReducedMotion) {
          s.x = targetX;
          s.y = targetY;
        } else {
          if (pointer.active) {
            const dx = pointer.x - s.x;
            const dy = pointer.y - s.y;
            const dist = Math.hypot(dx, dy);
            if (dist < influenceRadius && dist > 1) {
              const norm = 1 - dist / influenceRadius;
              const force = (dist < 52 ? -0.35 : 0.22) * norm * dt;
              s.vx += (dx / dist) * force;
              s.vy += (dy / dist) * force;
            }
          }

          s.vx = (s.vx + (targetX - s.x) * 0.045 * dt) * damping;
          s.vy = (s.vy + (targetY - s.y) * 0.045 * dt) * damping;

          s.x = Math.abs(targetX - s.x) > width * 0.5 ? targetX : s.x + s.vx * dt;
          s.y = Math.abs(targetY - s.y) > height * 0.5 ? targetY : s.y + s.vy * dt;
        }

        let prox = 0;
        if (pointer.active) {
          const dist = Math.hypot(pointer.x - s.x, pointer.y - s.y);
          if (dist < influenceRadius) prox = 1 - dist / influenceRadius;
        }

        let rippleBoost = 0;
        for (const r of ripples) {
          const d = Math.abs(Math.hypot(r.x - s.x, r.y - s.y) - r.radius);
          if (d < 36) rippleBoost = Math.max(rippleBoost, (1 - d / 36) * r.alpha);
        }

        if (prox > 0.02) activeNodes.push({ x: s.x, y: s.y, prox });

        const twinkle = prefersReducedMotion
          ? 0.85
          : 0.65 + 0.35 * Math.sin(now * s.twinkleSpeed + s.twinklePhase);
        const alpha = Math.min(
          1,
          (0.3 + 0.55 * s.depth) * twinkle + prox * 0.55 + rippleBoost * 0.7
        );
        const radius = s.radius * (1 + prox * 0.75 + rippleBoost * 0.6);

        const rgb = nv ? NIGHT_STAR_RGB : s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
        ctx.fill();

        if (prox > 0.45 || rippleBoost > 0.25) {
          drawDiffractionSpike(ctx, s.x, s.y, radius * 4.4, rgb, Math.max(prox * 0.55, rippleBoost * 0.6));
        }
      }

      if (pointer.active && activeNodes.length > 0) {
        const lineRgb = nv ? "255, 86, 76" : "136, 206, 255";
        ctx.lineWidth = 0.75;

        for (let i = 0; i < activeNodes.length; i++) {
          const a = activeNodes[i];
          const dMouse = Math.hypot(pointer.x - a.x, pointer.y - a.y);
          if (dMouse < 135) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${lineRgb}, ${(1 - dMouse / 135) * 0.24})`;
            ctx.stroke();
          }

          for (let j = i + 1; j < activeNodes.length; j++) {
            const b = activeNodes[j];
            const dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < connectRadius) {
              const alpha = (1 - dist / connectRadius) * Math.min(a.prox, b.prox) * 0.58;
              if (alpha > 0.015) {
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = `rgba(${lineRgb}, ${alpha})`;
                ctx.stroke();
              }
            }
          }
        }
      }

      const responsiveScale = Math.min(1, Math.max(0.62, width / 1280));
      const driftAngle = prefersReducedMotion ? 0 : Math.sin(now * 0.00018) * 6;

      for (const c of CONSTELLATIONS) {
        const cx = c.anchorX * width + driftAngle;
        const cy = c.anchorY * height - Math.min(scrollY * 0.06, 90);
        const sc = c.scale * responsiveScale;

        let minDistToPointer = Infinity;
        const projected = c.stars.map((st) => {
          let sx = cx + st.nx * sc;
          let sy = cy + st.ny * sc;

          if (pointer.active) {
            const dx = pointer.x - sx;
            const dy = pointer.y - sy;
            const d = Math.hypot(dx, dy);
            if (d < minDistToPointer) minDistToPointer = d;
            if (d < 165 && d > 1) {
              const pull = (1 - d / 165) * 6;
              sx += (dx / d) * pull;
              sy += (dy / d) * pull;
            }
          }
          return { x: sx, y: sy, def: st };
        });

        const hoverStrength =
          pointer.active && minDistToPointer < 180 ? Math.max(0, 1 - minDistToPointer / 180) : 0;

        const lineAlpha = Math.min(0.75, 0.045 + hoverStrength * 0.6);
        ctx.save();
        ctx.strokeStyle = nv
          ? `rgba(255, 98, 88, ${lineAlpha})`
          : `rgba(142, 208, 255, ${lineAlpha})`;
        ctx.lineWidth = 0.8 + hoverStrength * 0.55;
        ctx.setLineDash(hoverStrength > 0.25 ? [] : [3, 4]);
        ctx.beginPath();
        for (const [aIdx, bIdx] of c.edges) {
          const a = projected[aIdx];
          const b = projected[bIdx];
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
        ctx.stroke();
        ctx.restore();

        for (const { x, y, def } of projected) {
          const magRadius = Math.max(1.3, 2.8 - def.mag * 0.35) * (1 + hoverStrength * 0.35);
          const rgb = nv ? NIGHT_CONST_RGB : def.color;

          if (def.mag < 1.8 || hoverStrength > 0.2) {
            const glow = ctx.createRadialGradient(x, y, 0, x, y, magRadius * 5);
            glow.addColorStop(
              0,
              `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${0.3 + hoverStrength * 0.28})`
            );
            glow.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(x, y, magRadius * 5, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(x, y, magRadius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${0.6 + hoverStrength * 0.4})`;
          ctx.fill();

          if (def.mag < 1.5 || hoverStrength > 0.35) {
            drawDiffractionSpike(
              ctx,
              x,
              y,
              magRadius * (3.5 + hoverStrength * 2.4),
              rgb,
              0.28 + hoverStrength * 0.5
            );
          }
        }

        if (hoverStrength > 0.25) {
          ctx.save();
          ctx.font = '500 10px "JetBrains Mono", ui-monospace, monospace';
          ctx.textAlign = "center";
          ctx.fillStyle = nv
            ? `rgba(255, 130, 120, ${hoverStrength * 0.85})`
            : `rgba(182, 222, 255, ${hoverStrength * 0.85})`;
          ctx.fillText(c.name, cx, cy - sc * 0.6);
          ctx.restore();
        }
      }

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
        alpha: 0.5,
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
