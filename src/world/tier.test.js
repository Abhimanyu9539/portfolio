import { describe, expect, it } from "vitest";
import { isLowTier, neuronCount } from "./tier";

const fakeWindow = ({ coarse = false, narrow = false, cores = 8 } = {}) => ({
  matchMedia: (query) => ({
    matches: query.includes("coarse") ? coarse : query.includes("max-width") ? narrow : false,
  }),
  navigator: { hardwareConcurrency: cores },
});

describe("isLowTier", () => {
  it("is false for a desktop", () => expect(isLowTier(fakeWindow())).toBe(false));
  it("is true for touch", () => expect(isLowTier(fakeWindow({ coarse: true }))).toBe(true));
  it("is true for a narrow screen", () => expect(isLowTier(fakeWindow({ narrow: true }))).toBe(true));
  it("is true for four cores or fewer", () => expect(isLowTier(fakeWindow({ cores: 4 }))).toBe(true));
  it("assumes a capable machine when the core count is unknown", () => {
    expect(isLowTier({ ...fakeWindow(), navigator: {} })).toBe(false);
  });
  it("takes the cheap path when it cannot tell", () => {
    expect(isLowTier({})).toBe(true);
  });
});

describe("neuronCount", () => {
  it("gives the low tier a quarter of the neurons", () => {
    expect(neuronCount(false)).toBe(12000);
    expect(neuronCount(true)).toBe(3000);
  });
});
