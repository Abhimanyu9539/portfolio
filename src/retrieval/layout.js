/**
 * Where each passage sits in the hero's 3D space.
 *
 * Positions come from the text, not from a designer: every passage is a TF-IDF
 * vector, and a small force-directed layout pulls passages together in
 * proportion to how similar those vectors are, while every pair pushes apart a
 * little so nothing overlaps. Passages from the same project or role get an
 * extra pull, so the clusters read as places on the page.
 *
 * Seeded, so the space is laid out identically on every load.
 */

const ITERATIONS = 520;
const SAME_GROUP = 0.5;

export function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function vectors(index) {
  return index.docs.map((doc) => {
    const v = new Map();
    let norm = 0;
    for (const [term, f] of doc.tf) {
      const w = (1 + Math.log(f)) * index.idf.get(term);
      v.set(term, w);
      norm += w * w;
    }
    norm = Math.sqrt(norm) || 1;
    for (const [term, w] of v) v.set(term, w / norm);
    return v;
  });
}

function cosine(a, b) {
  const [small, large] = a.size < b.size ? [a, b] : [b, a];
  let dot = 0;
  for (const [term, w] of small) {
    const other = large.get(term);
    if (other) dot += w * other;
  }
  return dot;
}

export function layoutPassages(index, { seed = 11 } = {}) {
  const n = index.N;
  const vecs = vectors(index);
  const groups = index.passages.map((p) => p.group);

  const affinity = new Float32Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const a = cosine(vecs[i], vecs[j]) + (groups[i] === groups[j] ? SAME_GROUP : 0);
      affinity[i * n + j] = affinity[j * n + i] = a;
    }
  }

  // Start each group from its own point on a sphere, so the layout untangles
  // from a sensible guess instead of from noise.
  const rand = mulberry32(seed);
  const centres = new Map();
  for (const g of new Set(groups)) {
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    centres.set(g, [r * Math.cos(theta) * 2, u * 2, r * Math.sin(theta) * 2]);
  }

  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const c = centres.get(groups[i]);
    pos[i * 3] = c[0] + (rand() - 0.5) * 0.6;
    pos[i * 3 + 1] = c[1] + (rand() - 0.5) * 0.6;
    pos[i * 3 + 2] = c[2] + (rand() - 0.5) * 0.6;
  }

  const force = new Float32Array(n * 3);
  for (let it = 0; it < ITERATIONS; it++) {
    const heat = 1 - it / ITERATIONS;
    force.fill(0);

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const dx = pos[i * 3] - pos[j * 3];
        const dy = pos[i * 3 + 1] - pos[j * 3 + 1];
        const dz = pos[i * 3 + 2] - pos[j * 3 + 2];
        const d2 = Math.max(dx * dx + dy * dy + dz * dz, 1e-4);
        const d = Math.sqrt(d2);
        const a = affinity[i * n + j];
        const push = 0.045 / d2;
        const pull = a > 0.06 ? a * 0.55 * d : 0;
        const f = (push - pull) / d;
        force[i * 3] += dx * f;
        force[i * 3 + 1] += dy * f;
        force[i * 3 + 2] += dz * f;
        force[j * 3] -= dx * f;
        force[j * 3 + 1] -= dy * f;
        force[j * 3 + 2] -= dz * f;
      }
    }

    for (let i = 0; i < n * 3; i += 3) {
      // A weak pull to the centre keeps unrelated passages from drifting off.
      let fx = force[i] - pos[i] * 0.03;
      let fy = force[i + 1] - pos[i + 1] * 0.03;
      let fz = force[i + 2] - pos[i + 2] * 0.03;
      const len = Math.hypot(fx, fy, fz);
      const max = 0.18 * heat + 0.01;
      const step = len > max ? max / len : 1;
      pos[i] += fx * step;
      pos[i + 1] += fy * step;
      pos[i + 2] += fz * step;
    }
  }

  // Centre, then scale to a fixed RMS radius and stretch to a wide frame —
  // the hero is landscape, so the space should be too.
  let cx = 0;
  let cy = 0;
  let cz = 0;
  for (let i = 0; i < n; i++) {
    cx += pos[i * 3];
    cy += pos[i * 3 + 1];
    cz += pos[i * 3 + 2];
  }
  cx /= n;
  cy /= n;
  cz /= n;
  let rms = 0;
  for (let i = 0; i < n; i++) {
    pos[i * 3] -= cx;
    pos[i * 3 + 1] -= cy;
    pos[i * 3 + 2] -= cz;
    rms += pos[i * 3] ** 2 + pos[i * 3 + 1] ** 2 + pos[i * 3 + 2] ** 2;
  }
  rms = Math.sqrt(rms / n) || 1;
  const scale = 1.9 / rms;
  for (let i = 0; i < n; i++) {
    pos[i * 3] *= scale * 1.3;
    pos[i * 3 + 1] *= scale * 0.78;
    pos[i * 3 + 2] *= scale * 0.95;
  }

  // Each passage links to its two closest relatives — the faint graph that
  // makes the clusters read as connected rather than scattered.
  const edges = [];
  const seen = new Set();
  for (let i = 0; i < n; i++) {
    const best = [];
    for (let j = 0; j < n; j++) {
      if (j === i) continue;
      best.push([affinity[i * n + j], j]);
    }
    best.sort((a, b) => b[0] - a[0]);
    for (const [a, j] of best.slice(0, 2)) {
      if (a < 0.12) continue;
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push([i, j]);
    }
  }

  return { positions: pos, edges };
}
