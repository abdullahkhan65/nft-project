"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import type { ReactNode } from "react";

/** Fade-and-rise once on entering the viewport. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** A rubber stamp that lands once when it scrolls into view. */
export function Stamp({ children, className, rotate = -12 }: { children: ReactNode; className?: string; rotate?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      className={`stamp pointer-events-none inline-block whitespace-nowrap ${className ?? ""}`}
      initial={reduce ? false : { opacity: 0, scale: 1.9, rotate: rotate - 8 }}
      whileInView={{ opacity: 0.95, scale: 1, rotate }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 520, damping: 26, mass: 0.8, delay: 0.3 }}
    >
      {children}
    </motion.span>
  );
}

/** Pointer-driven 3D tilt with a light sheen, for physical-feeling cards. */
export function Tilt({ children, className, max = 10 }: { children: ReactNode; className?: string; max?: number }) {
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const sx = useSpring(x, { stiffness: 180, damping: 18 });
  const sy = useSpring(y, { stiffness: 180, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const sheen = useTransform([sx, sy], ([a, b]) => `radial-gradient(60% 60% at ${(a as number) * 100}% ${(b as number) * 100}%, rgba(255,255,255,0.16), transparent 60%)`);
  return (
    <div style={{ perspective: 1000 }} className={className}>
      <motion.div
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          x.set((e.clientX - r.left) / r.width);
          y.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          x.set(0.5);
          y.set(0.5);
        }}
        className="relative h-full"
      >
        {children}
        <motion.div style={{ background: sheen }} className="pointer-events-none absolute inset-0 rounded-[inherit]" />
      </motion.div>
    </div>
  );
}
