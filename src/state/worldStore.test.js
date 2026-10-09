import { describe, expect, it, vi } from "vitest";
import { createStore, frame, initialState, pushPulse, worldStore } from "./worldStore";

describe("createStore", () => {
  it("merges a patch and notifies", () => {
    const store = createStore({ a: 1, b: 2 });
    const fn = vi.fn();
    store.subscribe(fn);
    store.set({ a: 3 });
    expect(store.get()).toEqual({ a: 3, b: 2 });
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it("does not notify when nothing changed", () => {
    const store = createStore({ a: 1 });
    const fn = vi.fn();
    store.subscribe(fn);
    store.set({ a: 1 });
    expect(fn).not.toHaveBeenCalled();
  });
  it("stops notifying after unsubscribe", () => {
    const store = createStore({ a: 1 });
    const fn = vi.fn();
    const off = store.subscribe(fn);
    off();
    store.set({ a: 2 });
    expect(fn).not.toHaveBeenCalled();
  });
  it("replaces the state object on change, so selectors see a new snapshot", () => {
    const store = createStore({ a: 1 });
    const before = store.get();
    store.set({ a: 2 });
    expect(store.get()).not.toBe(before);
  });
});

describe("worldStore", () => {
  it("starts at the input layer with nothing running", () => {
    expect(worldStore.get()).toEqual(initialState);
    expect(initialState).toEqual({ layer: "L0", boot: "done", consoleOpen: false, head: 0, scores: null });
  });
  it("exposes a mutable per-frame channel", () => {
    expect(frame).toEqual({ station: 0, stage: 0, pointer: { x: 0, y: 0, active: false }, pulses: [] });
  });
  it("caps the queued pulses, since only the world drains them", () => {
    for (let i = 0; i < 20; i++) pushPulse({ x: 0, y: 0 });
    expect(frame.pulses.length).toBe(16);
    frame.pulses.length = 0;
  });
});
