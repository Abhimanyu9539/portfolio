import { mulberry32 } from "../retrieval/layout";

/** Uniform slots for search relevance; the last is reserved for dust, which never lights. */
export const OWNER_SLOTS = 64;
export const DUST = OWNER_SLOTS - 1;

export const FORMATIONS = ["tokens", "embedding", "attention", "inference", "loss", "weights", "softmax"];

/** Which formation each layer takes. SYS keeps the weight matrix — the world dims there rather than reshaping. */
export const FORMATION_FOR_LAYER = {
  L0: "tokens",
  L1: "embedding",
  L2: "attention",
  L3: "inference",
  L4: "loss",
  L5: "weights",
  SYS: "weights",
  L6: "softmax",
};

/** Box–Muller: a standard normal sample from two uniform ones. */
function gauss(rand) {
  const u = Math.max(rand(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
}

/**
 * Every shape the network can take, for `count` points. Point i keeps its
 * identity across formations — a morph is a per-point blend between two of
 * these arrays — so every formation places every point. Seeded, so the world
 * is identical on every load.
 *
 * `layout` is the passage layout from retrieval/layout.js: the token formation
 * clusters points around each passage, so a search lights real places.
 * `softmax` is the contact section's distribution, drawn as bars.
 */
export function buildFormations(count, { layout, softmax = [0.62, 0.27, 0.11], seed = 7 }) {
  const rand = mulberry32(seed);
  const positions = Object.fromEntries(FORMATIONS.map((key) => [key, new Float32Array(count * 3)]));
  const owner = new Float32Array(count).fill(DUST);
  const seeds = new Float32Array(count);
  const head = new Float32Array(count).fill(-1);
  const wave = new Float32Array(count);
  const bar = new Float32Array(count).fill(-1);
  const set = (array, i, x, y, z) => {
    array[i * 3] = x;
    array[i * 3 + 1] = y;
    array[i * 3 + 2] = z;
  };
  for (let i = 0; i < count; i++) seeds[i] = rand();

  // tokens — clusters on the passage layout, snapped to a fine grid so they
  // read as quantised rather than organic. Shifted right: the hero's copy is
  // on the left. Whatever is left over drifts as faint dust.
  {
    const passages = Math.min(layout.n, DUST);
    const per = Math.floor((count * 0.85) / Math.max(passages, 1));
    const snap = (v) => Math.round(v / 0.08) * 0.08;
    let i = 0;
    for (let p = 0; p < passages; p++) {
      for (let k = 0; k < per; k++, i++) {
        set(
          positions.tokens,
          i,
          snap(layout.positions[p * 3] * 1.1 + 2.4 + gauss(rand) * 0.22),
          snap(layout.positions[p * 3 + 1] * 1.1 + gauss(rand) * 0.22),
          snap(layout.positions[p * 3 + 2] * 1.1 + gauss(rand) * 0.22),
        );
        owner[i] = p;
      }
    }
    for (; i < count; i++) {
      set(positions.tokens, i, (rand() - 0.5) * 16 + 1.5, (rand() - 0.5) * 9, (rand() - 0.5) * 7 - 1);
    }
  }

  // embedding — vertical vectors, one per column, on a gentle arc.
  {
    const columns = 56;
    const perColumn = Math.ceil(count / columns);
    for (let i = 0; i < count; i++) {
      const c = i % columns;
      const j = Math.floor(i / columns);
      const x = -7 + (14 * c) / (columns - 1);
      set(
        positions.embedding,
        i,
        x,
        -2.6 + (5.2 * j) / perColumn + (rand() - 0.5) * 0.02,
        -1.2 + (c % 3) * 0.6 + Math.sin(x * 0.4) * 0.8,
      );
    }
  }

  // attention — a tilted square lattice in four heads, one per project:
  // 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right.
  {
    const side = Math.ceil(Math.sqrt(count));
    for (let i = 0; i < count; i++) {
      const x = -4.5 + (9 * (i % side)) / (side - 1);
      const y = 4.5 - (9 * Math.floor(i / side)) / (side - 1);
      set(positions.attention, i, x, y, y * 0.35);
      head[i] = (x >= 0 ? 1 : 0) + (y < 0 ? 2 : 0);
    }
  }

  // inference — seven layers of neurons; points crowd tightly round each
  // neuron so the nodes read as bright cells. `wave` is the layer's depth,
  // 0–1, which the forward-pass sweep travels along.
  const nodes = [];
  {
    const depth = 7;
    const perLayer = 18;
    for (let l = 0; l < depth; l++) {
      const r = 2.6 * (0.6 + 0.4 * Math.sin((Math.PI * l) / (depth - 1)));
      for (let k = 0; k < perLayer; k++) {
        const a = (2 * Math.PI * k) / perLayer + l * 0.3;
        nodes.push([-6 + (12 * l) / (depth - 1), Math.cos(a) * r, Math.sin(a) * r * 0.6, l / (depth - 1), l]);
      }
    }
    for (let i = 0; i < count; i++) {
      const n = nodes[i % nodes.length];
      set(positions.inference, i, n[0] + gauss(rand) * 0.06, n[1] + gauss(rand) * 0.06, n[2] + gauss(rand) * 0.06);
      wave[i] = n[3];
    }
  }

  // loss — a training curve: a steep fall that settles, noisy early, calm late.
  for (let i = 0; i < count; i++) {
    const t = rand();
    const amp = 0.55 * Math.exp(-2.5 * t);
    const x = -6.5 + 13 * t;
    const y = 2.6 * Math.exp(-3.2 * t) - 1.3 + gauss(rand) * amp * 0.5 + Math.sin(x * 7) * amp * 0.3;
    set(positions.loss, i, x, y, gauss(rand) * 0.35);
  }

  // weights — a matrix with one row per skill cluster.
  {
    const rows = 6;
    const columns = 40;
    for (let i = 0; i < count; i++) {
      const cell = i % (rows * columns);
      const r = Math.floor(cell / columns);
      const c = cell % columns;
      const y = 1.55 - r * 0.62;
      set(positions.weights, i, -5.85 + c * 0.3 + (rand() - 0.5) * 0.08, y + (rand() - 0.5) * 0.08, -y * 0.25);
    }
  }

  // softmax — a bar per next action, filled in proportion to its probability,
  // standing on a floor of the remaining points.
  {
    const total = softmax.reduce((a, b) => a + b, 0);
    const tallest = Math.max(...softmax);
    const inBars = Math.floor(count * 0.7);
    let i = 0;
    softmax.forEach((p, b) => {
      const n = b === softmax.length - 1 ? inBars - i : Math.round((inBars * p) / total);
      const height = (p / tallest) * 5.5;
      const cx = (b - (softmax.length - 1) / 2) * 2.4;
      for (let k = 0; k < n && i < count; k++, i++) {
        set(positions.softmax, i, cx + (rand() - 0.5) * 1.2, -3 + rand() * height, (rand() - 0.5) * 0.6);
        bar[i] = b;
      }
    });
    for (; i < count; i++) set(positions.softmax, i, (rand() - 0.5) * 10, -3.05, (rand() - 0.5) * 6);
  }

  return { positions, owner, seeds, head, wave, bar, nodes };
}

/**
 * Connections between consecutive inference layers — about a third of all the
 * possible ones — as line-segment vertices, with each vertex's sweep phase.
 */
export function buildEdges(nodes, { seed = 9, density = 0.3 } = {}) {
  const rand = mulberry32(seed);
  const positions = [];
  const wave = [];
  for (const a of nodes) {
    for (const b of nodes) {
      if (b[4] !== a[4] + 1 || rand() > density) continue;
      positions.push(a[0], a[1], a[2], b[0], b[1], b[2]);
      wave.push(a[3], b[3]);
    }
  }
  return { positions: new Float32Array(positions), wave: new Float32Array(wave) };
}
