import { describe, expect, it } from "vitest";
import { GLYPHS, isMetric, scrambleFrame, streamDuration, streamTokens } from "./text";

const zero = () => 0;

describe("scrambleFrame", () => {
  it("is the text itself once finished", () => {
    expect(scrambleFrame("Experience", 1)).toBe("Experience");
  });
  it("keeps spaces so word shapes hold", () => {
    const out = scrambleFrame("How I work", 0, zero);
    expect(out).toHaveLength(10);
    expect(out[3]).toBe(" ");
    expect(out[5]).toBe(" ");
  });
  it("draws noise from the glyph set", () => {
    expect(scrambleFrame("abc", 0, zero)).toBe(GLYPHS[0].repeat(3));
  });
  it("resolves left to right", () => {
    expect(scrambleFrame("abcd", 0.5, zero)).toBe(`ab${GLYPHS[0]}${GLYPHS[0]}`);
  });
});

describe("streamTokens", () => {
  it("keeps each word's trailing whitespace", () => {
    expect(streamTokens("a b  c")).toEqual(["a ", "b  ", "c"]);
  });
  it("reassembles to the original text", () => {
    const text = "Contextual recall went from 70% to 95%.";
    expect(streamTokens(text).join("")).toBe(text);
  });
  it("is empty for empty text", () => {
    expect(streamTokens("")).toEqual([]);
  });
});

describe("isMetric", () => {
  it("spots measured figures", () => {
    for (const t of ["95%", "70%.", "p95 ", "4s", "5 s", "<5", "3x"]) expect(isMetric(t)).toBe(true);
  });
  it("leaves ordinary words and years alone", () => {
    for (const t of ["five", "2024", "systems", "RAG"]) expect(isMetric(t)).toBe(false);
  });
});

describe("streamDuration", () => {
  it("has a floor and a ceiling", () => {
    expect(streamDuration(3)).toBe(240);
    expect(streamDuration(40)).toBe(560);
    expect(streamDuration(500)).toBe(900);
  });
});
