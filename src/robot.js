// The robot that answers questions. Its eyes and mouth are the same small capsules as the tokens in the background.
import * as T from 'three';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const looks = {
  light: {
    shell: '#f3f4f8',
    joint: '#343846',
    visor: '#0b0d16',
    bezel: '#c9cede',
    eye: '#a9c6ff',
    glow: '120 165 255',
    left: '#ff7a5a',
    right: '#4f82ff',
    key: 2.5,
    side: 9,
    env: 0.3,
  },
  dark: {
    shell: '#e9e2ea',
    joint: '#3b3042',
    visor: '#0f0a14',
    bezel: '#8f7f95',
    eye: '#ffd0bb',
    glow: '255 170 135',
    left: '#ff8f6e',
    right: '#7f9dff',
    key: 1.7,
    side: 13,
    env: 0.2,
  },
};

// A soft box: somewhere between a ball and a cube. e = 1 is a ball, smaller is squarer.
function softBox(a, b, d, e, n = 72) {
  const pos = [],
    nor = [],
    idx = [],
    p = (v, k) => Math.sign(v) * Math.abs(v) ** k;
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n * 2; j++) {
      const v = (i / n - 0.5) * Math.PI,
        u = (j / n) * Math.PI,
        cv = Math.cos(v),
        sv = Math.sin(v),
        cu = Math.cos(u),
        su = Math.sin(u);
      pos.push(a * p(cv, e) * p(cu, e), b * p(sv, e), d * p(cv, e) * p(su, e));
      const N = [(p(cv, 2 - e) * p(cu, 2 - e)) / a, p(sv, 2 - e) / b, (p(cv, 2 - e) * p(su, 2 - e)) / d],
        l = Math.hypot(...N) || 1;
      nor.push(N[0] / l, N[1] / l, N[2] / l);
      if (i < n && j < n * 2) {
        const q = i * (n * 2 + 1) + j,
          r = q + n * 2 + 1;
        idx.push(q, r, q + 1, r, r + 1, q + 1);
      }
    }
  const g = new T.BufferGeometry();
  g.setIndex(idx);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  return g;
}
// How the robot stands and what it does with its arms, for the meeting at the end of the page.
// Each arm: how far out, how far forward, the elbow out, the elbow forward, the wrist, and the grip of thumb-side finger and the others.
// The angles are in degrees. "left" and "right" are as you see them.
const REST = [9, 0, 7, 0, 0, 0.35, 0.35];
const poses = {
  rest: {},
  wave: { right: [104, 0, 66, 0, 0, 0, 0], tilt: 0.1 },
  point: { left: [80, -14, 8, -4, 0, 0, 1], look: [-0.95, 0.05], tilt: -0.05 },
  up: { right: [112, -8, 58, 0, 0, 0, 1], look: [0.1, -0.7] },
  call: { right: [134, -6, 74, -8, 8, 0.75, 0.75], tilt: -0.17, happy: true },
  mail: { right: [26, -30, 114, -6, 0, 0.1, 0.1], look: [0.55, 0.25], tilt: 0.06 },
  open: { left: [46, -22, 78, -8, 0, 0, 0], right: [16, -40, 104, -8, 0, 0, 0], happy: true },
  code: {
    left: [8, -46, -8, -62, 0, 0.3, 0.3],
    right: [8, -46, -8, -62, 0, 0.3, 0.3],
    look: [0, 0.35],
    near: 0.5,
  },
  knock: { right: [-4, -66, -14, -78, 0, 1, 1], look: [0, 0], near: 1.5, tilt: 0.08 },
  five: { right: [78, -40, 88, -10, 0, 0, 0], near: 0.4, happy: true },
};
const front = (x, y, a, b, d, e) =>
  d * Math.max(0, 1 - Math.abs(x / a) ** (2 / e) - Math.abs(y / b) ** (2 / e)) ** (e / 2);

