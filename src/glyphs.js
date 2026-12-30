// Small line drawings on a 24 by 24 grid, for the demos and the job scenes.
export const glyph = {
  base: 'M5 7c0-4 14-4 14 0v10c0 4-14 4-14 0zM5 7c0 4 14 4 14 0M5 12c0 4 14 4 14 0',
  tick: 'M5 12.5l4.5 4.5L19 7.5',
  cross: 'M7 7l10 10M17 7L7 17',
  eye: 'M2.5 12c4-7 15-7 19 0-4 7-15 7-19 0zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  hand: 'M8 12V6.5a1.5 1.5 0 0 1 3 0V11M11 10.5V5a1.5 1.5 0 0 1 3 0v5.5M14 11V6.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 6.5-6 6.5-3 0-4.5-1.5-6-4.5L4 13.5a1.5 1.5 0 0 1 2.5-1.5L8 14',
  table: 'M4 5h16v14H4zM4 10h16M10 10v9',
  send: 'M4 12l16-7-6 15-3-6zM11 14l9-9',
  shield: 'M12 3l7.5 2.5V12c0 5-3.5 7.5-7.5 9-4-1.5-7.5-4-7.5-9V5.5z',
  phone:
    'M5.5 4h3.5l1.7 4.2-2.2 1.6a11 11 0 0 0 5.7 5.7l1.6-2.2L20 15v3.5a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 3.5 6.2 2 2 0 0 1 5.5 4z',
  mail: 'M3.5 6h17v12.5h-17zM4 6.5l8 6.5 8-6.5',
  linkedin:
    'M6 3.5h12A2.5 2.5 0 0 1 20.5 6v12a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5zM8 11v5.5M8 7.7v.1M12 16.5V11M12 13.6a2.2 2.2 0 0 1 4.4 0v2.9',
  grow: 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5M4.5 4.5L10 10M19.5 4.5L14 10M4.5 19.5L10 14M19.5 19.5L14 14',
  swap: 'M4 9h14M14 5l4 4-4 4M20 16H6M10 12l-4 4 4 4',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20',
  pen: 'M5 19l1-4L16 5l3 3L9 18zM13.5 7.5l3 3',
  page: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
  case: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  watch: 'M12 6a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15zM12 10v4l2.5 1.5M10 3h4',
  play: 'M8 5l11 7-11 7z',
  arrow: 'M6 12h12M13 7l5 5-5 5',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4',
  moon: 'M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z',
  cap: 'M2 9l10-5 10 5-10 5zM6 11.5V16c3 3 9 3 12 0v-4.5M22 9v6',
  ribbon: 'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM8.5 14L7 21l5-2.5L17 21l-1.5-7',
  chat: 'M4 5h16v11H11l-4 4v-4H4z',
  person: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20c.6-9 14.4-9 15 0',
  docs: 'M8 3h8l4 4v11H8zM8 6H4v15h12v-3M16 3v4h4',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  cloud: 'M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 0 9z',
  mug: 'M6 8h10v7a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4zM16 10h2a2 2 0 0 1 0 5h-2M9 3v2M13 3v2',
  lamp: 'M8 4h8l3 8H5zM12 12v7M8 20h8',
  pan: 'M3 10h12v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM15 11h6',
  kettle: 'M7 9h9l2 10H5zM9 9a3 3 0 0 1 6 0M16.5 12l4-3',
  chair: 'M7 4v9h10V4M7 13v7M17 13v7M7 9h10',
  clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',
  mixer: 'M8 3h8l-1 9H9zM9 12h6v3H9zM8 15h8v5H8zM11 17.5h2',
  plant: 'M8 14h8l-1 6H9zM12 14V8M12 9c0-4 4-5 6-5 0 4-2 6-6 6M12 11c0-3-3-4-5-4 0 3 2 5 5 5',
  scale: 'M5 10h14v9H5zM8 10V7h8v3M12 13v3M10 14.5h4',
  book: 'M5 4h6c1 0 1 1 1 1v15s0-1-1-1H5zM19 4h-6c-1 0-1 1-1 1v15s0-1 1-1h6z',
  film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 10h4M4 14h4M16 10h4M16 14h4',
  music:
    'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
};
export const svg = (name) =>
  `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${glyph[name]}"/></svg>`;
const paths = {};
export const path = (name) => (paths[name] ??= new Path2D(glyph[name]));
export function stamp(c, name, x, y, size, colour, weight = 1.8) {
  c.save();
  c.translate(x - size / 2, y - size / 2);
  c.scale(size / 24, size / 24);
  c.lineWidth = weight;
  c.lineJoin = 'round';
  c.strokeStyle = colour;
  c.stroke(path(name));
  c.restore();
}
// The robot's head, small, for scenes drawn on canvas.
export function face(c, x, y, s, q, look = [0, 0]) {
  c.fillStyle = q.ink;
  c.beginPath();
  c.roundRect(x - 37 * s, y - 11 * s, 74 * s, 22 * s, 8 * s);
  c.fill();
  c.beginPath();
  c.roundRect(x - 31 * s, y - 25 * s, 62 * s, 50 * s, 18 * s);
  c.fill();
  c.strokeStyle = q.eye;
  c.lineWidth = 6.5 * s;
  for (const k of [-1, 1]) {
    c.beginPath();
    c.moveTo(x + (k * 10 + look[0] * 6) * s, y + (look[1] * 4 - 4.5) * s);
    c.lineTo(x + (k * 10 + look[0] * 6) * s, y + (look[1] * 4 + 4.5) * s);
    c.stroke();
  }
}
