import { me, projects, education, certificates } from './data.js';
import { questions } from './search.js';
import { themes, inksOf } from './theme.js';
import { brain } from './brain.js';
import { askBox } from './ask.js';
import { skillsHTML, skillsView } from './skills.js';
import { demoHTML, mountDemos } from './demos.js';
import { workHTML, workView } from './work.js';
import { diagramHTML, mountDiagrams } from './diagrams.js';
import { chip, tips } from './chip.js';
import { puzzles } from './net.js';
import { github } from './logos.js';
import { svg } from './glyphs.js';
import { tokenField } from './tokens.js';
import { meet, meetHTML } from './meet.js';
import { flatRobot, watchful } from './flat.js';
import { calm } from './ticker.js';

const view = document.getElementById('view'),
  root = document.documentElement,
  body = document.body,
  $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const phone = `<a href="tel:${me.phone.replaceAll(' ', '')}">${svg('phone')}${me.phone}</a>`;
const mail = `<a href="mailto:${me.email}">${svg('mail')}${me.email}</a>`;
const bar = ([name, to, say], from, cls) =>
  `<span>${name}</span><span class="track"><i class="${cls}" data-from="${from}" style="width:${to}%"></i></span><b>${say ?? ''}</b>`;
const bars = (p) =>
  p.scores
    ? p.scores.map((s) => bar(s, 0, 'now')).join('')
    : bar(['Before', p.before], p.before, '') + bar(['Now', p.after], p.before, 'now');
