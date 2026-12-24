/**
 * The same build is served at two addresses: Voyager Ventures and Cosmatomic (two Vercel projects, one repository). Both
 * open every tab with the same kind of model; Cosmatomic sows other seeds, looks from the other side and lights it cooler
 * and more matte, so the two are recognisably related without being the same picture.
 * `VITE_SITE=cosmatomic` forces the variant for a local build.
 */
import type { HeroPreset } from './presets';

export type Site = 'voyager' | 'cosmatomic';
export const siteOf = (host: string, forced?: string): Site => (forced === 'cosmatomic' || forced === 'voyager' ? forced : /^cosmatomic\b/i.test(host) ? 'cosmatomic' : 'voyager');

export function forSite(p: HeroPreset, site: Site): HeroPreset {
  if (site === 'voyager') return p;
  const [x, y, z] = p.look.light.keyFrom;
  return {
    ...p, seed: p.seed + 7919, drift: -p.drift, camera: { ...p.camera, az: -p.camera.az, el: Math.min(1.2, p.camera.el + 0.12) },
    look: { ...p.look, roughness: Math.min(1, p.look.roughness + 0.3), metalness: p.look.metalness * 0.4, glow: p.look.glow * 0.8, light: { ...p.look.light, key: '#dfeaff', keyFrom: [-x, y, z] } },
  };
}

/** phones and small machines get smaller volumes and a lower resolution */
export const isSmallMachine = (): boolean => {
  const n = navigator as Navigator & { deviceMemory?: number };
  return window.matchMedia('(pointer: coarse), (max-width: 700px)').matches || (n.hardwareConcurrency ?? 8) <= 4 || (n.deviceMemory ?? 8) <= 4;
};
export const forMachine = (p: HeroPreset, small: boolean): HeroPreset => (small && p.low && p.sim.mode === 'volumetric' ? { ...p, sim: { ...p.sim, ...p.low } } : p);
