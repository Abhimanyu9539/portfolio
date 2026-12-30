// The colours the drawings use. Page colours live in style.css.
export const themes = {
  light: {
    ground: [255, 255, 255],
    coral: [255, 158, 134],
    blue: [138, 176, 255],
    ink: '#17181c',
    line: '23 24 28',
    points: ['#dd4a26', '#2458d6'],
    rim: '#ffffff',
    wires: ['232 83 47', '47 98 224'],
    band: 1,
    tokens: [
      [238, 92, 56],
      [147, 84, 232],
      [40, 104, 240],
    ],
    rest: 0.3,
    dot: '70 82 120',
    lit: '221 74 38',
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
    points: ['#ffc3b1', '#c3d3ff'],
    rim: '#1c1421',
    wires: ['255 138 110', '128 160 255'],
    band: 0.5,
    tokens: [
      [255, 142, 110],
      [190, 140, 255],
      [122, 164, 255],
    ],
    rest: 0.4,
    dot: '222 206 222',
    lit: '255 176 143',
    label: '#ffe3d6',
    pill: '#241a2a',
    card: '#241a2a',
    eye: '#3b2230',
  },
};

const mix = (a, b, t) => a + (b - a) * t;
// What the moving pictures draw with. tint(v) runs from coral at -1, through violet, to blue at 1.
export const inksOf = (t) => ({
  line: t.line,
  ink: t.ink,
  card: t.card,
  eye: t.eye,
  tint(v, a = 1) {
    const [A, V, B] = t.tokens,
      k = Math.max(-1, Math.min(1, v)),
      P = k < 0 ? A : V,
      Q = k < 0 ? V : B,
      f = k < 0 ? k + 1 : k;
    return `rgb(${P.map((x, i) => Math.round(mix(x, Q[i], f))).join(' ')} / ${a})`;
  },
});
