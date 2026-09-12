import { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

const SPRING = { stiffness: 260, damping: 20, mass: 0.5 };

/** Pulls its child a few pixels toward the cursor, then springs back. */
export default function Magnetic({ children, strength = 8, className = "" }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const [fine] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches,
  );

  const x = useSpring(useMotionValue(0), SPRING);
  const y = useSpring(useMotionValue(0), SPRING);

  if (!fine || reduced) return <span className={className}>{children}</span>;

  const track = (event) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const clamp = (v, span) => Math.max(-strength, Math.min(strength, (v / span) * strength * 2));
    x.set(clamp(dx, rect.width));
    y.set(clamp(dy, rect.height));
  };

  return (
    <motion.span
      ref={ref}
      onPointerMove={track}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{ x, y, display: "inline-block" }}
      className={className}
    >
      {children}
    </motion.span>
  );
}
