// The experience section: a road the robot rides down as you scroll, and a moving picture of each job.
import { jobs, highlights, shipped, projects } from './data.js';
import { svg, stamp, face } from './glyphs.js';
import { flatHead } from './flat.js';
import { chip } from './chip.js';
import { calm, whileSeen, fit } from './ticker.js';

const TAU = Math.PI * 2,
  mix = (a, b, t) => a + (b - a) * t,
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  ease = (v) => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };
export const workHTML = `<div class="road"><div class="rail" aria-hidden="true"><i></i><div class="rider">${flatHead('rider')}</div></div><div class="stops">${jobs
  .map(
    (j) => `<article class="role" id="s-${j.id}">
    <div class="tell" data-quiet><p class="where">${j.when}, ${j.place}</p><h3>${j.role}</h3><p class="at">${j.at}</p><dl class="nums">${highlights[j.id].map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>
      <ul>${j.points.map((t) => `<li>${t}</li>`).join('')}</ul><div class="chips">${j.tech.map(chip).join('')}</div>
      ${shipped[j.id] ? `<p class="shipped"><span>Shipped</span>${shipped[j.id].map((id) => `<a href="#s-${id}">${projects.find((p) => p.id === id).title}${svg('arrow')}</a>`).join('')}</p>` : ''}</div>
    <div class="picture"><canvas data-job="${j.id}" role="img" aria-label="${{ amns: 'Two systems, a language model and a vector database exchanging messages inside a company network. Nothing crosses the wall.', primal: 'A model connecting people on the left to the items it recommends on the right.', accenture: 'A dashboard with a bar chart, a line chart and a ring chart.' }[j.id]}"></canvas></div></article>`,
  )
  .join('')}</div></div>`;

const label = (c, s, x, y, q, align = 'center', weight = 600, size = 13.5) => {
  c.font = `${weight} ${size}px "Instrument Sans Variable", sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = q.ink;
  c.fillText(s, x, y);
};
const token = (c, x, y, a, fill, l = 7, w = 6) => {
  c.beginPath();
  c.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l);
  c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
  c.lineWidth = w;
  c.strokeStyle = fill;
  c.stroke();
};
const curve = (x0, y0, x1, y1) => (u) => [mix(x0, x1, u), mix(y0, y1, ease(u))];
const trace = (c, f) => {
  c.beginPath();
  for (let i = 0; i <= 18; i++) c.lineTo(...f(i / 18));
};

const pictures = {
  // On-prem: two systems share one language model and one vector database, and nothing gets past the wall.
  amns(c, w, h, t, q) {
    const s = clamp(Math.min(w / 480, h / 340), 0.62, 1.15),
      x0 = 12,
      y0 = 12,
      x1 = Math.min(w * 0.83, w - 80),
      y1 = h - 12,
      cx = mix(x0, x1, 0.5),
      cy = h * 0.55;
    c.beginPath();
    c.roundRect(x0, y0, x1 - x0, y1 - y0, 26);
    c.fillStyle = q.card;
    c.fill();
    c.lineWidth = 2.4;
    c.strokeStyle = q.ink;
    c.stroke();
    label(c, 'Company network', x0 + 20, y0 + 24, q, 'left');
    [
      ['person', 'HR policy', 0.17, 0.32],
      ['docs', 'Documents', 0.17, 0.78],
      ['base', 'Vectors', 0.83, 0.55],
    ].forEach(([g, name, a, b], i) => {
      const x = Math.min(x1 - 34, Math.max(x0 + 48, mix(x0, x1, a))),
        y = b * h,
        f = curve(x, y, cx, cy);
      trace(c, f);
      c.lineWidth = 1.5;
      c.strokeStyle = `rgb(${q.line} / .24)`;
      c.stroke();
      const e = (t / 2.7 + i / 3) % 1,
        out = e < 0.42,
        u = out ? ease(e / 0.42) : 1 - ease((e - 0.56) / 0.42),
        go = e > 0.42 && e < 0.56;
      if (!go) {
        const p = mix(0.16, 0.8, u),
          [px, py] = f(p),
          [qx, qy] = f(p + 0.02);
        token(c, px, py, Math.atan2(qy - py, qx - px), q.tint(out ? -0.9 : 0.9, 1));
      }
      const pop = ease(1 - Math.min(e, 1 - e) * 9),
        r = (24 + pop * 4) * s;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fillStyle = q.card;
      c.fill();
      if (pop > 0.02) {
        c.fillStyle = q.tint(0.9, 0.25 * pop);
        c.fill();
      }
      c.lineWidth = 1.8;
      c.strokeStyle = pop > 0.05 ? q.tint(0.9, 1) : q.ink;
      c.stroke();
      stamp(c, g, x, y, 25 * s, q.ink);
      label(c, name, x, y + r + 14, q, 'center', 500, 13);
    });
    face(c, cx, cy + Math.sin(t * 2) * 2, 1.32 * s, q, [Math.sin(t * 0.9), 0.1]);
    const wx = x1,
      wy = h * 0.27,
      e = (t % 3.4) / 3.4,
      k = e < 0.42 ? ease(e / 0.42) : 1 - ease((e - 0.42) / 0.4),
      bx = mix(cx + 40 * s, wx - 21, k),
      hit = clamp(1 - Math.abs(e - 0.42) * 12),
      ox = Math.min(w * 0.925, w - 30); // a message heads for the outside, and bounces back
    c.setLineDash([3, 8]);
    c.beginPath();
    c.moveTo(wx + 18, wy);
    c.lineTo(ox - 24 * s, wy);
    c.lineWidth = 2;
    c.strokeStyle = `rgb(${q.line} / .3)`;
    c.stroke();
    c.setLineDash([]);
    if (e < 0.84) token(c, bx, mix(cy - 30 * s, wy, ease(k * 1.4)), 0, q.tint(0, 0.95));
    if (hit > 0) {
      c.beginPath();
      c.arc(wx, wy, 18 + (1 - hit) * 16, 0, TAU);
      c.lineWidth = 2.5;
      c.strokeStyle = q.tint(0, hit);
      c.stroke();
    }
    c.beginPath();
    c.arc(wx, wy, 16, 0, TAU);
    c.fillStyle = q.ink;
    c.fill();
    stamp(c, 'lock', wx, wy - 0.5, 19, q.card, 2);
    c.save();
    c.globalAlpha = 0.65;
    stamp(c, 'cloud', ox, wy, 46 * s, q.ink, 1.3);
    c.restore();
    label(c, 'Internet', ox, wy + 29 * s, q, 'center', 500, 13);
  },
  // Recommendations: one person at a time, through the model, to the things they will probably like.
  primal(c, w, h, t, q) {
    const s = clamp(Math.min(w / 480, h / 340), 0.62, 1.15),
      P = 5,
      N = ['book', 'music', 'film', 'mug', 'plant', 'lamp'],
      n = Math.floor(t / 2.6),
      who = n % P,
      e = (t / 2.6) % 1,
      ux = w * 0.1,
      ix = w * 0.89,
      Y = (i, m) => h * 0.1 + ((i + 0.5) * h * 0.8) / m,
      likes = N.map((_, i) => ((who * 37 + i * 53 + 11) % 97) / 97),
      best = [...likes.keys()].sort((a, b) => likes[b] - likes[a]).slice(0, 3),
      nets = [0.32, 0.46, 0.6].map((x, k) =>
        Array.from({ length: k === 1 ? 5 : 4 }, (_, i) => [
          x * w,
          h * 0.5 + (i - (k === 1 ? 2 : 1.5)) * h * 0.155,
        ]),
      );
    c.lineWidth = 1;
    c.strokeStyle = `rgb(${q.line} / .13)`;
    for (let i = 0; i < P; i++)
      for (const [x, y] of nets[0]) {
        c.beginPath();
        c.moveTo(ux, Y(i, P));
        c.lineTo(x, y);
        c.stroke();
      }
    for (const k of [0, 1])
      for (const a of nets[k])
        for (const b of nets[k + 1]) {
          c.beginPath();
          c.moveTo(...a);
          c.lineTo(...b);
          c.stroke();
        }
    const lit = (a, b, from, v, wide = 2.2) => {
      const u = ease((e - from) / 0.2);
      if (u <= 0) return;
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(mix(a[0], b[0], u), mix(a[1], b[1], u));
      c.lineWidth = wide;
      c.strokeStyle = q.tint(v, 0.8 * (1 - ease((e - 0.93) / 0.07)));
      c.stroke();
    };
    nets[0].forEach((b, i) => {
      if ((i + who) % 2) lit([ux, Y(who, P)], b, 0.02, -0.9);
    });
    nets[0].forEach((a, i) =>
      nets[1].forEach((b, j) => {
        if ((i + who) % 2 && (j + who + i) % 3 === 0) lit(a, b, 0.17, -0.4);
      }),
    );
    nets[1].forEach((a, i) =>
      nets[2].forEach((b, j) => {
        if ((i + j + who) % 3 === 0) lit(a, b, 0.31, 0.1);
      }),
    );
    best.forEach((i, k) =>
      lit(nets[2][(i + who) % 4], [ix - 24 * s, Y(i, 6)], 0.46 + k * 0.05, 0.9 - k * 0.3, 4 - k),
    );
    nets.forEach((col, k) =>
      col.forEach(([x, y]) => {
        c.beginPath();
        c.arc(x, y, 7.5 * s, 0, TAU);
        c.fillStyle = q.card;
        c.fill();
        const on = ease(1 - Math.abs(e - 0.2 - k * 0.14) * 7);
        if (on > 0) {
          c.fillStyle = q.tint(k - 1, on);
          c.fill();
        }
        c.lineWidth = 1.5;
        c.strokeStyle = `rgb(${q.line} / .6)`;
        c.stroke();
      }),
    );
    for (let i = 0; i < P; i++) {
      const on = i === who,
        r = (on ? 23 : 18) * s,
        y = Y(i, P);
      c.beginPath();
      c.arc(ux, y, r, 0, TAU);
      c.fillStyle = on ? q.ink : q.card;
      c.fill();
      c.lineWidth = 1.5;
      c.strokeStyle = q.ink;
      c.stroke();
      stamp(c, 'person', ux, y - 1, r * 1.25, on ? q.card : q.ink);
    }
    N.forEach((g, i) => {
      const k = best.indexOf(i),
        on = k < 0 ? 0 : ease((e - 0.62 - k * 0.05) / 0.12) * (1 - ease((e - 0.93) / 0.07)),
        z = 34 * s * (1 + on * 0.22),
        y = Y(i, 6);
      c.beginPath();
      c.roundRect(ix - z / 2, y - z / 2, z, z, 10 * s);
      c.fillStyle = q.card;
      c.fill();
      if (on) {
        c.fillStyle = q.tint(0.9 - k * 0.3, 0.28 * on);
        c.fill();
      }
      c.lineWidth = 1.5 + on;
      c.strokeStyle = on > 0.1 ? q.tint(0.9 - k * 0.3, 1) : `rgb(${q.line} / .55)`;
      c.stroke();
      stamp(c, g, ix, y, z * 0.64, q.ink);
    });
  },
  // Dashboards for enterprise teams.
  accenture(c, w, h, t, q) {
    const x = 14,
      y = 14,
      W = w - 28,
      H = h - 28,
      top = 34,
      pad = 16,
      card = (X, Y, A, B) => {
        c.beginPath();
        c.roundRect(X, Y, A, B, 14);
        c.fillStyle = `rgb(${q.line} / .05)`;
        c.fill();
      };
    c.beginPath();
    c.roundRect(x, y, W, H, 20);
    c.fillStyle = q.card;
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = q.ink;
    c.stroke();
    c.beginPath();
    c.moveTo(x, y + top);
    c.lineTo(x + W, y + top);
    c.lineWidth = 1.3;
    c.strokeStyle = `rgb(${q.line} / .35)`;
    c.stroke();
    [-0.9, 0, 0.9].forEach((v, i) => {
      c.beginPath();
      c.arc(x + 20 + i * 15, y + top / 2, 4.5, 0, TAU);
      c.fillStyle = q.tint(v, 1);
      c.fill();
    });
    const X = x + pad,
      Y = y + top + pad,
      A = (W - pad * 3) * 0.54,
      B = H - top - pad * 2,
      X2 = X + A + pad,
      A2 = W - pad * 3 - A,
      B2 = (B - pad) * 0.52;
    card(X, Y, A, B);
    card(X2, Y, A2, B2);
    card(X2, Y + B2 + pad, A2, B - B2 - pad);
    const n = 7,
      slot = (A - 28) / n,
      wide = Math.min(24, slot * 0.62);
    c.lineWidth = 1;
    c.strokeStyle = `rgb(${q.line} / .14)`;
    for (let i = 0; i < 4; i++) {
      const g = Y + B - 16 - (i * (B - 36)) / 3.4;
      c.beginPath();
      c.moveTo(X + 12, g);
      c.lineTo(X + A - 12, g);
      c.stroke();
    }
    for (let i = 0; i < n; i++) {
      const v = 0.34 + 0.09 * i + 0.09 * Math.sin(t * 0.9 + i * 1.3),
        z = (B - 40) * clamp(v, 0.12, 0.98) * ease(t * 1.3 - i * 0.12);
      c.beginPath();
      c.roundRect(X + 14 + slot * (i + 0.5) - wide / 2, Y + B - 16 - z, wide, z, [4, 4, 0, 0]);
      c.fillStyle = q.tint(-1 + (2 * i) / (n - 1), 0.92);
      c.fill();
    }
    const L = (u) => [
      X2 + 14 + u * (A2 - 28),
      Y + B2 * (0.74 - 0.46 * u - 0.1 * Math.sin(u * 9 + t * 0.7) - 0.03 * Math.sin(u * 23)),
    ];
    c.beginPath();
    for (let i = 0; i <= 40; i++) c.lineTo(...L(i / 40));
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.strokeStyle = q.tint(0.9, 1);
    c.stroke();
    c.lineTo(X2 + A2 - 14, Y + B2 - 10);
    c.lineTo(X2 + 14, Y + B2 - 10);
    c.closePath();
    c.fillStyle = q.tint(0.9, 0.12);
    c.fill();
    const [lx, ly] = L((t * 0.16) % 1);
    c.beginPath();
    c.arc(lx, ly, 6, 0, TAU);
    c.fillStyle = q.ink;
    c.fill();
    c.lineWidth = 2.5;
    c.strokeStyle = q.card;
    c.stroke();
    const B3 = B - B2 - pad,
      r = Math.min(B3 * 0.34, A2 * 0.2),
      dx = X2 + r + 22,
      dy = Y + B2 + pad + B3 / 2;
    let a = -Math.PI / 2;
    c.lineCap = 'butt';
    [
      [0.46 + 0.05 * Math.sin(t * 0.6), -0.9],
      [0.31, 0],
      [1, 0.9],
    ].forEach(([v, k], i) => {
      const b = i === 2 ? Math.PI * 1.5 : a + v * TAU;
      c.beginPath();
      c.arc(dx, dy, r, a + 0.05, b - 0.05);
      c.lineWidth = r * 0.5;
      c.strokeStyle = q.tint(k, 0.95);
      c.stroke();
      a = b;
    });
    c.lineCap = 'round';
    [0.9, 0.62, 0.74].forEach((v, i) => {
      const yy = dy + (i - 1) * Math.min(20, B3 * 0.23),
        xx = dx + r * 1.25 + 18;
      c.beginPath();
      c.arc(xx, yy, 4, 0, TAU);
      c.fillStyle = q.tint(i - 1, 1);
      c.fill();
      const end = Math.min(X2 + A2 - 14, xx + 12 + v * 60);
      if (end > xx + 14) {
        c.beginPath();
        c.moveTo(xx + 13, yy);
        c.lineTo(end, yy);
        c.lineWidth = 5;
        c.strokeStyle = `rgb(${q.line} / .22)`;
        c.stroke();
      }
    });
  },
};
const still = { amns: 1.3, primal: 2.1, accenture: 4 };

export function workView(root, q) {
  const redraw = [];
  for (const canvas of root.querySelectorAll('[data-job]')) {
    const c = canvas.getContext('2d'),
      id = canvas.dataset.job;
    let w = 1,
      h = 1,
      t = calm.matches ? still[id] : 0;
    const draw = (dt) => {
      t += dt;
      c.clearRect(0, 0, w, h);
      c.lineCap = 'round';
      pictures[id](c, w, h, t, q());
    };
    new ResizeObserver(() => {
      [w, h] = fit(canvas, c);
      draw(0);
    }).observe(canvas);
    whileSeen(canvas, draw);
    redraw.push(() => draw(0));
  }
  const rail = root.querySelector('.rail'),
    fill = rail.querySelector('i'),
    rider = rail.querySelector('.rider'),
    roles = [...root.querySelectorAll('.role')];
  const ride = () => {
    const r = rail.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) return;
    const b = rider.getBoundingClientRect(),
      y = b.top + b.height / 2;
    fill.style.height = `${clamp(y - r.top, 0, r.height)}px`;
    roles.forEach((el) => el.classList.toggle('passed', el.getBoundingClientRect().top + 44 < y + 6));
  };
  addEventListener('scroll', ride, { passive: true });
  addEventListener('resize', ride);
  ride();
  return () => redraw.forEach((d) => d());
}
