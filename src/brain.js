// The small neural network in the opening. It really learns, and the background asks it for its colours.
import { Net, puzzles, seeded } from './net.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
// How sure the network is, from 0 to 1. It never reaches full strength, so the picture stays soft.
const soft = (p) => {
  const l = Math.log(Math.max(1e-6, p) / Math.max(1e-6, 1 - p));
  return l / (Math.abs(l) + 2.2) / 2 + 0.5;
};
const wash = (p, t, much = 1) => {
  const v = p * 2 - 1,
    k = Math.abs(v) * much,
    c = v < 0 ? t.coral : t.blue;
  return c.map((x, i) => t.ground[i] + (x - t.ground[i]) * k);
};

export function brain(root, theme) {
  const canvas = root.querySelector('#net'),
    told = root.querySelector('#told'),
    buttons = [...root.querySelectorAll('[data-puz]')],
    c = canvas.getContext('2d');
  const G = 76,
    big = document.createElement('canvas'),
    small = document.createElement('canvas');
  big.width = big.height = G;
  small.width = small.height = 26;
  const bc = big.getContext('2d'),
    sc = small.getContext('2d'),
    bi = bc.createImageData(G, G),
    si = sc.createImageData(26, 26),
    field = new Float32Array(G * G);
  let net,
    points,
    w = 1,
    h = 1,
    nodes = [],
    hub = { x: 0, y: 0, r: 1 },
    hover = -1,
    raf = 0,
    tick = 0,
    near = { net: false, robot: true },
    rest = false,
    state = { right: 0, loss: 1 };

  const say = () => {
    told.textContent = rest
      ? `Solved in ${net.steps} steps.`
      : `Step ${net.steps}, ${Math.round(state.right * 100)}% right.`;
  };
  const settled = () => state.right >= 0.995 && state.loss < 0.1;
  function start(name) {
    net = new Net([2, 6, 6, 1], 7);
    points = puzzles[name](seeded(5), 170);
    rest = false;
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.puz === name));
    for (let i = 0; i < 46; i++) state = net.learn(points, 0.02); // enough to have an opinion before anyone looks
    if (calm.matches) finish();
    say();
    draw();
    go();
  }
  function finish() {
    for (let i = 0; i < 1500 && !settled(); i++) state = net.learn(points, 0.02);
    rest = true;
  }
  function go() {
    if (!raf && (near.net || near.robot) && !rest && !calm.matches) raf = requestAnimationFrame(frame);
  }
  function frame() {
    raf = 0;
    if (++tick % 2) {
      state = net.learn(points, 0.02);
      if (settled() || net.steps > 2600) rest = true;
      say();
      near.net ? draw() : think();
    }
    go();
  }

  function layout() {
    const dpr = Math.min(devicePixelRatio, 2),
      r = canvas.getBoundingClientRect();
    w = r.width;
    h = r.height;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const R = Math.min(h / 2 - 6, w * 0.335),
      room = w - R * 2 - 6,
      nr = Math.max(9, Math.min(25, room * 0.085, h / 15)),
      gap = Math.min(h / 6.2, nr * 3.3);
    hub = { x: w - R - 4, y: h / 2, r: R };
    nodes = [];
    for (const y of [-1, 1]) nodes.push({ x: nr + 1, y: h / 2 + y * gap * 0.8, r: nr });
    for (let k = 0; k < 2; k++)
      for (let j = 0; j < 6; j++)
        nodes.push({ x: room * (k ? 0.77 : 0.42), y: h / 2 + (j - 2.5) * gap, r: nr });
  }
  const paint = (ctx, img, n, f) => {
    for (let i = 0; i < n * n; i++) {
      const [r, g, b] = wash(f(i), theme);
      img.data[i * 4] = r;
      img.data[i * 4 + 1] = g;
      img.data[i * 4 + 2] = b;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  };
  const disc = (src, x, y, r) => {
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.clip();
    c.imageSmoothingQuality = 'high';
    c.drawImage(src, x - r, y - r, r * 2, r * 2);
    c.restore();
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.stroke();
  };
  const wire = (a, bx, by, v) => {
    c.beginPath();
    c.moveTo(a.x + a.r, a.y);
    const m = (a.x + a.r + bx) / 2;
    c.bezierCurveTo(m, a.y, m, by, bx, by);
    c.lineWidth = Math.min(2.8, 0.5 + Math.abs(v) * 0.75);
    c.strokeStyle = `rgb(${theme.wires[v < 0 ? 0 : 1]} / ${Math.min(0.75, 0.12 + Math.abs(v) * 0.26)})`;
    c.stroke();
  };

  // The large circle's picture. It is also what glows on the robot's chest.
  function think() {
    const one = hover >= 0 ? net.layers[hover < 6 ? 0 : 1].out : null; // pointing at a neuron shows its view
    for (let i = 0; i < G * G; i++) {
      const x = ((i % G) / (G - 1)) * 2 - 1,
        y = (Math.floor(i / G) / (G - 1)) * 2 - 1,
        inside = x * x + y * y <= 1.08,
        p = inside ? soft(net.run(x, y)) : 0.5;
      field[i] = one && inside ? one[hover % 6] / 2 + 0.5 : p;
    }
    paint(bc, bi, G, (i) => field[i]);
  }
  function draw() {
    const H = nodes.slice(2),
      acts = H.map(() => new Float32Array(26 * 26));
    for (let i = 0; i < 26 * 26; i++) {
      net.run((i % 26) / 12.5 - 1, Math.floor(i / 26) / 12.5 - 1);
      for (let q = 0; q < 12; q++) acts[q][i] = net.layers[q < 6 ? 0 : 1].out[q % 6] / 2 + 0.5;
    }
    think();
    c.clearRect(0, 0, w, h);
    const [A, B, OUT] = net.layers;
    H.slice(0, 6).forEach((n, j) =>
      nodes.slice(0, 2).forEach((a, i) => wire(a, n.x - n.r, n.y, A.w[j * 2 + i])),
    );
    H.slice(6).forEach((n, j) => H.slice(0, 6).forEach((a, i) => wire(a, n.x - n.r, n.y, B.w[j * 6 + i])));
    H.slice(6).forEach((a, i) => {
      const y = hub.y + (a.y - hub.y) * 0.5,
        x = hub.x - Math.sqrt(hub.r ** 2 - (y - hub.y) ** 2);
      wire(a, x, y, OUT.w[i]);
    });
    c.strokeStyle = theme.ink;
    c.lineWidth = 1.25;
    nodes.slice(0, 2).forEach((n, k) => {
      paint(sc, si, 26, (i) => (k ? Math.floor(i / 26) : i % 26) / 25);
      disc(small, n.x, n.y, n.r);
    });
    H.forEach((n, q) => {
      paint(sc, si, 26, (i) => acts[q][i]);
      c.lineWidth = q === hover ? 3 : 1.25;
      disc(small, n.x, n.y, n.r);
    });
    c.lineWidth = 1.5;
    disc(big, hub.x, hub.y, hub.r);

    // The line where the network changes its mind.
    c.save();
    c.beginPath();
    c.arc(hub.x, hub.y, hub.r - 1, 0, 7);
    c.clip();
    c.beginPath();
    const s = (hub.r * 2) / (G - 1),
      at = (x, y) => field[y * G + x] - 0.5,
      X = (v) => hub.x - hub.r + v * s,
      Y = (v) => hub.y - hub.r + v * s;
    for (let y = 0; y < G - 1; y++)
      for (let x = 0; x < G - 1; x++) {
        const a = at(x, y),
          b = at(x + 1, y),
          d = at(x + 1, y + 1),
          e = at(x, y + 1),
          cut = [];
        if (a * b < 0) cut.push([x + a / (a - b), y]);
        if (b * d < 0) cut.push([x + 1, y + b / (b - d)]);
        if (e * d < 0) cut.push([x + e / (e - d), y + 1]);
        if (a * e < 0) cut.push([x, y + a / (a - e)]);
        for (let i = 0; i + 1 < cut.length; i += 2) {
          c.moveTo(X(cut[i][0]), Y(cut[i][1]));
          c.lineTo(X(cut[i + 1][0]), Y(cut[i + 1][1]));
        }
      }
    c.lineWidth = 1.75;
    c.lineCap = 'round';
    c.strokeStyle = `rgb(${theme.line} / .8)`;
    c.stroke();
    c.restore();
    const pr = Math.max(2.6, hub.r / 58);
    for (const p of points) {
      c.beginPath();
      c.arc(hub.x + p.x * hub.r, hub.y + p.y * hub.r, pr, 0, 7);
      c.fillStyle = theme.points[p.c];
      c.fill();
      c.lineWidth = 1.25;
      c.strokeStyle = theme.rim;
      c.stroke();
    }
  }

  const spot = (e) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  canvas.addEventListener('pointermove', (e) => {
    const [x, y] = spot(e),
      n = nodes.slice(2).findIndex((q) => Math.hypot(q.x - x, q.y - y) < q.r + 5);
    canvas.style.cursor = Math.hypot(hub.x - x, hub.y - y) < hub.r ? 'crosshair' : n >= 0 ? 'pointer' : '';
    if (n !== hover) {
      hover = n;
      draw();
    }
  });
  canvas.addEventListener('pointerleave', () => {
    if (hover >= 0) {
      hover = -1;
      draw();
    }
  });
  canvas.addEventListener('click', (e) => {
    const [x, y] = spot(e),
      px = (x - hub.x) / hub.r,
      py = (y - hub.y) / hub.r;
    if (px * px + py * py > 0.94) return;
    const wrong = net.run(px, py) > 0.5 ? 0 : 1,
      rnd = seeded(Math.floor(e.timeStamp) + 3);
    points = points.filter((p) => Math.hypot(p.x - px, p.y - py) > 0.15);
    for (let i = 0; i < 12; i++) {
      const a = rnd() * 6.283,
        r = Math.sqrt(rnd()) * 0.1;
      points.push({ x: px + r * Math.cos(a), y: py + r * Math.sin(a), c: wrong });
    }
    state = net.learn(points, 0.02);
    net.steps = 1;
    rest = false;
    if (calm.matches) finish();
    say();
    draw();
    go();
  });
  buttons.forEach((b) => b.addEventListener('click', () => start(b.dataset.puz)));

  // The same network, asked about points far outside anything it was taught, fills the last band.
  const band = root.querySelector('#wash'),
    other = new Net([2, 6, 6, 1], 3),
    lesson = puzzles.Spiral(seeded(5), 170);
  for (let i = 0; i < 190; i++) other.learn(lesson, 0.02);
  function washBand() {
    const W = 420,
      H = 158,
      x = band.getContext('2d');
    band.width = W;
    band.height = H;
    const img = x.createImageData(W, H);
    for (let i = 0; i < W * H; i++) {
      const [r, g, b] = wash(
        soft(other.run(((i % W) / W - 0.72) * 4.2, (Math.floor(i / W) / H - 0.5) * 1.9)),
        theme,
        theme.band,
      );
      img.data.set([r, g, b, 255], i * 4);
    }
    x.putImageData(img, 0, 0);
  }
  new ResizeObserver(() => {
    layout();
    if (net) draw();
  }).observe(canvas);
  const watch = new IntersectionObserver((list) => {
    for (const e of list) near[e.target.id] = e.isIntersecting;
    if (near.net) draw();
    go();
  });
  watch.observe(canvas);
  watch.observe(root.querySelector('#robot'));
  layout();
  start('Spiral');
  washBand();
  return {
    face: big, // the large circle as a picture, for the robot's chest
    // Where the large circle is in the window, and the network's opinion about any spot, with 0,0 in the middle.
    halo() {
      const r = canvas.getBoundingClientRect();
      return { x: r.left + hub.x, y: r.top + hub.y, r: hub.r };
    },
    guess(x, y) {
      return soft(net.run(x, y));
    },
    paintWith(t) {
      theme = t;
      draw();
      washBand();
    },
  };
}
