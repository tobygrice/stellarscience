"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";
import {
  DEFAULT_SKY_CENTER_DEC_DEG,
  DEFAULT_SKY_CENTER_RA_DEG,
  type SkyInspectionTarget,
} from "@/lib/sky-guide";

export interface SkyCursorTelemetry {
  raDeg: number;
  decDeg: number;
  active: boolean;
  hoverClickable: boolean;
}

export interface SkyCanvasHandlers {
  panByPixels: (dx: number, dy: number) => void;
  endPan: (vxPxPerFrame: number, vyPxPerFrame: number) => void;
  inspectAtPoint: (clientX: number, clientY: number) => SkyInspectionTarget | null;
  slewTo: (raDeg: number, decDeg: number) => void;
  resetCamera: () => void;
  nudgeCamera: (dRaDeg: number, dDecDeg: number) => void;
}

export interface SkyBridge {
  registerCanvas: (handlers: SkyCanvasHandlers) => void;
  unregisterCanvas: (handlers: SkyCanvasHandlers) => void;
  panByPixels: (dx: number, dy: number) => void;
  endPan: (vxPxPerFrame: number, vyPxPerFrame: number) => void;
  inspectAtPoint: (clientX: number, clientY: number) => SkyInspectionTarget | null;
  slewTo: (raDeg: number, decDeg: number) => void;
  resetCamera: () => void;
  nudgeCamera: (dRaDeg: number, dDecDeg: number) => void;
  publishTelemetry: (next: SkyCursorTelemetry) => void;
  getLastTelemetry: () => SkyCursorTelemetry;
  subscribeTelemetry: (listener: (telemetry: SkyCursorTelemetry) => void) => () => void;
}

function createSkyBridge(): SkyBridge {
  let handlers: SkyCanvasHandlers | null = null;
  const telemetryListeners = new Set<(telemetry: SkyCursorTelemetry) => void>();
  let lastTelemetry: SkyCursorTelemetry = {
    raDeg: DEFAULT_SKY_CENTER_RA_DEG,
    decDeg: DEFAULT_SKY_CENTER_DEC_DEG,
    active: false,
    hoverClickable: false,
  };

  return {
    registerCanvas(next) {
      handlers = next;
    },
    unregisterCanvas(target) {
      if (handlers === target) handlers = null;
    },
    panByPixels(dx, dy) {
      handlers?.panByPixels(dx, dy);
    },
    endPan(vx, vy) {
      handlers?.endPan(vx, vy);
    },
    inspectAtPoint(clientX, clientY) {
      return handlers ? handlers.inspectAtPoint(clientX, clientY) : null;
    },
    slewTo(raDeg, decDeg) {
      handlers?.slewTo(raDeg, decDeg);
    },
    resetCamera() {
      handlers?.resetCamera();
    },
    nudgeCamera(dRaDeg, dDecDeg) {
      handlers?.nudgeCamera(dRaDeg, dDecDeg);
    },
    publishTelemetry(next) {
      lastTelemetry = next;
      telemetryListeners.forEach((fn) => fn(next));
    },
    getLastTelemetry() {
      return lastTelemetry;
    },
    subscribeTelemetry(listener) {
      telemetryListeners.add(listener);
      listener(lastTelemetry);
      return () => {
        telemetryListeners.delete(listener);
      };
    },
  };
}

interface ObservatoryContextValue {
  nightVision: boolean;
  toggleNightVision: () => void;
  heroActive: boolean;
  showLines: boolean;
  toggleShowLines: () => void;
  showLabels: boolean;
  toggleShowLabels: () => void;
  selectedTarget: SkyInspectionTarget | null;
  setSelectedTarget: (target: SkyInspectionTarget | null) => void;
  isPanned: boolean;
  setIsPanned: (panned: boolean) => void;
  slewToTarget: (raDeg: number, decDeg: number, target?: SkyInspectionTarget | null) => void;
  resetSkyView: () => void;
  skyBridge: SkyBridge;
}

const ObservatoryContext = createContext<ObservatoryContextValue | null>(null);

export function ObservatoryProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const heroActive = pathname === "/";

  const [nightVision, setNightVision] = useState(false);
  const [showLines, setShowLines] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [selectionState, setSelectionState] = useState<{
    path: string;
    target: SkyInspectionTarget | null;
  }>({ path: pathname, target: null });
  const [isPanned, setIsPanned] = useState(false);
  const [skyBridge] = useState<SkyBridge>(() => createSkyBridge());

  const selectedTarget =
    heroActive && selectionState.path === pathname ? selectionState.target : null;

  useEffect(() => {
    if (nightVision) {
      document.documentElement.dataset.nightVision = "true";
    } else {
      delete document.documentElement.dataset.nightVision;
    }
  }, [nightVision]);

  const setSelectedTarget = useCallback(
    (target: SkyInspectionTarget | null) => {
      setSelectionState({ path: pathname, target });
    },
    [pathname]
  );

  const toggleNightVision = useCallback(() => {
    setNightVision((prev) => !prev);
  }, []);

  const toggleShowLines = useCallback(() => {
    setShowLines((prev) => !prev);
  }, []);

  const toggleShowLabels = useCallback(() => {
    setShowLabels((prev) => !prev);
  }, []);

  const slewToTarget = useCallback(
    (raDeg: number, decDeg: number, target?: SkyInspectionTarget | null) => {
      skyBridge.slewTo(raDeg, decDeg);
      if (target !== undefined) {
        setSelectionState({ path: pathname, target });
      }
    },
    [pathname, skyBridge]
  );

  const resetSkyView = useCallback(() => {
    setSelectionState({ path: pathname, target: null });
    skyBridge.resetCamera();
  }, [pathname, skyBridge]);

  const value = useMemo<ObservatoryContextValue>(
    () => ({
      nightVision,
      toggleNightVision,
      heroActive,
      showLines,
      toggleShowLines,
      showLabels,
      toggleShowLabels,
      selectedTarget,
      setSelectedTarget,
      isPanned: heroActive ? isPanned : false,
      setIsPanned,
      slewToTarget,
      resetSkyView,
      skyBridge,
    }),
    [
      nightVision,
      toggleNightVision,
      heroActive,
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
    ]
  );

  return (
    <ObservatoryContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ObservatoryContext.Provider>
  );
}

export function useObservatory() {
  const ctx = useContext(ObservatoryContext);
  if (!ctx) {
    throw new Error("useObservatory must be used inside ObservatoryProvider");
  }
  return ctx;
}
