/**
 * A point on the magma ramp as a CSS colour, for a score between 0 and 1.
 *
 * Mixes the two neighbouring `--magma-*` stops from index.css rather than
 * holding hex values of its own, so the ramp is still written down in exactly
 * one place. The bottom stop is skipped: on the aubergine ground it is too dark
 * to read as a colour at all, and a low score should still be legible.
 */
export function magmaCss(t) {
  const x = 1 + Math.min(Math.max(t, 0), 1) * 4;
  const i = Math.min(Math.floor(x), 4);
  const f = x - i;
  return `color-mix(in oklab, var(--magma-${i}) ${((1 - f) * 100).toFixed(1)}%, var(--magma-${i + 1}))`;
}

/**
 * Background for a bar filled to `t` of its track: the full ramp, sized to the
 * track, so a short bar ends cold and a full one ends hot.
 */
export function magmaBar(t) {
  return {
    backgroundImage: "var(--magma-ramp)",
    backgroundSize: `${(100 / Math.max(t, 0.01)).toFixed(1)}% 100%`,
  };
}
