"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Compass, Move3d, Sparkles } from "lucide-react";
import { useObservatory } from "./observatory-context";

interface SkyTarget {
  id: string;
  name: string;
  designation: string;
  type: string;
  distance: string;
  pitch: number;
  yaw: number;
  note: string;
}

const SKY_TARGETS: SkyTarget[] = [
  {
    id: "crux",
    name: "Southern Cross",
    designation: "Crux · α Crucis",
    type: "Constellation",
    distance: "320 ly",
    pitch: -0.45,
    yaw: 0.4,
    note: "Iconic southern navigation asterism — point south straight from Gacrux through Acrux.",
  },
  {
    id: "saturn",
    name: "Rings of Saturn",
    designation: "Sol VI · Gas Giant",
    type: "Planet",
    distance: "1.34 billion km",
    pitch: 0.15,
    yaw: 1.75,
    note: "Razor-sharp planetary rings visible through our 10-inch Dobsonian reflecting telescopes.",
  },
  {
    id: "omega",
    name: "Omega Centauri",
    designation: "NGC 5139",
    type: "Globular Cluster",
    distance: "17,090 ly",
    pitch: -0.25,
    yaw: 3.1,
    note: "Over 10 million ancient stars packed into a sparkling sphere — breathtaking in dark Flinders skies.",
  },
  {
    id: "orion",
    name: "Orion Nebula",
    designation: "Messier 42",
    type: "Diffuse Nebula",
    distance: "1,344 ly",
    pitch: 0.28,
    yaw: 4.5,
    note: "Active stellar nursery where new stars and planetary systems are being forged right now.",
  },
];

