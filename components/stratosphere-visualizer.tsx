"use client";

import { useEffect, useRef, useState } from "react";
import { Cpu, Gauge, Pause, Play, Radio, RotateCcw, Thermometer } from "lucide-react";
import { useObservatory } from "./observatory-context";

const MAX_ALTITUDE_KM = 40;

function computeAtmosphere(altKm: number) {
  let tempC: number;
  if (altKm <= 11) {
    tempC = 18 - altKm * 6.5;
  } else if (altKm <= 20) {
    tempC = -53.5;
  } else if (altKm <= 32) {
    tempC = -53.5 + (altKm - 20) * 1.1;
  } else {
    tempC = -40.3 + (altKm - 32) * 2.5;
  }

  const pressureHpa = Math.max(2.8, 1013.25 * Math.exp(-altKm / 7.2));
  const uvIndex = (8 + altKm * 1.15).toFixed(1);
  const balloonDiameterM = (1.8 * Math.pow(1013.25 / pressureHpa, 1 / 3)).toFixed(1);

  let layer = "Troposphere";
  if (altKm >= MAX_ALTITUDE_KM) layer = "Burst Altitude · Edge of Space";
  else if (altKm >= 32) layer = "Upper Stratosphere · Edge of Space";
  else if (altKm >= 20) layer = "Ozone Layer · Lower Stratosphere";
  else if (altKm >= 12) layer = "Tropopause · Jet Stream";

  return {
    tempC: tempC.toFixed(1),
    pressureHpa: pressureHpa < 10 ? pressureHpa.toFixed(1) : Math.round(pressureHpa).toString(),
    uvIndex,
    balloonDiameterM,
    layer,
  };
}

