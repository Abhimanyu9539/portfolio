// The background. Every capsule is a token, the small piece of text a language model reads,
// and its colour is the neural network's current guess for that spot in the window.
// Tokens near the pointer are pulled into a ring around it. With nobody pointing, they orbit the robot.
import { calm } from './ticker.js';
import { seeded } from './net.js';
import { tinter } from './theme.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  };
const FONT = '600 14px "Instrument Sans Variable", system-ui, sans-serif';

export function tokenField(canvas, over, theme, { halo, guess, quiet, onRobot }) {
  const back = canvas.getContext('2d'),
    fore = over.getContext('2d');
  let c = back,
    used = false,
    w = 1,
    h = 1,
    dust = [],
    flights = [],
    sparks = [],
    last = 0,
    t = 0,
    spin = 0,
    turn = 0,
    still = [],
    feedTo = null;
  const ptr = { x: -999, y: -999, at: -1e9 },
    ring = { x: 0, y: 0, r: 90, wide: 120, k: 0, flat: 0 };

  function layout() {
    const dpr = Math.min(devicePixelRatio, 2),
      rnd = seeded(31);
    w = innerWidth;
    h = innerHeight;
    for (const [e, x] of [
      [canvas, back],
      [over, fore],
    ]) {
      e.width = w * dpr;
      e.height = h * dpr;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const n = clamp((w * h) / 1650, 190, 960),
      cols = Math.max(1, Math.round(Math.sqrt((n * w) / h))),
      down = Math.ceil(n / cols); // one token to a cell, so that none clump
    dust = Array.from({ length: cols * down }, (_, i) => {
      const hx = (((i % cols) + 0.5 + (rnd() - 0.5) * 0.9) * w) / cols,
        hy = ((Math.floor(i / cols) + 0.5 + (rnd() - 0.5) * 0.9) * h) / down;
      return {
        hx,
        hy,
        x: hx,
        y: hy,
        vx: 0,
        vy: 0,
        a: rnd() * 3.14,
        s: rnd(),
        q: rnd(),
        v: 0,
        big: 0,
        hush: 1,
        show: 1,
        called: false,
        wait: 0,
        gone: 0,
      };
    });
    if (calm.matches) draw(0);
  }
  const hushAt = (x, y) => {
    for (const b of still) if (x > b.l - 8 && x < b.r + 8 && y > b.t - 10 && y < b.b + 10) return b.k;
    return 1;
  }; // text on the page keeps the tokens beneath it quiet
  let tint = tinter(theme.tokens);

  function draw(dt) {
    t += dt;
    still = quiet();
    back.clearRect(0, 0, w, h);
    if (used) fore.clearRect(0, 0, w, h);
    used = false;
    for (const x of [back, fore]) {
      x.lineCap = 'round';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = FONT;
    }
    const H = halo(),
      live = performance.now() - ptr.at < 2600,
      home = H && !H.tilt && live && Math.hypot(ptr.x - H.x, ptr.y - H.y) < H.r,
      size = Math.min(w, h),
      free = live && !home,
      above = free && onRobot(ptr.x, ptr.y);
    const to = free
      ? { x: ptr.x, y: ptr.y, r: clamp(size * 0.08, 40, 74), wide: clamp(size * 0.2, 90, 185), flat: 0 }
      : H
        ? { x: H.x, y: H.y, r: H.r, wide: clamp(size * 0.09, 44, 84), flat: H.tilt ? 1 : 0 }
        : null;
    if (to) {
      if (ring.k < 0.02) Object.assign(ring, to);
      const f = 1 - Math.exp(-dt * (live ? 9 : 3.2));
      for (const k of ['x', 'y', 'r', 'wide', 'flat']) ring[k] = mix(ring[k], to[k], f);
    }
    ring.k = mix(ring.k, to ? 1 : 0, 1 - Math.exp(-dt * 4));
    spin = ring.k < 0.02 ? 0 : spin + dt * (0.2 + ring.flat * 0.22);
    turn = (turn + 1) % 6;
    const reach = ring.r + ring.wide * 1.7,
      lean = -0.2,
      cl = Math.cos(lean),
      sl = Math.sin(lean);
    const calmOnes = new Map(); // tokens at rest, gathered by colour and drawn together
    dust.forEach((p, i) => {
      if (i % 6 === turn || !dt) {
        const g = guess((p.x - w / 2) / (size * 0.42), (p.y - h / 2) / (size * 0.42)) * 2 - 1,
          v = clamp(Math.sign(g) * Math.min(1, Math.abs(g) * 2.2) * 0.75 + (p.s - 0.5) * 1.3, -1, 1);
        p.v = dt ? mix(p.v, v, 0.25) : v;
      }
      const n =
        Math.sin(p.hx * 0.0042 + t * 0.21) +
        Math.cos(p.hy * 0.0051 - t * 0.17) +
        Math.sin((p.hx + p.hy) * 0.0026 + t * 0.11);
      let gx = p.hx + Math.cos(n * 1.4) * 9,
        gy = p.hy + Math.sin(n * 1.4) * 9,
        ga = n * 1.4,
        big = 0,
        depth = -1;
      const dx = p.hx - ring.x,
        dy = p.hy - ring.y,
        d = Math.hypot(dx, dy) || 1;
      if (ring.k > 0.01 && d < reach) {
        // pulled into the ring
        const k = smooth((reach - d) / (ring.wide * 0.5)) * ring.k,
          th = Math.atan2(dy, dx) + spin + (p.s - 0.5) * 0.7,
          wave = Math.sin(th * 3 + t * 1.7) * 0.5 + Math.sin(th * 5 - t * 1.2) * 0.3,
          rr = ring.r + ring.wide * (0.08 + 0.92 * p.q ** 1.3) + wave * ring.wide * 0.14;
        // Round a pointer it is a flat burst. Round the robot it is a tilted orbit, like the rings of a planet, with a front and a back.
        const ex = Math.cos(th) * rr * mix(1, 1.12, ring.flat),
          ey = Math.sin(th) * rr * mix(1, 0.36, ring.flat),
          ox = mix(ex, ex * cl - ey * sl, ring.flat),
          oy = mix(ey, ex * sl + ey * cl, ring.flat) + ring.flat * ring.r * 0.16;
        gx = mix(gx, ring.x + ox, k);
        gy = mix(gy, ring.y + oy, k);
        if (k > 0.3) {
          ga = ring.flat > 0.5 ? Math.atan2(Math.cos(th) * 0.36, -Math.sin(th) * 1.12) + lean : th;
          depth = Math.sin(th);
        }
        big =
          k *
          (1 - p.q * 0.55) *
          (0.66 + 0.34 * Math.sin(th * 4 - t * 2.4 + p.s * 5)) *
          mix(1, 0.62 + 0.38 * Math.sin(th), ring.flat);
      }
      if (p.called && (p.wait -= dt) <= 0) {
        // on its way into the robot
        const f = feedTo(),
          fx = f.x - p.x,
          fy = f.y - p.y,
          l = Math.hypot(fx, fy) || 1,
          v = Math.min(l, (260 + (p.gone += dt) * 1900) * dt);
        p.x += (fx / l) * v;
        p.y += (fy / l) * v;
        p.a = Math.atan2(fy, fx);
        big = 0.9;
        if (l < 26) {
          p.called = false;
          p.x = p.hx;
          p.y = p.hy;
          p.vx = p.vy = p.show = 0;
        }
      } else {
        const stiff = 26 + p.s * 30,
          drag = 8.5;
        p.vx += ((gx - p.x) * stiff - p.vx * drag) * dt;
        p.vy += ((gy - p.y) * stiff - p.vy * drag) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        let da = ga - p.a;
        da -= Math.PI * Math.round(da / Math.PI);
        p.a += da * Math.min(1, dt * 7);
      }
      p.big = mix(p.big, big, Math.min(1, dt * 9));
      p.show = Math.min(1, p.show + dt * 0.8);
      p.hush = mix(p.hush, hushAt(p.x, p.y), dt ? Math.min(1, dt * 8) : 1);
      const front = p.called || ((above ? depth > -1 : depth > 0 && ring.flat > 0.5) && onRobot(p.x, p.y)),
        L = (2.2 + p.s * 1.8) * (1 + p.big * 2.5),
        a = (theme.rest * (0.5 + p.s * 0.5) + p.big * 0.75) * (front ? 1 : mix(0.1, 1, p.hush)) * p.show;
      if (a < 0.015) return;
      c = front ? fore : back;
      used ||= front;
      const ux = Math.cos(p.a) * L,
        uy = Math.sin(p.a) * L;
      const colour = tint(p.v, a);
      if (!front && p.big < 0.03) {
        let same = calmOnes.get(colour);
        if (!same) calmOnes.set(colour, (same = []));
        same.push(p.x - ux, p.y - uy, p.x + ux, p.y + uy);
        return;
      }
      c.beginPath();
      c.moveTo(p.x - ux, p.y - uy);
      c.lineTo(p.x + ux, p.y + uy);
      c.lineWidth = 1.7 + p.big * 2.9;
      c.strokeStyle = colour;
      c.stroke();
    });
    back.lineWidth = 1.7;
    for (const [colour, at] of calmOnes) {
      back.beginPath();
      for (let i = 0; i < at.length; i += 4) {
        back.moveTo(at[i], at[i + 1]);
        back.lineTo(at[i + 2], at[i + 3]);
      }
      back.strokeStyle = colour;
      back.stroke();
    }
    // Words the search matched, on their way to the robot.
    // A handful of tokens thrown in the air.
    sparks = sparks.filter((p) => (p.t += dt) < p.long);
    if (sparks.length) used = true;
    for (const p of sparks) {
      p.vy += 760 * dt;
      p.vx *= 1 - 1.1 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.spin * dt;
      const ux = Math.cos(p.a) * p.l,
        uy = Math.sin(p.a) * p.l;
      fore.beginPath();
      fore.moveTo(p.x - ux, p.y - uy);
      fore.lineTo(p.x + ux, p.y + uy);
      fore.lineWidth = p.l * 0.85;
      fore.strokeStyle = tint(p.v, Math.min(1, (p.long - p.t) * 2.4));
      fore.stroke();
    }
    flights = flights.filter((f) => (f.t += dt) < f.long);
    if (flights.length) used = true;
    for (const f of flights) {
      if (f.t < 0) continue;
      const e = f.t / f.long,
        g = feedTo(),
        k = e * e,
        s = 1 - k * 0.72;
      c = fore;
      c.save();
      c.translate(
        mix(f.x, g.x, k) + Math.sin(e * Math.PI) * f.bend,
        mix(f.y, g.y, k) - Math.sin(e * Math.PI) * 46,
      );
      c.scale(s, s);
      c.globalAlpha = Math.min(1, e * 7) * (1 - k * 0.35);
      const W = c.measureText(f.word).width + 24;
      c.beginPath();
      c.roundRect(-W / 2, -14.5, W, 29, 14.5);
      c.fillStyle = theme.pill;
      c.fill();
      c.lineWidth = 1.4;
      c.strokeStyle = tint(f.v, 1);
      c.stroke();
      c.fillStyle = theme.label;
      c.fillText(f.word, 0, 0.5);
      c.restore();
    }
  }
  const frame = (now) => {
      requestAnimationFrame(frame);
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      draw(dt);
    },
    move = (e) => {
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.at = performance.now();
    };
  for (const e of ['pointermove', 'pointerdown']) addEventListener(e, move, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => {
    ptr.at = -1e9;
  });
  addEventListener('resize', layout);
  if (calm.matches) addEventListener('scroll', () => draw(0), { passive: true });
  layout();
  if (!calm.matches) requestAnimationFrame(frame);
  return {
    paintWith(th) {
      theme = th;
      tint = tinter(theme.tokens);
      if (calm.matches) draw(0);
    },
    burst(x, y) {
      if (calm.matches) return;
      for (let i = 0; i < 46; i++) {
        const a = Math.random() * Math.PI * 2,
          v = 120 + Math.random() * 430;
        sparks.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 260,
          a,
          spin: (Math.random() - 0.5) * 16,
          l: 4 + Math.random() * 5,
          v: Math.random() * 2 - 1,
          t: 0,
          long: 1.1 + Math.random() * 0.7,
        });
      }
    },
    // Sends nearby tokens, and the words that matched, into the robot.
    feed(point, matched) {
      if (calm.matches) return;
      feedTo = point;
      const p = point();
      dust
        .map((q) => [Math.hypot(q.x - p.x, q.y - p.y), q])
        .sort((a, b) => a[0] - b[0])
        .slice(0, 110)
        .forEach(([, q]) => {
          q.called = true;
          q.wait = q.s * 0.45;
          q.gone = 0;
        });
      flights = matched.slice(0, 6).map((word, i, all) => {
        const a = Math.PI * (0.75 + ((i + 0.5) / all.length) * 1.5),
          d = Math.min(w * 0.42, 430);
        return {
          word,
          x: clamp(p.x + Math.cos(a) * d, 60, w - 60),
          y: clamp(p.y + Math.sin(a) * d * 0.8, 90, h - 60),
          t: -i * 0.07,
          long: 0.85,
          bend: (i % 2 ? 1 : -1) * 34,
          v: i % 2 ? 1 : -1,
        };
      });
    },
  };
}
