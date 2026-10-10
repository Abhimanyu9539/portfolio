import { MAX_PULSES, PULSE_LIFE } from "./probe";
import { OWNER_SLOTS } from "./formations";

/** The activation ramp, sampled from six uniform colours (ACT_STOPS) — never hard-coded here. */
const RAMP = /* glsl */ `
  uniform vec3 uStops[6];
  vec3 ramp(float t) {
    float x = clamp(t, 0.0, 1.0) * 5.0;
    int i = int(min(floor(x), 4.0));
    return mix(uStops[i], uStops[i + 1], x - float(i));
  }
`;

/**
 * Neurons. Each point blends between two formations (aPosA → aPosB by uMix)
 * and takes its activation from whichever layer is near: search relevance at
 * L0, the project head at L2, the forward-pass sweep at L3, the winning bar at
 * L6 — plus the probe and its pulses everywhere. Activation picks both the
 * colour on the ramp and the point size.
 */
export const NEURON_VERT = /* glsl */ `
  ${RAMP}
  uniform float uTime;
  uniform float uMix;
  uniform float uSize;
  uniform float uScale;
  uniform float uDpr;
  uniform float uFade;
  uniform float uDim;
  uniform float uTokens;
  uniform float uAttn;
  uniform float uInfer;
  uniform float uStage;
  uniform float uOut;
  uniform float uHead;
  uniform float uRel[${OWNER_SLOTS}];
  uniform vec3 uProbe;
  uniform float uProbeOn;
  uniform vec4 uPulses[${MAX_PULSES}];
  attribute vec3 aPosA;
  attribute vec3 aPosB;
  attribute float aOwner;
  attribute float aSeed;
  attribute float aHead;
  attribute float aWave;
  attribute float aBar;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = mix(aPosA, aPosB, uMix);
    p += 0.025 * vec3(
      sin(uTime * 0.4 + aSeed * 40.0),
      cos(uTime * 0.33 + aSeed * 31.0),
      sin(uTime * 0.27 + aSeed * 17.0)
    );

    float act = uRel[int(aOwner + 0.5)] * uTokens;
    act = max(act, step(abs(aHead - uHead), 0.5) * 0.6 * uAttn);
    float sweep = uStage;
    float d = (aWave - sweep) * 9.0;
    act = max(act, exp(-d * d) * 0.85 * uInfer);
    act = max(act, step(abs(aBar), 0.5) * 0.5 * uOut);
    // The probe alone stays in the lime (act-3/act-4): white-hot is for real hits.
    act = max(act, 0.6 * uProbeOn * (1.0 - smoothstep(0.0, 1.6, distance(p.xy, uProbe.xy))));
    for (int k = 0; k < ${MAX_PULSES}; k++) {
      vec4 pulse = uPulses[k];
      if (pulse.w >= 0.0) {
        float age = uTime - pulse.w;
        float ring = 1.0 - smoothstep(0.0, 0.35, abs(distance(p.xy, pulse.xy) - age * 3.2));
        act = max(act, ring * max(0.0, 1.0 - age / ${PULSE_LIFE.toFixed(1)}) * 0.8);
      }
    }
    act = clamp(act, 0.0, 1.0);

    vColor = ramp(0.12 + act * 0.88);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    // Capped at 14 CSS px, so nothing near the camera grows into a slab behind the text.
    gl_PointSize = min(uSize * uScale * (1.0 + act * 1.6) / -mv.z, 14.0 * uDpr);
    float depth = 1.0 - smoothstep(6.0, 24.0, -mv.z);
    vAlpha = (0.2 + act * 0.8) * depth * uFade * uDim;
  }
`;

/** Square points with a soft edge: instrument pixels, not glowing orbs. */
export const NEURON_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec2 c = abs(gl_PointCoord - 0.5) * 2.0;
    float a = 1.0 - smoothstep(0.7, 1.0, max(c.x, c.y));
    gl_FragColor = vec4(vColor, a * vAlpha);
    #include <colorspace_fragment>
  }
`;

/** Inference edges: faint until the forward-pass sweep runs along them. */
export const EDGE_VERT = /* glsl */ `
  ${RAMP}
  uniform float uTime;
  uniform float uAlpha;
  uniform float uStage;
  attribute float aWave;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = (aWave - uStage) * 9.0;
    float hot = exp(-d * d);
    vColor = ramp(0.15 + hot * 0.75);
    vAlpha = (0.06 + hot * 0.45) * uAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const EDGE_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vColor, vAlpha);
    #include <colorspace_fragment>
  }
`;
