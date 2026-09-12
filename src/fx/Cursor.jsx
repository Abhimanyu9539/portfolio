import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

const RING = { stiffness: 240, damping: 24, mass: 0.7 };
const DOT = { stiffness: 900, damping: 40, mass: 0.35 };

/**
 * Replaces the system cursor with the hero's query point: a warm dot with a
 * ring trailing behind it. Interactive elements widen the ring; anything
 * carrying `data-cursor="<label>"` swaps it for a labelled disc.
 * Pointer devices only, and never under reduced motion.
 */
export default function Cursor() {
  const reduced = useReducedMotion();
  const [fine] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches,
  );
  const [label, setLabel] = useState(null);
  const [hot, setHot] = useState(false);
  const [visible, setVisible] = useState(false);

  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const ringX = useSpring(x, RING);
  const ringY = useSpring(y, RING);
  const dotX = useSpring(x, DOT);
  const dotY = useSpring(y, DOT);

  const active = fine && !reduced;

  useEffect(() => {
    if (!active) return;

    const onMove = (event) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);

      const target = event.target;
      const labelled = target.closest?.("[data-cursor]");
      if (labelled) {
        setLabel(labelled.getAttribute("data-cursor"));
        setHot(false);
        return;
      }
      setLabel(null);
      setHot(Boolean(target.closest?.('a, button, [role="button"], input, label')));
    };

    const onLeave = () => setVisible(false);

    document.body.style.cursor = "none";
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      document.body.style.cursor = "";
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [active, x, y]);

  if (!active) return null;

  const ringSize = label ? 76 : hot ? 54 : 30;

  return (
    <div data-fx="cursor" aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100]">
      <motion.div
        style={{ x: ringX, y: ringY, opacity: visible ? 1 : 0 }}
        className="absolute top-0 left-0"
      >
        <motion.div
          animate={{ width: ringSize, height: ringSize }}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
          className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-colors duration-200 ${
            label
              ? "border-signal/70 bg-signal/15 backdrop-blur-[2px]"
              : hot
                ? "border-signal/60 bg-signal/10"
                : "border-signal/45"
          }`}
        >
          {label && (
            <span className="text-[11px] font-medium tracking-wide text-signal">{label}</span>
          )}
        </motion.div>
      </motion.div>

      <motion.span
        style={{ x: dotX, y: dotY, opacity: visible && !label ? 1 : 0 }}
        className="absolute top-0 left-0 block size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal shadow-[0_0_12px_3px_rgba(255,180,84,0.55)]"
      />
    </div>
  );
}
