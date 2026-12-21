/** Phase 32, Stage 9 — which Meteorology route/tab ids have a 3D scene (kept light: no model or data imported here). */
export const S9_SCENE_IDS = [
  'structure', 'air-humidity', 'air-stability',
  'radiation-budget', 'radiation-bands', 'radiation-forcing', 'radiation-ozone',
  'motion-coriolis', 'motion-convection', 'motion-clouds', 'motion-rain', 'motion-water', 'motion-circulation',
  'climates', 'records', 'planets-library', 'planets-compare', 'planets-energy', 'iceages', 'deeptime',
  'oceans-circulation', 'oceans-enso', 'oceans-change', 'oceans-ice', 'oceans-biomes',
  'human-carbon', 'human-sectors', 'human-electricity', 'human-heat',
  'future-levels', 'future-sea', 'future-earth', 'future-known', 'sandbox-planet', 'sandbox-region',
] as const;
export const hasS9Scene = (id: string) => (S9_SCENE_IDS as readonly string[]).includes(id);