const project = (
  p,
) => `<article class="proj" id="s-${p.id}"><div class="about"><p class="where">${p.where}</p><h3>${p.title}</h3>
    <div class="gain"><p class="big">${p.big}</p><p class="label">${p.label}</p>${p.figures ? `<dl class="nums">${p.figures.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>` : `<div class="bars">${bars(p)}</div>`}</div>
    <p>${p.text}</p>${p.proof ? `<p>${p.proof}</p>` : ''}<div class="chips">${p.tech.map(chip).join('')}</div>
    ${p.github || p.demo ? `<p class="go">${p.github ? `<a href="${p.github}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${github}"/></svg>${p.open ? 'Demo code' : 'Code'}</a>` : ''}${p.page ? `<a href="${p.page}">${svg('arrow')}Project page</a>` : ''}${p.demo ? `<a href="${p.demo}">${svg('play')}Demo video</a>` : ''}</p>` : ''}</div><div class="show">${demoHTML(p.id)}${diagramHTML(p.id)}</div></article>`;

view.innerHTML = `
<header class="top"><strong>${me.name}</strong><nav>${['Ask', 'Projects', 'Experience', 'Skills', 'Contact'].map((s) => `<a href="#${s.toLowerCase()}">${s}</a>`).join('')}<button type="button" id="mode"></button></nav></header>
<section class="hero" id="ask">
  <div class="intro" data-quiet><h1>${me.name}</h1><p class="roles">${me.roles}</p><p class="reach">${phone}${mail}<a href="${me.linkedin}">${svg('linkedin')}LinkedIn</a></p><p class="lede">${me.lede}</p>${me.resume ? `<p class="go"><a href="${import.meta.env.BASE_URL}${me.resume}" download>${svg('page')}Download résumé</a></p>` : ''}
    <form id="form"><label for="q">Ask me about my work</label><p class="bar"><input id="q" type="text" autocomplete="off" placeholder="Type a question" enterkeyhint="search"><button type="submit">Ask</button></p></form>
    <p class="tries">${questions.map((f, i) => `<button type="button" data-q="${i}" aria-label="${f.q}">${f.chip}</button>`).join('')}</p>
    <div id="answer" aria-live="polite"></div></div>
  <div class="bot">${flatRobot('f1', '-2.025 -1.935 4.05 4.71')}<canvas id="robot" role="img" aria-label="A white robot with a dark face screen. Its eyes follow your pointer."></canvas></div>
</section>
<section id="learning" aria-label="A small neural network to play with"><canvas id="net" role="img" aria-label="Two inputs feed two layers of six neurons, which combine into one large circle split into a coral side and a blue side."></canvas>
  <p class="puz">${Object.keys(puzzles)
    .map((k) => `<button type="button" data-puz="${k}">${k}</button>`)
    .join('')}</p></section>
<section id="projects"><div data-quiet><h2>Projects</h2><p class="hint">These systems are live. The demos here were made to showcase them, so they use example data and nothing from production servers. Press play, or point at a step.</p></div>${projects.map(project).join('')}</section>
<section id="experience"><h2 data-quiet>Experience</h2>${workHTML}</section>
<section id="skills"><div class="sk" id="s-skills">${skillsHTML}</div>
  <div class="cols two" id="s-education"><div data-quiet><h2>Education</h2>${education.map((e) => `<p class="cred">${svg('cap')}<span><b>${e.what}</b>${e.where}</span></p>`).join('')}</div><div data-quiet><h2>Certificates</h2>${certificates.map((c) => `<p class="cred">${svg('ribbon')}<span><b>${c.what}</b>${c.where}, ${c.when}</span></p>`).join('')}</div></div></section>
<section id="contact"><canvas id="wash" aria-hidden="true"></canvas>${flatRobot('f2', '-2.025 -1.8 4.05 3.3')}${meetHTML}<div id="s-contact"><h2>Hiring? Let’s talk.</h2><p class="reach big-reach">${phone}${mail}<a href="${me.linkedin}">${svg('linkedin')}LinkedIn</a><a href="${me.github}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${github}"/></svg>GitHub</a></p></div></section>`;

// Light or dark follows the visitor's own setting until they press the button.
const night = matchMedia('(prefers-color-scheme: dark)'),
  wanted = () =>
    ['light', 'dark'].includes(root.dataset.theme) ? root.dataset.theme : night.matches ? 'dark' : 'light';
let theme = wanted(),
  inks = inksOf(themes[theme]),
  bot = null;
const q = () => inks;
const net = brain(view, themes[theme]),
  ball = skillsView(view, themes[theme]),
  repaint = [mountDemos(view, q), workView(view, q)];
tips(view);
mountDiagrams(view);

// Blocks of text keep the background quiet. Measured once, then moved with the scroll.
let blocks = [];
const measure = () => {
  blocks = $$('[data-quiet]').map((e) => {
    const r = e.getBoundingClientRect();
    return { l: r.left, r: r.right, t: r.top + scrollY, b: r.bottom + scrollY, k: 0.05 };
  });
};
const quiet = () => {
  const y = scrollY;
  return blocks
    .filter((b) => b.b - y > -20 && b.t - y < innerHeight + 20)
    .map((b) => ({ ...b, t: b.t - y, b: b.b - y }));
};
// With nobody pointing, the tokens circle whatever is worth looking at: the robot, the network, or the cloud of tools.
const seenAt = (p) => p.y > -p.r * 0.4 && p.y < innerHeight + p.r * 0.4,
  far = (p) => Math.abs(p.y - innerHeight / 2);
const halo = () => {
  const b = bot?.halo(),
    n = net.halo(),
    s = ball.halo();
  return (
    [b && { ...b, r: b.r + 22, tilt: 1 }, { ...n, r: n.r + 14 }, { ...s, r: s.r * 0.98, tilt: 1 }]
      .filter((p) => p && seenAt(p))
      .sort((x, y) => far(x) - far(y))[0] ?? null
  );
};
const onRobot = (x, y) => {
  if (!bot || scrollY > innerHeight) return false;
  const b = $('.bot').getBoundingClientRect();
  return x > b.left + b.width * 0.06 && x < b.right && y > b.top && y < b.bottom;
};
const field = tokenField($('#field'), $('#front'), themes[theme], { halo, guess: net.guess, quiet, onRobot });

const end = meet(view, { robot: () => bot, burst: field.burst, home: $('.bot') });

askBox(view, {
  thinking(words) {
    bot?.think(true);
    field.feed(() => bot?.halo() ?? { x: innerWidth * 0.75, y: innerHeight * 0.35, r: 100 }, words);
  },
  answered() {
    bot?.think(false);
    bot?.answer();
  },
});

const mode = $('#mode'),
  label = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    mode.innerHTML = svg(next === 'dark' ? 'moon' : 'sun');
    mode.setAttribute('aria-label', `Switch to ${next}`);
  };
