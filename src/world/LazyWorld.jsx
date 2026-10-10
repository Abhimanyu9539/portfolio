import { lazy, Suspense, useEffect, useState } from "react";
import { hasWebGL } from "./tier";
import WorldBoundary from "./WorldBoundary";

const World = lazy(() => import("./World"));

/**
 * Mounts the world once the browser is idle after first paint, so the page's
 * text is readable before three.js is even downloaded. Without WebGL it never
 * mounts, and if it fails it unmounts: either way the page's hairline grid is
 * the whole background.
 */
export default function LazyWorld() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hasWebGL()) return;
    const go = () => setReady(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(go, { timeout: 1200 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(go, 200);
    return () => clearTimeout(timer);
  }, []);

  return ready ? (
    <WorldBoundary>
      <Suspense fallback={null}>
        <World />
      </Suspense>
    </WorldBoundary>
  ) : null;
}
