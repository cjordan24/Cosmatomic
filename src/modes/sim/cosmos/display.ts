/** Display-only helpers shared by the 3D renderers and their flat fallbacks (Phase 32, Stage 7). Not part of any model. */

/** fixed display jitter in [0, 1) for item i, axis k */
export const jitter = (i: number, k: number) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
