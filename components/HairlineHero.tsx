"use client";
import { useEffect, useRef, useState } from "react";

// Hairline figures — pointer-responsive isometric line art
// Uses @lucasmarkes/hairline vanilla API (not the React wrapper) so we
// can control the lifecycle precisely inside a Next.js client component.
export type FigureName =
  | "terrain" | "keyboard" | "branches" | "terminal"
  | "laptop" | "phone" | "turntable" | "cabinet"
  | "riffle" | "exploded" | "slow" | "elevator"
  | "lockers" | "padlock" | "patch" | "dish";

interface HairlineHeroProps {
  figure?: FigureName;
  intensity?: number;
  className?: string;
}

export default function HairlineHero({
  figure = "terrain",
  intensity = 0.55,
  className = "",
}: HairlineHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const instanceRef = useRef<any>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!containerRef.current) return;
      try {
        // Dynamic import — ESM only package, avoid SSR
        const mod = await import("@lucasmarkes/hairline");
        if (cancelled || !containerRef.current) return;

        const fn = (mod as Record<string, unknown>)[figure] as (
          el: HTMLElement,
          opts: { intensity: number; play: boolean }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ) => any;

        if (typeof fn !== "function") return;

        instanceRef.current = fn(containerRef.current, {
          intensity,
          play: true,
        });
        setReady(true);
      } catch {
        // graceful fallback if package unavailable
      }
    }

    init();
    return () => {
      cancelled = true;
      instanceRef.current?.destroy?.();
      instanceRef.current = null;
    };
  }, [figure, intensity]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${className}`}
      style={{
        aspectRatio: className?.includes("h-full") ? undefined : "5 / 4",
        height: className?.includes("h-full") ? "100%" : undefined,
        opacity: ready ? 1 : 0,
        transition: "opacity 500ms cubic-bezier(0.23, 1, 0.32, 1)",
      }}
      aria-hidden="true"
    />
  );
}