export function CelestialGlobe() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const { nightVision } = useObservatory();
  const [selectedTarget, setSelectedTarget] = useState<SkyTarget>(SKY_TARGETS[0]);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const selectedIdRef = useRef(SKY_TARGETS[0].id);
  const targetAnglesRef = useRef({ yaw: SKY_TARGETS[0].yaw, pitch: SKY_TARGETS[0].pitch });
  const pauseAutoRotateUntilRef = useRef(0);
  const nightVisionRef = useRef(nightVision);

  useEffect(() => {
    nightVisionRef.current = nightVision;
  }, [nightVision]);

  const handleSelectTarget = (target: SkyTarget) => {
    setSelectedTarget(target);
    selectedIdRef.current = target.id;
    const curYaw = targetAnglesRef.current.yaw;
    const tau = Math.PI * 2;
    const delta = ((((target.yaw - curYaw) % tau) + tau + Math.PI) % tau) - Math.PI;
    targetAnglesRef.current = { yaw: curYaw + delta, pitch: target.pitch };
    pauseAutoRotateUntilRef.current = performance.now() + 4500;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.5);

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const rootGroup = new THREE.Group();
    // Euler order "XYZ" applies Ry(-yaw) first and Rx(pitch) second, slewing beacons to +Z.
    rootGroup.rotation.order = "XYZ";
    scene.add(rootGroup);

    // 1. Celestial Sphere Wireframe Grid
    const sphereGeo = new THREE.SphereGeometry(2.05, 24, 16);
    const wireGeo = new THREE.WireframeGeometry(sphereGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x4f89c8,
      transparent: true,
      opacity: 0.14,
    });
    rootGroup.add(new THREE.LineSegments(wireGeo, wireMat));

    // 2. Equatorial & Ecliptic Astrolabe Rings
    const eqRingGeo = new THREE.TorusGeometry(2.14, 0.008, 12, 128);
    const eqRingMat = new THREE.MeshBasicMaterial({
      color: 0x74c5ff,
      transparent: true,
      opacity: 0.52,
    });
    const eqRing = new THREE.Mesh(eqRingGeo, eqRingMat);
    eqRing.rotation.x = Math.PI / 2;
    rootGroup.add(eqRing);

    const eclipticGeo = new THREE.TorusGeometry(2.22, 0.007, 12, 128);
    const eclipticMat = new THREE.MeshBasicMaterial({
      color: 0xf5ba68,
      transparent: true,
      opacity: 0.42,
    });
    const eclipticRing = new THREE.Mesh(eclipticGeo, eclipticMat);
    eclipticRing.rotation.x = Math.PI / 2 - 0.409;
    rootGroup.add(eclipticRing);

    // 3. 3D Starfield Shell (1,800 stars + Milky Way band)
    const totalStars = 1800;
    const positions = new Float32Array(totalStars * 3);
    const colors = new Float32Array(totalStars * 3);
    const spectralColors = [
      new THREE.Color(0x9dc7ff),
      new THREE.Color(0xd8e8ff),
      new THREE.Color(0xffffff),
      new THREE.Color(0xffe9c4),
      new THREE.Color(0xffbe7b),
    ];

    for (let i = 0; i < totalStars; i++) {
      const isMilkyWay = i < 750;
      const radius = isMilkyWay ? 1.55 + Math.random() * 0.45 : 0.7 + Math.random() * 1.3;
      const theta = Math.random() * Math.PI * 2;
      const phi = isMilkyWay
        ? Math.PI / 2 + (Math.random() - 0.5) * 0.34
        : Math.acos(2 * Math.random() - 1);

      const x = radius * Math.sin(phi) * Math.cos(theta);
      let y = radius * Math.cos(phi);
      let z = radius * Math.sin(phi) * Math.sin(theta);

      if (isMilkyWay) {
        const tilt = 1.08;
        const y2 = y * Math.cos(tilt) - z * Math.sin(tilt);
        const z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
        y = y2;
        z = z2;
      }

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const c = spectralColors[Math.floor(Math.random() * spectralColors.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.038,
      color: 0xffffff,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    rootGroup.add(new THREE.Points(starGeo, starMat));

    // 4. Target Beacons (shared geometries)
    const dotGeo = new THREE.SphereGeometry(0.048, 14, 14);
    const haloGeo = new THREE.RingGeometry(0.08, 0.105, 28);

    const beacons = SKY_TARGETS.map((t) => {
      const r = 2.02;
      const x = r * Math.cos(t.pitch) * Math.sin(t.yaw);
      const y = r * Math.sin(t.pitch);
      const z = r * Math.cos(t.pitch) * Math.cos(t.yaw);

      const dotMat = new THREE.MeshBasicMaterial({ color: 0xf5ba68 });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(x, y, z);
      rootGroup.add(dot);

      const haloMat = new THREE.MeshBasicMaterial({
        color: 0x74c5ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.set(x, y, z);
      halo.lookAt(0, 0, 0);
      rootGroup.add(halo);

      return { id: t.id, dot, halo, dotMat, haloMat };
    });

    // Pointer drag orbit interaction
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let currentYaw = targetAnglesRef.current.yaw;
    let currentPitch = targetAnglesRef.current.pitch;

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
      targetAnglesRef.current.yaw -= dx * 0.008;
      targetAnglesRef.current.pitch = Math.max(
        -1.15,
        Math.min(1.15, targetAnglesRef.current.pitch + dy * 0.008)
      );
      pauseAutoRotateUntilRef.current = performance.now() + 3000;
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
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rafId = 0;
    let lastNow = performance.now();
    let isVisible = true;
    let prevNv: boolean | null = null;
    let prevSelectedId: string | null = null;

    const applyTheme = (nv: boolean, activeId: string) => {
      if (nv !== prevNv) {
        wireMat.color.setHex(nv ? 0xa82420 : 0x4f89c8);
        eqRingMat.color.setHex(nv ? 0xff5246 : 0x74c5ff);
        eclipticMat.color.setHex(nv ? 0xff7b66 : 0xf5ba68);
        starMat.color.setHex(nv ? 0xff4a40 : 0xffffff);
      }
      if (nv !== prevNv || activeId !== prevSelectedId) {
        for (const b of beacons) {
          const isActive = b.id === activeId;
          b.dotMat.color.setHex(
            nv ? (isActive ? 0xff8a7a : 0x992822) : isActive ? 0xffcf77 : 0x7a8ca8
          );
          b.haloMat.color.setHex(nv ? 0xff5246 : isActive ? 0x74c5ff : 0x4a6486);
          b.haloMat.opacity = isActive ? 0.95 : 0.3;
          b.dot.scale.setScalar(isActive ? 1.45 : 0.85);
          if (!isActive) b.halo.scale.setScalar(0.85);
        }
        prevNv = nv;
        prevSelectedId = activeId;
      }
    };

    const animate = (now: number) => {
      const dtSec = Math.min((now - lastNow) / 1000, 0.1);
      lastNow = now;

      if (!isDragging && !prefersReducedMotion && now > pauseAutoRotateUntilRef.current) {
        targetAnglesRef.current.yaw += 0.072 * dtSec;
      }

      const damp = 1 - Math.exp(-4.5 * dtSec);
      currentYaw += (targetAnglesRef.current.yaw - currentYaw) * damp;
      currentPitch += (targetAnglesRef.current.pitch - currentPitch) * damp;

      rootGroup.rotation.y = -currentYaw;
      rootGroup.rotation.x = currentPitch;

      applyTheme(nightVisionRef.current, selectedIdRef.current);

      const pulse = prefersReducedMotion ? 1 : 1 + 0.18 * Math.sin(now * 0.004);
      for (const b of beacons) {
        if (b.id === selectedIdRef.current) {
          b.halo.scale.setScalar(1.55 * pulse);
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
      sphereGeo.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      eqRingGeo.dispose();
      eqRingMat.dispose();
      eclipticGeo.dispose();
      eclipticMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      dotGeo.dispose();
      haloGeo.dispose();
      beacons.forEach((b) => {
        b.dotMat.dispose();
        b.haloMat.dispose();
      });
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
          className="relative h-[340px] sm:h-[400px] lg:col-span-7 lg:h-[460px]"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--cosmos-glow) 55%, transparent) 0%, transparent 66%)",
          }}
        >
          <div
            ref={mountRef}
            role="img"
            className="h-full w-full touch-none cursor-grab active:cursor-grabbing"
            aria-label="Interactive 3D Southern Hemisphere Celestial Sphere"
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
            <div className="pointer-events-none absolute top-4 left-4 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-border/80 bg-background/75 px-3 py-1 font-mono text-[10px] tracking-[0.16em] text-muted uppercase backdrop-blur-md">
              <Move3d className="h-3.5 w-3.5 shrink-0 text-accent" />
              Drag to rotate
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between border-t border-border p-6 sm:p-8 lg:col-span-5 lg:border-t-0 lg:border-l">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-accent uppercase">
              <Compass className="h-4 w-4 shrink-0" />
              Southern Sky Targets
            </div>
            <h3 className="mt-2.5 font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
              What You&apos;ll Observe
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-muted">
              Select a target to slew the 3D celestial sphere and preview objects viewed through our telescopes.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2.5">
              {SKY_TARGETS.map((target) => {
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

          <div className="mt-6 rounded-2xl border border-border/80 bg-background/65 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-foreground">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-accent-warm" />
                  {selectedTarget.name}
                </span>
                <div className="mt-0.5 font-mono text-[11px] text-accent">
                  {selectedTarget.designation}
                </div>
              </div>
              <span className="whitespace-nowrap font-mono text-xs tabular-nums text-accent-warm">
                {selectedTarget.distance}
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-muted">{selectedTarget.note}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
