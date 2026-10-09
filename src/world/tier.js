/**
 * The low tier: phones, narrow screens and machines with few cores. It gets a
 * quarter of the neurons and a straight-down camera. When the environment
 * cannot be read at all, assume the cheap path.
 */
export function isLowTier(win = globalThis.window) {
  try {
    const coarse = win.matchMedia("(pointer: coarse)").matches;
    const narrow = win.matchMedia("(max-width: 768px)").matches;
    const cores = win.navigator?.hardwareConcurrency ?? 8;
    return coarse || narrow || cores <= 4;
  } catch {
    return true;
  }
}

export const neuronCount = (low) => (low ? 3000 : 12000);

export function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")));
  } catch {
    return false;
  }
}
