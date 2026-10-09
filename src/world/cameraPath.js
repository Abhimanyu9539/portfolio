/** World units between consecutive layers on the descent. */
export const SPACING = 7;

const smooth = (t) => t * t * (3 - 2 * t);
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

/** Which layer a continuous station is in: 2.99 is still layer 2. */
export function layerIndexAt(s, count) {
  return clamp(Math.floor(s + 1e-6), 0, count - 1);
}

/**
 * The station, eased: it lingers at each whole layer and crosses the gap
 * between two quickly, so the camera settles while a section is being read.
 */
export function easeStation(s, count) {
  const c = clamp(s, 0, count - 1);
  const i = layerIndexAt(c, count);
  return i + smooth(c - i);
}

/** Height of a station on the descent. Layers stack downward. */
export const stationY = (e) => -e * SPACING;

/**
 * Where the camera sits and looks for station `s`. Desktop sways sideways and
 * dollies a little, so each layer is seen from its own angle; the low tier
 * descends straight down.
 */
export function cameraAt(s, { count, low = false }) {
  const e = easeStation(s, count);
  const y = stationY(e);
  if (low) return { position: [0, y + 0.6, 10], lookAt: [0, y, 0] };
  const x = Math.sin(e * 1.3) * 1.6;
  const z = 9 - Math.cos(e * 0.9) * 1.2;
  return { position: [x, y + 0.6, z], lookAt: [x * 0.25, y - 0.4, 0] };
}
