// The attention section: a sentence whose words look at each other, and the map of all of it.
import { attention, endings, heads, sentence } from './attention.js';
import { calm, whileSeen, fit } from './ticker.js';
import { svg } from './glyphs.js';

const LEFT = 72, // room for the words beside the map, and for the slanted ones above it
  RIGHT = 20,
  TOP = 58;
const names = Object.keys(heads),
  mix = (a, b, t) => a + (b - a) * t,
  clamp = (v) => Math.min(1, Math.max(0, v));
const word = (w, i, last) =>
  `<button type="button" class="tok${last ? ' swaps' : ''}" data-tok="${i}"><span>${w}</span>${last ? svg('swap') : ''}</button>`;

export const attendHTML = `<section id="attention"><div class="lead" data-quiet><h2>Attention</h2><p class="hint">How a language model reads. Point at a word to see which words it looks at, then change the last one.</p></div>
  <div class="reading"><canvas id="arcs" aria-hidden="true"></canvas><p class="line">${sentence(endings[0])
    .map((w, i, all) => word(w, i, i === all.length - 1))
    .join(' ')}</p><p class="told" aria-live="polite"></p></div>
  <div class="map"><canvas id="map" role="img" aria-label="The attention map: one row for each word, and brighter squares for the words it looks at most."></canvas><p class="sum">Real softmax(Q·Kᵀ), hand-set vectors</p></div>
  <p class="heads" role="group" aria-label="Attention heads">${names.map((n) => `<button type="button" data-head="${n}">${n}</button>`).join('')}</p></section>`;

