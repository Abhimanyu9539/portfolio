export const GLYPHS = "!<>-_\\/[]{}=+*^?#01ABCDEFabcdef";

/**
 * One frame of a decode: the first `k` (0–1) of the text is real, the rest is
 * glyph noise. Spaces stay spaces so the word shapes hold while it resolves.
 */
export function scrambleFrame(text, k, rand = Math.random) {
  const solid = Math.floor(Math.min(Math.max(k, 0), 1) * text.length);
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    out += i < solid || c === " " ? c : GLYPHS[Math.floor(rand() * GLYPHS.length)];
  }
  return out;
}

/** Words with their trailing whitespace, so revealing token i never moves token i + 1. */
export function streamTokens(text) {
  return text.match(/\S+\s*/g) ?? [];
}

/** Tokens carrying a measured figure flash as they land: percentages, seconds, p95, multipliers. */
export function isMetric(token) {
  return /\d+(\.\d+)?\s*%|\bp95\b|\d+(\.\d+)?\s?s\b|\d+x\b|<\s?\d/i.test(token);
}

/** About 14 ms a token, never under 240 ms or over 900 ms — fast enough never to slow reading. */
export const streamDuration = (n) => Math.min(900, Math.max(240, n * 14));
