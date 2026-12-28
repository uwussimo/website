"use client";

import { useSyncExternalStore } from "react";
import { GrainGradient } from "@paper-design/shaders-react";
import { cn } from "@/lib/utils";

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

/**
 * Warm light drifting in from the corners of a black page. Fills its
 * nearest positioned ancestor; holds still when motion is turned off.
 */
export function GradientBackground({ className }: { className?: string }) {
  const still = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => true,
  );
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 -z-10", className)}
    >
      <GrainGradient
        style={{ height: "100%", width: "100%" }}
        colorBack="#000000"
        shape="corners"
        // sized by the longer side, so the glow stays in the corners at any
        // window shape
        fit="cover"
        scale={0.8}
        softness={0.76}
        intensity={0.45}
        noise={0}
        speed={still ? 0 : 1}
        colors={["#ff5c24", "#ffc107", "#e9336d"]}
      />
      <div className="absolute inset-0 bg-black/20" />
    </div>
  );
}
