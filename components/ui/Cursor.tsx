"use client";
import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

export default function Cursor() {
  const [on, setOn] = useState(false);
  const [hot, setHot] = useState(false);
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40 }), sy = useSpring(y, { stiffness: 500, damping: 40 });

  useEffect(() => {
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference) and (min-width: 1024px)").matches) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX); y.set(e.clientY);
      setOn(true);
      document.documentElement.classList.add("has-cursor");
      setHot(!!(e.target as Element).closest?.("a,button,[data-hot]"));
    };
    addEventListener("pointermove", move);
    return () => { removeEventListener("pointermove", move); document.documentElement.classList.remove("has-cursor"); };
  }, [x, y]);

  if (!on) return null;
  return (
    <motion.div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[95] mix-blend-difference" style={{ x: sx, y: sy }}>
      <motion.div className="-ml-5 -mt-5 size-10 rounded-full border border-white" animate={{ scale: hot ? 1.5 : 0.3, backgroundColor: hot ? "rgba(255,255,255,0)" : "rgba(255,255,255,1)" }} />
    </motion.div>
  );
}
