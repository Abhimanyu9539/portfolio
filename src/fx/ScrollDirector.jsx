import { useEffect } from "react";
import Lenis from "lenis";
import { useReducedMotion } from "motion/react";
import { layers } from "../site.config";
import { frame, worldStore } from "../state/worldStore";
import { scrollToHash, setLenis } from "./scroll";

/**
 * Owns scrolling.
 *
 * Lenis smooths it (never under reduced motion) and runs on GSAP's ticker, so
 * ScrollTrigger and Lenis agree on every frame. One ScrollTrigger per layer —
 * from its first section reaching the middle of the screen to the next
 * layer's doing the same — turns the scroll position into the world's
 * continuous `station` (written to `frame`, never React) and the current
 * `layer` (written to the store, which the HUD renders). Scrolling locks while
 * the boot runs or the console is open. In-page links route through here.
 */
export default function ScrollDirector({ children }) {
  const reduced = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    let lenis = null;
    let teardown = null;

    const lock = () => {
      const { boot, consoleOpen } = worldStore.get();
      const locked = boot === "running" || consoleOpen;
      document.documentElement.style.overflow = locked ? "hidden" : "";
      if (!lenis) return;
      if (locked) lenis.stop();
      else lenis.start();
    };
    lock();
    const unsubscribe = worldStore.subscribe(lock);

    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target.closest?.('a[href^="#"]');
      if (anchor && (anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self"))) return;
      if (anchor && scrollToHash(anchor.getAttribute("href"))) event.preventDefault();
    };
    document.addEventListener("click", onClick);
    // Back/Forward move between the sections the clicks above recorded.
    const onPopState = () => scrollToHash(location.hash || "#top", { push: false });
    window.addEventListener("popstate", onPopState);

    // GSAP is its own chunk: it keeps the main bundle inside budget, and nothing
    // needs it before the first frame.
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      lenis = reduced ? null : new Lenis({ lerp: 0.09, wheelMultiplier: 1, touchMultiplier: 1.6 });
      setLenis(lenis);
      lenis?.on("scroll", ScrollTrigger.update);
      const tick = (time) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const triggers = layers.map((layer, i) => {
        const start = document.getElementById(layer.id);
        const next = layers[i + 1] ? document.getElementById(layers[i + 1].id) : null;
        if (!start) {
          if (import.meta.env.DEV) console.warn(`ScrollDirector: no element with id "${layer.id}"; layer ${layer.layer} is not tracked.`);
          return null;
        }
        return ScrollTrigger.create({
          trigger: start,
          start: i === 0 ? "top top" : "top center",
          ...(next ? { endTrigger: next, end: "top center" } : { end: "max" }),
          onUpdate: (self) => {
            frame.station = i + self.progress;
          },
          onToggle: (self) => {
            if (self.isActive) worldStore.set({ layer: layer.layer });
          },
          // At exactly scrollY 0 the first trigger is not "active" (its progress
          // is 0), so a jump to the top (Home key) would leave the layer stale.
          ...(i === 0 && {
            onLeaveBack: () => {
              frame.station = 0;
              worldStore.set({ layer: layer.layer });
            },
          }),
        });
      });

      // A reload can restore any scroll position: read it once directly.
      const sync = () => {
        ScrollTrigger.refresh();
        triggers.forEach((trigger, i) => {
          if (!trigger?.isActive) return;
          frame.station = i + trigger.progress;
          worldStore.set({ layer: layers[i].layer });
        });
      };
      sync();
      document.fonts?.ready.then(() => {
        if (!cancelled) sync();
      });
      // The page keeps changing height after load (the hero's results panel,
      // the pipeline's stages, lazy images), which would leave every trigger
      // measured against a page that no longer exists.
      let resizeTimer = null;
      const resizes = new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(sync, 150);
      });
      resizes.observe(document.body);
      lock();

      teardown = () => {
        resizes.disconnect();
        clearTimeout(resizeTimer);
        triggers.forEach((trigger) => trigger?.kill());
        gsap.ticker.remove(tick);
        lenis?.destroy();
        lenis = null;
        setLenis(null);
      };
    }).catch((error) => {
      // No smoothing and no layer tracking, but the page still scrolls natively,
      // and the click and popstate handlers above take the non-Lenis path.
      console.warn("ScrollDirector: GSAP failed to load; scrolling natively.", error);
    });

    return () => {
      cancelled = true;
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPopState);
      unsubscribe();
      teardown?.();
      document.documentElement.style.overflow = "";
    };
  }, [reduced]);

  return children;
}
