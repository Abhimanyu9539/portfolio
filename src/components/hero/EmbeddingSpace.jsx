import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const K = 8; // neighbours the query links to

// three.js can't read `var()`, so the palette is resolved off the document once
// and handed over as literal colours. index.css stays the only place the site's
// colours are written down; the fallbacks cover a stylesheet that hasn't landed.
const CLUSTER_VARS = ["--scene-1", "--scene-2", "--scene-3", "--scene-4", "--scene-5"];
const CLUSTER_FALLBACKS = ["#7fa6c9", "#9fb6c9", "#6b8fae", "#b9c6d2", "#8fa8bd"];
const CLUSTERS = CLUSTER_FALLBACKS.length;

function cssColor(name, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

function readPalette() {
  return {
    clusters: CLUSTER_VARS.map((name, i) => cssColor(name, CLUSTER_FALLBACKS[i])),
    ink: cssColor("--color-ink", "#0b0b0d"),
    mist: cssColor("--color-mist", "#f0f1f4"),
    signal: cssColor("--color-signal", "#e2c88d"),
    link: cssColor("--color-link", "#7fa6c9"),
  };
}

/** Deterministic RNG so the cloud looks identical on every load. */
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Soft round sprite — without it, points render as hard squares. */
function makeDotTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.45, "rgba(255,255,255,0.85)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

function Cloud({ count, reduced, palette }) {
  const groupRef = useRef(null);
  const queryRef = useRef(null);
  const glowRef = useRef(null);
  const neighbourRef = useRef(null);
  const linesRef = useRef(null);
  const invalidate = useThree((s) => s.invalidate);
  const canvas = useThree((s) => s.gl.domElement);
  const viewport = useThree((s) => s.viewport);

  const dot = useMemo(() => makeDotTexture(), []);

  // Cloud positions: `count` points spread across five gaussian clusters.
  const cloud = useMemo(() => {
    const rand = mulberry32(20240517);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const centers = palette.clusters.map(() => [
      (rand() - 0.5) * 4.6,
      (rand() - 0.5) * 2.9,
      (rand() - 0.5) * 4.0,
    ]);
    const tints = palette.clusters.map((hex) => new THREE.Color(hex));

    // Box-Muller, so clusters have soft gaussian falloff rather than hard edges.
    const gauss = () => {
      const u = Math.max(rand(), 1e-6);
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
    };

    for (let i = 0; i < count; i++) {
      const c = i % CLUSTERS;
      positions[i * 3] = centers[c][0] + gauss() * 0.46;
      positions[i * 3 + 1] = centers[c][1] + gauss() * 0.4;
      positions[i * 3 + 2] = centers[c][2] + gauss() * 0.5;
      const tint = tints[c].clone().multiplyScalar(0.95 + rand() * 0.35);
      colors[i * 3] = tint.r;
      colors[i * 3 + 1] = tint.g;
      colors[i * 3 + 2] = tint.b;
    }
    return { positions, colors };
  }, [count, palette]);

  const geometries = useMemo(() => {
    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute("position", new THREE.BufferAttribute(cloud.positions, 3));
    cloudGeo.setAttribute("color", new THREE.BufferAttribute(cloud.colors, 3));

    const queryGeo = new THREE.BufferGeometry();
    queryGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3));

    const glowGeo = new THREE.BufferGeometry();
    glowGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(3), 3));

    const neighbourGeo = new THREE.BufferGeometry();
    neighbourGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(K * 3), 3));

    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(K * 6), 3));

    return { cloudGeo, queryGeo, glowGeo, neighbourGeo, lineGeo };
  }, [cloud]);

  const materials = useMemo(() => {
    const base = { map: dot, transparent: true, depthWrite: false, sizeAttenuation: true };
    return {
      cloudMat: new THREE.PointsMaterial({ ...base, size: 0.075, vertexColors: true, opacity: 0 }),
      queryMat: new THREE.PointsMaterial({
        ...base,
        size: 0.18,
        color: new THREE.Color(palette.signal),
        opacity: 0,
        fog: false,
        blending: THREE.AdditiveBlending,
      }),
      glowMat: new THREE.PointsMaterial({
        ...base,
        size: 0.72,
        color: new THREE.Color(palette.signal),
        opacity: 0,
        fog: false,
        blending: THREE.AdditiveBlending,
      }),
      neighbourMat: new THREE.PointsMaterial({
        ...base,
        size: 0.14,
        color: new THREE.Color(palette.mist),
        opacity: 0,
        fog: false,
      }),
      lineMat: new THREE.LineBasicMaterial({
        color: new THREE.Color(palette.link),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
        blending: THREE.AdditiveBlending,
      }),
    };
  }, [dot, palette]);

  useEffect(() => {
    const { cloudGeo, queryGeo, glowGeo, neighbourGeo, lineGeo } = geometries;
    const mats = materials;
    return () => {
      [cloudGeo, queryGeo, glowGeo, neighbourGeo, lineGeo].forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
      dot.dispose();
    };
  }, [geometries, materials, dot]);

  // Scratch objects, reused every frame so the render loop allocates nothing.
  const scratch = useMemo(
    () => ({
      worldTarget: new THREE.Vector3(),
      localTarget: new THREE.Vector3(),
      inverse: new THREE.Matrix4(),
      bestIdx: new Int32Array(K),
      bestDist: new Float32Array(K),
      elapsed: 0,
      lastPointer: 0,
      pointerSeen: false,
      ndcX: 0,
      ndcY: 0,
      parallaxX: 0,
      parallaxY: 0,
    }),
    [],
  );

  /** Rebuild the link lines from wherever the query point currently sits. */
  const linkNeighbours = (visible = K) => {
    const { positions } = cloud;
    const { bestIdx, bestDist } = scratch;
    const q = queryRef.current.geometry.attributes.position.array;
    const qx = q[0];
    const qy = q[1];
    const qz = q[2];

    bestDist.fill(Infinity);
    bestIdx.fill(0);

    for (let i = 0; i < count; i++) {
      const dx = positions[i * 3] - qx;
      const dy = positions[i * 3 + 1] - qy;
      const dz = positions[i * 3 + 2] - qz;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 >= bestDist[K - 1]) continue;
      let j = K - 1;
      while (j > 0 && bestDist[j - 1] > d2) {
        bestDist[j] = bestDist[j - 1];
        bestIdx[j] = bestIdx[j - 1];
        j--;
      }
      bestDist[j] = d2;
      bestIdx[j] = i;
    }

    const lineArr = linesRef.current.geometry.attributes.position.array;
    const nbrArr = neighbourRef.current.geometry.attributes.position.array;
    for (let n = 0; n < K; n++) {
      const p = bestIdx[n] * 3;
      // Beyond `visible`, collapse the segment onto the query point so it has
      // zero length and draws nothing — this is what staggers the entrance.
      const shown = n < visible;
      const tx = shown ? positions[p] : qx;
      const ty = shown ? positions[p + 1] : qy;
      const tz = shown ? positions[p + 2] : qz;
      lineArr[n * 6] = qx;
      lineArr[n * 6 + 1] = qy;
      lineArr[n * 6 + 2] = qz;
      lineArr[n * 6 + 3] = tx;
      lineArr[n * 6 + 4] = ty;
      lineArr[n * 6 + 5] = tz;
      nbrArr[n * 3] = tx;
      nbrArr[n * 3 + 1] = ty;
      nbrArr[n * 3 + 2] = tz;
    }
    linesRef.current.geometry.attributes.position.needsUpdate = true;
    neighbourRef.current.geometry.attributes.position.needsUpdate = true;
  };

  // Reduced motion: draw the scene once, at rest, and stop.
  useEffect(() => {
    if (!reduced) return;
    const q = queryRef.current.geometry.attributes.position;
    q.array[0] = -0.6;
    q.array[1] = 0.3;
    q.array[2] = 1.2;
    q.needsUpdate = true;
    glowRef.current.geometry.attributes.position.array.set(q.array);
    glowRef.current.geometry.attributes.position.needsUpdate = true;
    linkNeighbours();
    materials.cloudMat.opacity = 1;
    materials.queryMat.opacity = 1;
    materials.glowMat.opacity = 0.4;
    materials.neighbourMat.opacity = 0.95;
    materials.lineMat.opacity = 0.62;
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, invalidate, materials]);

  // The canvas ignores pointer events so it never swallows a click on the copy
  // above it — which means we read the cursor from the window instead.
  useEffect(() => {
    if (reduced) return;
    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      scratch.ndcX = Math.max(-1, Math.min(1, x));
      scratch.ndcY = Math.max(-1, Math.min(1, y));
      scratch.lastPointer = performance.now();
      scratch.pointerSeen = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduced, scratch, canvas]);

  useFrame((_, delta) => {
    if (reduced) return;
    const d = Math.min(delta, 0.05); // clamp so a stalled tab doesn't jump
    scratch.elapsed += d;
    const group = groupRef.current;

    const intro = Math.min(scratch.elapsed / 1.4, 1);
    const eased = easeOut(intro);

    // Drift the cloud, and tilt it slightly toward the pointer.
    group.rotation.y += d * 0.07;
    scratch.parallaxX += (scratch.ndcY * 0.09 - scratch.parallaxX) * 0.04;
    scratch.parallaxY += (scratch.ndcX * 0.09 - scratch.parallaxY) * 0.04;
    group.rotation.x = scratch.parallaxX;
    group.position.x = scratch.parallaxY * 0.8;

    // Where should the query point be? Under the cursor, or drifting when idle.
    const idle = !scratch.pointerSeen || performance.now() - scratch.lastPointer > 2600;
    const t = scratch.elapsed;
    if (idle) {
      // Amplitude follows the viewport so the query stays in frame on a narrow
      // phone as well as a wide desktop.
      const ampX = Math.min(viewport.width * 0.3, 1.8);
      const ampY = Math.min(viewport.height * 0.24, 1.1);
      scratch.worldTarget.set(
        Math.sin(t * 0.31) * ampX,
        Math.sin(t * 0.23 + 1) * ampY,
        Math.sin(t * 0.17) * 0.9,
      );
    } else {
      scratch.worldTarget.set(
        (scratch.ndcX * viewport.width) / 2,
        (scratch.ndcY * viewport.height) / 2,
        0,
      );
    }

    // The cloud lives inside a rotating group, so convert the world-space
    // target into the group's local space before chasing it.
    group.updateMatrixWorld();
    scratch.inverse.copy(group.matrixWorld).invert();
    scratch.localTarget.copy(scratch.worldTarget).applyMatrix4(scratch.inverse);

    const q = queryRef.current.geometry.attributes.position;
    const arr = q.array;
    const lerp = idle ? 0.02 : 0.07;
    arr[0] += (scratch.localTarget.x - arr[0]) * lerp;
    arr[1] += (scratch.localTarget.y - arr[1]) * lerp;
    arr[2] += (scratch.localTarget.z - arr[2]) * lerp;
    q.needsUpdate = true;
    glowRef.current.geometry.attributes.position.array.set(arr);
    glowRef.current.geometry.attributes.position.needsUpdate = true;

    linkNeighbours(Math.round(intro * K));

    materials.cloudMat.opacity = eased;
    materials.queryMat.opacity = eased;
    materials.glowMat.opacity = eased * (0.34 + Math.sin(t * 1.6) * 0.07);
    materials.neighbourMat.opacity = eased * 0.95;
    materials.lineMat.opacity = eased * 0.62;
  });

  const { cloudGeo, queryGeo, glowGeo, neighbourGeo, lineGeo } = geometries;

  return (
    <group ref={groupRef}>
      <points geometry={cloudGeo} material={materials.cloudMat} frustumCulled={false} />
      <lineSegments ref={linesRef} geometry={lineGeo} material={materials.lineMat} frustumCulled={false} />
      <points ref={neighbourRef} geometry={neighbourGeo} material={materials.neighbourMat} frustumCulled={false} />
      <points ref={glowRef} geometry={glowGeo} material={materials.glowMat} frustumCulled={false} />
      <points ref={queryRef} geometry={queryGeo} material={materials.queryMat} frustumCulled={false} />
    </group>
  );
}

/**
 * The hero scene: a cloud of document embeddings with a query point that
 * follows the cursor and links to its nearest neighbours.
 * `active` pauses rendering once the hero scrolls out of view.
 */
export default function EmbeddingSpace({ active = true, reduced = false }) {
  const palette = useMemo(() => readPalette(), []);

  const count = useMemo(() => {
    if (typeof window === "undefined") return 560;
    return window.matchMedia("(pointer: coarse)").matches ? 300 : 560;
  }, []);

  return (
    <Canvas
      frameloop={active && !reduced ? "always" : "demand"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.5], fov: 45 }}
      gl={{ antialias: false, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
    >
      <fog attach="fog" args={[palette.ink, 5, 11]} />
      <Cloud count={count} reduced={reduced} palette={palette} />
    </Canvas>
  );
}
