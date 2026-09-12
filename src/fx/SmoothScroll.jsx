import { useEffect } from "react";
import Lenis from "lenis";
import { useReducedMotion } from "motion/react";

/**
 * Inertial scrolling for the whole page. Lenis still moves the real window
 * scroll position, so scroll-linked animation and IntersectionObserver keep
 * working. Disabled entirely under reduced motion.
 */
export default function SmoothScroll({ children }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1, touchMultiplier: 1.6 });
    let frame = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      frame = requestAnimationFrame(loop);
    });

    // In-page links have to go through Lenis, and land clear of the fixed nav.
    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      const anchor = event.target.closest?.('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      const target = hash === "#top" ? 0 : document.querySelector(hash);
      if (hash !== "#top" && !target) return;
      event.preventDefault();
      lenis.scrollTo(target, { offset: hash === "#top" ? 0 : -88 });
    };

    document.addEventListener("click", onClick);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", onClick);
      lenis.destroy();
    };
  }, [reduced]);

  return children;
}
