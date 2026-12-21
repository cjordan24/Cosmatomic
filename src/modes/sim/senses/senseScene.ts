/**
 * The state that both renderers of sense-path draw (3D in SensePath3D, flat SVG in SenseFlat). Decided by the view.
 */
import type { Ions } from '@/core/biology/membrane';
import type { AdaptParams, RestResult, SpectrumPoint, SpikeRun } from './senseModel';

export const SENSE_MODES = ['light', 'adapt', 'sync', 'spike', 'synapse', 'rest', 'receptors'] as const;
export type SenseMode = (typeof SENSE_MODES)[number];

export type SenseScene =
  | { mode: 'light'; az: number; el: number; li: number; st: number; spot: { x: number; y: number }; signal: number }
  | { mode: 'adapt'; p: AdaptParams; t: number; tMax: number; trace: { t: number; S: number; R: number }[]; R: number }
  | { mode: 'sync'; ms: number; flash: boolean; beep: boolean }
  | { mode: 'spike'; run: SpikeRun; t: number; xs: number[]; deps: number[]; xMax: number }
  | { mode: 'synapse'; step: number; ei: 'exc' | 'inh' }
  | { mode: 'rest'; inside: Ions; outside: Ions; res: RestResult }
  | { mode: 'receptors'; logLam: number; point: SpectrumPoint };

/** shared colours */
export const COL = { electrical: '#ffd34d', chemical: '#5fd09a', dim: '#3a4566', text: '#e6ecff', K: '#b48cf2', Na: '#f39a4a', Cl: '#5aa7f2', vm: '#ffffff', eye: '#ffd34d', inst: '#8fa3c8', light: '#fff3b0' };

/** a rough sRGB colour for a visible wavelength (display aid only) */
export function wavelengthColour(nm: number): string {
  let r = 0, g = 0, b = 0;
  if (nm >= 380 && nm < 440) { r = (440 - nm) / 60; b = 1; }
  else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
  else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
  else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
  else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
  else if (nm <= 760) { r = 1; }
  const h = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`;
}
