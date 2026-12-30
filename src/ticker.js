// One clock for every moving picture. A picture is only drawn while it is on screen.
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const on = new Map();
let raf = 0,
  last = 0;
function tick(now) {
  raf = 0;
  const dt = Math.min(0.05, (now - last) / 1000) || 0.016;
  last = now;
  for (const draw of on.values()) draw(dt);
  if (on.size && !calm.matches) raf = requestAnimationFrame(tick);
}
export function whileSeen(el, draw, room = '80px') {
  new IntersectionObserver(
    (all) => {
      // Several changes can arrive together on a busy phone. The last one is the current state.
      if (all.at(-1).isIntersecting) {
        on.set(el, draw);
        draw(0);
        if (!raf && !calm.matches) raf = requestAnimationFrame(tick);
      } else on.delete(el);
    },
    { rootMargin: room },
  ).observe(el);
}
// Sizes a canvas to its box, sharp on dense screens. Returns the box in page pixels.
export function fit(canvas, c) {
  const d = Math.min(devicePixelRatio, 2),
    r = canvas.getBoundingClientRect();
  canvas.width = Math.round(r.width * d);
  canvas.height = Math.round(r.height * d);
  c.setTransform(d, 0, 0, d, 0, 0);
  c.lineCap = 'round';
  return [r.width, r.height];
}
