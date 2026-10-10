import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { index } from "../retrieval/search";
import { layoutPassages } from "../retrieval/layout";
import { layers, nextActions } from "../site.config";
import { frame, worldStore } from "../state/worldStore";
import { ACT_STOPS } from "../fx/activation";
import { FORMATION_FOR_LAYER, OWNER_SLOTS, buildEdges, buildFormations } from "./formations";
import { easeStation, layerIndexAt, stationY } from "./cameraPath";
import { MAX_PULSES, PULSE_LIFE, createPulseRing } from "./probe";
import { EDGE_FRAG, EDGE_VERT, NEURON_FRAG, NEURON_VERT } from "./shaders";

/**
 * Additive light that leaves the canvas's alpha alone. The canvas is
 * transparent so the page's grid shows through, and plain additive blending
 * also accumulates alpha — which would turn a dim stroke into a dark mark.
 */
const LIGHT = {
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
};

const COUNT = layers.length;
const at = (code) => layers.findIndex((l) => l.layer === code);
const SPECIAL = { tokens: at("L0"), attn: at("L2"), infer: at("L3"), sys: at("SYS"), out: at("L6") };
/** How close the eased station is to layer i: 1 on it, 0 a whole layer away. */
const near = (e, i) => Math.max(0, 1 - Math.abs(e - i));

/** World units the network slides right at L6, so the bars sit beside the left-aligned contact panel. */
const OUT_SHIFT = 2.8;
/** Uniform scale of the network at L6, so the three bars read as a small chart beside the panel. */
const OUT_SCALE = 0.5;

/**
 * The network: one point cloud that morphs between formations as the station
 * moves, and the inference edges. Everything per frame is a uniform write or
 * an attribute swap — the seven formations are uploaded once, and moving from
 * one layer to the next only re-points `aPosA`/`aPosB` at different buffers.
 */
