"use client";
import { useEffect, useRef } from "react";

// Particle swarm — 180 dots that drift gently and are repelled by the pointer.
// Runs entirely on canvas 2D (no WebGL dependency), compositor-friendly via
// requestAnimationFrame. Respects prefers-reduced-motion.
export default function SwarmCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let W = 0, H = 0;
    let mx = -9999, my = -9999;

    const N = 160;
    type Particle = {
      x: number; y: number;
      vx: number; vy: number;
      ox: number; oy: number; // origin (home position)
      size: number;
      alpha: number;
    };

    let particles: Particle[] = [];

    function resize() {
      if (!canvas) return;
      W = canvas.offsetWidth;
      H = canvas.offsetHeight;
      canvas.width  = W * devicePixelRatio;
      canvas.height = H * devicePixelRatio;
      ctx!.scale(devicePixelRatio, devicePixelRatio);
      init();
    }

    function init() {
      particles = Array.from({ length: N }, () => {
        const x = Math.random() * W;
        const y = Math.random() * H;
        return {
          x, y,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          ox: x, oy: y,
          size: Math.random() * 1.4 + 0.5,
          alpha: Math.random() * 0.4 + 0.1,
        };
      });
    }

    function tick() {
      ctx!.clearRect(0, 0, W, H);

      for (const p of particles) {
        // Drift toward home
        p.vx += (p.ox - p.x) * 0.004;
        p.vy += (p.oy - p.y) * 0.004;

        // Repel from mouse
        const dx = p.x - mx;
        const dy = p.y - my;
        const dist2 = dx * dx + dy * dy;
        const R = 120;
        if (dist2 < R * R && dist2 > 0.001) {
          const dist = Math.sqrt(dist2);
          const force = (R - dist) / R;
          p.vx += (dx / dist) * force * 1.8;
          p.vy += (dy / dist) * force * 1.8;
        }

        // Dampen
        p.vx *= 0.92;
        p.vy *= 0.92;

        p.x += p.vx;
        p.y += p.vy;

        // Draw dot
        ctx!.beginPath();
        ctx!.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(148,155,255,${p.alpha})`;
        ctx!.fill();
      }

      raf = requestAnimationFrame(tick);
    }

    const onMove = (e: MouseEvent) => {
      const rect = canvas!.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    };
    const onLeave = () => { mx = -9999; my = -9999; };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="swarm-canvas"
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 0, opacity: 0.6 }}
    />
  );
}
