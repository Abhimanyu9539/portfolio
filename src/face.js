// The robot's face, drawn like a glowing screen: eyes with depth and light in them, a smile, and expressions.
// Everything is measured in the robot's own units. The screen is 1.66 wide and 1.06 high, with 0,0 in the middle.
export const SCREEN = [1.66, 1.06];
const SIZE = 600; // pixels across

export const inks = {
  light: {
    core: '#f4faff',
    mid: '#8fc0ff',
    deep: '#2f6bff',
    pupil: '#071233',
    glow: '96 156 255',
    cheek: '255 122 150',
  },
  dark: {
    core: '#fff8ee',
    mid: '#ffc79c',
    deep: '#ff7a4d',
    pupil: '#331006',
    glow: '255 158 104',
    cheek: '255 110 120',
  },
};

const mix = (a, b, t) => a + (b - a) * t;

// feel: gaze (x, y from -1 to 1), open (left and right lid, 0 to 1), joy, wide, sleepy, think, code (0 to 1), talk (0 or more) and t (time).
export function drawFace(canvas, feel, ink) {
  const [W, H] = SCREEN,
    c = canvas.getContext('2d');
  if (canvas.width !== SIZE) {
    canvas.width = SIZE;
    canvas.height = Math.round((SIZE * H) / W);
  }
  const k = SIZE / W;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.setTransform(k, 0, 0, k, SIZE / 2, canvas.height / 2);
  c.lineCap = c.lineJoin = 'round';
  const { gaze, open, joy, wide, sleepy, think, code, talk, t } = feel,
    [gx, gy] = gaze,
    ox = gx * 0.17,
    oy = gy * 0.12 - 0.075;

  // Cheeks warm up when it is happy.
  if (joy > 0.02)
    for (const s of [-1, 1]) {
      const x = s * 0.5 + ox * 0.9,
        y = 0.17 + oy,
        g = c.createRadialGradient(x, y, 0, x, y, 0.13);
      g.addColorStop(0, `rgb(${ink.cheek} / ${0.62 * joy})`);
      g.addColorStop(1, `rgb(${ink.cheek} / 0)`);
      c.fillStyle = g;
      c.fillRect(x - 0.14, y - 0.14, 0.28, 0.28);
    }

  [-1, 1].forEach((s, i) => {
    // The eye on the side it looks to turns away a little, so it narrows.
    const near = 1 - Math.max(0, s * gx) * 0.2,
      tired = sleepy < 0.6 ? mix(1, 0.42, sleepy / 0.6) : mix(0.42, 0, (sleepy - 0.6) / 0.3), // heavy lids first, then shut
      lid = Math.max(0, Math.min(1, open[i])) * Math.max(0, tired),
      w = 0.162 * near * mix(1, 1.09, wide),
      h = 0.222 * mix(1, 1.13, wide),
      x = s * 0.3 + ox,
      y = oy;
    c.save();
    c.translate(x, y);
    if (code > 0.5) {
      stroke(() => {
        c.moveTo(-s * 0.06, -0.13);
        c.lineTo(s * 0.075, 0);
        c.lineTo(-s * 0.06, 0.13);
      }, 0.062);
    } else if (joy > 0.5 || lid < 0.09) {
      // Shut: a happy arch, or a soft line when it only blinks or sleeps.
      const up = joy > 0.5 ? 0.135 : -0.022;
      stroke(() => {
        c.moveTo(-w * 0.92, joy > 0.5 ? 0.06 : 0.02);
        c.quadraticCurveTo(0, 0.06 - up * 1.7, w * 0.92, joy > 0.5 ? 0.06 : 0.02);
      }, 0.058);
    } else {
      // The glow behind.
      const halo = c.createRadialGradient(0, 0, h * 0.5, 0, 0, h * 2);
      halo.addColorStop(0, `rgb(${ink.glow} / ${0.5 * lid})`);
      halo.addColorStop(1, `rgb(${ink.glow} / 0)`);
      c.fillStyle = halo;
      c.fillRect(-h * 2, -h * 2, h * 4, h * 4);
      const tall = h * Math.max(0.1, lid);
      c.beginPath();
      c.roundRect(-w, -tall, w * 2, tall * 2, Math.min(w, tall));
      c.save();
      c.clip();
      const body = c.createRadialGradient(gx * 0.03, h * 0.62, 0, 0, 0, h * 1.28);
      body.addColorStop(0, ink.core);
      body.addColorStop(0.42, ink.mid);
      body.addColorStop(1, ink.deep);
      c.fillStyle = body;
      c.fillRect(-w, -h, w * 2, h * 2);
      // The pupil moves further than the eye does, which is what makes it look at you.
      const px = gx * w * 0.36,
        py = gy * h * 0.3;
      const pupil = c.createRadialGradient(px, py, 0, px, py, h * 0.56);
      pupil.addColorStop(0, ink.pupil);
      pupil.addColorStop(0.72, ink.pupil);
      pupil.addColorStop(1, `rgb(${ink.glow} / 0)`);
      c.fillStyle = pupil;
      c.beginPath();
      c.ellipse(px, py, w * 0.62 * mix(1, 1.1, wide), h * 0.6 * mix(1, 1.1, wide), 0, 0, 7);
      c.fill();
      // Two lights in it, always from the same lamp.
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.ellipse(px * 0.7 - w * 0.24, py * 0.7 - h * 0.3, w * 0.24, h * 0.19, -0.35, 0, 7);
      c.fill();
      c.globalAlpha = 0.75;
      c.beginPath();
      c.arc(px * 0.7 + w * 0.26, py * 0.7 + h * 0.24, w * 0.1, 0, 7);
      c.fill();
      c.globalAlpha = 1;
      c.restore();
    }
    c.restore();
  });

  // Fast asleep.
  if (sleepy > 0.92) {
    c.fillStyle = ink.mid;
    c.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.32 + i / 3) % 1;
      c.globalAlpha = Math.sin(u * Math.PI) * 0.9;
      c.font = `700 ${0.07 + u * 0.09}px sans-serif`;
      c.fillText('z', 0.46 + ox * 0.5 + u * 0.16 + Math.sin(u * 9) * 0.015, -0.06 + oy - u * 0.3);
    }
    c.globalAlpha = 1;
  }

  // The mouth: a smile, sound waves while it talks, or three dots while it thinks.
  c.save();
  c.translate(ox * 1.05, 0.3 + oy * 0.9);
  if (think > 0.5) {
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ink.mid;
      c.beginPath();
      c.arc((i - 1) * 0.085, -0.02 * Math.max(0, Math.sin(t * 8 - i * 0.9)), 0.022, 0, 7);
      c.fill();
    }
  } else if (talk > 0) {
    c.strokeStyle = ink.mid;
    c.lineWidth = 0.03;
    for (let i = 0; i < 7; i++) {
      const a =
        0.012 +
        0.062 * Math.abs(Math.sin(t * 13 + i * 1.7) * Math.sin(t * 5.3 + i)) * (1 - Math.abs(i - 3) * 0.17);
      c.beginPath();
      c.moveTo((i - 3) * 0.054, -a);
      c.lineTo((i - 3) * 0.054, a);
      c.stroke();
    }
  } else {
    const wide2 = mix(0.1, 0.16, joy) * mix(1, 0.6, sleepy),
      deep = mix(0.052, 0.105, joy) * mix(1, 0.3, sleepy);
    stroke(() => {
      c.moveTo(-wide2, 0);
      c.quadraticCurveTo(0, deep * 1.6, wide2, 0);
    }, 0.034);
  }
  c.restore();

  function stroke(path, width) {
    c.strokeStyle = `rgb(${ink.glow} / .28)`;
    c.lineWidth = width * 2.4;
    c.beginPath();
    path();
    c.stroke();
    c.strokeStyle = ink.mid;
    c.lineWidth = width;
    c.stroke();
    c.strokeStyle = ink.core;
    c.lineWidth = width * 0.4;
    c.stroke();
  }
}
