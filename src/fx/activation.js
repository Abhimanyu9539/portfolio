/**
 * A point on the activation ramp as a CSS colour, for a score between 0 and 1.
 *
 * Mixes the two neighbouring `--act-*` stops from index.css rather than
 * holding colours of its own, so the ramp is written down once for CSS. The
 * bottom stop is skipped: it is the colour of an empty track, and a low score
 * should still be legible against it.
 */
export function actCss(t) {
  const x = 1 + Math.min(Math.max(t, 0), 1) * 4;
  const i = Math.min(Math.floor(x), 4);
  const f = x - i;
  return `color-mix(in oklab, var(--act-${i}) ${((1 - f) * 100).toFixed(1)}%, var(--act-${i + 1}))`;
}

/**
 * Background for a bar filled to `t` of its track: the full ramp, sized to the
 * track, so a short bar ends cold and a full one ends hot.
 */
export function actBar(t) {
  return {
    backgroundImage: "var(--act-ramp)",
    backgroundSize: `${(100 / Math.max(t, 0.01)).toFixed(1)}% 100%`,
  };
}

/**
 * The same six stops as hex, for WebGL, which cannot read CSS variables.
 * activation.test.js fails if these drift from index.css.
 */
export const ACT_STOPS = ["#1a2018", "#3a4a14", "#6e8f17", "#a6d21f", "#ccff3d", "#f1ffc9"];
