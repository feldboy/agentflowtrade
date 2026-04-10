"use client";

import { Suspense, lazy, useEffect, useState } from "react";

// Lazy load the 3D scene to avoid blocking initial render
const Scene3D = lazy(() => import("./ambient-scene-inner"));

interface AmbientSceneProps {
  sentiment?: "bullish" | "bearish" | "neutral";
  className?: string;
}

export function AmbientScene({ sentiment = "neutral", className }: AmbientSceneProps) {
  const [showScene, setShowScene] = useState(false);

  useEffect(() => {
    // Only show on desktop and if not low-end device
    const isDesktop = window.innerWidth >= 1024;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Check if device has enough cores (rough heuristic for performance)
    const hasEnoughPower = navigator.hardwareConcurrency >= 4;

    if (isDesktop && !prefersReducedMotion && hasEnoughPower) {
      // Delay loading until after initial render
      const timer = setTimeout(() => setShowScene(true), 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  if (!showScene) return null;

  return (
    <div
      className={className}
      style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }}
    >
      <Suspense fallback={null}>
        <Scene3D sentiment={sentiment} />
      </Suspense>
    </div>
  );
}
