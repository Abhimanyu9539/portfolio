import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

/** Counts to `value` once, the first time it scrolls into view. */
export default function CountUp({
  value,
  prefix = "",
  suffix = "",
  comma = false,
  duration = 1100,
  className = "",
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (reduced || !inView) return;
    let frame;
    let start;
    const tick = (now) => {
      start ??= now;
      const p = Math.min((now - start) / duration, 1);
      setShown(Math.round((1 - Math.pow(1 - p, 3)) * value));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, value, duration]);

  const n = reduced ? value : shown;

  return (
    <span ref={ref} className={className}>
      {prefix}
      {comma ? n.toLocaleString("en-US") : n}
      {suffix}
    </span>
  );
}
