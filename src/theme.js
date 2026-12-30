// The colours the drawings use. Page colours live in style.css.
export const themes = {
  light: {
    ground: [255, 255, 255],
    coral: [255, 158, 134],
    blue: [138, 176, 255],
    ink: '#17181c',
    line: '23 24 28',
    band: 1,
    tokens: [
      [238, 92, 56],
      [147, 84, 232],
      [40, 104, 240],
    ],
    rest: 0.3,
    dot: '70 82 120',
    label: '#17181c',
    pill: '#ffffff',
    card: '#ffffff',
    eye: '#a9c6ff',
  },
  dark: {
    ground: [28, 20, 33],
    coral: [255, 128, 100],
    blue: [110, 146, 255],
    ink: '#f3ecf1',
    line: '243 236 241',
    band: 0.5,
    tokens: [
      [255, 142, 110],
      [190, 140, 255],
      [122, 164, 255],
    ],
    rest: 0.4,
    dot: '222 206 222',
    label: '#ffe3d6',
    pill: '#241a2a',
    card: '#241a2a',
    eye: '#3b2230',
  },
};

// Colours that run from coral at -1, through violet, to blue at 1. The drawings ask for the same few hundred
// thousands of times a second, so each is worked out once and then remembered.
export function tinter([coral, violet, blue]) {
  const known = new Map();
  return (v, a = 1) => {
    const n = Math.round((Math.max(-1, Math.min(1, v)) + 1) * 24),
      o = Math.round(Math.max(0, Math.min(1, a)) * 50),
      key = n * 51 + o;
    let colour = known.get(key);
    if (!colour) {
      const [P, Q, f] = n < 24 ? [coral, violet, n / 24] : [violet, blue, n / 24 - 1];
      colour = `rgb(${P.map((x, i) => Math.round(x + (Q[i] - x) * f)).join(' ')} / ${o / 50})`;
      known.set(key, colour);
    }
    return colour;
  };
}
// What the moving pictures draw with.
export const inksOf = (t) => ({ line: t.line, ink: t.ink, card: t.card, eye: t.eye, tint: tinter(t.tokens) });
