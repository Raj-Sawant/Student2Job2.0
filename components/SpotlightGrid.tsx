"use client";
import { useRef, useCallback } from "react";

// Tracks pointer over the grid and sets --mx/--my on each card as a
// percentage of the card's own dimensions — powers the radial spotlight.
export default function SpotlightGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const gridRef = useRef<HTMLDivElement>(null);

  const onMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const cards = gridRef.current?.querySelectorAll<HTMLElement>(".card-spotlight");
    cards?.forEach(card => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width)  * 100;
      const y = ((e.clientY - rect.top)  / rect.height) * 100;
      card.style.setProperty("--mx", `${x}%`);
      card.style.setProperty("--my", `${y}%`);
    });
  }, []);

  return (
    <div ref={gridRef} className={className} onMouseMove={onMove}>
      {children}
    </div>
  );
}
