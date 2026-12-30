// A small working demo for each project. It plays once when it comes into view, then waits: point at a step, or press it, to go there.
// Resolvr and Select AI show recorded runs of their public demos, word for word where it matters.
import { svg, stamp, face } from './glyphs.js';
import { flatHead } from './flat.js';
import { seeded } from './net.js';
import { calm, whileSeen, fit } from './ticker.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t,
  ease = (v) => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  },
  TAU = Math.PI * 2;
const lines = (...w) => `<span class="lines">${w.map((x) => `<i style="width:${x}%"></i>`).join('')}</span>`,
  source = (t) => `<span class="src">${svg('page')}${t}</span>`,
  bot = (id) => `<span class="who">${flatHead(id)}</span>`;
const ticks = (list, bad = -1) =>
  `<ul class="ticks">${list.map((t, i) => `<li style="--i:${i}"${i === bad ? ' class="no"' : ''}>${svg(i === bad ? 'cross' : 'tick')}<span>${t}</span></li>`).join('')}</ul>`;

// Resolvr: ticket T-21 of the public demo.
const depts = [
    'Warranty',
    'Billing',
    'Shipping',
    'Product Safety',
    'Returns',
    'Technical Support',
    'Quality Assurance',
    'Legal',
    'Sales',
    'Manufacturing',
    'Retention',
    'Spare Parts',
  ],
  cited = [
    ['Billing and refunds', '4'],
    ['Refund release', '5'],
    ['Payment reversal', '4'],
  ];
const draft =
  'For a return worth {₹6,499}, the refund is released after the item reaches the warehouse and passes quality check; the check should be completed within {3 business days} of arrival. [2] We’ll check the return’s status and update you. Once a card refund is initiated, it can take {5–7 working days} to post, depending on your bank. [1] [3]';
const typed = (text) => {
  let i = 0;
  return text
    .split(/(\{[^}]+\}|\[\d\])/)
    .map((part) =>
      part[0] === '{'
        ? `<mark style="--i:${i++}">${part.slice(1, -1)}</mark>`
        : part[0] === '['
          ? `<sup style="--i:${i++}">${part[1]}</sup>`
          : part
              .split(/(\s+)/)
              .map((w) => (w.trim() ? `<span style="--i:${i++}">${w}</span>` : w))
              .join(''),
    )
    .join('');
};

// Select AI: one question to the public demo, with the three ways it can go.
const tools = [
  ['search', 'Search the tables', { 1: '8 match' }],
  ['table', 'Read a table', { 1: '2 read' }],
  ['eye', 'Sample its values', {}],
  ['tick', 'Check a query', {}],
  ['play', 'Run a query', { 2: 'stopped', 4: 'done' }],
  ['chat', 'Ask what you meant', {}],
  ['hand', 'Ask to go ahead', { 3: 'waiting' }],
];
const tables = [
  ['coil_events', ['temperature_c', 'event_type', 'coil_id']],
  ['coils', ['coil_id', 'mill_id', 'prod_date']],
  ['mills', ['mill_id', 'name']],
];
const sql = [
  'SELECT m.name AS mill,',
  '  ROUND(AVG(e.temperature_c), 1)',
  'FROM coil_events e',
  'JOIN coils c',
  '  ON c.coil_id = e.coil_id',
  'JOIN mills m',
  '  ON m.mill_id = c.mill_id',
  'WHERE e.event_type =',
  '    ’temperature reading’',
  '  AND c.prod_date >= today - 7',
  'GROUP BY m.name',
].map((l) => l.replaceAll('’', "'"));
const paintSQL = (l) =>
  l
    .replace(
      /('[^']*')|\b(SELECT|AS|ROUND|AVG|FROM|JOIN|ON|WHERE|AND|GROUP BY)\b|(\b\d+\b)/g,
      (m, str, word) => (str ? `<i>${m}</i>` : word ? `<b>${m}</b>` : `<i>${m}</i>`),
    )
    .replace('>=', '&gt;=');
