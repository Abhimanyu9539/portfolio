// Where the page gets its coral and blue. A tiny neural network splits the plane in two, and its opinion
// colours the background tokens, the light on the robot's chest and the band behind the contact details.
import { Net, seeded, spiral } from './net.js';
import { calm } from './ticker.js';

// How sure the network is, from 0 to 1. It never reaches full strength, so the picture stays soft.
const soft = (p) => {
  const l = Math.log(Math.max(1e-6, p) / Math.max(1e-6, 1 - p));
  return l / (Math.abs(l) + 2.2) / 2 + 0.5;
};

// Fills a canvas with the colours of f(x, y), which answers 0 for coral and 1 for blue.
function paint(canvas, theme, much, f) {
  const { width: w, height: h } = canvas,
    c = canvas.getContext('2d'),
    img = c.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const v = f((i % w) / (w - 1), Math.floor(i / w) / (h - 1)) * 2 - 1,
      tone = v < 0 ? theme.coral : theme.blue;
    for (let k = 0; k < 3; k++)
      img.data[i * 4 + k] = theme.ground[k] + (tone[k] - theme.ground[k]) * Math.abs(v) * much;
    img.data[i * 4 + 3] = 255;
  }
  c.putImageData(img, 0, 0);
}

export function brain(root, theme) {
  const face = document.createElement('canvas'),
    band = root.querySelector('#wash'),
    points = spiral(seeded(5), 170),
    net = new Net([2, 6, 6, 1], 7),
    other = new Net([2, 6, 6, 1], 3);
  let seen = true,
    raf = 0,
    tick = 0;
  face.width = face.height = 76;
  [band.width, band.height] = [420, 158];
  for (let i = 0; i < (calm.matches ? 300 : 46); i++) net.learn(points, 0.02);
  for (let i = 0; i < 190; i++) other.learn(points, 0.02);

  const glow = () => paint(face, theme, 1, (x, y) => soft(net.run(x * 2 - 1, y * 2 - 1)));
  const wash = () =>
    paint(band, theme, theme.band, (x, y) => soft(other.run((x - 0.72) * 4.2, (y - 0.5) * 1.9)));
  // It keeps shifting while the robot is on screen, and settles after a while.
  function frame() {
    raf = 0;
    if (++tick % 2) {
      net.learn(points, 0.02);
      glow();
    }
    go();
  }
  function go() {
    if (!raf && seen && net.steps < 900 && !calm.matches) raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver((all) => {
    seen = all.at(-1).isIntersecting;
    go();
  }).observe(root.querySelector('#robot'));
  glow();
  wash();
  return {
    face, // the light on the robot's chest
    guess: (x, y) => soft(net.run(x, y)), // the colour of any spot, with 0,0 in the middle
    paintWith(t) {
      theme = t;
      glow();
      wash();
    },
  };
}
