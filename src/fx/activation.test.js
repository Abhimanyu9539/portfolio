import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ACT_STOPS, actBar, actCss } from "./activation";

describe("actCss", () => {
  it("starts on the first legible stop, not the track colour", () => {
    expect(actCss(0)).toBe("color-mix(in oklab, var(--act-1) 100.0%, var(--act-2))");
  });
  it("ends white-hot", () => {
    expect(actCss(1)).toBe("color-mix(in oklab, var(--act-4) 0.0%, var(--act-5))");
  });
  it("lands on a stop at the midpoint", () => {
    expect(actCss(0.5)).toBe("color-mix(in oklab, var(--act-3) 100.0%, var(--act-4))");
  });
  it("clamps out-of-range scores", () => {
    expect(actCss(-3)).toBe(actCss(0));
    expect(actCss(7)).toBe(actCss(1));
  });
});

describe("actBar", () => {
  it("sizes the ramp to the track so a short bar ends cold", () => {
    expect(actBar(0.5)).toEqual({ backgroundImage: "var(--act-ramp)", backgroundSize: "200.0% 100%" });
  });
  it("never divides by zero", () => {
    expect(actBar(0).backgroundSize).toBe("10000.0% 100%");
  });
});

describe("ACT_STOPS", () => {
  it("matches the stops in index.css", () => {
    const css = readFileSync(new URL("../index.css", import.meta.url), "utf8");
    const fromCss = [...css.matchAll(/--act-(\d):\s*(#[0-9a-f]{6});/g)]
      .sort((a, b) => Number(a[1]) - Number(b[1]))
      .map((m) => m[2]);
    expect(fromCss).toEqual(ACT_STOPS);
  });
});
