import { layers, sections } from "../site.config";

/** The numbered layers, L0–L6: the HUD's progress segments. SYS sits between L5 and L6 but is not a step of the pass. */
export const numbered = layers.filter((l) => /^L\d+$/.test(l.layer));

/** "L2 · ATTENTION · 3/7", or "SYS · SYSTEM PROMPT". */
export function readout(code) {
  const layer = layers.find((l) => l.layer === code) ?? layers[0];
  const head = `${layer.layer} · ${layer.name.toUpperCase()}`;
  const step = numbered.indexOf(layer);
  return step < 0 ? head : `${head} · ${step + 1}/${numbered.length}`;
}

/** Each segment's state for the current layer. */
export function segments(code) {
  const at = Math.max(0, layers.findIndex((l) => l.layer === code));
  return numbered.map((l) => {
    const i = layers.indexOf(l);
    if (i === at) return "current";
    return i < at ? "done" : "idle";
  });
}

/** The header link to mark as active: the first nav section in the current layer. */
export function activeNav(code) {
  return sections.find((s) => s.nav && s.layer === code)?.id ?? null;
}
