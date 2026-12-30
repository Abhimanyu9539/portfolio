// Small moving pictures, one for each skill. Each draws what the skill does.
import { seeded } from './net.js';
import { stamp } from './glyphs.js';

const TAU = Math.PI * 2,
  mix = (a, b, t) => a + (b - a) * t,
  clamp = (v) => Math.min(1, Math.max(0, v)),
  ease = (v) => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };
const icons = Object.fromEntries(
  Object.entries({
    find: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20',
    web: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM4 12h16M12 4c-5 5-5 11 0 16M12 4c5 5 5 11 0 16',
    code: 'M9 7l-5 5 5 5M15 7l5 5-5 5',
    base: 'M5 7c0-4 14-4 14 0v10c0 4-14 4-14 0zM5 7c0 4 14 4 14 0M5 12c0 4 14 4 14 0',
  }).map(([k, d]) => [k, new Path2D(d)]),
);
const dot = (c, x, y, r, fill) => {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fillStyle = fill;
  c.fill();
};
const token = (c, x, y, a, fill, l = 6, w = 5) => {
  c.beginPath();
  c.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l);
  c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
  c.lineWidth = w;
  c.strokeStyle = fill;
  c.stroke();
};
const stars = Array.from({ length: 52 }, ((r) => () => [0.05 + r() * 0.9, 0.07 + r() * 0.86])(seeded(17)));
// One run of gradient descent down a bumpy curve, worked out once.
const slope = (u) => 0.2 + 2.1 * (u - 0.68) ** 2 + 0.085 * Math.cos(u * 17),
  run = (() => {
    let u = 0.045,
      v = 0;
    const out = [u];
    for (let i = 0; i < 190; i++) {
      const g = (slope(u + 1e-3) - slope(u - 1e-3)) / 2e-3;
      v = 0.94 * v - 0.00085 * g;
      u += v;
      out.push(u);
    }
    return out;
  })();

// What the model says next, with the words it nearly said. Each line: the choice first, then two others, with made-up odds.
const story = [
  ['An', 62, 'The', 24, 'My', 8],
  ['agent', 71, 'answer', 12, 'expert', 7],
  ['plans', 58, 'writes', 21, 'is', 9],
  ['each', 49, 'the', 31, 'its', 12],
  ['step', 74, 'move', 14, 'task', 6],
  ['and', 52, 'then', 24, 'before', 13],
  ['checks', 57, 'runs', 22, 'sends', 11],
  ['its', 63, 'the', 20, 'every', 8],
  ['answer.', 66, 'work.', 19, 'sources.', 9],
].map((r) => [
  [r[0], r[1]],
  [r[2], r[3]],
  [r[4], r[5]],
]);

