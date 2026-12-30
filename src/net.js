// A small neural network, written out in full: two inputs, two hidden layers, one answer.
export function seeded(n) {
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

export class Net {
  constructor(sizes, seed = 7) {
    const rnd = seeded(seed);
    this.sizes = sizes;
    this.steps = 0;
    this.layers = sizes.slice(1).map((n, k) => {
      const from = sizes[k],
        m = from * n,
        spread = Math.sqrt(6 / (from + n));
      const w = Float64Array.from({ length: m }, () => (rnd() * 2 - 1) * spread),
        b = new Float64Array(n);
      return {
        from,
        n,
        w,
        b,
        out: new Float64Array(n),
        err: new Float64Array(n),
        gw: new Float64Array(m),
        gb: new Float64Array(n),
        mw: new Float64Array(m),
        vw: new Float64Array(m),
        mb: new Float64Array(n),
        vb: new Float64Array(n),
      };
    });
  }
  // Runs one point through. Leaves every neuron's value in layer.out and returns the answer, 0 to 1.
  run(x, y) {
    let from = (this.in ??= new Float64Array(2));
    from[0] = x;
    from[1] = y;
    const last = this.layers.length - 1;
    for (let k = 0; k <= last; k++) {
      const L = this.layers[k];
      for (let j = 0; j < L.n; j++) {
        let s = L.b[j];
        const at = j * L.from;
        for (let i = 0; i < L.from; i++) s += L.w[at + i] * from[i];
        L.out[j] = k === last ? 1 / (1 + Math.exp(-s)) : Math.tanh(s);
      }
      from = L.out;
    }
    return from[0];
  }
  // One step of learning over all the points, with the Adam optimiser.
  learn(points, rate = 0.03) {
    const { layers } = this,
      last = layers.length - 1;
    let loss = 0,
      right = 0;
    for (const L of layers) {
      L.gw.fill(0);
      L.gb.fill(0);
    }
    for (const p of points) {
      const a = this.run(p.x, p.y);
      right += a > 0.5 === (p.c === 1);
      loss -= Math.log(Math.max(1e-9, p.c ? a : 1 - a));
      layers[last].err[0] = a - p.c;
      for (let k = last; k >= 0; k--) {
        const L = layers[k],
          below = k ? layers[k - 1] : null,
          from = below ? below.out : this.in;
        if (below) below.err.fill(0);
        for (let j = 0; j < L.n; j++) {
          const e = L.err[j],
            at = j * L.from;
          L.gb[j] += e;
          for (let i = 0; i < L.from; i++) {
            L.gw[at + i] += e * from[i];
            if (below) below.err[i] += e * L.w[at + i];
          }
        }
        if (below) for (let i = 0; i < below.n; i++) below.err[i] *= 1 - below.out[i] ** 2;
      }
    }
    const t = ++this.steps,
      N = points.length,
      c1 = 1 - 0.9 ** t,
      c2 = 1 - 0.999 ** t;
    const nudge = (v, g, m, s) => {
      for (let i = 0; i < v.length; i++) {
        const d = g[i] / N;
        m[i] = 0.9 * m[i] + 0.1 * d;
        s[i] = 0.999 * s[i] + 0.001 * d * d;
        v[i] -= (rate * (m[i] / c1)) / (Math.sqrt(s[i] / c2) + 1e-8);
      }
    };
    for (const L of layers) {
      nudge(L.w, L.gw, L.mw, L.vw);
      nudge(L.b, L.gb, L.mb, L.vb);
    }
    return { loss: loss / N, right: right / N };
  }
}

// Points to tell apart, all inside a circle of radius 1. c is the colour: 0 or 1.
export const puzzles = {
  Spiral: (rnd, n) =>
    Array.from({ length: n }, (_, i) => {
      const c = i % 2,
        t = Math.sqrt((i + 1) / n),
        a = t * Math.PI * 2 * 1.15 + c * Math.PI;
      return {
        x: t * 0.92 * Math.cos(a) + (rnd() - 0.5) * 0.07,
        y: t * 0.92 * Math.sin(a) + (rnd() - 0.5) * 0.07,
        c,
      };
    }),
  Rings: (rnd, n) =>
    Array.from({ length: n }, (_, i) => {
      const c = i % 2,
        r = c ? 0.12 + rnd() * 0.3 : 0.62 + rnd() * 0.28,
        a = rnd() * Math.PI * 2;
      return { x: r * Math.cos(a), y: r * Math.sin(a), c };
    }),
  Moons: (rnd, n) =>
    Array.from({ length: n }, (_, i) => {
      const c = i % 2,
        a = rnd() * Math.PI,
        s = c ? 1 : -1;
      return {
        x: 0.5 * Math.cos(a) * s + 0.22 * s + (rnd() - 0.5) * 0.12 - 0.02,
        y: -0.55 * Math.sin(a) * s + 0.16 * s + (rnd() - 0.5) * 0.12,
        c,
      };
    }),
};
