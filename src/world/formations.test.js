import { describe, expect, it } from "vitest";
import { DUST, FORMATIONS, FORMATION_FOR_LAYER, buildEdges, buildFormations } from "./formations";
import { layers } from "../site.config";
import { index } from "../retrieval/search";

const layout = { n: 2, positions: new Float32Array([0, 0, 0, 3, 0, 0]) };
const count = 1200;
const f = buildFormations(count, { layout });

describe("buildFormations", () => {
  it("places every point in every formation", () => {
    for (const key of FORMATIONS) {
      expect(f.positions[key]).toHaveLength(count * 3);
      expect(f.positions[key].every(Number.isFinite)).toBe(true);
    }
  });

  it("is identical on every build", () => {
    const again = buildFormations(count, { layout });
    for (const key of FORMATIONS) expect(again.positions[key]).toEqual(f.positions[key]);
  });

  it("clusters token points on their passage", () => {
    for (const p of [0, 1]) {
      let sum = 0;
      let n = 0;
      for (let i = 0; i < count; i++) {
        if (f.owner[i] !== p) continue;
        sum += f.positions.tokens[i * 3];
        n++;
      }
      expect(n).toBeGreaterThan(0);
      expect(sum / n).toBeCloseTo(layout.positions[p * 3] * 1.1 + 2.4, 0);
    }
  });

  it("marks every other point as dust", () => {
    for (let i = 0; i < count; i++) expect([0, 1, DUST]).toContain(f.owner[i]);
  });

  it("splits attention into one head per quadrant", () => {
    for (let i = 0; i < count; i++) {
      const x = f.positions.attention[i * 3];
      const y = f.positions.attention[i * 3 + 1];
      expect(f.head[i]).toBe((x >= 0 ? 1 : 0) + (y < 0 ? 2 : 0));
    }
  });

  it("fills the softmax bars in order of probability", () => {
    const n = [0, 0, 0];
    f.bar.forEach((b) => b >= 0 && n[b]++);
    expect(n[0]).toBeGreaterThan(n[1]);
    expect(n[1]).toBeGreaterThan(n[2]);
  });

  it("keeps the sweep phase in 0–1", () => {
    expect(f.wave.every((w) => w >= 0 && w <= 1)).toBe(true);
  });

  it("draws a falling loss curve", () => {
    const early = [];
    const late = [];
    for (let i = 0; i < count; i++) {
      const x = f.positions.loss[i * 3];
      const y = f.positions.loss[i * 3 + 1];
      if (x < -2.2) early.push(y);
      if (x > 2.2) late.push(y);
    }
    const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
    expect(mean(early)).toBeGreaterThan(mean(late));
  });

  it("has a formation for every layer", () => {
    for (const l of layers) expect(FORMATIONS).toContain(FORMATION_FOR_LAYER[l.layer]);
  });

  it("leaves room for every passage in the relevance uniform", () => {
    expect(index.N).toBeLessThan(DUST);
  });
});

describe("buildEdges", () => {
  it("connects only consecutive inference layers", () => {
    const edges = buildEdges(f.nodes);
    expect(edges.positions.length).toBe(edges.wave.length * 3);
    expect(edges.wave.length).toBeGreaterThan(0);
    for (let v = 0; v < edges.wave.length; v += 2) {
      expect(edges.wave[v + 1] - edges.wave[v]).toBeCloseTo(1 / 6);
    }
  });
});
