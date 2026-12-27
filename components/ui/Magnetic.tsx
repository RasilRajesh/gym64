"use client";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

export default function Magnetic({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 14 }), sy = useSpring(y, { stiffness: 180, damping: 14 });
  return (
    <div
      className="inline-block p-6 -m-6"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || innerWidth < 1024) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.35);
        y.set((e.clientY - r.top - r.height / 2) * 0.35);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >
      <motion.div style={{ x: sx, y: sy }}>{children}</motion.div>
    </div>
  );
}
