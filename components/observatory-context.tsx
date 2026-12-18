"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "motion/react";

interface ObservatoryContextValue {
  nightVision: boolean;
  toggleNightVision: () => void;
}

const ObservatoryContext = createContext<ObservatoryContextValue | null>(null);

export function ObservatoryProvider({ children }: { children: ReactNode }) {
  const [nightVision, setNightVision] = useState(false);

  useEffect(() => {
    if (nightVision) {
      document.documentElement.dataset.nightVision = "true";
    } else {
      delete document.documentElement.dataset.nightVision;
    }
  }, [nightVision]);

  const toggleNightVision = useCallback(() => {
    setNightVision((prev) => !prev);
  }, []);

  return (
    <ObservatoryContext.Provider value={{ nightVision, toggleNightVision }}>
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
