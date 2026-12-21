/** Colour scale shared by the 3D surface and the flat map of the probe experiment (no three.js here). */
export interface Grid { w: number; h: number; v: Float64Array; scale: number; signed: boolean }

/** t in [-1, 1] (signed field: gold positive, blue negative) or [0, 1] (intensity: dark to gold) → r, g, b in 0…1 */
export function colourFor(t: number, signed: boolean): [number, number, number] {
  if (signed) { const a = Math.min(1, Math.abs(t)); return t >= 0 ? [0.12 + 0.84 * a, 0.14 + 0.64 * a, 0.2 + 0.22 * a] : [0.12, 0.14 + 0.35 * a, 0.2 + 0.8 * a]; }
  const a = Math.min(1, Math.max(0, t)); return [0.1 + 0.86 * a, 0.1 + 0.68 * a, 0.18 + 0.24 * a];
}
export const cssColour = ([r, g, b]: [number, number, number]) => `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;
