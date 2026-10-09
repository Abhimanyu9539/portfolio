import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { scrambleFrame } from "./text";
import { useWorld } from "../state/worldStore";

const DURATION = 520;

/**
 * Text that resolves out of glyph noise — once when it first scrolls into
 * view, and again on hover. The real text is always in the DOM as an sr-only
 * copy for screen readers and search engines; only the visible copy is ever
 * scrambled. Waits for the boot to finish, and does nothing under reduced
 * motion.
 */
export default function Decode({ as: Tag = "span", text, className = "", hover = true }) {
  const ref = useRef(null);
  const visual = useRef(null);
  const reduced = useReducedMotion();
  const booted = useWorld((s) => s.boot === "done");

  useEffect(() => {
    const el = ref.current;
    const out = visual.current;
    if (!el || !out || reduced || !booted) return;

    let raf = 0;
    const play = () => {
      cancelAnimationFrame(raf);
      const start = performance.now();
      const tick = (now) => {
        const k = (now - start) / DURATION;
        out.textContent = k >= 1 ? text : scrambleFrame(text, k);
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    out.textContent = scrambleFrame(text, 0);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        play();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    if (hover) el.addEventListener("pointerenter", play);

    return () => {
      io.disconnect();
      el.removeEventListener("pointerenter", play);
      cancelAnimationFrame(raf);
      out.textContent = text;
    };
  }, [text, reduced, booted, hover]);

  return (
    <Tag ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      {/* Keyed by text: the effect writes textContent directly, so a new text
          gets a fresh node rather than React patching one it no longer owns. */}
      <span key={text} ref={visual} aria-hidden="true">
        {text}
      </span>
    </Tag>
  );
}
