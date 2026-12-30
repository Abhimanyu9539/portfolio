// The question box: search, then let the robot answer.
import { projects, jobs } from './data.js';
import { search, questions, wordFor } from './search.js';

const names = Object.fromEntries([
  ...projects.map((p) => [p.id, p.title]),
  ...jobs.map((j) => [j.id, j.at]),
  ['skills', 'Skills'],
  ['education', 'Education'],
  ['contact', 'Contact'],
]);
const calm = matchMedia('(prefers-reduced-motion: reduce)'),
  esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function askBox(root, { thinking, answered }) {
  const answer = root.querySelector('#answer'),
    input = root.querySelector('#q'),
    buttons = [...root.querySelectorAll('[data-q]')];
  let timer = 0;
  function ask(text, now) {
    const { hits, terms, total, ms } = search(text),
      best = hits[0];
    let say,
      from = [];
    if (!best) say = 'I could not find that on this page. Email me and I will answer.';
    else if (best.group === 'faq') {
      say = best.text;
      from = best.to;
    } else {
      const own = hits.filter((x) => x.group !== 'faq');
      say = own[0].text;
      from = [...new Set(own.slice(0, 3).map((x) => x.to))];
    }
    const matched = [
      ...new Set([
        ...(best?.matched ?? []),
        ...terms.filter((t) => hits.slice(0, 4).some((x) => x.matched.includes(t))),
      ]),
    ]
      .slice(0, 6)
      .map(wordFor);
    const show = () => {
      answer.classList.remove('busy');
      answer.innerHTML = `<p class="q">${esc(text)}</p><p class="a">${esc(say)}</p>${from.length ? `<p class="from">From ${from.map((id) => `<a href="#s-${id}">${names[id]}</a>`).join('')}</p>` : ''}<p class="how">Searched ${total} passages in ${ms < 0.1 ? 'under 0.1' : ms.toFixed(1)} ms.${matched.length ? ` Matched ${matched.map(esc).join(', ')}.` : ''}</p>`;
      if (!now) {
        answered();
        answer.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
      }
    };
    buttons.forEach((b) => b.setAttribute('aria-pressed', questions[b.dataset.q].q === text));
    clearTimeout(timer);
    if (now || calm.matches) return show();
    answer.classList.add('busy');
    thinking(matched);
    timer = setTimeout(show, 900);
  }
  root.querySelector('#form').addEventListener('submit', (e) => {
    e.preventDefault();
    const t = input.value.trim();
    if (t) ask(t);
  });
  root.querySelector('.tries').addEventListener('click', (e) => {
    const b = e.target.closest('[data-q]');
    if (b) {
      input.value = '';
      ask(questions[b.dataset.q].q);
    }
  });
  ask(questions[0].q, true);
}
