import { roleMonths } from "../content";
import { mulberry32 } from "../retrieval/layout";

const PHASES = ["pre-training", "fine-tuning", "deployment"];

/**
 * A career as a training run: roles oldest first, each an epoch as wide as the
 * months actually worked in it. The phase names are the metaphor, not a claim;
 * with anything other than three roles they fall back to plain epoch numbers.
 */
export function epochs(experience) {
  const chrono = [...experience].sort((a, b) => a.start.localeCompare(b.start));
  const months = chrono.map((job) => Math.max(roleMonths(job), 1));
  const total = months.reduce((a, b) => a + b, 0);
  let at = 0;
  return chrono.map((job, i) => {
    const from = at / total;
    at += months[i];
    return {
      job,
      epoch: i + 1,
      of: chrono.length,
      phase: chrono.length === PHASES.length ? PHASES[i] : `epoch ${i + 1}`,
      from,
      to: at / total,
    };
  });
}

/**
 * A training-loss curve as an SVG path: a steep, noisy fall that settles.
 * Seeded, and drawn with no axis values anywhere — it is a shape, not a
 * measurement.
 */
export function lossPath({ width = 1000, height = 180, seed = 5 } = {}) {
  const rand = mulberry32(seed);
  const parts = [];
  for (let x = 0; x <= width; x += 5) {
    const t = x / width;
    const loss = Math.exp(-3.4 * t) + (rand() - 0.5) * 0.3 * Math.exp(-3 * t);
    const y = Math.min(height - 4, Math.max(4, 12 + (1 - loss) * (height - 24)));
    parts.push(`${x === 0 ? "M" : "L"}${x},${y.toFixed(1)}`);
  }
  return parts.join(" ");
}
