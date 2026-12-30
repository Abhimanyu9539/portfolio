// The robot as a flat drawing, in the same proportions as the 3D one: it fills in until the 3D arrives, stands in where 3D cannot run, and closes the page.
const soft = (cx, cy, a, b, e) => {
  const p = (v) => Math.sign(v) * Math.abs(v) ** e;
  return (
    'M' +
    Array.from({ length: 72 }, (_, i) => {
      const t = (i / 36) * Math.PI;
      return `${(cx + a * p(Math.cos(t))).toFixed(3)} ${(cy + b * p(Math.sin(t))).toFixed(3)}`;
    }).join('L') +
    'Z'
  );
};
export const flatRobot = (id, box) => `<svg class="flat" viewBox="${box}" aria-hidden="true"><defs>
  <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#ffb6a3"/><stop offset=".26" stop-color="#f6f3f5"/><stop offset=".7" stop-color="#f1f3f9"/><stop offset="1" stop-color="#b3c4ff"/></linearGradient>
  <linearGradient id="${id}j" x1="0" x2="1"><stop offset="0" stop-color="#7a4038"/><stop offset=".3" stop-color="#22242f"/><stop offset=".75" stop-color="#1b1e2c"/><stop offset="1" stop-color="#39508f"/></linearGradient>
  <linearGradient id="${id}c" x1="0" x2="1" y1="1" y2="0"><stop offset=".1" stop-color="#b9ceff"/><stop offset=".5" stop-color="#fff"/><stop offset=".9" stop-color="#ffc3b2"/></linearGradient></defs>
  ${[-1, 1].map((s) => `<circle cx="${s * 1.33}" cy="1.24" r=".4" fill="url(#${id}j)"/><rect x="${s * 1.7 - 0.33}" y="1.35" width=".66" height="3.4" rx=".33" fill="url(#${id}s)" transform="rotate(${-s * 6.9} ${s * 1.7} 2.74)"/>`).join('')}
  <path d="${soft(0, 2.24, 1.22, 1.75, 0.74)}" fill="url(#${id}s)"/><circle cy="1.34" r=".43" fill="#9298aa"/><circle cy="1.34" r=".355" fill="url(#${id}c)"/>
  ${[0, 1, 2].map((i) => `<rect x="${-0.37 - i * 0.022}" y="${0.15 + i * 0.12}" width="${0.74 + i * 0.044}" height=".1" rx=".05" fill="url(#${id}j)"/>`).join('')}
  <g class="face"><path d="M1.14 -1l.08 -.66" stroke="#2a2c38" stroke-width=".052" stroke-linecap="round"/><circle cx="1.23" cy="-1.7" r=".07" fill="#4f82ff"/>
  <rect x="-1.27" y="-1.05" width=".4" height=".7" rx=".12" fill="#23252f"/><rect x=".87" y="-1.05" width=".4" height=".7" rx=".12" fill="#23252f"/><rect x="-1.29" y="-.98" width=".05" height=".56" rx=".025" fill="#ff7a5a"/><rect x="1.24" y="-.98" width=".05" height=".56" rx=".025" fill="#4f82ff"/>
  <path d="${soft(0, -0.72, 1.08, 0.85, 0.62)}" fill="url(#${id}s)"/><path d="${soft(0, -0.7, 0.83, 0.54, 0.58)}" fill="#a5abbd"/><path d="${soft(0, -0.7, 0.785, 0.495, 0.58)}" fill="#0b0d16"/>
  <g class="eyes"><rect x="-.385" y="-.98" width=".17" height=".35" rx=".085" fill="#bcd4ff"/><rect x=".215" y="-.98" width=".17" height=".35" rx=".085" fill="#bcd4ff"/>${Array.from({ length: 7 }, (_, i) => `<circle cx="${((i - 3) * 0.062).toFixed(3)}" cy="-.49" r=".018" fill="#bcd4ff"/>`).join('')}</g></g></svg>`;

// Just the head, for small places.
export const flatHead = (id) => {
  const all = flatRobot(id, '-1.42 -1.84 2.84 2.06'),
    cut = all.indexOf('</defs>') + 7;
  return all.slice(0, cut) + all.slice(all.indexOf('<g class="face">'));
};

// The closing robot looks at the pointer: eyes first, then a little of the head.
export function watchful(svg) {
  const face = svg.querySelector('.face'),
    eyes = svg.querySelector('.eyes');
  return (x, y) => {
    const r = svg.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const dx = Math.max(-1, Math.min(1, (x - r.left - r.width / 2) / (innerWidth * 0.4))),
      dy = Math.max(-1, Math.min(1, (y - r.top - r.height * 0.4) / (innerHeight * 0.5)));
    eyes.style.transform = `translate(${dx * 0.2}px, ${dy * 0.12}px)`;
    face.style.transform = `translate(${dx * 0.06}px, ${dy * 0.03}px) rotate(${dx * 4}deg)`;
  };
}