export default function Network({ count, reduced, wide }) {
  const group = useRef(null);
  const camera = useThree((s) => s.camera);

  const scene = useMemo(() => {
    const layout = layoutPassages(index);
    const f = buildFormations(count, {
      layout: { n: index.N, positions: layout.positions },
      softmax: nextActions.map((a) => a.p),
    });
    const edges = buildEdges(f.nodes);
    const pulses = createPulseRing(MAX_PULSES);
    const stops = ACT_STOPS.map((hex) => new THREE.Color(hex));

    const attrs = Object.fromEntries(
      Object.entries(f.positions).map(([key, array]) => [key, new THREE.BufferAttribute(array, 3)]),
    );
    const geometry = new THREE.BufferGeometry();
    // three wants a `position` for bounds; the shader reads aPosA/aPosB.
    geometry.setAttribute("position", attrs.tokens);
    geometry.setAttribute("aPosA", attrs.tokens);
    geometry.setAttribute("aPosB", attrs.embedding);
    geometry.setAttribute("aOwner", new THREE.BufferAttribute(f.owner, 1));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(f.seeds, 1));
    geometry.setAttribute("aHead", new THREE.BufferAttribute(f.head, 1));
    geometry.setAttribute("aWave", new THREE.BufferAttribute(f.wave, 1));
    geometry.setAttribute("aBar", new THREE.BufferAttribute(f.bar, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: NEURON_VERT,
      fragmentShader: NEURON_FRAG,
      transparent: true,
      depthWrite: false,
      ...LIGHT,
      uniforms: {
        uTime: { value: 0 },
        uMix: { value: 0 },
        uSize: { value: 0.035 },
        uScale: { value: 1 },
        uDpr: { value: 1 },
        uFade: { value: 1 },
        uDim: { value: 1 },
        uTokens: { value: 1 },
        uAttn: { value: 0 },
        uInfer: { value: 0 },
        uStage: { value: 0 },
        uOut: { value: 0 },
        uHead: { value: 0 },
        uRel: { value: new Float32Array(OWNER_SLOTS) },
        uProbe: { value: new THREE.Vector3(99, 99, 0) },
        uProbeOn: { value: 0 },
        uPulses: { value: pulses.data },
        uStops: { value: stops },
      },
    });
    const points = new THREE.Points(geometry, material);
    // Morphing points can be anywhere; never let three cull the cloud.
    points.frustumCulled = false;

    const edgeGeometry = new THREE.BufferGeometry();
    edgeGeometry.setAttribute("position", new THREE.BufferAttribute(edges.positions, 3));
    edgeGeometry.setAttribute("aWave", new THREE.BufferAttribute(edges.wave, 1));
    const edgeMaterial = new THREE.ShaderMaterial({
      vertexShader: EDGE_VERT,
      fragmentShader: EDGE_FRAG,
      transparent: true,
      depthWrite: false,
      ...LIGHT,
      uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 }, uStage: { value: 0 }, uStops: { value: stops } },
    });
    const lines = new THREE.LineSegments(edgeGeometry, edgeMaterial);
    lines.frustumCulled = false;

    return { points, lines, attrs, pulses, target: new Float32Array(OWNER_SLOTS) };
  }, [count]);

  useEffect(
    () => () => {
      scene.points.geometry.dispose();
      scene.points.material.dispose();
      scene.lines.geometry.dispose();
      scene.lines.material.dispose();
    },
    [scene],
  );

  const state = useRef({ pair: [-1, -1], fadeFrom: 0, clock: 0, scores: undefined });
  const tools = useMemo(
    () => ({
      raycaster: new THREE.Raycaster(),
      plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
      ndc: new THREE.Vector2(),
      hit: new THREE.Vector3(),
    }),
    [],
  );

  /** Where an NDC pointer meets the plane z = 0, in the network's local space. */
  const project = (x, y) => {
    tools.ndc.set(x, y);
    tools.raycaster.setFromCamera(tools.ndc, camera);
    if (!tools.raycaster.ray.intersectPlane(tools.plane, tools.hit)) return null;
    return group.current.worldToLocal(tools.hit);
  };

  useFrame((three, dt) => {
    const { points, lines, attrs, pulses, target } = scene;
    const u = points.material.uniforms;
    const s = state.current;

    if (!reduced) s.clock += dt;
    u.uTime.value = s.clock;
    lines.material.uniforms.uTime.value = s.clock;

    // Where on the descent we are. Under reduced motion the world jumps to the
    // nearest whole layer and fades in there instead of flying.
    const station = reduced ? Math.min(COUNT - 1, Math.round(frame.station)) : easeStation(frame.station, COUNT);
    group.current.position.y = stationY(station);

    const i = layerIndexAt(station, COUNT);
    const j = Math.min(i + 1, COUNT - 1);
    if (s.pair[0] !== i || s.pair[1] !== j) {
      s.pair = [i, j];
      points.geometry.setAttribute("aPosA", attrs[FORMATION_FOR_LAYER[layers[i].layer]]);
      points.geometry.setAttribute("aPosB", attrs[FORMATION_FOR_LAYER[layers[j].layer]]);
      s.fadeFrom = three.clock.elapsedTime;
    }
    u.uMix.value = reduced ? 0 : station - i;
    u.uFade.value = reduced ? Math.min(1, (three.clock.elapsedTime - s.fadeFrom) / 0.5) : 1;

    u.uTokens.value = near(station, SPECIAL.tokens);
    u.uAttn.value = near(station, SPECIAL.attn);
    u.uInfer.value = near(station, SPECIAL.infer);
    u.uOut.value = near(station, SPECIAL.out);
    // At L6 the world steps right so the softmax bars clear the Output panel, which
    // narrows and moves aside at the same lg breakpoint; below it the panel is centred.
    group.current.position.x = wide ? OUT_SHIFT * u.uOut.value : 0;
    const outScale = wide ? 1 + (OUT_SCALE - 1) * u.uOut.value : 1;
    group.current.scale.setScalar(outScale);
    u.uDim.value = 1 - 0.6 * near(station, SPECIAL.sys);
    lines.material.uniforms.uAlpha.value = u.uInfer.value * u.uFade.value;

    // The lit band follows the pipeline's active stage, travelling over about a second.
    u.uStage.value += (frame.stage - u.uStage.value) * (reduced ? 1 : Math.min(1, dt * 2.5));
    lines.material.uniforms.uStage.value = u.uStage.value;

    // Search relevance eases in rather than snapping.
    const { scores, head } = worldStore.get();
    if (scores !== s.scores) {
      s.scores = scores;
      target.fill(0);
      if (scores) target.set(scores.subarray(0, OWNER_SLOTS - 1));
    }
    const rel = u.uRel.value;
    const k = reduced ? 1 : Math.min(1, dt * 6);
    for (let n = 0; n < OWNER_SLOTS; n++) rel[n] += (target[n] - rel[n]) * k;
    u.uHead.value = head;

    // The probe: a soft light under the pointer, and pulses where it moved or tapped.
    const pointer = frame.pointer;
    const want = pointer.active && !reduced ? 1 : 0;
    u.uProbeOn.value += (want - u.uProbeOn.value) * Math.min(1, dt * 5);
    if (want) {
      const p = project(pointer.x, pointer.y);
      if (p) u.uProbe.value.copy(p);
    }
    while (frame.pulses.length) {
      const q = frame.pulses.shift();
      if (reduced) continue;
      const p = project(q.x, q.y);
      if (p) pulses.push(p.x, p.y, p.z, s.clock);
    }
    pulses.expire(s.clock, PULSE_LIFE);

    u.uScale.value =
      (outScale * three.size.height * three.viewport.dpr) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
    u.uDpr.value = three.viewport.dpr;
  });

  return (
    <group ref={group}>
      <primitive object={scene.points} />
      <primitive object={scene.lines} />
    </group>
  );
}