export function attendView(root, inks) {
  const place = root.querySelector('#attention'),
    line = place.querySelector('.line'),
    toks = [...line.querySelectorAll('.tok')],
    told = place.querySelector('.told'),
    arcs = place.querySelector('#arcs'),
    map = place.querySelector('#map'),
    a = arcs.getContext('2d'),
    m = map.getContext('2d'),
    buttons = [...place.querySelectorAll('[data-head]')],
    N = toks.length,
    IT = sentence(endings[0]).indexOf('it');
  let end = 0,
    head = names[0],
    at = IT,
    goal = [],
    now = [],
    spots = [],
    aw = 1,
    ah = 1,
    mw = 1,
    mh = 1,
    clock = 0,
    wait = 4.2,
    turn = 0,
    held = false,
    look = {};

  function think() {
    goal = attention(sentence(endings[end]), head);
    if (!now.length) now = goal.map((r) => [...r]);
  }
  // Says the main thing in words too: "it" looks at "robot", 89%.
  function tell() {
    const list = sentence(endings[end]),
      row = goal[at],
      best = row.map((v, j) => [v, j]).filter(([, j]) => j !== at);
    best.sort((x, y) => y[0] - x[0]);
    const two = best.filter(([v], i) => i === 0 || (i === 1 && v > best[0][0] * 0.6));
    told.innerHTML = `<b>${list[at]}</b> looks at ${two.map(([v, j]) => `<b>${list[j]}</b> ${Math.round(v * 100)}%`).join(' and ')}`;
  }
  function show(i, { by = 'visitor' } = {}) {
    at = i;
    if (by === 'visitor') {
      wait = 7;
      told.setAttribute('aria-live', 'polite');
    } else told.setAttribute('aria-live', 'off');
    toks.forEach((t, j) => t.setAttribute('aria-pressed', j === i));
    tell();
    if (calm.matches) draw(0);
  }
  function swap() {
    end = 1 - end;
    const span = toks[N - 1].querySelector('span');
    span.textContent = endings[end];
    if (!calm.matches)
      span.animate(
        [
          { transform: 'translateY(70%) rotateX(-70deg)', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        {
          duration: 380,
          easing: 'cubic-bezier(.3, 1.4, .5, 1)',
        },
      );
    think();
    layout();
  }
  function pick(name) {
    head = name;
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.head === name));
    think();
    tell();
    if (calm.matches) draw(0);
  }

  // What it does by itself: "it" first, then the other ending, then a few more words.
  const act = [
    () => swap(),
    () => swap(),
    () => show(2, { by: 'self' }),
    () => show(1, { by: 'self' }),
    () => show(IT, { by: 'self' }),
  ];
  function next() {
    const step = turn++ % act.length;
    if (step < 2 && at !== IT) show(IT, { by: 'self' });
    act[step]();
    if (step < 2) show(IT, { by: 'self' });
    wait = step < 2 ? 4 : 2.8;
  }

  toks.forEach((t, i) => {
    t.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      held = true;
      show(i);
    });
    t.addEventListener('focus', () => {
      if (t.matches(':focus-visible')) show(i);
    });
    t.addEventListener('click', () => {
      if (i !== N - 1) return show(i);
      swap();
      show(IT); // the point of it: what "it" means has changed
      held = false;
    });
  });
  line.addEventListener('pointerleave', () => {
    held = false;
    wait = Math.max(wait, 3.5);
  });
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      pick(b.dataset.head);
      wait = 7;
    }),
  );
  map.addEventListener('pointermove', (e) => {
    const r = map.getBoundingClientRect(),
      row = Math.floor(((e.clientY - r.top - TOP) / (r.width - LEFT - RIGHT)) * N);
    held = true;
    if (row !== at && row >= 0 && row < N) show(row);
  });
  map.addEventListener('pointerleave', () => {
    held = false;
  });

  function style() {
    const s = getComputedStyle(told);
    look = { soft: s.color, font: `500 14px ${s.fontFamily}` };
  }
  function layout() {
    style();
    [aw, ah] = fit(arcs, a);
    [mw, mh] = fit(map, m);
    const r = arcs.getBoundingClientRect();
    spots = toks.map((t) => {
      const b = t.getBoundingClientRect();
      return { x: b.left - r.left + b.width / 2, top: b.top - r.top, w: b.width, h: b.height };
    });
  }

  function draw(dt) {
    const q = inks();
    clock += dt;
    if (dt && !held && (wait -= dt) < 0) next();
    const f = dt ? 1 - Math.exp(-dt * 7) : calm.matches ? 1 : 0;
    now = now.map((r, i) => r.map((v, j) => mix(v, goal[i][j], f)));
    const row = now[at],
      most = Math.max(...row);

    // The arcs, from every word that is looked at to the word that looks.
    a.clearRect(0, 0, aw, ah);
    const to = spots[at];
    row.forEach((v, j) => {
      toks[j].style.setProperty('--w', (v / Math.max(most, 0.35)).toFixed(3));
      if (j === at || v < 0.025) return;
      const from = spots[j],
        same = Math.abs(from.top - to.top) < 4,
        above = from.top < to.top;
      // On one line the arc goes over the words. Between two lines it runs through the space between them.
      const y0 = same || !above ? from.top - 5 : from.top + from.h + 5,
        y1 = same || above ? to.top - 5 : to.top + to.h + 5,
        rise = Math.max(26, Math.min(40 + Math.abs(from.x - to.x) * 0.42, from.top - 14)),
        c0 = same ? y0 - rise : (y0 + y1) / 2,
        c1 = same ? y1 - rise : (y0 + y1) / 2,
        strong = clamp(v * 1.25),
        tone = mix(-0.95, 0.95, j / (N - 1));
      const point = (u) => {
        const n = 1 - u;
        return [
          n ** 3 * from.x + 3 * n * n * u * from.x + 3 * n * u * u * to.x + u ** 3 * to.x,
          n ** 3 * y0 + 3 * n * n * u * c0 + 3 * n * u * u * c1 + u ** 3 * y1,
        ];
      };
      a.beginPath();
      a.moveTo(from.x, y0);
      a.bezierCurveTo(from.x, c0, to.x, c1, to.x, y1);
      a.lineWidth = 1.2 + strong * 11;
      a.strokeStyle = q.tint(tone, 0.12 + strong * 0.34);
      a.stroke();
      // Small tokens run along the arc. The more attention, the more of them.
      const many = Math.round(1 + strong * 8);
      for (let n = 0; n < many; n++) {
        const u = (clock * (0.22 + strong * 0.12) + n / many) % 1,
          [x, y] = point(u),
          [x2, y2] = point(Math.min(1, u + 0.02)),
          d = Math.atan2(y2 - y, x2 - x),
          l = 3 + strong * 5;
        a.beginPath();
        a.moveTo(x - Math.cos(d) * l, y - Math.sin(d) * l);
        a.lineTo(x + Math.cos(d) * l, y + Math.sin(d) * l);
        a.lineWidth = 2.4 + strong * 4;
        a.strokeStyle = q.tint(tone, Math.sin(u * Math.PI) ** 0.5 * (0.35 + strong * 0.65));
        a.stroke();
      }
    });

    // The map: rows look, columns are looked at.
    m.clearRect(0, 0, mw, mh);
    const cell = (mw - LEFT - RIGHT) / N,
      gap = cell * 0.08,
      list = sentence(endings[end]);
    m.textBaseline = 'middle';
    m.font = look.font;
    for (let i = 0; i < N; i++) {
      const here = i === at;
      m.fillStyle = here ? q.ink : look.soft;
      m.textAlign = 'right';
      m.fillText(list[i], LEFT - 10, TOP + (i + 0.5) * cell);
      m.save();
      m.translate(LEFT + (i + 0.5) * cell, TOP - 8);
      m.rotate(-Math.PI / 3.4);
      m.textAlign = 'left';
      m.fillStyle = now[at][i] > 0.2 ? q.ink : look.soft;
      m.fillText(list[i], 0, 0);
      m.restore();
      for (let j = 0; j < N; j++) {
        const s = cell - gap * 2;
        m.beginPath();
        m.roundRect(LEFT + j * cell + gap, TOP + i * cell + gap, s, s, s * 0.28);
        m.fillStyle = `rgb(${q.line} / .06)`;
        m.fill();
        m.fillStyle = q.tint(
          mix(-0.95, 0.95, j / (N - 1)),
          clamp(now[i][j] * 1.15 + 0.02) * (here ? 1 : 0.62),
        );
        m.fill();
      }
    }
    m.beginPath();
    m.roundRect(LEFT - 1, TOP + at * cell - 1, N * cell, cell + 2, cell * 0.32);
    m.lineWidth = 2;
    m.strokeStyle = q.ink;
    m.stroke();
  }

  think();
  layout();
  pick(head);
  show(IT, { by: 'self' });
  new ResizeObserver(() => {
    layout();
    draw(0);
  }).observe(line);
  document.fonts?.ready.then(() => {
    layout();
    draw(0);
  });
  whileSeen(place, draw);
  return () => {
    style();
    draw(0);
  };
}
