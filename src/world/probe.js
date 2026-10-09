export const MAX_PULSES = 8;

/** Seconds a pulse ring stays alive in the shader. */
export const PULSE_LIFE = 1.6;

/**
 * A fixed-size ring of pulses, packed as vec4s (x, y, z, start time) so it can
 * be handed to a uniform array as is. An empty slot has a start time of -1.
 */
export function createPulseRing(size = MAX_PULSES) {
  const data = new Float32Array(size * 4);
  for (let i = 0; i < size; i++) data[i * 4 + 3] = -1;
  let next = 0;
  return {
    data,
    push(x, y, z, t) {
      const o = next * 4;
      data[o] = x;
      data[o + 1] = y;
      data[o + 2] = z;
      data[o + 3] = t;
      next = (next + 1) % size;
    },
    expire(t, life) {
      for (let i = 0; i < size; i++) {
        const o = i * 4 + 3;
        if (data[o] >= 0 && t - data[o] > life) data[o] = -1;
      }
    },
  };
}
