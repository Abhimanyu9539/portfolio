import { useSyncExternalStore } from "react";

/**
 * The one place the page and the 3D world meet.
 *
 * Coarse state — which layer you are in, whether the boot has finished,
 * whether the console is open, what the last search scored, which project is
 * being read — changes a handful of times a visit. It goes through `set`,
 * which notifies subscribers, so React can render from it.
 *
 * Per-frame state — the scroll station, the pointer, queued pulses — is
 * written straight into `frame` and read inside the world's render loop. It
 * never notifies anyone, so scrolling and moving the mouse never re-render
 * React.
 */
export function createStore(initial) {
  let state = initial;
  const listeners = new Set();
  return {
    get: () => state,
    set(patch) {
      let changed = false;
      for (const key in patch) {
        if (!Object.is(state[key], patch[key])) {
          changed = true;
          break;
        }
      }
      if (!changed) return;
      state = { ...state, ...patch };
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export const initialState = { layer: "L0", boot: "done", consoleOpen: false, head: 0, scores: null };

export const worldStore = createStore({ ...initialState });

/** Mutable, per-frame. `station` 2.5 means halfway from layer 2 to layer 3; pointer is in NDC (-1…1). */
export const frame = {
  station: 0,
  /** 0..1, the pipeline's active stage as a fraction of the forward pass. */
  stage: 0,
  pointer: { x: 0, y: 0, active: false },
  pulses: [],
};

export const MAX_QUEUED_PULSES = 16;

/** Queue a pulse for the world; capped because only the world drains the queue, and it may not be mounted. */
export function pushPulse(p) {
  if (frame.pulses.length < MAX_QUEUED_PULSES) frame.pulses.push(p);
}

/** Subscribe a component to one primitive slice of the store. */
export function useWorld(selector) {
  const read = () => selector(worldStore.get());
  return useSyncExternalStore(worldStore.subscribe, read, read);
}

// Handy when checking the world from a browser console or Playwright.
if (import.meta.env?.DEV && typeof window !== "undefined") {
  window.__world = { frame, store: worldStore };
}
