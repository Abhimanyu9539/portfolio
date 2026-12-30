// The skills section. Moving pictures, a cloud of tools you can turn, and a card that says what each one is and where it was used.
import { skills, facts, usedIn } from './data.js';
import { logos } from './logos.js';
import { scenes, still } from './scenes.js';
import { vocabulary } from './search.js';
import { chip, brief, about, onColour } from './chip.js';
import { calm, whileSeen, fit } from './ticker.js';
import { inksOf } from './theme.js';

const TAU = Math.PI * 2,
  mix = (a, b, t) => a + (b - a) * t,
  clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const skillsHTML = `<div class="cloud"><div data-quiet><h2>Skills</h2><p class="hint">Point at any tool, or tap it, to see what it is and where I used it.</p></div>
    <canvas id="globe" role="img" aria-label="A cloud of tool logos and names that turns to whichever one is chosen. The same tools are listed as buttons beside it."></canvas><div id="info" class="info" aria-live="polite"></div></div>
  <div class="tiles">${skills.map((s) => `<article class="tile" data-skill="${s.name}"><canvas aria-hidden="true"></canvas><h3><button type="button" data-group="${s.name}">${s.name}</button></h3><div class="chips">${s.items.map(chip).join('')}</div></article>`).join('')}</div>`;

