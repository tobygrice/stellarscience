"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useObservatory } from "./observatory-context";

interface ProceduralStar {
  x: number;
  y: number;
  r: number;
  mag: number;
  tint: string;
}

const TINTS = ["#b8d6ff", "#eef4ff", "#fff4dc", "#ffd59e"];

const PROCEDURAL_STARS: readonly ProceduralStar[] = (() => {
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const stars: ProceduralStar[] = [];
  for (let i = 0; i < 1100; i++) {
    const inBand = i < 420;
    const x = rand();
    let y = rand();
    if (inBand) {
      const bandCenter = 0.85 - x * 0.65;
      y = bandCenter + (rand() + rand() - 1) * 0.22;
    }
    stars.push({
      x,
      y: Math.max(0.01, Math.min(0.99, y)),
      r: 0.45 + Math.pow(rand(), 3) * 1.9,
      mag: Math.pow(rand(), 0.72) * 7.6,
      tint: TINTS[Math.floor(rand() * TINTS.length)],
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

    // RIGHT SIDE: Flinders Ranges Bortle Class 1 pristine dark sky
    ctx.fillStyle = nightVision ? "#080102" : "#02040b";
    ctx.fillRect(0, 0, w, h);

    const mw = ctx.createLinearGradient(0, h * 0.9, w, h * 0.1);
    if (nightVision) {
      mw.addColorStop(0, "rgba(65, 8, 12, 0)");
      mw.addColorStop(0.5, "rgba(140, 24, 24, 0.24)");
      mw.addColorStop(1, "rgba(45, 6, 8, 0)");
    } else {
      mw.addColorStop(0, "rgba(26, 48, 92, 0)");
      mw.addColorStop(0.38, "rgba(56, 98, 168, 0.26)");
      mw.addColorStop(0.52, "rgba(138, 114, 198, 0.22)");
      mw.addColorStop(0.65, "rgba(62, 108, 175, 0.18)");
      mw.addColorStop(1, "rgba(15, 28, 60, 0)");
    }
    ctx.fillStyle = mw;
    ctx.fillRect(0, 0, w, h);

    for (const s of PROCEDURAL_STARS) {
      ctx.fillStyle = nightVision ? "#ff8278" : s.tint;
      ctx.globalAlpha = Math.max(0.18, 1 - s.mag / 8.2);
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // LEFT SIDE: City Suburbs Bortle Class 8 light-polluted sky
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

    ctx.fillStyle = nightVision ? "#ff9e94" : "#e8edf8";
    for (const s of PROCEDURAL_STARS) {
      if (s.mag > 2.2) continue;
      ctx.globalAlpha = Math.max(0.15, (2.2 - s.mag) / 2.6);
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r * 0.85, 0, Math.PI * 2);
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
          Light Pollution Comparison
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-xs text-muted">
          <SlidersHorizontal className="h-3.5 w-3.5 shrink-0 text-accent" />
          Drag slider
        </span>
      </div>

      <div className="relative h-[300px] w-full select-none sm:h-[380px] lg:h-[420px]">
        <canvas ref={canvasRef} className="block h-full w-full" />

        <div className="pointer-events-none absolute bottom-3.5 left-3.5 whitespace-nowrap rounded-lg border border-accent-warm/35 bg-background/75 px-3 py-1 font-mono text-[11px] text-accent-warm backdrop-blur-md">
          City · Bortle 8
        </div>

        <div className="pointer-events-none absolute right-3.5 bottom-3.5 whitespace-nowrap rounded-lg border border-accent/40 bg-background/75 px-3 py-1 font-mono text-[11px] text-accent backdrop-blur-md">
          Flinders Ranges · Bortle 1
        </div>

        <input
          type="range"
          min={4}
          max={96}
          value={splitPercent}
          onChange={(e) => setSplitPercent(Number(e.target.value))}
          aria-label="Compare City Suburbs light pollution with Flinders Ranges dark skies"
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
