// A tool's name, with its logo where there is one. Pointing at it, or tapping it, says what it is and where it was used.
import { facts, usedIn } from './data.js';
import { logos } from './logos.js';

const short = {
  'AWS (EC2, EKS, S3)': 'AWS',
  'tool calling and routing': 'Tool calling',
  'regression and classification': 'Regression',
  'multi-query expansion': 'Multi-query',
  'cross-encoder reranking': 'Reranking',
  'golden-set scoring': 'Golden sets',
  'on-prem inference': 'On-prem',
  'LLM fine-tuning': 'Fine-tuning',
  'prompt engineering': 'Prompting',
  'human in the loop': 'Human review',
  clustering: 'Clustering',
  ensembles: 'Ensembles',
};
export const brief = (t) => short[t] ?? t;
export const chip = (t) =>
  `<button type="button" class="chip" data-tool="${t}">${logos[t] ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${logos[t][1]}"/></svg>` : ''}${brief(t)}</button>`;
const bright = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.299 * r + 0.587 * g + 0.114 * b;
};
export const onColour = (hex) => (bright(hex) > 0.62 ? '#17181c' : '#ffffff');
export const badge = (t) =>
  logos[t]
    ? `<span class="disc" style="background:${logos[t][0]};color:${onColour(logos[t][0])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${logos[t][1]}"/></svg></span>`
    : `<span class="disc">${brief(t)
        .replace(/[^A-Za-z]/g, '')
        .slice(0, 2)}</span>`;
export function about(t, links) {
  const [is, did] = facts[t],
    where = usedIn(t);
  return `${badge(t)}<div><b>${brief(t)}</b><p>${is}</p>${did ? `<p class="did">${did}</p>` : ''}${links ? (where.length ? `<p class="from">Used in ${where.map(([id, name]) => `<a href="#s-${id}">${name}</a>`).join('')}</p>` : '<p class="from">Part of my toolkit</p>') : ''}</div>`;
}

// Outside the skills section, the same facts open in a small card next to the name.
export function tips(root) {
  const tip = document.createElement('div');
  tip.id = 'tip';
  tip.setAttribute('role', 'status');
  tip.hidden = true;
  document.body.append(tip);
  let on = null;
  const hide = () => {
    on = null;
    tip.hidden = true;
  };
  const show = (b) => {
    on = b;
    tip.innerHTML = about(b.dataset.tool);
    tip.hidden = false;
    const r = b.getBoundingClientRect(),
      w = tip.offsetWidth,
      h = tip.offsetHeight;
    tip.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2))}px`;
    tip.style.top = `${r.bottom + h + 14 < innerHeight ? r.bottom + 8 : r.top - h - 8}px`;
  };
  const mine = (e) => e.target.closest?.('.chip[data-tool]:not(#s-skills .chip)');
  root.addEventListener('pointerover', (e) => {
    const b = mine(e);
    if (b && e.pointerType === 'mouse') show(b);
  });
  root.addEventListener('pointerout', (e) => {
    if (mine(e) && e.pointerType === 'mouse') hide();
  });
  root.addEventListener('focusin', (e) => {
    const b = mine(e);
    if (b) show(b);
  });
  root.addEventListener('focusout', (e) => {
    if (mine(e)) hide();
  });
  root.addEventListener('click', (e) => {
    const b = mine(e);
    if (b) show(b);
    else if (on) hide();
  });
  addEventListener(
    'scroll',
    () => {
      if (on) hide();
    },
    { passive: true },
  );
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
  });
}