export const scenes = {
  // A robot that decides which tool to call, sends a token, and gets an answer back.
  Agents(c, w, h, t, q) {
    const cx = w / 2,
      cy = h / 2,
      tools = [
        ['find', -0.37, -0.24],
        ['base', 0.37, -0.24],
        ['web', 0.37, 0.25],
        ['code', -0.37, 0.25],
      ],
      n = t / 1.45,
      k = Math.floor(n) % 4,
      e = n % 1,
      go = e < 0.5 ? ease(e * 2) : ease(2 - e * 2);
    tools.forEach(([name, x, y], i) => {
      const X = cx + x * w,
        Y = cy + y * h,
        on = i === k,
        bend = (u) => [mix(cx, X, u), mix(cy, Y, ease(u))];
      c.beginPath();
      for (let j = 0; j <= 14; j++) c.lineTo(...bend(j / 14));
      c.lineWidth = on ? 2 : 1.2;
      c.strokeStyle = on ? q.tint(i % 2 ? 1 : -1, 0.75) : `rgb(${q.line} / .2)`;
      c.stroke();
      if (on) {
        const u = 0.16 + go * 0.66,
          [px, py] = bend(u),
          [qx, qy] = bend(u + 0.02);
        token(c, px, py, Math.atan2(qy - py, qx - px), q.tint(e < 0.5 ? -1 : 1, 1));
      }
      const lit = on ? ease(1 - Math.abs(e - 0.5) * 2.4) : 0;
      dot(c, X, Y, 19 + lit * 3, q.card);
      c.beginPath();
      c.arc(X, Y, 19 + lit * 3, 0, TAU);
      c.lineWidth = 1.4 + lit;
      c.strokeStyle = lit > 0.05 ? q.tint(i % 2 ? 1 : -1, 1) : `rgb(${q.line} / .55)`;
      c.stroke();
      c.save();
      c.translate(X - 10, Y - 10);
      c.scale(0.835, 0.835);
      c.lineWidth = 1.9;
      c.strokeStyle = q.ink;
      c.stroke(icons[name]);
      c.restore();
    });
    const [, tx, ty] = tools[k],
      bob = Math.sin(t * 2.2) * 1.5;
    c.fillStyle = q.ink;
    c.beginPath();
    c.roundRect(cx - 37, cy - 11 + bob, 74, 22, 8);
    c.fill();
    c.beginPath();
    c.roundRect(cx - 31, cy - 25 + bob, 62, 50, 18);
    c.fill();
    for (const s of [-1, 1])
      token(c, cx + s * 10 + Math.sign(tx) * 6, cy + Math.sign(ty) * 4 + bob, Math.PI / 2, q.eye, 4.5, 6.5);
  },
  // Nearest neighbours, found again for every frame.
  Retrieval(c, w, h, t, q) {
    const x = w * (0.5 + 0.33 * Math.sin(t * 0.55)),
      y = h * (0.5 + 0.27 * Math.sin(t * 0.83 + 1)),
      all = stars
        .map(([a, b], i) => {
          const X = a * w,
            Y = b * h;
          return { X, Y, i, d: Math.hypot(X - x, (Y - y) * 1.15) };
        })
        .sort((a, b) => a.d - b.d),
      near = all.slice(0, 6),
      R = near[5].d + 7;
    c.beginPath();
    c.arc(x, y, R, 0, TAU);
    c.fillStyle = q.tint(0, 0.1);
    c.fill();
    c.lineWidth = 1.2;
    c.strokeStyle = q.tint(0, 0.45);
    c.stroke();
    for (const p of all.slice(6)) dot(c, p.X, p.Y, 2.7, `rgb(${q.line} / .26)`);
    near.forEach((p, i) => {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(p.X, p.Y);
      c.lineWidth = 2.6 - i * 0.32;
      c.strokeStyle = q.tint(1 - i * 0.4, 0.75);
      c.stroke();
      dot(c, p.X, p.Y, 6 - i * 0.45, q.tint(1 - i * 0.4, 1));
    });
    dot(c, x, y, 9.5, q.ink);
    c.save();
    c.translate(x - 5.5, y - 5.5);
    c.scale(0.46, 0.46);
    c.lineWidth = 3;
    c.strokeStyle = q.card;
    c.stroke(icons.find);
    c.restore();
  },
  // A test run: thirty complaints with known answers. Twenty-seven reach the right department, as in Resolvr's published result.
  Evaluation(c, w, h, t, q) {
    const across = 10,
      gap = Math.min(w * 0.086, h * 0.205),
      x0 = w / 2 - (gap * (across - 1)) / 2,
      y0 = h * 0.17,
      p = t % 6.2,
      done = clamp(p / 3.6) * 30,
      gone = ease((p - 5.8) / 0.4),
      miss = [8, 17, 25],
      r = gap * 0.39;
    let right = 0;
    for (let i = 0; i < 30; i++) {
      const x = x0 + (i % across) * gap,
        y = y0 + Math.floor(i / across) * gap,
        e = clamp((done - i) * 1.4) * (1 - gone),
        bad = miss.includes(i),
        pop = 1 + 0.35 * Math.sin(Math.min(1, e) * Math.PI);
      if (done >= i + 0.6 && !bad) right++;
      c.beginPath();
      c.roundRect(x - r * pop, y - r * pop, r * 2 * pop, r * 2 * pop, r * 0.6);
      c.fillStyle = `rgb(${q.line} / .1)`;
      c.fill();
      if (e <= 0) continue;
      c.globalAlpha = e;
      c.fillStyle = q.tint(bad ? -1 : 1, 1);
      c.fill();
      c.lineWidth = 2.2;
      c.lineJoin = 'round';
      c.strokeStyle = q.card;
      c.beginPath();
      if (bad) {
        c.moveTo(x - r * 0.4, y - r * 0.4);
        c.lineTo(x + r * 0.4, y + r * 0.4);
        c.moveTo(x + r * 0.4, y - r * 0.4);
        c.lineTo(x - r * 0.4, y + r * 0.4);
      } else {
        c.moveTo(x - r * 0.46, y + r * 0.02);
        c.lineTo(x - r * 0.12, y + r * 0.38);
        c.lineTo(x + r * 0.48, y - r * 0.34);
      }
      c.stroke();
      c.globalAlpha = 1;
    }
    c.fillStyle = q.ink;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '600 17px "Instrument Sans Variable", sans-serif';
    c.fillText(`${Math.round(right * (1 - gone))} of 30 right`, w / 2, h * 0.86);
  },
  // A language model at work: weigh the next word, choose one, go again.
  'Language models'(c, w, h, t, q) {
    const n = Math.floor(t / 1.7) % story.length,
      e = (t / 1.7) % 1,
      picks = story[n],
      top = h * 0.24,
      H = 27,
      slot = w * 0.62,
      fly = ease((e - 0.72) / 0.24);
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.font = '600 14px "Instrument Sans Variable", sans-serif';
    const pill = (x, y, W, fill, ink, word) => {
        c.beginPath();
        c.roundRect(x, y - H / 2, W, H, 9);
        c.fillStyle = fill;
        c.fill();
        if (word) {
          c.fillStyle = ink;
          c.fillText(word, x + 9, y + 0.5);
        }
      },
      width = (s) => c.measureText(s).width + 18,
      W = width(picks[0][0]),
      shift = fly * (W + 5);
    let x = slot - 5 - shift;
    for (let i = 1; i < 7; i++) {
      const word = story[(n - i + story.length * 2) % story.length][0][0],
        ww = width(word);
      x -= ww;
      if (x + ww < 0) break;
      c.globalAlpha = clamp((x + ww * 0.4) / (w * 0.16));
      pill(x, top, ww, q.card, q.ink, word);
      x -= 5;
    }
    c.globalAlpha = 1;
    c.setLineDash([4, 4]);
    c.beginPath();
    c.roundRect(slot, top - H / 2, 40, H, 9);
    c.lineWidth = 1.5;
    c.strokeStyle = `rgb(${q.line} / .45)`;
    c.stroke();
    c.setLineDash([]);
    picks.forEach(([word, p], i) => {
      const y = h * 0.52 + i * h * 0.185,
        grow = ease((e - i * 0.05) / 0.3),
        chosen = i === 0 && e > 0.44,
        left = w * 0.09,
        full = w * 0.4;
      c.globalAlpha = i ? 1 - fly * 0.7 : 1;
      c.fillStyle = q.ink;
      c.fillText(word, left, y);
      c.beginPath();
      c.roundRect(left + w * 0.24, y - 5, full, 10, 5);
      c.fillStyle = `rgb(${q.line} / .1)`;
      c.fill();
      c.beginPath();
      c.roundRect(left + w * 0.24, y - 5, Math.max(10, ((full * p) / 80) * grow), 10, 5);
      c.fillStyle = chosen ? q.tint(1, 1) : q.tint(0, 0.5);
      c.fill();
      c.fillStyle = q.ink;
      c.fillText(`${Math.round(p * grow)}%`, left + w * 0.24 + full + 9, y);
      c.globalAlpha = 1;
    });
    if (e > 0.72)
      pill(
        mix(w * 0.09 - 9, slot - shift, fly),
        mix(h * 0.52, top, fly),
        W,
        q.tint(1, 1),
        '#ffffff',
        picks[0][0],
      );
  },
  // Private details are covered up as they pass the shield. Everything else goes through as it is.
  Guardrails(c, w, h, t, q) {
    const X = w * 0.5,
      rows = [
        [0.2, 0.9, ['Refund is late', 'PAN ABCDE1234F', 'Order #48213']],
        [0.5, 1.15, ['Aadhaar 1234 5678', 'Pickup confirmed', 'UPI PIN 4321']],
        [0.8, 1, ['Charged twice', 'Card 4111 1111', 'Wrong colour']],
      ];
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.font = '600 13.5px "Instrument Sans Variable", sans-serif';
    c.setLineDash([2, 7]);
    c.beginPath();
    c.moveTo(X, 4);
    c.lineTo(X, h - 4);
    c.lineWidth = 2;
    c.strokeStyle = `rgb(${q.line} / .4)`;
    c.stroke();
    c.setLineDash([]);
    let hit = 0;
    rows.forEach(([fy, speed, words], r) => {
      const y = h * fy,
        step = w * 0.74,
        long = step * words.length;
      words.forEach((word, i) => {
        const W = c.measureText(word).width + 20,
          x = ((t * 27 * speed + i * step + r * w * 0.31) % long) - W,
          secret = /\d{4}/.test(word) && !word.startsWith('Order');
        if (x > w) return;
        if (secret) hit = Math.max(hit, 1 - Math.abs(x + W / 2 - X) / 34);
        const box = (fill) => {
          c.beginPath();
          c.roundRect(x, y - 14, W, 28, 10);
          c.fillStyle = fill;
          c.fill();
        };
        box(q.card);
        if (secret) {
          c.fillStyle = q.tint(-1, 0.16);
          c.fill();
          c.lineWidth = 1.6;
          c.strokeStyle = q.tint(-1, 1);
          c.stroke();
        }
        c.fillStyle = q.ink;
        c.fillText(word, x + 10, y + 0.5);
        if (secret && x + W > X) {
          c.save();
          c.beginPath();
          c.rect(X, 0, w, h);
          c.clip();
          box(q.ink);
          for (let k = 0; k < 5; k++) dot(c, x + W / 2 + (k - 2) * 11, y, 2.8, q.card);
          c.restore();
        }
      });
    });
    const k = clamp(hit),
      R = 23 + k * 3;
    dot(c, X, h / 2, R, q.card);
    c.beginPath();
    c.arc(X, h / 2, R, 0, TAU);
    c.lineWidth = 2 + k;
    c.strokeStyle = k > 0.05 ? q.tint(1, 1) : `rgb(${q.line} / .6)`;
    c.stroke();
    stamp(c, 'shield', X, h / 2, 29, k > 0.05 ? q.tint(1, 1) : q.ink, 1.9);
  },
  // A ball rolling down a loss curve.
  'Machine learning'(c, w, h, t, q) {
    const X = (u) => 8 + u * (w - 16),
      Y = (u) => h * (0.98 - Math.min(1.3, slope(u)) * 0.72),
      n = Math.floor(clamp((t % 5) / 3.6) * (run.length - 1)),
      u = run[n];
    c.beginPath();
    for (let i = 0; i <= 80; i++) c.lineTo(X(i / 80), Y(i / 80));
    c.lineWidth = 2;
    c.strokeStyle = `rgb(${q.line} / .7)`;
    c.stroke();
    c.lineTo(X(1), h);
    c.lineTo(X(0), h);
    c.closePath();
    c.fillStyle = q.tint(1, 0.1);
    c.fill();
    for (let i = 0; i < n; i += 5)
      dot(c, X(run[i]), Y(run[i]) - 9, 2.2, q.tint(-1 + (2 * i) / run.length, 0.8));
    const lift = (Y(u + 0.004) - Y(u - 0.004)) / (X(u + 0.004) - X(u - 0.004)),
      a = Math.atan(lift) - Math.PI / 2,
      bx = X(u) + Math.cos(a) * 10,
      by = Y(u) + Math.sin(a) * 10;
    dot(c, bx, by, 9.5, q.tint(-1 + (2 * n) / run.length, 1));
    dot(c, bx - 3, by - 3.4, 2.4, 'rgb(255 255 255 / .75)');
  },
  // A request goes through the API to the database, and the answer comes back.
  'Backend and data'(c, w, h, t, q) {
    const cy = h / 2,
      L = w * 0.15,
      M = w * 0.5,
      D = w * 0.85,
      e = (t / 2.6) % 1,
      out = e < 0.5,
      u = out ? ease(e * 2) : ease(2 - e * 2),
      hit = ease(1 - Math.abs(e - 0.5) * 6),
      pass = ease(1 - Math.abs(Math.abs(e - 0.5) - 0.25) * 9);
    c.lineWidth = 1.3;
    c.strokeStyle = `rgb(${q.line} / .28)`;
    c.beginPath();
    c.moveTo(L, cy);
    c.lineTo(D, cy);
    c.stroke();
    for (let i = 0; i < 3; i++) {
      const v = clamp(u - (out ? i : -i) * 0.045);
      token(c, mix(L + 34, D - 30, v), cy, 0, q.tint(out ? -1 : 1, 1 - i * 0.28));
    }
    const box = (x, W, H, r, lit) => {
      c.beginPath();
      c.roundRect(x - W / 2, cy - H / 2, W, H, r);
      c.fillStyle = q.card;
      c.fill();
      c.lineWidth = 1.5 + lit;
      c.strokeStyle = lit > 0.05 ? q.tint(0, 1) : `rgb(${q.line} / .7)`;
      c.stroke();
    };
    box(L, 58, 46, 9, 0);
    c.beginPath();
    c.moveTo(L - 29, cy - 11);
    c.lineTo(L + 29, cy - 11);
    c.lineWidth = 1.2;
    c.strokeStyle = `rgb(${q.line} / .5)`;
    c.stroke();
    for (let i = 0; i < 3; i++) dot(c, L - 22 + i * 6, cy - 17, 1.6, `rgb(${q.line} / .6)`);
    for (const [i, W] of [
      [0, 34],
      [1, 24],
    ])
      token(c, L - 18 + W / 2, cy + 1 + i * 10, 0, `rgb(${q.line} / .3)`, W / 2, 4);
    box(M, 64, 38, 12, pass);
    c.fillStyle = q.ink;
    c.font = '700 16px "Instrument Sans Variable", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('API', M, cy + 1);
    const W = 25,
      H = 8;
    for (let i = 2; i >= 0; i--) {
      const Y = cy - 14 + i * 14;
      c.beginPath();
      c.ellipse(D, Y + 11, W, H, 0, 0, Math.PI);
      c.lineTo(D - W, Y);
      c.ellipse(D, Y, W, H, 0, Math.PI, TAU);
      c.lineTo(D + W, Y + 11);
      c.closePath();
      c.fillStyle = hit > 0.02 && i === Math.floor(t / 2.6) % 3 ? q.tint(1, hit) : q.card;
      c.fill();
      c.lineWidth = 1.5;
      c.strokeStyle = `rgb(${q.line} / .75)`;
      c.stroke();
      c.beginPath();
      c.ellipse(D, Y, W, H, 0, 0, TAU);
      c.fillStyle = q.card;
      c.fill();
      c.stroke();
    }
  },
  // Containers landing on a cluster, one after another.
  Infrastructure(c, w, h, t, q) {
    const s = Math.min(h * 0.185, w * 0.085),
      p = t % 6.6,
      gone = ease((p - 6) / 0.55),
      at = (i, j) => [w / 2 + (i - j) * s * 1.06 - s * 0.5, h * 0.3 + (i + j) * s * 0.61],
      face = (pts, fill) => {
        c.beginPath();
        pts.forEach((a) => c.lineTo(...a));
        c.closePath();
        c.fillStyle = fill;
        c.fill();
        c.lineWidth = 1.2;
        c.lineJoin = 'round';
        c.strokeStyle = `rgb(${q.line} / .6)`;
        c.stroke();
      };
    {
      const [x, y] = at(1, 0.5),
        a = s * 3.05,
        b = s * 1.75;
      face(
        [
          [x, y - b + s * 0.95],
          [x + a, y + s * 0.95],
          [x, y + b + s * 0.95],
          [x - a, y + s * 0.95],
        ],
        `rgb(${q.line} / .07)`,
      );
    }
    [
      [0, 0],
      [1, 0],
      [0, 1],
      [2, 0],
      [1, 1],
      [2, 1],
    ].forEach(([i, j], n) => {
      const e = clamp((p - n * 0.5) / 0.55);
      if (e <= 0) return;
      const b = e < 0.7 ? (1 - (e / 0.7) ** 2) * 62 : Math.sin(((e - 0.7) / 0.3) * Math.PI) * 5,
        [x, y0] = at(i, j),
        y = y0 - b,
        v = -1 + n * 0.4,
        d = s * 0.6;
      c.globalAlpha = Math.min(1, e * 3) * (1 - gone);
      const lid = [
        [x, y - d],
        [x + s, y],
        [x, y + d],
        [x - s, y],
      ];
      face(lid, q.card);
      face(lid, q.tint(v, 0.42));
      for (const [k, m] of [
        [-1, 0.95],
        [1, 0.7],
      ]) {
        const f = [
          [x + k * s, y],
          [x, y + d],
          [x, y + d + s * 0.95],
          [x + k * s, y + s * 0.95],
        ];
        face(f, q.card);
        face(f, q.tint(v, m));
      }
      for (let l = 0; l < 2; l++)
        token(
          c,
          x + s * (0.36 + l * 0.3),
          y + d * (0.86 - l * 0.3) + s * 0.3,
          -0.52,
          Math.sin(t * 5 + n * 2 + l * 3) > -0.2 ? '#ffffff' : 'rgb(255 255 255 / .35)',
          1.6,
          2.6,
        );
      c.globalAlpha = 1;
    });
  },
};
// A moment in each scene that makes sense as a still picture.
export const still = {
  Agents: 0.62,
  Retrieval: 2.1,
  'Language models': 4.1,
  Guardrails: 5.2,
  Evaluation: 4.6,
  'Machine learning': 3.7,
  'Backend and data': 1.02,
  Infrastructure: 4.4,
};
