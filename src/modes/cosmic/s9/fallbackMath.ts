/** Phase 32, Stage 9 (cosmic): pure helpers for the flat fallbacks. */
/** square-root radial scale: 0 at the centre, 1 at `max` (keeps inner planets apart while Neptune still fits) */
export const sqrtRadius = (r: number, max: number) => Math.sqrt(Math.max(0, r) / max);