const runs = {
  run: {
    head: 'You said go, so it ran',
    rows: [622.7, 620.1, 621.7, 103.4],
    say: 'Mill 4 was far lower at 103.4 °C. That gap is worth checking: it may measure at a different stage, or it may be a data issue.',
  },
  less: {
    head: 'The smaller query ran instead',
    rows: [619.7, 621.4, 621.0, 105.9],
    say: 'This covers the last 3 days. At about 17,285 rows it is under the limit, so it didn’t need a go-ahead.',
  },
  none: {
    head: 'Nothing ran',
    rows: null,
    say: 'The query would have read about 155,000 rows, over the limit of 100,000, and you cancelled it.',
  },
};
const answer = (k) => {
  const r = runs[k];
  return `<p class="cap">${r.head}</p>${r.rows ? `<p class="unit">Average coil temperature, °C</p><div class="chart">${r.rows.map((v, i) => `<span>Mill ${i + 1}</span><span class="track"><i style="width:${v / 6.5}%"></i></span><b>${v.toFixed(1)}</b>`).join('')}</div>` : `<p class="stopped">${svg('hand')}</p>`}<p>${r.say}</p><button type="button" class="again" data-back="3">Choose again</button>`;
};

const shelf = ['mug', 'lamp', 'kettle', 'chair', 'mixer', 'clock', 'pan', 'plant', 'scale'];

