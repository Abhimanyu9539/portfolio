import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { index } from "../../retrieval/search";
import { layoutPassages, mulberry32 } from "../../retrieval/layout";

/**
 * The hero scene: the page's own passages, laid out in 3D by how similar their
 * words are.
 *
 * Every crystal is one passage. The particles around it are its neighbourhood,
 * and they take its relevance. The query is a small light: with no question it
 * follows the cursor and warms whatever it passes; with a question it moves to
 * the passages that answered, and the whole space is recoloured on the magma
 * ramp by BM25 score.
 *
 * Everything per-frame writes to refs, uniforms and typed arrays — never React
 * state — and relevance reaches the GPU as one uniform array, so asking a new
 * question costs a few dozen floats, not a geometry rebuild.
 */

const OWNERS = 64; // uniform slots; one per passage, the last one reserved for dust
const DUST = OWNERS - 1;
const BEAMS = 5;
const INTRO_SECONDS = 2.6;
const LABEL_W = 210; // a result label's footprint in CSS px, for keeping them apart
const LABEL_H = 30;
const HEAT_SPREAD = 0.75; // how far the query's light warms the space, squared

/**
 * Additive light that leaves the canvas's alpha untouched. The canvas is
 * transparent so the page's ground shows through it, and plain additive
 * blending also accumulates alpha — which turns a dim, nearly black stroke
 * into a dark mark painted over the page. Keeping alpha at the destination's
 * means these layers only ever add light.
 */
const LIGHT = {
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
};

const FALLBACK_STOPS = ["#2b1a4a", "#5b2391", "#a2328a", "#e2516b", "#fe9a69", "#fde8b6"];

function readPalette() {
  const css = getComputedStyle(document.documentElement);
  const read = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
  return {
    stops: FALLBACK_STOPS.map((hex, i) => read(`--magma-${i}`, hex)),
    ink: read("--color-ink", "#130b20"),
    link: read("--color-link", "#d985d6"),
    signal: read("--color-signal", "#ff9d6c"),
  };
}

/** The ramp as THREE colours. The cold end is lifted so a miss is still visible. */
function sceneStops(palette) {
  const stops = palette.stops.map((hex) => new THREE.Color(hex));
  stops[0] = stops[0].clone().lerp(stops[1], 0.55);
  return stops;
}

function magmaInto(target, stops, t) {
  const x = Math.min(Math.max(t, 0), 1) * (stops.length - 1);
  const i = Math.min(Math.floor(x), stops.length - 2);
  return target.copy(stops[i]).lerp(stops[i + 1], x - i);
}

const easeOutBack = (t) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

const VERT = /* glsl */ `
  #define HEAT_SPREAD ${HEAT_SPREAD.toFixed(2)}
  uniform float uTime;
  uniform float uIntro;
  uniform float uScale;
  uniform float uSize;
  uniform float uBase;
  uniform float uGain;
  uniform float uHeat;
  uniform vec3 uQuery;
  uniform float uRel[${OWNERS}];
  uniform vec3 uStops[6];
  attribute float aOwner;
  attribute float aSeed;
  attribute vec3 aStart;
  varying vec3 vColor;
  varying float vAlpha;

  vec3 magma(float t) {
    float x = clamp(t, 0.0, 1.0) * 5.0;
    int i = int(min(floor(x), 4.0));
    return mix(uStops[i], uStops[i + 1], x - float(i));
  }

  void main() {
    float local = clamp((uIntro - aSeed * 0.45) / 0.55, 0.0, 1.0);
    float arrive = 1.0 - pow(1.0 - local, 4.0);
    vec3 p = mix(aStart, position, arrive);
    p += 0.03 * vec3(
      sin(uTime * 0.35 + aSeed * 40.0),
      cos(uTime * 0.29 + aSeed * 31.0),
      sin(uTime * 0.23 + aSeed * 17.0)
    );

    float rel = uRel[int(aOwner + 0.5)];
    float d = distance(p, uQuery);
    float heat = exp(-d * d / HEAT_SPREAD) * uHeat;
    float r = clamp(max(rel, heat), 0.0, 1.0);

    vColor = magma(0.03 + r * 0.97);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float twinkle = 0.82 + 0.18 * sin(uTime * 1.7 + aSeed * 70.0);
    gl_PointSize = uSize * uScale * (1.0 + r * 1.4) * twinkle / -mv.z;
    // smoothstep needs edge0 < edge1 — reversed edges are undefined in GLSL
    // and come out as zero on ANGLE, so the fade is written as 1 - smoothstep.
    float depth = 1.0 - smoothstep(5.0, 14.0, -mv.z);
    vAlpha = (uBase + r * uGain) * depth * min(local * 3.0, 1.0);
  }
`;