export async function robot(canvas, mode, face) {
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFShadowMap;
  gl.toneMapping = T.NeutralToneMapping;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 1, 1, 40),
    body = new T.Group(),
    head = new T.Group(),
    all = new T.Group();
  all.add(body, head);
  scene.add(all);

  {
    // A photo studio for reflections: grey room, big soft lights.
    const room = new T.Scene(),
      cube = new T.BoxGeometry(),
      panel = (v, at, size) => {
        const m = new T.Mesh(
          cube,
          new T.MeshBasicMaterial({ color: new T.Color(v, v, v), side: T.DoubleSide }),
        );
        m.position.set(...at);
        m.scale.set(...size);
        room.add(m);
      };
    panel(0.7, [0, 0, 0], [22, 14, 22]);
    panel(12, [0, 6.5, 2], [10, 0.1, 6]);
    panel(9, [-10.5, 2, 4], [0.1, 7, 5]);
    panel(9, [10.5, 2, 4], [0.1, 7, 5]);
    panel(5, [0, 3, 10.5], [5, 3, 0.1]);
    const bake = new T.PMREMGenerator(gl);
    scene.environment = bake.fromScene(room, 0.02).texture;
    bake.dispose();
  }
  const key = new T.DirectionalLight('#ffffff');
  key.position.set(2.5, 7, 8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 22 });
  key.shadow.bias = -0.0016;
  key.shadow.normalBias = 0.06;
  key.shadow.radius = 6;
  const warm = new T.DirectionalLight(),
    cool = new T.DirectionalLight();
  warm.position.set(-7, 1.5, -2.5);
  cool.position.set(7, 1.5, -2.5);
  scene.add(key, warm, cool);

  const M = {
    shell: new T.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 }),
    joint: new T.MeshPhysicalMaterial({ roughness: 0.45, metalness: 0.5, clearcoat: 0.4 }),
    visor: new T.MeshPhysicalMaterial({ roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 }),
    bezel: new T.MeshPhysicalMaterial({ roughness: 0.3, metalness: 0.7 }),
    eye: new T.MeshBasicMaterial({ toneMapped: false }),
    left: new T.MeshBasicMaterial({ toneMapped: false }),
    right: new T.MeshBasicMaterial({ toneMapped: false }),
  };
  const add = (to, geo, mat, x = 0, y = 0, z = 0) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = !mat.isMeshBasicMaterial;
    to.add(m);
    return m;
  };

  // Head
  const V = [0.83, 0.53, 0.44, 0.58],
    VZ = 0.5;
  add(head, softBox(1.08, 0.85, 0.88, 0.62), M.shell);
  add(head, softBox(0.87, 0.57, 0.43, 0.58), M.bezel, 0, -0.02, VZ - 0.015);
  add(head, softBox(...V), M.visor, 0, -0.02, VZ);
  const eyes = [-0.3, 0.3].map((x) => {
    const g = new T.Group();
    g.userData.x = x;
    const m = add(g, new T.CapsuleGeometry(0.082, 0.17, 8, 24), M.eye);
    m.scale.z = 0.3;
    head.add(g);
    return g;
  });
  const smile = [-0.3, 0.3].map((x) => {
    const m = add(head, new T.TorusGeometry(0.12, 0.034, 12, 32, Math.PI), M.eye, x, 0, 0);
    m.scale.z = 0.4;
    m.visible = false;
    m.userData.x = x;
    return m;
  });
  const mouth = Array.from({ length: 7 }, (_, i) => {
    const x = (i - 3) * 0.062,
      m = add(head, new T.CapsuleGeometry(0.017, 0.02, 4, 12), M.eye);
    m.userData.x = x;
    m.scale.z = 0.4;
    return m;
  });
  const halo = document.createElement('canvas');
  halo.width = halo.height = 64;
  const hc = halo.getContext('2d'),
    glowTex = new T.CanvasTexture(halo);
  const glows = eyes.map((g) => {
    const s = new T.Mesh(
      new T.PlaneGeometry(0.72, 0.8),
      new T.MeshBasicMaterial({
        map: glowTex,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: T.AdditiveBlending,
        toneMapped: false,
      }),
    );
    head.add(s);
    s.userData.x = g.userData.x;
    return s;
  });
  for (const s of [-1, 1]) {
    const side = s < 0 ? M.left : M.right,
      disc = add(head, new T.CylinderGeometry(0.33, 0.36, 0.2, 48), M.joint, s * 1.1, -0.02, 0);
    disc.rotation.z = (-s * Math.PI) / 2;
    const cap = add(head, new T.CylinderGeometry(0.2, 0.24, 0.08, 48), M.shell, s * 1.22, -0.02, 0);
    cap.rotation.z = (-s * Math.PI) / 2;
    add(head, new T.TorusGeometry(0.275, 0.022, 12, 64), side, s * 1.205, -0.02, 0).rotation.y = Math.PI / 2;
  }
  const mast = new T.Group();
  mast.position.set(1.12, 0.26, -0.05);
  mast.rotation.z = -0.12;
  head.add(mast);
  add(mast, new T.CapsuleGeometry(0.026, 0.62, 6, 12), M.joint, 0, 0.34, 0);
  const tip = add(mast, new T.SphereGeometry(0.066, 24, 16), M.right, 0, 0.72, 0);
  head.position.y = 0.72;

  // Neck, chest and shoulders
  add(body, new T.CylinderGeometry(0.27, 0.34, 0.6, 40), M.joint, 0, -0.32, 0);
  for (let i = 0; i < 3; i++)
    add(
      body,
      new T.TorusGeometry(0.32 + i * 0.022, 0.05, 12, 48),
      M.joint,
      0,
      -0.2 - i * 0.12,
      0,
    ).rotation.x = Math.PI / 2;
  add(body, softBox(1.22, 1.75, 0.78, 0.74), M.shell, 0, -2.24, 0);
  const plain = new T.Group(),
    lively = new T.Group();
  lively.visible = false;
  body.add(plain, lively);
  for (const s of [-1, 1]) {
    add(body, new T.SphereGeometry(0.4, 36, 24), M.joint, s * 1.33, -1.24, 0);
    const arm = add(plain, new T.CapsuleGeometry(0.33, 2.6, 12, 32), M.shell, s * 1.7, -2.74, 0.02);
    arm.rotation.z = s * 0.12;
  }
  // Arms with elbows, wrists and hands. They take over from the plain ones when the robot meets the visitor.
  const arms = [-1, 1].map((s) => {
    const shoulder = new T.Group(),
      elbow = new T.Group(),
      wrist = new T.Group();
    shoulder.position.set(s * 1.36, -1.24, 0);
    elbow.position.y = -1.02;
    wrist.position.y = -1;
    shoulder.add(elbow);
    elbow.add(wrist);
    lively.add(shoulder);
    add(shoulder, new T.CapsuleGeometry(0.27, 0.42, 12, 32), M.shell, 0, -0.56, 0);
    add(elbow, new T.SphereGeometry(0.25, 32, 20), M.joint);
    add(elbow, new T.CapsuleGeometry(0.255, 0.36, 12, 32), M.shell, 0, -0.52, 0);
    add(wrist, new T.CylinderGeometry(0.15, 0.17, 0.2, 28), M.joint, 0, 0.02, 0);
    add(wrist, softBox(0.25, 0.24, 0.15, 0.72, 28), M.shell, 0, -0.28, 0);
    const fingers = [-0.155, 0, 0.155].map((x) => {
      const f = new T.Group();
      f.position.set(x, -0.44, 0);
      add(f, new T.CapsuleGeometry(0.066, 0.2, 8, 20), M.shell, 0, -0.13, 0);
      wrist.add(f);
      return f;
    });
    const thumb = new T.Group();
    thumb.position.set(-s * 0.22, -0.2, 0.03);
    thumb.rotation.z = -s * 0.85;
    add(thumb, new T.CapsuleGeometry(0.066, 0.16, 8, 20), M.shell, 0, -0.13, 0);
    wrist.add(thumb);
    return { s, shoulder, elbow, wrist, fingers, now: [...REST] };
  });
  // What it holds: a phone, and a letter that really flies off.
  const phone = new T.Group();
  add(phone, softBox(0.2, 0.42, 0.055, 0.3, 28), M.visor);
  add(phone, new T.PlaneGeometry(0.31, 0.66), M.right, 0, 0, 0.058);
  phone.position.set(0, -0.42, 0.19);
  arms[1].wrist.add(phone);
  const letter = new T.Group();
  add(letter, new T.BoxGeometry(0.92, 0.6, 0.05), M.shell);
  for (const s of [-1, 1]) {
    const fold = add(letter, new T.CapsuleGeometry(0.014, 0.52, 4, 10), M.left, s * 0.225, 0.13, 0.032);
    fold.rotation.z = s * 1.02;
  }
  all.add(letter);
  // Eyes for reading code: < and >
  const code = [-1, 1].map((s) => {
    const g = new T.Group();
    for (const k of [-1, 1]) {
      const m = add(g, new T.CapsuleGeometry(0.034, 0.17, 6, 14), M.eye, 0, k * 0.075, 0);
      m.rotation.z = s * k * 0.72;
      m.scale.z = 0.4;
    }
    g.userData.x = s * 0.3;
    g.visible = false;
    head.add(g);
    return g;
  });
  const cz = front(0, 0.9, 1.22, 1.75, 0.78, 0.74),
    chest = new T.Group();
  chest.position.set(0, -1.34, cz + 0.01);
  chest.rotation.x = -0.1;
  body.add(chest);
  add(chest, new T.CylinderGeometry(0.4, 0.42, 0.08, 64), M.bezel, 0, 0, 0).rotation.x = Math.PI / 2;
  const tex = new T.CanvasTexture(face);
  tex.colorSpace = T.SRGBColorSpace;
  add(
    chest,
    new T.CircleGeometry(0.345, 64),
    new T.MeshBasicMaterial({ map: tex, toneMapped: false }),
    0,
    0,
    0.045,
  );
  const glass = add(
    chest,
    new T.CircleGeometry(0.345, 64),
    new T.MeshPhysicalMaterial({ transparent: true, opacity: 0.12, roughness: 0.05, clearcoat: 1 }),
    0,
    0,
    0.055,
  );
  glass.castShadow = false;

  function paintWith(name) {
    const L = looks[name];
    for (const k of ['shell', 'joint', 'visor', 'bezel', 'eye', 'left', 'right']) M[k].color.set(L[k]);
    key.intensity = L.key;
    warm.color.set(L.left);
    cool.color.set(L.right);
    warm.intensity = cool.intensity = L.side;
    scene.environmentIntensity = L.env;
    const g = hc.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, `rgb(${L.glow} / .3)`);
    g.addColorStop(0.45, `rgb(${L.glow} / .09)`);
    g.addColorStop(1, `rgb(${L.glow} / 0)`);
    hc.clearRect(0, 0, 64, 64);
    hc.fillStyle = g;
    hc.fillRect(0, 0, 64, 64);
    glowTex.needsUpdate = true;
  }

  let w = 1,
    h = 1,
    raf = 0,
    last = 0,
    t = 0,
    seen = true,
    aimX = 0,
    aimY = 0,
    yaw = 0,
    pitch = 0,
    gx = 0,
    gy = 0,
    blink = 2,
    lid = 1,
    thinking = 0,
    talk = 0,
    glad = 0,
    active = -1e9,
    meeting = false,
    side = 0,
    pose = poses.rest,
    since = 0,
    rise = 0,
    fall = 0,
    tilt = 0,
    near = 0,
    wink = 0,
    flight = -1,
    knocks = 0,
    onKnock = null;
  function layout() {
    const r = canvas.getBoundingClientRect();
    w = r.width;
    h = r.height;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2));
    gl.setSize(w, h, false);
    camera.aspect = w / h;
    // At the end of the page it needs room for its arms, and on a wide screen it stands to the right.
    const fit = Math.max(1, (meeting ? 1.36 : 0.86) / camera.aspect);
    side = meeting && camera.aspect > 1.4 ? -(camera.aspect - 1.36) * 2.4 : 0;
    camera.position.set(side, meeting ? 0.16 : 0.05, (meeting ? 10.6 : 10.2) * fit);
    camera.lookAt(side, meeting ? -0.34 : -0.42, 0);
    camera.updateProjectionMatrix();
  }
  const at = (m, x, y, out = 0.012) => {
    m.position.set(x, y - 0.02, VZ + front(x, y, ...V) + out);
    m.rotation.set(-y * 0.35, x * 0.5, m.rotation.z);
  };
  function draw(dt) {
    t += dt;
    const idle = performance.now() - active > 3500,
      posed = meeting && pose.look && (idle || pose !== poses.point),
      wantX = posed ? pose.look[0] : idle && !thinking ? Math.sin(t * 0.5) * 0.35 : aimX,
      wantY = posed ? pose.look[1] : idle && !thinking ? Math.sin(t * 0.37) * 0.12 : aimY;
    const lookX = thinking ? 0.34 : wantX,
      lookY = thinking ? -0.42 : wantY;
    gx = damp(gx, lookX, 11, dt);
    gy = damp(gy, lookY, 11, dt);
    yaw = damp(yaw, lookX, 4.2, dt);
    pitch = damp(pitch, lookY, 4.2, dt); // the eyes lead, the head follows
    head.rotation.set(pitch * 0.5, yaw * 0.72, -yaw * 0.07 + (thinking ? 0.09 : 0));
    head.position.set(yaw * 0.1, 0.72 + Math.sin(t * 1.3) * 0.028, 0);
    body.rotation.set(0, yaw * 0.2, 0);
    all.position.y = Math.sin(t * 1.3 - 0.6) * 0.035;
    if (meeting) gesture(dt);
    mast.rotation.z = -0.12 + Math.sin(t * 2.1) * 0.03 - yaw * 0.12;
    if ((blink -= dt) < 0) blink = 2 + Math.random() * 3.2;
    const shut = blink < 0.13 ? 0.08 : 1;
    lid = damp(lid, shut, 40, dt);
    glad = Math.max(0, glad - dt);
    talk = Math.max(0, talk - dt);
    wink = Math.max(0, wink - dt);
    const reading = meeting && pose === poses.code,
      joy = !reading && (glad > 0 || (meeting && !!pose.happy));
    code.forEach((m) => {
      m.visible = reading;
      at(m, m.userData.x + gx * 0.16, 0.08 - gy * 0.13);
    });
    eyes.forEach((e, i) => {
      e.visible = !joy && !reading && !(i === 1 && wink > 0);
      const beat = thinking ? 0.45 + 0.4 * Math.sin(t * 9 + i * Math.PI) : 1;
      at(e, e.userData.x + gx * 0.16, 0.09 - gy * 0.13);
      e.scale.y = Math.max(0.08, lid * beat);
    });
    smile.forEach((m, i) => {
      m.visible = joy || (i === 1 && wink > 0 && !reading);
      at(m, m.userData.x + gx * 0.16, 0.05 - gy * 0.13);
    });
    glows.forEach((m) => {
      at(m, m.userData.x + gx * 0.16, 0.09 - gy * 0.13, 0.006);
    });
    mouth.forEach((m, i) => {
      at(m, m.userData.x + gx * 0.16, -0.21 - gy * 0.1);
      m.scale.y = talk > 0 ? 0.7 + 2.1 * Math.abs(Math.sin(t * 13 + i * 1.7) * Math.sin(t * 5.3 + i)) : 0.7;
    });
    tip.scale.setScalar(thinking ? 1.1 + 0.35 * Math.sin(t * 12) : 1);
    tex.needsUpdate = true;
    gl.render(scene, camera);
  }
  // Moves the arms towards the pose, with a little life on top: waving, typing, knocking.
  const hand = new T.Vector3();
  function gesture(dt) {
    since += dt;
    const d = calm.matches ? 1 : 0,
      ease = (a, b, k) => (d ? b : damp(a, b, k, dt)),
      beat = d ? 0 : Math.sin(since * 9.5);
    // It comes up from below with a small bounce.
    if (d) rise = 0;
    else {
      fall += (-rise * 62 - fall * 9.4) * dt;
      rise += fall * dt;
    }
    tilt = ease(tilt, (pose.tilt ?? 0) + (pose === poses.wave ? beat * 0.035 : 0), 7);
    near = ease(near, pose.near ?? 0, 5);
    all.position.y += rise - near * 0.12;
    all.position.z = near;
    head.rotation.z += tilt;
    let tap = 0;
    if (pose === poses.knock && since > 0.75) {
      const n = (since - 0.75) / 0.27,
        k = Math.floor(n);
      if (k < 3) tap = Math.sin((n - k) * Math.PI);
      if (k < 3 && k + 1 > knocks && n - k > 0.5) {
        knocks = k + 1;
        arms[1].wrist.localToWorld(hand.set(0, -0.42, 0)).project(camera);
        const r = canvas.getBoundingClientRect();
        onKnock?.(r.left + ((hand.x + 1) / 2) * r.width, r.top + ((1 - hand.y) / 2) * r.height);
      }
    }
    for (const a of arms) {
      const goal = [...(pose[a.s < 0 ? 'left' : 'right'] ?? REST)];
      if (pose === poses.wave && a.s > 0) {
        goal[2] += beat * 17;
        goal[4] += Math.sin(since * 9.5 - 0.7) * 14;
      }
      if (pose === poses.code && !d) {
        goal[3] += Math.sin(since * 17 + a.s * 1.4) * 7;
        goal[5] = 0.3 + 0.3 * Math.sin(since * 21 + a.s);
        goal[6] = 0.3 + 0.3 * Math.sin(since * 26 + a.s * 2);
      }
      if (pose === poses.open) goal[0] += beat * 1.5;
      if (pose === poses.point && a.s < 0) goal[0] += Math.sin(since * 5) * 3;
      if (pose === poses.five && a.s > 0) goal[1] -= Math.max(0, Math.sin(Math.min(since, 0.9) * 3.5)) * 22;
      a.now = a.now.map((v, i) => ease(v, goal[i], pose === poses.wave || pose === poses.code ? 13 : 9));
      const [out, fore, bend, reach, turn, first, rest] = a.now,
        D = Math.PI / 180;
      a.shoulder.rotation.set(fore * D, 0, a.s * out * D);
      a.elbow.rotation.set(reach * D + (a.s > 0 ? tap * 0.42 : 0), 0, a.s * bend * D);
      a.wrist.rotation.set(0, 0, a.s * turn * D);
      a.fingers.forEach((f, i) => {
        const inner = a.s < 0 ? 2 - i : i;
        f.rotation.x = -(inner === 0 ? first : rest) * 1.9;
      });
    }
    const calling = pose === poses.call ? 1 : 0;
    phone.scale.setScalar(Math.max(0.001, ease(phone.scale.x, calling, 12)));
    phone.visible = phone.scale.x > 0.02;
    // The letter sits on the open hand until it is sent.
    const held = pose === poses.mail ? 1 : 0;
    if (flight >= 0) flight = flight > 1 ? -1 : flight + dt / 0.95;
    if (flight < 0) {
      letter.scale.setScalar(Math.max(0.001, ease(letter.scale.x, held, 11)));
      all.updateMatrixWorld();
      arms[1].wrist.getWorldPosition(hand);
      all.worldToLocal(hand);
      letter.position.set(hand.x + 0.06, hand.y + 1.02 + Math.sin(since * 3.4) * 0.05, hand.z + 0.12);
      letter.rotation.set(-0.1, Math.sin(since * 1.7) * 0.2, 0.06);
    } else {
      letter.position.x -= dt * (2 + flight * 11);
      letter.position.y += dt * (3.4 - flight * 2.2);
      letter.position.z += dt * 2.4;
      letter.rotation.z += dt * 2.2;
      letter.rotation.y -= dt * 3;
    }
    letter.visible = letter.scale.x > 0.02;
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    draw(dt);
    go();
  }
  const go = () => {
    if (!raf && seen && !calm.matches) raf = requestAnimationFrame(frame);
  };
  new ResizeObserver(() => {
    layout();
    draw(0);
  }).observe(canvas);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    go();
  }).observe(canvas);
  paintWith(mode);
  layout();
  draw(0);
  go();
  const v = new T.Vector3();
  const eyeLine = () => {
    const r = canvas.getBoundingClientRect();
    v.set(0, 0.72, 0).project(camera);
    return {
      x: r.left + ((v.x + 1) / 2) * r.width,
      y: r.top + ((1 - v.y) / 2) * r.height,
      r: (r.height * 0.235) / Math.max(1, 0.86 / camera.aspect),
    };
  };
  return {
    halo: eyeLine,
    paintWith(n) {
      paintWith(n);
      if (calm.matches) draw(0);
    },
    look(x, y) {
      const e = eyeLine();
      active = performance.now();
      aimX = clamp((x - e.x) / (innerWidth * 0.42), -1, 1);
      aimY = clamp((y - e.y) / (innerHeight * 0.55), -0.9, 0.9);
    },
    think(on) {
      thinking = on ? 1 : 0;
    },
    // Moves house: to the end of the page to meet the visitor, or back to the top.
    host(place, meets) {
      if (canvas.parentElement === place) return;
      place.append(canvas);
      meeting = meets;
      plain.visible = !meets;
      lively.visible = meets;
      pose = poses.rest;
      letter.visible = phone.visible = false;
      letter.scale.setScalar(0.001);
      phone.scale.setScalar(0.001);
      flight = -1;
      near = tilt = 0;
      all.position.set(0, 0, 0);
      for (const a of arms) a.now = [...REST];
      rise = meets && !calm.matches ? -4.6 : 0;
      fall = 0;
      layout();
      draw(0);
      go();
    },
    // Strikes a pose. "winks" adds a wink, and knocking reports where it hits the glass.
    pose(name, { winks = false, hit = null } = {}) {
      pose = poses[name] ?? poses.rest;
      since = knocks = 0;
      onKnock = hit;
      if (winks) wink = 0.55;
      if (calm.matches && meeting) draw(0);
    },
    speak(seconds) {
      if (!calm.matches) talk = seconds;
    },
    send() {
      if (pose === poses.mail && !calm.matches) flight = 0;
    },
    answer() {
      if (calm.matches) return;
      talk = 1.8;
      glad = 1.1;
      active = performance.now();
    },
  };
}