export const demo = {
  cms: {
    steps: ['Check', 'Route', 'Search', 'Draft', 'Fact check', 'Send'],
    hold: [2600, 2600, 2600, 3000, 2600, 0],
    note: 'A recorded ticket from the public demo. The customer and order are made up.',
    html: `<div class="ticket"><div class="letter"><b>Refund not received after return</b><p>I returned my AirPure 300 purifier (order #48213) on 21 November and the pickup was confirmed, but the ₹6,499 refund still hasn’t reached my card.</p><i class="scan"></i></div>
        <div class="went"><span>Returns</span><span class="track"><i style="width:76%"></i></span><b>76%</b><span>Billing</span><span class="track"><i class="second" style="width:24%"></i></span><b>24%</b></div>
        <ol class="cited">${cited.map(([t, s], i) => `<li style="--i:${i}"><sup>${i + 1}</sup>${t}, §${s}</li>`).join('')}</ol></div>
      <div class="work"><div class="pane" data-on="0"><p class="cap">Any private details?</p>${ticks(['No card number', 'No Aadhaar', 'No PAN', 'No email', 'No phone'])}<p class="soft">Anything found is hidden before a model reads the text.</p></div>
        <div class="pane" data-on="1"><p class="cap">Which of 12 departments?</p><div class="depts">${depts.map((d, i) => `<span style="--i:${i}"${d === 'Returns' ? ' class="first"' : d === 'Billing' ? ' class="next"' : ''}>${d}</span>`).join('')}</div></div>
        <div class="pane" data-on="2"><p class="cap">34 policies, searched by keyword and by meaning</p><div class="shelf">${Array.from({ length: 34 }, (_, i) => `<span style="--i:${i}"${{ 7: ' class="hit" data-n="1"', 17: ' class="hit" data-n="2"', 23: ' class="hit" data-n="3"' }[i] ?? ''}>${svg('page')}</span>`).join('')}</div></div>
        <div class="pane" data-on="3 4 5"><p class="cap">Draft reply</p><p class="draft">${typed(draft)}</p>
          <div class="under" data-on="4">${ticks(['Every source is real', 'Every figure has a source', 'It rests on written policy', 'Nothing private in the reply'])}</div>
          <div class="under" data-on="5"><p class="ends">Nothing to hold it back. A person decides.</p><p class="acts"><button type="button" class="act" data-end="Sent. Tonight it becomes a past case, so the next complaint like it starts from what worked.">${svg('send')}Send</button><button type="button" class="act" data-end="Asked the department by email. Its answer comes back as source 1, and the reply is redrafted.">Escalate</button></p></div></div></div>`,
    mount(stage) {
      const ends = stage.querySelector('.ends'),
        first = ends.textContent;
      stage.querySelectorAll('[data-end]').forEach((b) =>
        b.addEventListener('click', () => {
          ends.textContent = b.dataset.end;
        }),
      );
      return (n) => {
        if (n !== 5) ends.textContent = first;
      };
    },
  },
  selectai: {
    steps: ['Question', 'Find the data', 'Write SQL', 'Ask first', 'Answer'],
    hold: [2300, 2700, 4200, 0, 0],
    note: 'A recorded question to the public demo, on made-up data. The working system is internal.',
    html: `<div class="agent"><p class="say">What was the average coil temperature at each mill, for coils produced in the last 7 days?</p>
        <ul class="belt" aria-label="The agent’s seven tools">${tools
          .map(
            ([g, t, on]) =>
              `<li data-on="${Object.keys(on).join(' ')}">${svg(g)}<span>${t}</span>${Object.entries(on)
                .map(([n, r]) => `<em data-on="${n}">${r}</em>`)
                .join('')}</li>`,
          )
          .join('')}</ul></div>
      <div class="work"><div class="pane" data-on="0"><div class="idea">${bot('d5')}<p class="cap">Seven tools, and no script</p><p class="soft">The model decides which one to use next, from what the last one told it.</p></div></div>
        <div class="pane" data-on="1"><p class="cap">Three tables hold the answer</p><div class="schema"><svg aria-hidden="true"><path pathLength="1"/><path pathLength="1"/></svg>${tables.map(([t, cols]) => `<div class="tab"><b>${t}</b>${cols.map((x) => `<span>${x}</span>`).join('')}</div>`).join('')}</div></div>
        <div class="pane" data-on="2"><pre class="sql">${sql.map((l, i) => `<code style="--i:${i}">${paintSQL(l)}</code>`).join('')}</pre>${ticks(['Can only read', 'One query', 'Allowed tables', '155,524 rows, over the limit'], 3)}</div>
        <div class="pane" data-on="3"><p class="cap">It has stopped. Should it run?</p><div class="limit"><span class="track"><i></i><u></u></span><p><b>155,524 rows</b> to read. Your limit is 100,000.</p></div><p class="soft">The agent’s reason: “Temperature readings live in coil_events, the largest table, and must be joined to coils from the last 7 days.”</p>
          <p class="acts"><button type="button" class="act" data-go="run">Run it anyway</button><button type="button" class="act" data-go="less">Last 3 days only</button><button type="button" class="act" data-go="none">Cancel</button></p><p class="count soft">It waits until you decide.</p></div>
        <div class="pane result" data-on="4" aria-live="polite">${answer('run')}</div></div>`,
    mount(stage, q, go) {
      const out = stage.querySelector('.result'),
        count = stage.querySelector('.count'),
        waits = count.textContent;
      let kept = 'run',
        clock = 0;
      const decide = (what) => {
        kept = what;
        out.innerHTML = answer(what);
        go(4);
      };
      stage.addEventListener('click', (e) => {
        const b = e.target.closest('[data-go], [data-back]');
        if (!b) return;
        if (b.dataset.go) decide(b.dataset.go);
        else {
          go(3);
          stage.querySelector('[data-go]').focus({ preventScroll: true });
        }
      });
      // Nobody decides? After five seconds the demo says yes, so the visitor still sees the answer. The real system never does this.
      const wait = (on) => {
        if (!on) {
          clearInterval(clock);
          clock = 0;
          count.textContent = waits;
          stage.classList.remove('counting');
          return;
        }
        if (clock || calm.matches) return;
        let left = 5;
        const say = () => {
          count.textContent = `No answer? This demo says yes for you in ${left} s.`;
        };
        say();
        stage.classList.add('counting');
        clock = setInterval(() => {
          if (--left) say();
          else decide('run');
        }, 1000);
      };
      // Joins the columns that link the tables, wherever the layout has put them.
      const [events, coils, mills] = stage.querySelectorAll('.tab'),
        wires = stage.querySelectorAll('.schema path'),
        pin = (t, i, right) => {
          const s = t.querySelectorAll('span')[i];
          return [t.offsetLeft + (right ? t.offsetWidth : 0), t.offsetTop + s.offsetTop + s.offsetHeight / 2];
        };
      const join = (el, [a, b], [x, y]) =>
        el.setAttribute('d', `M${a} ${b}C${(a + x) / 2} ${b} ${(a + x) / 2} ${y} ${x} ${y}`);
      return (n) => {
        join(wires[0], pin(events, 2, true), pin(coils, 0));
        join(wires[1], pin(coils, 1), pin(mills, 0, true));
        wait(n === 3);
        if (n < 3 && kept !== 'run') {
          kept = 'run';
          out.innerHTML = answer(kept);
        }
      };
    },
  },
  hr: {
    steps: ['Follow-up', 'Rephrase', 'Search policy', 'Answer'],
    hold: [2000, 2600, 2400, 0],
    note: 'An example conversation.',
    html: `<div class="talk"><p class="say">How many <s>casual leaves</s> do I get?</p><div class="said">${bot('d2')}<p>${lines(92, 64)}${source('Leave policy')}</p></div><p class="say">Can I carry <s>them</s> over?</p>
      <p class="as"><small>Read as</small>Can I carry <mark>unused casual leave</mark> over to next year?</p><div class="said last">${bot('d3')}<p>${lines(96, 88, 52)}${source('Leave policy, with the clause')}</p></div></div>
      <div class="sheet"><b>Leave policy</b>${lines(88, 96, 70)}<div class="clause">${lines(94, 90, 78)}</div>${lines(92, 84, 96, 58)}<i class="scan"></i></div>`,
  },
  portal: {
    steps: ['Question', 'Search', 'Rank', 'Write', 'Answer'],
    hold: [1500, 2100, 2300, 1700, 0],
    note: 'Each dot is one of 5,000 documents. The question is an example.',
    html: `<canvas aria-hidden="true"></canvas><p class="find">${svg('search')}Which clause covers travel advances?</p><div class="hits">${['Policy', 'Policy', 'Manual', 'Report', 'Circular'].map((t, i) => `<p style="--i:${i}"><b>${t}</b><i style="width:${92 - i * 15}%"></i></p>`).join('')}</div>
      <div class="card">${bot('d4')}<p>${lines(96, 90, 94, 60)}<span class="tags">${source('Travel policy')}<span class="src">${svg('watch')}Under 4 seconds</span></span></p></div>`,
    mount(stage, q) {
      const canvas = stage.querySelector('canvas'),
        c = canvas.getContext('2d'),
        base = document.createElement('canvas'),
        rnd = seeded(23),
        near = Array.from({ length: 58 }, () => [rnd(), rnd(), rnd()]),
        best = [
          [0.16, 0.42],
          [0.36, 0.78],
          [0.47, 0.35],
          [0.25, 0.62],
          [0.55, 0.66],
        ];
      let w = 1,
        h = 1,
        n = 4,
        t = 9,
        ink = '';
      const dots = () => {
        [w, h] = fit(canvas, c);
        const b = base.getContext('2d'),
          across = Math.round(Math.sqrt((5000 * w) / h)),
          s = w / across,
          m = c.getTransform();
        base.width = canvas.width;
        base.height = canvas.height;
        b.setTransform(m.a, 0, 0, m.d, 0, 0);
        b.fillStyle = `rgb(${q().line} / .24)`;
        for (let i = 0; i < 5000; i++)
          b.fillRect(((i % across) + 0.5) * s - 1.1, (Math.floor(i / across) + 0.5) * s - 1.1, 2.2, 2.2);
        ink = q().line;
      };
      new ResizeObserver(() => {
        dots();
        draw(0);
      }).observe(stage);
      function draw(dt) {
        const Q = q();
        if (ink !== Q.line) dots();
        t += dt;
        c.clearRect(0, 0, w, h);
        c.globalAlpha = n >= 2 ? mix(1, 0.4, ease(n > 2 ? 1 : t * 1.4)) : 1;
        c.drawImage(base, 0, 0, w, h);
        c.globalAlpha = 1;
        const small = w < 470,
          R = Math.hypot(w, h),
          sweep = n === 0 ? 0 : n === 1 ? ease(t / 1.5) * R : R;
        if (n === 1 && t < 1.7) {
          c.beginPath();
          c.arc(w * 0.2, 26, sweep, 0, TAU);
          c.lineWidth = 26;
          c.strokeStyle = Q.tint(0.2, 0.12 * (1 - t / 1.7));
          c.stroke();
          c.lineWidth = 2;
          c.strokeStyle = Q.tint(0.2, 0.7 * (1 - t / 1.7));
          c.stroke();
        }
        near.forEach(([a, b, s]) => {
          const x = a * w,
            y = 58 + b * (h - 70),
            d = Math.hypot(x - w * 0.2, y - 26),
            k = clamp((sweep - d) / 40) * (n >= 2 ? 1 - ease(n > 2 ? 1 : t * 1.6) : 1);
          if (k > 0.01) {
            c.beginPath();
            c.arc(x, y, 3.4 * k, 0, TAU);
            c.fillStyle = Q.tint(s * 1.6 - 0.8, 0.85 * k);
            c.fill();
          }
        });
        best.forEach(([a, b], i) => {
          const x0 = a * w,
            y0 = 40 + b * (h - 70),
            d = Math.hypot(x0 - w * 0.2, y0 - 26),
            k = clamp((sweep - d) / 40),
            f = n > 2 ? 1 : n === 2 ? ease((t - i * 0.13) / 0.8) : 0,
            x1 = small ? 26 : w * 0.655,
            y1 = (small ? 78 : 84) + i * 40;
          if (k < 0.01 || (small && n > 2)) return;
          const x = mix(x0, x1, f),
            y = mix(y0, y1, f) - Math.sin(f * Math.PI) * 26;
          c.beginPath();
          c.arc(x, y, mix(7.5, 6, f) * k, 0, TAU);
          c.fillStyle = Q.tint(1 - i * 0.45, 1);
          c.fill();
          c.lineWidth = 3;
          c.strokeStyle = Q.tint(1 - i * 0.45, 0.25);
          c.stroke();
        });
      }
      whileSeen(stage, draw);
      return (i) => {
        n = i;
        t = calm.matches || i === 4 ? 9 : 0;
        draw(0);
      };
    },
  },
  shop: {
    steps: ['Question', 'Route', 'Look up', 'Combine', 'Answer'],
    hold: [1500, 1900, 3000, 1700, 0],
    note: 'About one question in five needs the live web.',
    html: `<canvas aria-hidden="true"></canvas><p class="say">Is this good for a small kitchen?</p><p class="lane l0">Catalogue</p><p class="lane l1">Live web</p><div class="reply"><p>${lines(94, 70)}${source('From the catalogue')}</p></div>`,
    mount(stage, q) {
      const canvas = stage.querySelector('canvas'),
        c = canvas.getContext('2d');
      let w = 1,
        h = 1,
        n = 4,
        t = 9,
        clock = 0;
      new ResizeObserver(() => {
        [w, h] = fit(canvas, c);
        draw(0);
      }).observe(stage);
      function draw(dt) {
        const Q = q();
        t += dt;
        clock += dt;
        c.clearRect(0, 0, w, h);
        const small = w < 470,
          cx = w / 2,
          cy = h * 0.47,
          s = small ? 0.86 : 1.2,
          L = small ? w * 0.18 : w * 0.17,
          R = small ? w * 0.84 : w * 0.845,
          u = small ? 26 : 38,
          busy = n === 2,
          look =
            n === 1
              ? [Math.sin(t * 3.2), 0.3]
              : busy
                ? [Math.floor(t / 0.55) % 5 === 3 ? 1 : -1, 0.2]
                : [0, 0.2];
        for (const [x, k] of [
          [L, -1],
          [R, 1],
        ]) {
          c.beginPath();
          c.moveTo(cx, cy);
          c.lineTo(x, cy);
          c.lineWidth = n >= 1 ? 2 : 1.3;
          c.strokeStyle =
            n >= 1
              ? Q.tint(k * 0.9, n === 1 ? 0.35 + 0.3 * Math.sin(t * 5 + k) : 0.5)
              : `rgb(${Q.line} / .25)`;
          c.stroke();
        }
        shelf.forEach((g, i) => {
          const x = L + ((i % 3) - 1) * (u + 8),
            y = cy + (Math.floor(i / 3) - 1) * (u + 8),
            hit = [2, 4, 6].includes(i) && (n > 2 || (busy && t > 0.7 + i * 0.16)) ? 1 : 0;
          c.beginPath();
          c.roundRect(x - u / 2, y - u / 2, u, u, 9);
          c.fillStyle = Q.card;
          c.fill();
          if (hit) {
            c.fillStyle = Q.tint(-0.9, 0.22);
            c.fill();
          }
          c.lineWidth = hit ? 2.2 : 1.2;
          c.strokeStyle = hit ? Q.tint(-0.9, 1) : `rgb(${Q.line} / .4)`;
          c.stroke();
          stamp(c, g, x, y, u * 0.6, Q.ink);
        });
        const G = small ? 32 : 50,
          web = n > 2 || (busy && t > 2);
        c.beginPath();
        c.arc(R, cy, G, 0, TAU);
        c.fillStyle = Q.card;
        c.fill();
        if (web) {
          c.fillStyle = Q.tint(0.9, 0.18);
          c.fill();
        }
        c.lineWidth = web ? 2.2 : 1.4;
        c.strokeStyle = web ? Q.tint(0.9, 1) : `rgb(${Q.line} / .5)`;
        c.stroke();
        c.lineWidth = 1.2;
        for (let i = 0; i < 4; i++) {
          const e = Math.cos(clock * 0.5 + (i * Math.PI) / 4);
          c.beginPath();
          c.ellipse(R, cy, Math.abs(e) * G, G, 0, 0, TAU);
          c.stroke();
        }
        for (const y of [-0.5, 0, 0.5]) {
          const e = Math.sqrt(1 - y * y) * G;
          c.beginPath();
          c.moveTo(R - e, cy + y * G);
          c.lineTo(R + e, cy + y * G);
          c.stroke();
        }
        const token = (x, y, v, a = 1) => {
          c.beginPath();
          c.moveTo(x - 7, y);
          c.lineTo(x + 7, y);
          c.lineWidth = 6;
          c.strokeStyle = Q.tint(v, a);
          c.stroke();
        };
        if (busy)
          for (let i = 0; i < 5; i++) {
            const e = (t - i * 0.55) / 0.75,
              web1 = i === 3;
            if (e > 0 && e < 1) token(mix(cx, web1 ? R - G : L + u * 1.6, ease(e)), cy, web1 ? 1 : -1);
          } // four to the catalogue, one to the web
        if (n === 3)
          for (let i = 0; i < 6; i++) {
            const e = (t - i * 0.16) / 0.8,
              k = i % 3 === 2;
            if (e > 0 && e < 1) token(mix(k ? R - G : L + u * 1.6, cx, ease(e)), cy, k ? 1 : -1);
          }
        face(c, cx, cy + Math.sin(clock * 2) * 1.6, s, Q, look);
      }
      whileSeen(stage, draw);
      return (i) => {
        n = i;
        t = calm.matches || i === 4 ? 9 : 0;
        draw(0);
      };
    },
  },
};

