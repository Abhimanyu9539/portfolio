import { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

const SPRING = { stiffness: 160, damping: 18, mass: 0.6 };

/**
 * Tips its children in perspective toward the cursor. Any descendant can carry
 * a `translateZ(...)` of its own to sit forward of the card face.
 * Inert on touch devices and under reduced motion.
 */
export default function Tilt({ children, className = "", max = 7 }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const [fine] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches,
  );

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), SPRING);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), SPRING);

  const active = fine && !reduced;

  const track = (event) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };

  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  if (!active) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      onPointerMove={track}
      onPointerLeave={reset}
      style={{ rotateX, rotateY, transformPerspective: 1200, transformStyle: "preserve-3d" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
