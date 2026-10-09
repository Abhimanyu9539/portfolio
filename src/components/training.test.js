import { describe, expect, it } from "vitest";
import { epochs, lossPath } from "./training";
import { experience } from "../content";

const role = (company, start, end) => ({ company, start, end, role: "Engineer" });

describe("epochs", () => {
  const runs = epochs(experience);

  it("runs oldest first", () => {
    expect(runs.map((r) => r.job.company)).toEqual(["Accenture", "Primal Infosys", "AM/NS India"]);
  });
  it("tiles the whole run with no gaps", () => {
    expect(runs[0].from).toBe(0);
    expect(runs.at(-1).to).toBeCloseTo(1);
    for (let i = 1; i < runs.length; i++) expect(runs[i].from).toBeCloseTo(runs[i - 1].to);
  });
  it("names the three phases", () => {
    expect(runs.map((r) => r.phase)).toEqual(["pre-training", "fine-tuning", "deployment"]);
    expect(runs.map((r) => [r.epoch, r.of])).toEqual([[1, 3], [2, 3], [3, 3]]);
  });
  it("falls back to plain epochs for any other number of roles", () => {
    const two = epochs([role("A", "2020-01", "2021-01"), role("B", "2021-02", "2022-01")]);
    expect(two.map((r) => r.phase)).toEqual(["epoch 1", "epoch 2"]);
  });
  it("gives a zero-length role a sliver rather than nothing", () => {
    expect(epochs([role("A", "2020-01", "2020-01")])[0].to).toBe(1);
  });
});

describe("lossPath", () => {
  const d = lossPath();
  const points = [...d.matchAll(/[ML](\d+),([\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  const mean = (list) => list.reduce((sum, [, y]) => sum + y, 0) / list.length;

  it("starts at the left edge", () => expect(d.startsWith("M0,")).toBe(true));
  it("is identical every time", () => expect(lossPath()).toBe(d));
  it("stays inside its box", () => {
    for (const [, y] of points) {
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(180);
    }
  });
  it("falls — high on the left, low on the right (SVG y grows downward)", () => {
    expect(mean(points.filter(([x]) => x < 200))).toBeLessThan(mean(points.filter(([x]) => x > 800)));
  });
});
