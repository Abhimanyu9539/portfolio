import { describe, expect, it } from "vitest";
import { SPACING, cameraAt, easeStation, layerIndexAt, stationY } from "./cameraPath";

const count = 8;

describe("layerIndexAt", () => {
  it("is the layer the station is in", () => {
    expect(layerIndexAt(2.999, count)).toBe(2);
    expect(layerIndexAt(3, count)).toBe(3);
  });
  it("clamps to the pass", () => {
    expect(layerIndexAt(-0.5, count)).toBe(0);
    expect(layerIndexAt(42, count)).toBe(7);
  });
});

describe("easeStation", () => {
  it("is exact at every layer", () => {
    for (let i = 0; i < count; i++) expect(easeStation(i, count)).toBeCloseTo(i);
  });
  it("lingers near a layer", () => {
    expect(easeStation(2.1, count) - 2).toBeLessThan(0.1);
  });
  it("crosses the midpoint at the midpoint", () => {
    expect(easeStation(2.5, count)).toBeCloseTo(2.5);
  });
  it("clamps past either end", () => {
    expect(easeStation(-3, count)).toBe(0);
    expect(easeStation(99, count)).toBe(7);
  });
});

describe("cameraAt", () => {
  it("only ever descends as the station advances", () => {
    let previous = Infinity;
    for (let s = 0; s <= count - 1; s += 0.05) {
      const y = cameraAt(s, { count }).position[1];
      expect(y).toBeLessThanOrEqual(previous + 1e-9);
      previous = y;
    }
  });
  it("sits just above each station", () => {
    expect(stationY(3)).toBe(-3 * SPACING);
    expect(cameraAt(3, { count }).position[1]).toBeCloseTo(stationY(3) + 0.6);
  });
  it("keeps the low tier on the axis", () => {
    for (let s = 0; s < count; s += 0.25) expect(cameraAt(s, { count, low: true }).position[0]).toBe(0);
  });
});