export const demoHTML = (id) => {
  const d = demo[id];
  return `<div class="demo" data-demo="${id}" data-step="${d.steps.length - 1}"><div class="stage">${d.html}</div><div class="steps" role="group" aria-label="Steps of the demo"><button type="button" class="play" aria-label="Play from the start">${svg('play')}</button>${d.steps.map((s, i) => `<button type="button" data-i="${i}">${s}</button>`).join('')}</div><p class="note">${d.note}</p></div>`;
};

export function mountDemos(root, q) {
  const paint = [];
  for (const el of root.querySelectorAll('.demo')) {
    const d = demo[el.dataset.demo],
      stage = el.querySelector('.stage'),
      buttons = [...el.querySelectorAll('[data-i]')],
      parts = [...stage.querySelectorAll('[data-on]')].map((p) => [
        p,
        p.dataset.on.split(' ').filter(Boolean).map(Number),
      ]);
    let at = d.steps.length - 1,
      timer = 0,
      played = false;
    const go = (i) => {
      at = i;
      el.dataset.step = i;
      buttons.forEach((b, k) => {
        b.setAttribute('aria-pressed', k === i);
        b.classList.toggle('done', k < i);
      });
      for (const [p, on] of parts) {
        const yes = on.includes(i);
        p.classList.toggle('on', yes);
        if (!p.matches('.pane, .under')) continue;
        if (!yes && p.contains(document.activeElement)) buttons[i].focus({ preventScroll: true });
        p.inert = !yes;
      }
      move?.(i);
    };
    const stop = () => clearTimeout(timer),
      jump = (i) => {
        stop();
        played = true;
        go(i);
      },
      run = (i) => {
        stop();
        go(i);
        if (d.hold[i]) timer = setTimeout(() => run(i + 1), d.hold[i]);
      },
      move = d.mount?.(stage, q, jump); // no hold: it waits here for a person
    buttons.forEach((b) => {
      const i = +b.dataset.i;
      b.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'mouse' && i !== at) jump(i);
      });
      b.addEventListener('click', () => jump(i));
      b.addEventListener('focus', () => {
        if (b.matches(':focus-visible')) jump(i);
      });
    });
    el.querySelector('.play').addEventListener('click', () => run(0));
    stage.addEventListener('pointerdown', stop);
    go(at);
    new ResizeObserver(() => move?.(at)).observe(stage);
    paint.push(() => move?.(at));
    if (!calm.matches)
      new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting && !played) {
            played = true;
            run(0);
          }
        },
        { threshold: 0.55 },
      ).observe(el); // once, by itself
  }
  return () => paint.forEach((p) => p());
}
