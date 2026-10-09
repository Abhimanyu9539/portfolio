import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { kickerFor, layers, nextActions, sections } from "./site.config";

describe("sections and layers", () => {
  it("runs the forward pass in order", () => {
    expect(layers.map((l) => l.layer)).toEqual(["L0", "L1", "L2", "L3", "L4", "L5", "SYS", "L6"]);
  });
  it("starts each layer at its first section", () => {
    expect(layers.map((l) => l.id)).toEqual(["top", "stats", "work", "pipeline", "experience", "skills", "approach", "contact"]);
  });
  it("keeps the header to five links", () => {
    expect(sections.filter((s) => s.nav).map((s) => s.id)).toEqual(["work", "pipeline", "experience", "skills", "contact"]);
  });
  it("has unique ids", () => {
    expect(new Set(sections.map((s) => s.id)).size).toBe(sections.length);
  });
  it("every section id is rendered by some component", () => {
    const dir = new URL("./components/", import.meta.url);
    const source = readdirSync(dir, { recursive: true })
      .filter((file) => file.endsWith(".jsx"))
      .map((file) => readFileSync(new URL(file.replaceAll("\\", "/"), dir), "utf8"))
      .join("\n");
    for (const { id } of sections) expect(source).toContain(`id="${id}"`);
  });
});

describe("kickerFor", () => {
  it("names a section's layer", () => {
    expect(kickerFor("work")).toBe("L2 · attention");
    expect(kickerFor("credentials")).toBe("L5 · weights");
  });
  it("is empty for an unknown id", () => {
    expect(kickerFor("nope")).toBe("");
  });
});

describe("nextActions", () => {
  it("is a distribution, most likely first", () => {
    expect(nextActions.reduce((sum, a) => sum + a.p, 0)).toBeCloseTo(1);
    const ps = nextActions.map((a) => a.p);
    expect([...ps].sort((a, b) => b - a)).toEqual(ps);
  });
});
