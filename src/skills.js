// The skills section. Moving pictures, a cloud of tools you can turn, and a card that says what each one is and where it was used.
import { skills, facts, usedIn } from './data.js';
import { logos } from './logos.js';
import { scenes, still } from './scenes.js';
import { chip, brief, about, onColour } from './chip.js';
import { calm, whileSeen, fit } from './ticker.js';
import { inksOf } from './theme.js';

const TAU = Math.PI * 2,
  mix = (a, b, t) => a + (b - a) * t,
  clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  NAME = '600 13.5px "Instrument Sans Variable", sans-serif';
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
        wide: 0,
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
  const dust = evenly(150);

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
    spin = 0,
    lift = 0,
    kept = { tool: stop(0) },
    shown = null,
    over = null,
    mx = -999,
    my = -999,
    drag = null,
    back = 0,
    soon = 0,
    beat = 0,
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
      // On a phone the card opens inside the tile that was tapped. What the visitor is looking at stays where it is.
      const still = from ?? tiles.find((t) => t.el.getBoundingClientRect().bottom > 80)?.el,
        before = still?.getBoundingClientRect().top;
      place.append(info);
      info.style.minHeight = place === cloud && narrow ? `${room}px` : '';
      const moved = still ? still.getBoundingClientRect().top - before : 0;
      if (Math.abs(moved) > 1) scrollBy({ top: moved, behavior: 'instant' });
    }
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
      clearTimeout(soon);
      choose(what, true, from);
    },
    // Pointing shows a tool only once the pointer settles, so sweeping across the names does not set the cloud swinging.
    peek = (what, move, delay = 70) => {
      held = true;
      clearTimeout(back);
      clearTimeout(soon);
      soon = setTimeout(() => {
        speak();
        choose(what, move);
      }, delay);
    },
    rest = () => {
      held = false;
      wait = Math.max(wait, 3);
      clearTimeout(back);
      clearTimeout(soon);
      back = setTimeout(() => {
        if (!held) choose(kept);
      }, 400);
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
    b.addEventListener('click', () => keep(tool(b.dataset.tool), tile));
    b.addEventListener('focus', () => {
      if (b.matches(':focus-visible')) keep(tool(b.dataset.tool), tile);
    });
  });
  tiles.forEach((t, k) => {
    t.el.addEventListener('click', (e) => {
      if (!e.target.closest('.chip, a, .info')) keep({ k }, t.el);
    });
  });

  // Pointing at the tiles. Only a pointer that really moves counts, not a tile that scrolls by under a still one.
  const list = box.querySelector('.tiles');
  let at = null;
  list.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || (!e.movementX && !e.movementY)) return;
    const b = e.target.closest('.chip'),
      k = tiles.findIndex((t) => t.el.contains(e.target)),
      now = b ?? k;
    if (now === at) return;
    at = now;
    if (b) peek(tool(b.dataset.tool));
    else if (k < 0) rest();
    else if ((shown.tool ? shown.tool.k : shown.k) === k) {
      // The gaps between two tools belong to the tile. They must not take the choice away from the tool.
      held = true;
      clearTimeout(back);
      clearTimeout(soon);
    } else peek({ k }, true, 160);
  });
  list.addEventListener('pointerleave', (e) => {
    at = null;
    if (e.pointerType === 'mouse') rest();
  });

  // The cloud itself: point at a logo to read about it, press it to bring it round, or drag to turn.
  const spot = (e) => {
    const r = canvas.getBoundingClientRect();
    mx = e.clientX - r.left;
    my = e.clientY - r.top;
    find();
  };
  // Choosing on the cloud brings the matching tile into view beside it, as choosing in a tile turns the cloud.
  // On a phone the card is already right below the cloud, so the page stays put.
  function reveal(k) {
    if (innerWidth < 900) return;
    const r = tiles[k].el.getBoundingClientRect(),
      above = r.top - 80,
      below = r.bottom - (innerHeight - 20);
    if (above >= 0 && below <= 0) return;
    const by = above < 0 ? above : Math.min(below, above); // only as far as it takes, so the cloud stays in view too
    scrollBy({ top: by, behavior: calm.matches ? 'auto' : 'smooth' });
  }
  // Which tool is under the pointer. The current one keeps a little more room, so the choice does not flicker at its edge.
  let places = [];
  function find() {
    const was = over;
    over = null;
    for (const p of places) {
      const near = Math.hypot((p.x - mx) * (p.i.logo ? 1 : 0.6), p.y - my);
      if (p.z > -0.15 && near < 27 * size()) over = p.i;
      if (p.i === was && near < 36 * size()) {
        over = was;
        break;
      }
    }
  }
  const size = () => clamp((Math.min(w, h) * 0.42) / 205, 0.66, 1.12);
  canvas.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    held = true;
    aim = null; // it stops turning, so nothing slides away from under the pointer
  });
  canvas.addEventListener('pointermove', (e) => {
    spot(e);
    if (drag) {
      const dx = mx - drag.x,
        dy = my - drag.y;
      drag.far = Math.max(drag.far, Math.hypot(dx, dy));
      if (drag.far > 5) {
        aim = null;
        spin = lift = 0;
        turn = drag.turn + (dx / w) * 3.4;
        if (e.pointerType === 'mouse') tilt = clamp(drag.tilt + (dy / h) * 2.6, -1.1, 1.1);
      }
      if (calm.matches) draw(0);
      return;
    }
    if (over) peek({ tool: over }, false, 40);
    else if (e.pointerType === 'mouse') clearTimeout(soon);
  });
  canvas.addEventListener('pointerdown', (e) => {
    spot(e);
    drag = { x: mx, y: my, turn, tilt, far: 0, hit: over };
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointerup', () => {
    if (drag && drag.far < 6 && drag.hit) {
      keep({ tool: drag.hit });
      reveal(drag.hit.k);
    }
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => {
    drag = null;
  });
  canvas.addEventListener('pointerleave', () => {
    mx = my = -999;
    drag = over = null;
    rest();
  });

  let across = 0;
  function layout() {
    if (box.clientWidth === across) return; // only a new width changes anything here
    across = box.clientWidth;
    [w, h] = fit(canvas, c);
    for (const t of tiles) {
      t.c = t.canvas.getContext('2d');
      [t.w, t.h] = fit(t.canvas, t.c);
    }
    c.font = NAME;
    for (const i of items) i.wide = c.measureText(i.name).width;
    if (across < 900) {
      // The tiles sit below the card here. It gets the height of the longest one, so they never move. All are measured at once.
      const all = document.createElement('div');
      all.className = 'measure';
      all.innerHTML = items.map((i) => `<div class="info">${about(i.id, true)}</div>`).join('');
      cloud.append(all);
      room = all.offsetHeight;
      all.remove();
    }
    info.style.minHeight = info.parentElement === cloud && across < 900 ? `${room}px` : '';
  }
  function draw(dt) {
    clock += dt;
    if (dt && !held && !drag && (wait -= dt) < 0) next();
    // Turns like something with weight: it speeds up, slows down and stops, even when the goal changes on the way.
    if (dt && (aim || Math.abs(spin) + Math.abs(lift) > 0.001)) {
      const gap = aim ? Math.atan2(Math.sin(aim[0] - turn), Math.cos(aim[0] - turn)) : 0,
        rise = aim ? aim[1] - tilt : 0,
        pull = aim ? 46 : 0;
      spin += (gap * pull - spin * 13.6) * dt;
      lift += (rise * pull - lift * 13.6) * dt;
      turn += spin * dt;
      tilt = clamp(tilt + lift * dt, -1.35, 1.35);
      if (aim && Math.abs(gap) + Math.abs(rise) < 0.004 && Math.abs(spin) < 0.02) aim = null;
    }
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
    // The specks behind, in five shades from far to near.
    const shades = [[], [], [], [], []];
    for (const v of dust) {
      const p = put(v);
      shades[Math.min(4, Math.floor(((p[2] + 1) / 2) * 5))].push(p);
    }
    shades.forEach((list, n) => {
      const r = 0.8 + n * 0.25;
      c.beginPath();
      for (const [x, y] of list) c.rect(x - r, y - r, r * 2, r * 2);
      c.fillStyle = `rgb(${theme.dot} / ${0.08 + (n / 4) ** 2 * 0.4})`;
      c.fill();
    });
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
    places = all;
    const hand = drag ? 'grabbing' : over ? 'pointer' : 'grab';
    if (canvas.style.cursor !== hand) canvas.style.cursor = hand;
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
    c.font = NAME;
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
        s = S * (0.5 + k * 0.5) * (1 + on * 0.1 + big * 0.62),
        strong = clamp((0.03 + k ** 1.9 * 0.97) * (0.78 + on * 0.22) * near(p) + big, 0, 1);
      if (strong < 0.05) continue;
      c.globalAlpha = strong;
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
        const W = i.wide + 22;
        c.save();
        c.translate(x, y);
        c.scale(s, s);
        c.beginPath();
        c.roundRect(-W / 2, -14.5, W, 29, 14.5);
        c.fillStyle = on > 0.5 ? theme.ink : theme.card;
        c.fill();
        c.lineWidth = 1.2 / s;
        c.stroke();
        c.fillStyle = on > 0.5 ? theme.card : theme.ink;
        c.fillText(i.name, 0, 0.5);
        c.restore();
      }
      c.globalAlpha = 1;
    }
    for (const p of all) {
      const k = p.i === over && !p.i.big ? 1 : p.i.big;
      if (!p.i.logo || k < 0.05) continue;
      c.globalAlpha = k;
      const W = p.i.wide + 22,
        y = p.y + 25 * S * (0.5 + p.k * 0.5) * (1.1 + p.i.big * 0.62) + 22;
      c.beginPath();
      c.roundRect(p.x - W / 2, y - 14, W, 28, 14);
      c.fillStyle = theme.ink;
      c.fill();
      c.fillStyle = theme.card;
      c.fillText(p.i.name, p.x, y + 0.5);
      c.globalAlpha = 1;
    }
    // The small pictures: only those on screen, and the quiet ones every other frame.
    beat = 1 - beat;
    tiles.forEach((t, n) => {
      t.late = (t.late ?? 0) + dt;
      if (!t.seen || (dt && !t.on && n % 2 === beat)) return;
      const d = Math.min(t.late, 0.1);
      t.late = 0;
      t.heat = d ? mix(t.heat, t.on ? 1 : 0, Math.min(1, d * 5)) : t.heat;
      t.t += d * (0.45 + t.heat * 0.75);
      t.c.clearRect(0, 0, t.w, t.h);
      scenes[t.name](t.c, t.w, t.h, calm.matches ? still[t.name] : t.t, q);
    });
  }
  const watch = new IntersectionObserver(
    (list) => {
      for (const e of list) tiles.find((t) => t.canvas === e.target).seen = e.isIntersecting;
      if (calm.matches) draw(0);
    },
    { rootMargin: '60px' },
  );
  tiles.forEach((t) => watch.observe(t.canvas));
  new ResizeObserver(() => {
    if (box.clientWidth === across) return;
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
  document.fonts?.ready.then(() => {
    across = 0; // the names have their real widths now
    layout();
    draw(0);
  });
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