function dress() {
  const want = wanted();
  if (want === theme) return;
  theme = want;
  const t = themes[theme];
  inks = inksOf(t);
  net.paintWith(t);
  ball.paintWith(t);
  field.paintWith(t);
  bot?.paintWith(theme);
  repaint.forEach((f) => f());
  label();
}
mode.addEventListener('click', () => {
  const next = theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  try {
    localStorage.theme = next;
  } catch {
    /* private window: the choice lasts for this visit */
  }
});
new MutationObserver(dress).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
night.addEventListener('change', dress);
label();

// The figures count up the first time they are seen.
const once = new IntersectionObserver(
  (list) => {
    for (const e of list) {
      if (!e.isIntersecting) continue;
      once.unobserve(e.target);
      for (const b of e.target.querySelectorAll('.now'))
        b.animate([{ width: `${b.dataset.from}%` }, { width: b.style.width }], {
          duration: 1300,
          easing: 'cubic-bezier(.3,.7,.2,1)',
        });
      const n = e.target.querySelector('.big'),
        to = /^\d+%$/.test(n.textContent) ? parseInt(n.textContent, 10) : 0,
        t0 = performance.now();
      if (!to) continue;
      const step = (t) => {
        const u = Math.min(1, Math.max(0, t - t0) / 1300);
        n.textContent = `${Math.round(to * (1 - (1 - u) ** 3))}%`;
        if (u < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  },
  { threshold: 0.7 },
);
if (!calm.matches) $$('.gain').forEach((g) => once.observe(g));

new ResizeObserver(measure).observe(view);
measure();
document.fonts?.ready.then(() => {
  measure();
  repaint.forEach((f) => f());
});
const links = $$('.top a'),
  here = new IntersectionObserver(
    (list) => {
      for (const e of list)
        if (e.isIntersecting)
          links.forEach((a) =>
            a.hash === `#${e.target.id}`
              ? a.setAttribute('aria-current', 'true')
              : a.removeAttribute('aria-current'),
          );
    },
    { rootMargin: '-45% 0px -50%' },
  );
$$('section').forEach((s) => here.observe(s));
const past = () => body.classList.toggle('past', scrollY > innerHeight * 0.45);
addEventListener('scroll', past, { passive: true });
past();
view.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  e.preventDefault();
  $(a.getAttribute('href'))?.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
});
const gaze = [...$$('.bot .flat, #contact .flat, .rider .flat').map(watchful), (x, y) => bot?.look(x, y)];
for (const type of ['pointermove', 'pointerdown'])
  addEventListener(type, (e) => gaze.forEach((g) => g(e.clientX, e.clientY)), { passive: true });

// The words are already up. The robot joins when its 3D library has arrived.
try {
  const { robot } = await import('./robot.js');
  bot = await robot($('#robot'), theme, net.face);
  bot.paintWith(theme);
  body.classList.add('bot-on');
  if (scrollY < innerHeight * 0.6) bot.greet();
  end.ready();
  // It reads along while someone types, and laughs when poked.
  const box = $('#q');
  box.addEventListener('input', () => {
    const r = box.getBoundingClientRect();
    bot.read(r.left + Math.min(r.width - 20, 24 + box.value.length * 8), r.top + r.height / 2);
  });
  $('.bot').addEventListener('click', (e) => {
    bot.giggle();
    field.burst(e.clientX, e.clientY);
  });
} catch (e) {
  console.warn('The robot could not start.', e);
  body.classList.add('no-bot');
}