export function StratosphereVisualizer() {
  const { nightVision } = useObservatory();
  const [altitude, setAltitude] = useState(28);
  const [playing, setPlaying] = useState(false);
  const altitudeRef = useRef(28);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dtSec = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const next = Math.min(MAX_ALTITUDE_KM, altitudeRef.current + dtSec * 5.5);
      altitudeRef.current = next;
      setAltitude(Math.round(next * 2) / 2);

      if (next >= MAX_ALTITUDE_KM) {
        setPlaying(false);
        return;
      }
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing]);

  const handleTogglePlay = () => {
    if (!playing && altitude >= MAX_ALTITUDE_KM) {
      altitudeRef.current = 0;
      setAltitude(0);
      setPlaying(true);
      return;
    }
    altitudeRef.current = altitude;
    setPlaying((p) => !p);
  };

  const telemetry = computeAtmosphere(altitude);
  const pct = (altitude / MAX_ALTITUDE_KM) * 100;
  const atBurst = altitude >= MAX_ALTITUDE_KM;
  const balloonPx = 18 + pct * 0.24;

  return (
    <div className="observatory-panel overflow-hidden rounded-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
        <div>
          <div className="font-mono text-[11px] tracking-[0.2em] text-accent uppercase">
            Interactive HAB Mission Telemetry Simulator
          </div>
          <h3 className="mt-0.5 text-base font-semibold text-foreground">
            Stratospheric Ascent Profile · 0 km to 40 km
          </h3>
        </div>
        <button
          type="button"
          onClick={handleTogglePlay}
          className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border-strong bg-accent/15 px-4 py-1.5 font-mono text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-background"
        >
          {playing ? (
            <Pause className="h-3.5 w-3.5 shrink-0" />
          ) : atBurst ? (
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <Play className="h-3.5 w-3.5 shrink-0" />
          )}
          {playing ? "Pause Ascent" : atBurst ? "Replay Launch" : "Simulate Launch"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div
          className="relative flex min-h-[340px] flex-col justify-between overflow-hidden p-5 lg:col-span-5"
          style={{
            background: nightVision
              ? "linear-gradient(180deg, #060101 0%, #190405 32%, #33090a 66%, #591212 88%, #7f1e1a 100%)"
              : "linear-gradient(180deg, #010207 0%, #050d24 28%, #0e2c5c 62%, #2968a8 86%, #6cb4e8 100%)",
          }}
        >
          <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-widest text-white/75 uppercase">
            <span>40 km · Stratosphere</span>
            <span>Black Sky</span>
          </div>

          {/* Dedicated 0–40 km vertical flight track aligned with Ozone Layer (20–30 km) */}
          <div className="relative mt-9 mb-7 flex-1">
            {/* Ozone Layer occupies 20 km (50%) to 30 km (75%) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute right-0 left-0 flex items-center justify-center border-y border-dashed font-mono text-[10px] tracking-[0.2em] uppercase ${
                nightVision
                  ? "border-accent/45 bg-accent/15 text-foreground/85"
                  : "border-cyan-300/35 bg-cyan-400/10 text-cyan-200/85"
              }`}
              style={{ bottom: "50%", height: "25%" }}
            >
              Ozone Layer (20–30 km)
            </div>

            {/* Balloon positioned along 0%–100% of track, centered vertically on its altitude */}
            <div
              className="pointer-events-none absolute left-1/2 -translate-x-1/2 translate-y-1/2"
              style={{ bottom: `${pct}%` }}
            >
              <div className="flex flex-col items-center">
                <div
                  className={`rounded-full border transition-colors duration-150 ${
                    atBurst
                      ? "border-accent-warm/80 border-dashed bg-accent-warm/20 shadow-[0_0_24px_var(--cosmos-glow)]"
                      : nightVision
                        ? "border-accent/80 bg-foreground/85 shadow-[0_0_20px_var(--cosmos-glow)]"
                        : "border-white/70 bg-white/90 shadow-[0_0_24px_rgba(255,255,255,0.6)]"
                  }`}
                  style={{ width: `${balloonPx}px`, height: `${balloonPx}px` }}
                />
                <div className="h-4 w-px bg-white/60" />
                <div className="h-2.5 w-3.5 rounded-xs border border-accent-warm bg-accent-warm/90" />
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between font-mono text-[10px] tracking-widest text-white/90 uppercase">
            <span>0 km · School Oval</span>
            <span>Launch Pad</span>
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-6 p-6 sm:p-8 lg:col-span-7">
          <div>
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <div className="font-mono text-xs text-accent uppercase">{telemetry.layer}</div>
                <div className="mt-1 font-mono text-4xl font-semibold text-foreground">
                  {altitude.toFixed(1)}{" "}
                  <span className="text-base font-normal text-muted">km altitude</span>
                </div>
              </div>
              <div className="rounded-xl border border-border bg-background/60 px-3 py-1.5 text-right font-mono text-xs">
                <div className="text-muted">Balloon Ø</div>
                <div className="font-semibold text-accent-warm">{telemetry.balloonDiameterM} m</div>
              </div>
            </div>

            <div className="mt-5">
              <input
                type="range"
                min={0}
                max={MAX_ALTITUDE_KM}
                step={0.5}
                value={altitude}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setPlaying(false);
                  altitudeRef.current = next;
                  setAltitude(next);
                }}
                aria-label="Balloon altitude in kilometers"
                className="w-full accent-accent"
              />
              <div className="relative mt-1.5 h-4 font-mono text-[10px] text-muted">
                <span className="absolute left-0">0 km</span>
                <span className="absolute left-1/4 -translate-x-1/2">10 km</span>
                <span className="absolute left-1/2 -translate-x-1/2">20 km</span>
                <span className="absolute left-3/4 -translate-x-1/2">30 km</span>
                <span className="absolute right-0">40 km</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-border bg-background/55 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted uppercase">
                <Thermometer className="h-3.5 w-3.5 shrink-0 text-accent" />
                Temp
              </div>
              <div className="mt-1.5 font-mono text-lg font-semibold text-foreground">
                {telemetry.tempC}°C
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-background/55 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted uppercase">
                <Gauge className="h-3.5 w-3.5 shrink-0 text-accent" />
                Pressure
              </div>
              <div className="mt-1.5 font-mono text-lg font-semibold text-foreground">
                {telemetry.pressureHpa} hPa
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-background/55 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted uppercase">
                <Radio className="h-3.5 w-3.5 shrink-0 text-accent-warm" />
                UV Index
              </div>
              <div className="mt-1.5 font-mono text-lg font-semibold text-accent-warm">
                {telemetry.uvIndex}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-background/55 p-3.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-muted uppercase">
                <Cpu className="h-3.5 w-3.5 shrink-0 text-accent" />
                Logger
              </div>
              <div className="mt-1.5 font-mono text-lg font-semibold text-foreground">
                Arduino
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
