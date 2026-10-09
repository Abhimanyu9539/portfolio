import { describe, expect, it } from "vitest";
import { activeNav, numbered, readout, segments } from "./hudModel";

describe("readout", () => {
  it("names the layer and how far through the pass it is", () => {
    expect(readout("L2")).toBe("L2 · ATTENTION · 3/7");
    expect(readout("L4")).toBe("L4 · TRAINING LOG · 5/7");
    expect(readout("L6")).toBe("L6 · OUTPUT · 7/7");
  });
  it("gives the system prompt no step number", () => {
    expect(readout("SYS")).toBe("SYS · SYSTEM PROMPT");
  });
  it("falls back to the input layer", () => {
    expect(readout("nope")).toBe("L0 · INPUT · 1/7");
  });
});

describe("segments", () => {
  it("has one segment per numbered layer", () => {
    expect(numbered).toHaveLength(7);
  });
  it("marks the current layer and everything before it", () => {
    expect(segments("L0")).toEqual(["current", "idle", "idle", "idle", "idle", "idle", "idle"]);
    expect(segments("L3")).toEqual(["done", "done", "done", "current", "idle", "idle", "idle"]);
  });
  it("shows the system prompt as between L5 and L6", () => {
    expect(segments("SYS")).toEqual(["done", "done", "done", "done", "done", "done", "idle"]);
  });
});

describe("activeNav", () => {
  it("is the first header link in the current layer", () => {
    expect(activeNav("L5")).toBe("skills");
    expect(activeNav("L6")).toBe("contact");
  });
  it("is nothing where no header link lives", () => {
    expect(activeNav("L0")).toBeNull();
    expect(activeNav("SYS")).toBeNull();
  });
});
