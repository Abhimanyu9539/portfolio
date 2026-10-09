import { describe, expect, it } from "vitest";
import { PULSE_LIFE, createPulseRing } from "./probe";

describe("createPulseRing", () => {
  it("starts with every slot empty", () => {
    const ring = createPulseRing(3);
    expect([...ring.data]).toEqual([0, 0, 0, -1, 0, 0, 0, -1, 0, 0, 0, -1]);
  });
  it("records a pulse as x, y, z, start", () => {
    const ring = createPulseRing(3);
    ring.push(1, 2, 3, 10);
    expect([...ring.data.slice(0, 4)]).toEqual([1, 2, 3, 10]);
  });
  it("overwrites the oldest pulse when full", () => {
    const ring = createPulseRing(2);
    ring.push(1, 0, 0, 1);
    ring.push(2, 0, 0, 2);
    ring.push(3, 0, 0, 3);
    expect(ring.data[0]).toBe(3);
    expect(ring.data[4]).toBe(2);
  });
  it("expires pulses older than their life", () => {
    const ring = createPulseRing(2);
    ring.push(0, 0, 0, 1);
    ring.push(0, 0, 0, 5);
    ring.expire(5.5, PULSE_LIFE);
    expect(ring.data[3]).toBe(-1);
    expect(ring.data[7]).toBe(5);
  });
});