const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float a = 1.0 - smoothstep(0.0, 1.0, d);
    gl_FragColor = vec4(vColor, a * vAlpha);
    #include <colorspace_fragment>
  }
`;

/** Soft round sprite for the query's glow. */
function makeDotTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.45)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Space({ result, reduced, compact, labels, palette }) {
  const groupRef = useRef(null);
  const queryRef = useRef(null);
  const shellRef = useRef(null);
  const shell2Ref = useRef(null);
  const lightRef = useRef(null);
  const camera = useThree((s) => s.camera);
  const canvas = useThree((s) => s.gl.domElement);
  const invalidate = useThree((s) => s.invalidate);

  const n = index.N;
  const { positions, edges } = useMemo(() => layoutPassages(index), []);
  const stops = useMemo(() => sceneStops(palette), [palette]);

  /* ---- geometry ------------------------------------------------------ */

  const built = useMemo(() => {
    const rand = mulberry32(90210);
    const gauss = () => {
      const u = Math.max(rand(), 1e-6);
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
    };
    // Everything starts in a small knot at the centre and unfolds outward —
    // the index being built, once, on load.
    const burst = (arr, k) => {
      const r = 0.12 * Math.cbrt(rand());
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      arr[k] = r * s * Math.cos(th);
      arr[k + 1] = r * u;
      arr[k + 2] = r * s * Math.sin(th);
    };

    const perPassage = compact ? 32 : 72;
    const dust = compact ? 300 : 1100;
    const total = n * perPassage + dust;
    const pos = new Float32Array(total * 3);
    const start = new Float32Array(total * 3);
    const owner = new Float32Array(total);
    const seed = new Float32Array(total);

    let k = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < perPassage; j++, k++) {
        pos[k * 3] = positions[i * 3] + gauss() * 0.27;
        pos[k * 3 + 1] = positions[i * 3 + 1] + gauss() * 0.21;
        pos[k * 3 + 2] = positions[i * 3 + 2] + gauss() * 0.27;
        burst(start, k * 3);
        owner[k] = i;
        seed[k] = rand();
      }
    }
    for (let j = 0; j < dust; j++, k++) {
      // A wide, flattened shell of unrelated material around the corpus.
      const u = rand() * 2 - 1;
      const th = rand() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const r = 3.2 + rand() * 4;
      pos[k * 3] = r * s * Math.cos(th) * 1.5;
      pos[k * 3 + 1] = r * u * 0.7;
      pos[k * 3 + 2] = Math.min(r * s * Math.sin(th), 2.5);
      burst(start, k * 3);
      owner[k] = DUST;
      seed[k] = rand();
    }

    const cloud = new THREE.BufferGeometry();
    cloud.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    cloud.setAttribute("aStart", new THREE.BufferAttribute(start, 3));
    cloud.setAttribute("aOwner", new THREE.BufferAttribute(owner, 1));
    cloud.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));

    // One halo per passage, drawn only once that passage scores.
    const halo = new THREE.BufferGeometry();
    const haloStart = new Float32Array(n * 3);
    const haloOwner = new Float32Array(n);
    const haloSeed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      burst(haloStart, i * 3);
      haloOwner[i] = i;
      haloSeed[i] = 0.4 + rand() * 0.6;
    }
    halo.setAttribute("position", new THREE.BufferAttribute(positions.slice(), 3));
    halo.setAttribute("aStart", new THREE.BufferAttribute(haloStart, 3));
    halo.setAttribute("aOwner", new THREE.BufferAttribute(haloOwner, 1));
    halo.setAttribute("aSeed", new THREE.BufferAttribute(haloSeed, 1));

    const edgeGeo = new THREE.BufferGeometry();
    const edgePos = new Float32Array(edges.length * 6);
    edges.forEach(([a, b], e) => {
      edgePos.set(positions.subarray(a * 3, a * 3 + 3), e * 6);
      edgePos.set(positions.subarray(b * 3, b * 3 + 3), e * 6 + 3);
    });
    edgeGeo.setAttribute("position", new THREE.BufferAttribute(edgePos, 3));
    edgeGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(edges.length * 6), 3));

    const beamGeo = new THREE.BufferGeometry();
    beamGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(BEAMS * 6), 3));
    beamGeo.setAttribute("color", new THREE.BufferAttribute(new Float32Array(BEAMS * 6), 3));

    const crystalGeo = new THREE.OctahedronGeometry(0.062, 0);
    crystalGeo.scale(1, 1.6, 1);

    return { cloud, halo, edgeGeo, beamGeo, crystalGeo };
  }, [n, positions, edges, compact]);

  /* ---- materials ----------------------------------------------------- */

  const shared = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntro: { value: reduced ? 1 : 0 },
      uScale: { value: 400 },
      uHeat: { value: 0 },
      uQuery: { value: new THREE.Vector3() },
      uRel: { value: new Float32Array(OWNERS) },
      uStops: { value: stops },
    }),
    [stops, reduced],
  );

  const mats = useMemo(() => {
    const points = (size, base, gain) =>
      new THREE.ShaderMaterial({
        uniforms: {
          ...shared,
          uSize: { value: size },
          uBase: { value: base },
          uGain: { value: gain },
        },
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        ...LIGHT,
      });

    const crystal = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      flatShading: true,
      roughness: 0.28,
      metalness: 0.25,
    });
    // Instance colour doubles as a glow, so a hot passage shines on its own
    // instead of only where the query's light happens to reach it.
    crystal.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        #ifdef USE_COLOR
          totalEmissiveRadiance += vColor.rgb * 0.5;
        #endif`,
      );
    };

    const dot = makeDotTexture();
    return {
      cloud: points(compact ? 0.15 : 0.13, 0.62, 0.38),
      halo: points(1.1, 0.0, 0.35),
      edge: new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        ...LIGHT,
      }),
      beam: new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        ...LIGHT,
      }),
      crystal,
      core: new THREE.MeshBasicMaterial({ color: new THREE.Color(palette.stops[5]) }),
      shell: new THREE.LineBasicMaterial({
        color: new THREE.Color(palette.signal),
        transparent: true,
        opacity: 0.85,
      }),
      shell2: new THREE.LineBasicMaterial({
        color: new THREE.Color(palette.link),
        transparent: true,
        opacity: 0.35,
      }),
      glow: new THREE.PointsMaterial({
        map: dot,
        size: 1.5,
        color: new THREE.Color(palette.stops[4]),
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
        ...LIGHT,
      }),
      dot,
    };
  }, [shared, palette, compact]);

  const parts = useMemo(() => {
    const crystals = new THREE.InstancedMesh(built.crystalGeo, mats.crystal, n);
    // Instance colours have to exist before the first compile, or the shader
    // is built without them.
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) crystals.setColorAt(i, magmaInto(c, stops, 0));
    crystals.frustumCulled = false;

    const glowGeo = new THREE.BufferGeometry();
    glowGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3));
    const shellGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.17, 0));
    const shell2Geo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.27, 0));
    const coreGeo = new THREE.IcosahedronGeometry(0.06, 1);
    return { crystals, glowGeo, shellGeo, shell2Geo, coreGeo };
  }, [built, mats, n, stops]);

  useEffect(() => {
    return () => {
      Object.values(built).forEach((g) => g.dispose?.());
      Object.values(mats).forEach((m) => m.dispose?.());
      [parts.glowGeo, parts.shellGeo, parts.shell2Geo, parts.coreGeo].forEach((g) => g.dispose());
      parts.crystals.dispose();
    };
  }, [built, mats, parts]);

  /* ---- per-frame state ----------------------------------------------- */

  const s = useMemo(
    () => ({
      time: 0,
      intro: reduced ? 1 : 0,
      spin: 0.4,
      tiltX: 0,
      tiltY: 0,
      heat: 0,
      rel: new Float32Array(n),
      target: new Float32Array(n),
      hits: [],
      mode: "idle",
      ndcX: 0,
      ndcY: 0,
      lastPointer: 0,
      pointerSeen: false,
      query: new THREE.Vector3(0.4, 0.2, 0.6),
      goal: new THREE.Vector3(),
      pan: new THREE.Vector3(),
      panGoal: new THREE.Vector3(),
      world: new THREE.Vector3(),
      inverse: new THREE.Matrix4(),
      v: new THREE.Vector3(),
      color: new THREE.Color(),
      color2: new THREE.Color(),
      dummy: new THREE.Object3D(),
      order: new Int32Array(BEAMS),
      orderDist: new Float32Array(BEAMS),
      hoverIndex: -1,
      labelAlpha: [0, 0, 0, 0],
      labelX: new Float32Array(4),
      labelY: new Float32Array(4),
    }),
    [n, reduced],
  );

  // A new answer: hand the scores to the tween, and wake a paused canvas.
  useEffect(() => {
    if (result && result.hits.length) {
      s.target.set(result.relevance.subarray(0, n));
      s.hits = result.hits.map((h) => h.passage.index);
      s.mode = "result";
    } else {
      s.target.fill(0);
      s.hits = [];
      s.mode = "idle";
    }
    invalidate();
  }, [result, s, n, invalidate]);

  // The canvas ignores pointer events so it never swallows a click on the copy
  // above it — so the cursor is read off the window instead.
  useEffect(() => {
    if (reduced) return;
    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      if (e.clientY < rect.top || e.clientY > rect.bottom) return;
      s.ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      s.ndcY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      s.lastPointer = performance.now();
      s.pointerSeen = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, s, canvas]);

  useFrame((state, delta) => {
    const d = reduced ? 0 : Math.min(delta, 0.05);
    const group = groupRef.current;
    if (!group) return;

    s.time += d;
    s.intro = reduced ? 1 : Math.min(1, s.intro + d / INTRO_SECONDS);
    shared.uTime.value = s.time;
    shared.uIntro.value = s.intro;
    shared.uScale.value = (state.size.height * state.viewport.dpr) / 2;

    // Frame the space: right of the copy on a wide screen, behind it on a
    // narrow one, and never wider than the viewport.
    const vw = state.viewport.width;
    const vh = state.viewport.height;
    const wide = vw / vh > 1.15;
    const fit = wide ? Math.min(1, vw / 10.5) : Math.min(0.62, vw / 6.4);
    const baseX = wide ? vw * 0.2 : 0;
    const baseY = wide ? 0.1 : vh * 0.16;
    group.scale.setScalar(fit);
    group.position.set(baseX + s.pan.x, baseY + s.pan.y, 0);

    const pointerLive = !reduced && s.pointerSeen && performance.now() - s.lastPointer < 2600;
    s.spin += d * (s.mode === "result" ? 0.025 : 0.055);
    s.tiltX += ((pointerLive ? s.ndcY * 0.1 : 0) - s.tiltX) * 0.04;
    s.tiltY += ((pointerLive ? s.ndcX * 0.18 : 0) - s.tiltY) * 0.04;
    group.rotation.set(0.16 + s.tiltX, s.spin + s.tiltY, 0);
    group.updateMatrixWorld();

    // Relevance eases toward the latest scores.
    const ease = reduced ? 1 : 1 - Math.exp(-d * 4.5);
    const rel = s.rel;
    const uRel = shared.uRel.value;
    for (let i = 0; i < n; i++) {
      rel[i] += (s.target[i] - rel[i]) * ease;
      uRel[i] = rel[i];
    }

    // Where the query should be.
    if (s.mode === "result") {
      let wsum = 0;
      s.goal.set(0, 0, 0);
      for (const i of s.hits) {
        const w = Math.max(s.target[i], 0.05) ** 2;
        s.goal.x += positions[i * 3] * w;
        s.goal.y += positions[i * 3 + 1] * w;
        s.goal.z += positions[i * 3 + 2] * w;
        wsum += w;
      }
      s.goal.divideScalar(wsum || 1);
    } else if (pointerLive) {
      s.world.set((s.ndcX * vw) / 2, (s.ndcY * vh) / 2, 0.4);
      s.inverse.copy(group.matrixWorld).invert();
      s.goal.copy(s.world).applyMatrix4(s.inverse);
    } else {
      const t = s.time;
      s.goal.set(Math.sin(t * 0.21) * 1.9, Math.sin(t * 0.17 + 1) * 0.8, Math.cos(t * 0.13) * 1.1);
    }
    // With an answer on screen, pan so the passages that answered sit in clear
    // view to the right of the copy, rather than wherever the spin left them.
    if (wide && s.mode === "result") {
      s.v.copy(s.goal).applyMatrix4(group.matrixWorld);
      s.panGoal
        .set(vw * 0.2 - baseX - (s.v.x - group.position.x), vh * 0.03 - baseY - (s.v.y - group.position.y), 0)
        .clampLength(0, 1.8);
    } else {
      s.panGoal.set(0, 0, 0);
    }
    s.pan.lerp(s.panGoal, reduced ? 1 : 0.035);

    const chase = reduced ? 1 : s.mode === "result" ? 0.05 : pointerLive ? 0.08 : 0.02;
    s.query.lerp(s.goal, chase);
    shared.uQuery.value.copy(s.query);

    const heatGoal = s.mode === "result" ? 0.12 : pointerLive ? 1 : 0.7;
    s.heat += (heatGoal - s.heat) * (reduced ? 1 : 0.05);
    const live = Math.max(0, (s.intro - 0.7) / 0.3);
    shared.uHeat.value = s.heat * live;

    // The query: a core, two counter-rotating shells, and a light.
    queryRef.current.position.copy(s.query);
    shellRef.current.rotation.set(s.time * 0.6, s.time * 0.9, 0);
    shell2Ref.current.rotation.set(-s.time * 0.35, s.time * 0.2, s.time * 0.4);
    queryRef.current.scale.setScalar(Math.max(live, 0.001) / Math.max(fit, 0.4));
    lightRef.current.intensity = 5 * live;

    // Crystals: colour by score (or by nearness to the light), scale in on load.
    const crystals = parts.crystals;
    const heat = shared.uHeat.value;
    for (let i = 0; i < n; i++) {
      const px = positions[i * 3];
      const py = positions[i * 3 + 1];
      const pz = positions[i * 3 + 2];
      const dq = (px - s.query.x) ** 2 + (py - s.query.y) ** 2 + (pz - s.query.z) ** 2;
      const r = Math.max(rel[i], Math.exp(-dq / HEAT_SPREAD) * heat);
      const appear = reduced ? 1 : easeOutBack(Math.min(1, Math.max(0, (s.intro - 0.5 - (i % 17) * 0.012) / 0.3)));
      s.dummy.position.set(px, py, pz);
      s.dummy.rotation.set(s.time * 0.5 + i, s.time * 0.7 + i * 2.1, 0);
      s.dummy.scale.setScalar(Math.max(appear, 0.0001) * (0.8 + r * 0.9));
      s.dummy.updateMatrix();
      crystals.setMatrixAt(i, s.dummy.matrix);
      crystals.setColorAt(i, magmaInto(s.color, stops, 0.06 + r * 0.94));
    }
    crystals.instanceMatrix.needsUpdate = true;
    crystals.instanceColor.needsUpdate = true;

    // Graph edges carry the heat of the passages at either end.
    const edgeColors = built.edgeGeo.attributes.color.array;
    const edgeFade = live * 0.55;
    for (let e = 0; e < edges.length; e++) {
      for (let end = 0; end < 2; end++) {
        const i = edges[e][end];
        magmaInto(s.color, stops, 0.05 + rel[i] * 0.9).multiplyScalar(edgeFade * (0.3 + rel[i] * 0.7));
        s.color.toArray(edgeColors, e * 6 + end * 3);
      }
    }
    built.edgeGeo.attributes.color.needsUpdate = true;

    // Beams: to the answers, or to the passages nearest the cursor.
    s.order.fill(-1);
    if (s.mode === "result") {
      for (let k = 0; k < Math.min(BEAMS, s.hits.length); k++) s.order[k] = s.hits[k];
    } else {
      s.orderDist.fill(Infinity);
      for (let i = 0; i < n; i++) {
        const dq =
          (positions[i * 3] - s.query.x) ** 2 +
          (positions[i * 3 + 1] - s.query.y) ** 2 +
          (positions[i * 3 + 2] - s.query.z) ** 2;
        if (dq >= s.orderDist[BEAMS - 1]) continue;
        let j = BEAMS - 1;
        while (j > 0 && s.orderDist[j - 1] > dq) {
          s.orderDist[j] = s.orderDist[j - 1];
          s.order[j] = s.order[j - 1];
          j--;
        }
        s.orderDist[j] = dq;
        s.order[j] = i;
      }
    }
    const beamPos = built.beamGeo.attributes.position.array;
    const beamCol = built.beamGeo.attributes.color.array;
    for (let b = 0; b < BEAMS; b++) {
      const i = s.order[b];
      let strength = 0;
      if (i >= 0) {
        strength =
          s.mode === "result"
            ? rel[i]
            : Math.max(0, 1 - Math.sqrt(s.orderDist[b]) / 1.6) * heat * 0.8;
      }
      const tx = i >= 0 ? positions[i * 3] : s.query.x;
      const ty = i >= 0 ? positions[i * 3 + 1] : s.query.y;
      const tz = i >= 0 ? positions[i * 3 + 2] : s.query.z;
      s.query.toArray(beamPos, b * 6);
      beamPos[b * 6 + 3] = tx;
      beamPos[b * 6 + 4] = ty;
      beamPos[b * 6 + 5] = tz;
      s.color.copy(stops[5]).multiplyScalar(strength * live).toArray(beamCol, b * 6);
      magmaInto(s.color2, stops, 0.3 + (i >= 0 ? rel[i] : 0) * 0.7)
        .multiplyScalar(strength * live)
        .toArray(beamCol, b * 6 + 3);
    }
    built.beamGeo.attributes.position.needsUpdate = true;
    built.beamGeo.attributes.color.needsUpdate = true;

    // Labels: the three answers, or the one passage under the cursor.
    if (labels?.current) {
      const els = labels.current;
      const { width, height } = state.size;
      const project = (slot, i) => {
        s.v.set(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]).applyMatrix4(group.matrixWorld).project(camera);
        s.labelX[slot] = (s.v.x * 0.5 + 0.5) * width;
        s.labelY[slot] = (-s.v.y * 0.5 + 0.5) * height;
      };
      const place = (slot, i, want) => {
        const el = els[slot];
        if (!el) return;
        s.labelAlpha[slot] += (want - s.labelAlpha[slot]) * (reduced ? 1 : 0.12);
        if (i < 0 || s.labelAlpha[slot] < 0.01) {
          el.style.opacity = "0";
          return;
        }
        el.style.transform = `translate3d(${s.labelX[slot].toFixed(1)}px, ${s.labelY[slot].toFixed(1)}px, 0)`;
        el.style.opacity = String(s.labelAlpha[slot].toFixed(3));
      };

      // Answers that sit close together in the space would stack their labels
      // on top of each other, so nudge each one clear of those ranked above it.
      const answerAt = (slot) => (s.mode === "result" && slot < s.hits.length ? s.hits[slot] : -1);
      for (let slot = 0; slot < 3; slot++) {
        const i = answerAt(slot);
        if (i < 0) continue;
        project(slot, i);
        for (let pass = 0; pass < 2; pass++) {
          for (let above = 0; above < slot; above++) {
            if (answerAt(above) < 0) continue;
            const dx = Math.abs(s.labelX[slot] - s.labelX[above]);
            const dy = s.labelY[slot] - s.labelY[above];
            if (dx < LABEL_W && Math.abs(dy) < LABEL_H) {
              s.labelY[slot] = s.labelY[above] + (dy >= 0 ? LABEL_H : -LABEL_H);
            }
          }
        }
      }
      for (let slot = 0; slot < 3; slot++) {
        const i = answerAt(slot);
        place(slot, i, i >= 0 ? live : 0);
      }

      const nearest = s.mode === "idle" && pointerLive ? s.order[0] : -1;
      const close = nearest >= 0 && s.orderDist[0] < 0.5;
      if (close && nearest !== s.hoverIndex) {
        const passage = index.passages[nearest];
        const el = els[3];
        if (el) {
          el.querySelector("[data-source]").textContent = passage.source;
          el.querySelector("[data-facet]").textContent = passage.facet;
        }
        s.hoverIndex = nearest;
      }
      if (s.hoverIndex >= 0) project(3, s.hoverIndex);
      place(3, s.hoverIndex, close ? live : 0);
    }
  });

  return (
    <>
      <ambientLight intensity={0.55} color={palette.link} />
      <directionalLight position={[-4, 5, 6]} intensity={1.4} />
      <group ref={groupRef}>
        <lineSegments geometry={built.edgeGeo} material={mats.edge} frustumCulled={false} />
        <lineSegments geometry={built.beamGeo} material={mats.beam} frustumCulled={false} />
        <points geometry={built.cloud} material={mats.cloud} frustumCulled={false} />
        <points geometry={built.halo} material={mats.halo} frustumCulled={false} />
        <primitive object={parts.crystals} />
        <group ref={queryRef}>
          <mesh geometry={parts.coreGeo} material={mats.core} />
          <lineSegments ref={shellRef} geometry={parts.shellGeo} material={mats.shell} />
          <lineSegments ref={shell2Ref} geometry={parts.shell2Geo} material={mats.shell2} />
          <points geometry={parts.glowGeo} material={mats.glow} />
          <pointLight ref={lightRef} color={palette.stops[5]} intensity={0} distance={4.5} decay={1.6} />
        </group>
      </group>
    </>
  );
}

/**
 * `active` pauses the render loop once the hero scrolls out of view.
 * `labels` is a ref to four DOM nodes laid over the canvas: three for the
 * answers and one for whatever the cursor is near.
 */
export default function LatentSpace({ result, active = true, reduced = false, labels }) {
  const palette = useMemo(() => readPalette(), []);
  const compact = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches,
    [],
  );

  return (
    <Canvas
      flat
      frameloop={active && !reduced ? "always" : "demand"}
      dpr={[1, compact ? 1.5 : 1.75]}
      camera={{ position: [0, 0, 8.5], fov: 40 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      <fog attach="fog" args={[palette.ink, 7.5, 15]} />
      <Space result={result} reduced={reduced} compact={compact} labels={labels} palette={palette} />
    </Canvas>
  );
}