export function skillsView(root, theme) {
  const box = root.querySelector('#s-skills'),
    canvas = root.querySelector('#globe'),
    c = canvas.getContext('2d'),
    info = root.querySelector('#info'),
    cloud = root.querySelector('.cloud');
  const tiles = [...box.querySelectorAll('.tile')].map((el) => ({
      el,
      name: el.dataset.skill,
      canvas: el.querySelector('canvas'),
      heat: 0,
      t: Math.random() * 2,
    })),
    chips = [...box.querySelectorAll('.chip')];
  // Every tool gets an evenly spaced spot, and each skill owns one slice of the sphere, so nothing overlaps.
  const golden = 2.399963,
    evenly = (n) =>
      Array.from({ length: n }, (_, i) => {
        const y = 1 - ((i + 0.5) / n) * 2,
          r = Math.sqrt(1 - y * y);
        return [Math.cos(i * golden) * r, y, Math.sin(i * golden) * r];
      });
  const home = skills.map((_, k) => [
      Math.sin((k / skills.length) * TAU),
      0,
      Math.cos((k / skills.length) * TAU),
    ]),
    items = skills.flatMap((s, k) =>
      s.items.map((id) => ({
        id,
        name: brief(id),
        logo: logos[id] && [logos[id][0], new Path2D(logos[id][1])],
        k,
        lit: 0,
        big: 0,
      })),
    );
  const spots = evenly(items.length),
    far = (v, k) => -(v[0] * home[k][0] + v[2] * home[k][2]) / (Math.hypot(v[0], v[2]) || 1),
    owner = items.map((i) => i.k);
  for (let round = 0, better = true; better && round < 60; round++) {
    better = false;
    for (let i = 0; i < spots.length; i++)
      for (let j = i + 1; j < spots.length; j++)
        if (
          far(spots[i], owner[j]) + far(spots[j], owner[i]) <
          far(spots[i], owner[i]) + far(spots[j], owner[j]) - 1e-6
        ) {
          [owner[i], owner[j]] = [owner[j], owner[i]];
          better = true;
        }
  }
  skills.forEach((_, k) => {
    const own = items.filter((i) => i.k === k),
      at = spots.filter((_, i) => owner[i] === k).sort((p, q) => Math.abs(p[1]) - Math.abs(q[1]));
    own
      .sort((p, q) => !!q.logo - !!p.logo)
      .forEach((i, n) => {
        i.v = at[n];
      });
  }); // logos nearest the middle, names above and below
  const dust = evenly(vocabulary.length);

  // Left alone, it tours by itself: one tool from each skill in turn, starting with the ones I can say most about.
  const rounds = skills.map((_, k) =>
      items
        .filter((i) => i.k === k)
        .sort((a, b) => !!facts[b.id][1] - !!facts[a.id][1] || !!b.logo - !!a.logo),
    ),
    stop = (n) => {
      const own = rounds[n % rounds.length];
      return own[Math.floor(n / rounds.length) % own.length];
    };
  let tour = 0,
    wait = 3.6,
    held = false,
    room = 0; // wait: seconds until the next stop. held: someone is pointing here.

  // What is chosen: one tool, or a whole skill. Pointing previews, a press keeps for a while.
  let q = inksOf(theme),
    w = 1,
    h = 1,
    turn = 0,
    tilt = 0.16,
    aim = null,
    kept = { tool: stop(0) },
    shown = null,
    over = null,
    mx = -999,
    my = -999,
    drag = null,
    back = 0,
    clock = 0;
  function choose(what, move = true, from = null) {
    if (shown?.tool !== what.tool || shown?.k !== what.k || !shown) {
      shown = what;
      const k = what.tool ? what.tool.k : what.k;
      chips.forEach((b) => b.setAttribute('aria-pressed', b.dataset.tool === what.tool?.id));
      tiles.forEach((t, i) => {
        t.on = i === k;
        t.el.classList.toggle('on', i === k);
      });
      info.innerHTML = what.tool
        ? about(what.tool.id, true)
        : `<span class="disc">${skills[k].items.length}</span><div><b>${skills[k].name}</b><p>${skills[k].say}</p><p class="from">Used in ${usedIn(
            ...skills[k].items,
          )
            .map(([id, name]) => `<a href="#s-${id}">${name}</a>`)
            .join('')}</p></div>`;
    }
    const narrow = innerWidth < 900,
      place = narrow && from ? from : cloud;
    if (info.parentElement !== place) {
      place.append(info);
      info.style.minHeight = place === cloud && narrow ? `${room}px` : '';
    } // on a phone the card opens inside the tile that was tapped
    if (move) {
      const v = what.tool ? what.tool.v : home[what.k];
      aim = [-Math.atan2(v[0], v[2]), what.tool ? Math.atan2(v[1], Math.hypot(v[0], v[2])) : 0.16];
      if (calm.matches) {
        [turn, tilt] = aim;
        aim = null;
      }
    }
    if (calm.matches) draw(0);
  }
  const speak = () => info.setAttribute('aria-live', 'polite'),
    keep = (what, from) => {
      speak();
      wait = 9;
      kept = what;
      clearTimeout(back);
      choose(what, true, from);
    },
    peek = (what, move) => {
      speak();
      held = true;
      clearTimeout(back);
      choose(what, move);
    },
    rest = () => {
      held = false;
      wait = Math.max(wait, 3);
      clearTimeout(back);
      back = setTimeout(() => {
        if (!held) choose(kept);
      }, 260);
    };
  // On to the next stop, unless someone is pointing, or reading a card inside a tile on a phone.
  function next() {
    const r = info.getBoundingClientRect();
    if (info.parentElement !== cloud && r.bottom > 0 && r.top < innerHeight) {
      wait = 2;
      return;
    }
    tour++;
    kept = { tool: stop(tour) };
    wait = 3.6;
    info.setAttribute('aria-live', 'off');
    choose(kept);
  }
  const tool = (id) => ({ tool: items.find((i) => i.id === id) });
  chips.forEach((b) => {
    const tile = b.closest('.tile');
    b.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') peek(tool(b.dataset.tool));
    });
    b.addEventListener('click', () => keep(tool(b.dataset.tool), tile));
    b.addEventListener('focus', () => {
      if (b.matches(':focus-visible')) keep(tool(b.dataset.tool), tile);
    });
  });
  tiles.forEach((t, k) => {
    t.el.addEventListener('pointerover', (e) => {
      if (e.pointerType === 'mouse' && !e.target.closest('.chip')) peek({ k });
    });
    t.el.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') rest();
    });
    t.el.addEventListener('click', (e) => {
      if (!e.target.closest('.chip, a, .info')) keep({ k }, t.el);
    });
  });

  // The cloud itself: point at a logo to read about it, press it to bring it round, or drag to turn.
  const spot = (e) => {
    const r = canvas.getBoundingClientRect();
    mx = e.clientX - r.left;
    my = e.clientY - r.top;
  };
  canvas.addEventListener('pointermove', (e) => {
    spot(e);
    if (drag) {
      const dx = mx - drag.x,
        dy = my - drag.y;
      drag.far = Math.max(drag.far, Math.hypot(dx, dy));
      if (drag.far > 5) {
        aim = null;
        turn = drag.turn + (dx / w) * 3.4;
        if (e.pointerType === 'mouse') tilt = clamp(drag.tilt + (dy / h) * 2.6, -1.1, 1.1);
      }
      if (calm.matches) draw(0);
      return;
    }
    draw(0);
    if (over) peek({ tool: over.i }, false);
    else rest();
  });
  canvas.addEventListener('pointerdown', (e) => {
    spot(e);
    draw(0);
    drag = { x: mx, y: my, turn, tilt, far: 0, hit: over };
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointerup', () => {
    if (drag && drag.far < 6 && drag.hit) keep({ tool: drag.hit.i });
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => {
    drag = null;
  });
  canvas.addEventListener('pointerleave', () => {
    mx = my = -999;
    drag = null;
    rest();
  });

  function layout() {
    [w, h] = fit(canvas, c);
    for (const t of tiles) {
      t.c = t.canvas.getContext('2d');
      [t.w, t.h] = fit(t.canvas, t.c);
    }
    if (info.parentElement === cloud) {
      const keepHTML = info.innerHTML;
      info.style.minHeight = '';
      let most = 0;
      for (const i of items) {
        info.innerHTML = about(i.id, true);
        most = Math.max(most, info.offsetHeight);
      }
      info.innerHTML = keepHTML;
      room = most;
      if (innerWidth < 900) info.style.minHeight = `${room}px`;
    } // on a phone the tiles sit below the card: room for the longest one, so they never jump
  }
  function draw(dt) {
    clock += dt;
    if (dt && !held && !drag && (wait -= dt) < 0) next();
    if (aim && dt) {
      const gap = Math.atan2(Math.sin(aim[0] - turn), Math.cos(aim[0] - turn)),
        f = 1 - Math.exp(-dt * 5.2);
      turn += gap * f;
      tilt = mix(tilt, aim[1], f);
      if (Math.abs(gap) < 0.004 && Math.abs(tilt - aim[1]) < 0.004) aim = null;
    } // turn to what was chosen, then stay there
    const R = Math.min(w, h) * 0.42,
      cs = Math.cos(turn),
      sn = Math.sin(turn),
      ct = Math.cos(tilt),
      st = Math.sin(tilt),
      cx = w / 2,
      cy = h / 2,
      S = clamp(R / 205, 0.66, 1.12);
    const put = (v) => {
      const x = v[0] * cs + v[2] * sn,
        z0 = v[2] * cs - v[0] * sn,
        y = v[1] * ct - z0 * st,
        z = v[1] * st + z0 * ct,
        p = 1 + z * 0.2;
      return [cx + x * R * p, cy + y * R * p, z];
    };
    c.clearRect(0, 0, w, h);
    for (const v of dust) {
      const [x, y, z] = put(v),
        k = (z + 1) / 2;
      c.beginPath();
      c.arc(x, y, 0.7 + k * 1.1, 0, TAU);
      c.fillStyle = `rgb(${theme.dot} / ${0.08 + k * k * 0.4})`;
      c.fill();
    }
    const group = shown.tool ? shown.tool.k : shown.k,
      f = dt ? Math.min(1, dt * 8) : calm.matches ? 1 : 0;
    const all = items
      .map((i) => {
        const [x, y, z] = put(i.v);
        i.lit = mix(i.lit, i.k === group ? 1 : 0, f);
        i.big = mix(i.big, i === shown.tool ? 1 : 0, f);
        return { i, x, y, z, k: (z + 1) / 2 };
      })
      .sort((a, b) => a.z + a.i.lit * 0.4 + a.i.big * 3 - b.z - b.i.lit * 0.4 - b.i.big * 3);
    over = null;
    for (const p of all)
      if (p.z > -0.15 && Math.hypot((p.x - mx) * (p.i.logo ? 1 : 0.6), p.y - my) < 27 * S) over = p;
    canvas.style.cursor = drag ? 'grabbing' : over ? 'pointer' : 'grab';
    const mine = all.filter((p) => p.i.k === group && p.z > -0.2);
    c.lineWidth = 1.2;
    for (const a of mine)
      for (const b of mine)
        if (a.i.name < b.i.name && Math.hypot(a.x - b.x, a.y - b.y) < R * 0.62) {
          c.beginPath();
          c.moveTo(a.x, a.y);
          c.lineTo(b.x, b.y);
          c.strokeStyle = `rgb(${theme.dot} / ${0.28 * Math.min(a.i.lit, b.i.lit)})`;
          c.stroke();
        }
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const star = all.find((p) => p.i.big > 0.02),
      near = (p) =>
        star && p !== star
          ? 1 -
            star.i.big *
              0.86 *
              clamp(
                1.9 -
                  Math.min(
                    Math.hypot(p.x - star.x, p.y - star.y),
                    Math.hypot((p.x - star.x) * 0.62, p.y - star.y - 58 * S),
                  ) /
                    (36 * S),
                0,
                1,
              )
          : 1; // the chosen one gets room around it, and around its name
    for (const p of all) {
      const { i, x, y, k } = p,
        on = i.lit,
        big = i.big,
        s = S * (0.5 + k * 0.5) * (1 + on * 0.1 + big * 0.62);
      c.globalAlpha = clamp((0.03 + k ** 1.9 * 0.97) * (0.78 + on * 0.22) * near(p) + big, 0, 1);
      if (big > 0.02)
        for (let n = 0; n < 2; n++) {
          const e = (clock * 0.55 + n * 0.5) % 1;
          c.beginPath();
          c.arc(x, y, (i.logo ? 25 : 30) * s + 4 + e * 26, 0, TAU);
          c.lineWidth = 2;
          c.strokeStyle = q.tint(n ? -0.4 : 0.6, big * (1 - e) * 0.6);
          c.stroke();
        } // it calls for attention
      c.lineWidth = 1.2;
      c.strokeStyle = `rgb(${theme.line} / ${0.2 + on * 0.1})`;
      if (i.logo) {
        const r = 25 * s;
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.fillStyle = theme.card;
        c.fill();
        if (on > 0.01) {
          const g = c.globalAlpha;
          c.globalAlpha = g * on;
          c.fillStyle = i.logo[0];
          c.fill();
          c.globalAlpha = g;
        }
        c.stroke();
        c.save();
        c.translate(x - 13.4 * s, y - 13.4 * s);
        c.scale(s * 1.12, s * 1.12);
        c.fillStyle = on > 0.5 ? onColour(i.logo[0]) : theme.ink;
        c.fill(i.logo[1]);
        c.restore();
      } else {
        c.font = `600 ${(13.5 * s).toFixed(1)}px "Instrument Sans Variable", sans-serif`;
        const W = c.measureText(i.name).width + 22 * s,
          H = 29 * s;
        c.beginPath();
        c.roundRect(x - W / 2, y - H / 2, W, H, H / 2);
        c.fillStyle = on > 0.5 ? theme.ink : theme.card;
        c.fill();
        c.stroke();
        c.fillStyle = on > 0.5 ? theme.card : theme.ink;
        c.fillText(i.name, x, y + 0.5);
      }
      c.globalAlpha = 1;
    }
    for (const p of all) {
      const k = p === over && !p.i.big ? 1 : p.i.big;
      if (!p.i.logo || k < 0.05) continue;
      c.globalAlpha = k;
      c.font = '600 14.5px "Instrument Sans Variable", sans-serif';
      const W = c.measureText(p.i.name).width + 22,
        y = p.y + 25 * S * (0.5 + p.k * 0.5) * (1.1 + p.i.big * 0.62) + 22;
      c.beginPath();
      c.roundRect(p.x - W / 2, y - 14, W, 28, 14);
      c.fillStyle = theme.ink;
      c.fill();
      c.fillStyle = theme.card;
      c.fillText(p.i.name, p.x, y + 0.5);
      c.globalAlpha = 1;
    }
    for (const t of tiles) {
      t.heat = dt ? mix(t.heat, t.on ? 1 : 0, Math.min(1, dt * 5)) : t.heat;
      t.t += dt * (0.45 + t.heat * 0.75);
      t.c.clearRect(0, 0, t.w, t.h);
      scenes[t.name](t.c, t.w, t.h, calm.matches ? still[t.name] : t.t, q);
    }
  }
  new ResizeObserver(() => {
    layout();
    draw(0);
  }).observe(box);
  layout();
  choose(kept);
  [turn, tilt] = aim ?? [turn, tilt];
  aim = null;
  for (const i of items) {
    i.lit = i.k === kept.tool.k ? 1 : 0;
    i.big = i === kept.tool ? 1 : 0;
  }
  whileSeen(box, draw);
  document.fonts?.ready.then(() => draw(0));
  return {
    halo() {
      const r = canvas.getBoundingClientRect();
      return { x: r.left + w / 2, y: r.top + h / 2, r: Math.min(w, h) * 0.5 };
    },
    paintWith(t) {
      theme = t;
      q = inksOf(t);
      draw(0);
    },
  };
}
