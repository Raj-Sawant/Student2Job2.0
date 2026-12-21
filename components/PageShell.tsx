"use client";
import { motion } from "framer-motion";

// High-craft page transition #1 — blur + fade + subtle rise.
// The blur makes it feel like depth, not a plain opacity swap.
// 300ms expo ease-out. Never makes the user wait (Operate mode rule).
export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6, filter: "blur(5px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{
        duration: 0.3,
        ease: [0.23, 1, 0.32, 1],
      }}
      style={{ willChange: "opacity, transform, filter" }}
    >
      {children}
    </motion.div>
  );
}
