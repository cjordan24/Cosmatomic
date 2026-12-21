/**
 * Instrument bands on a log-wavelength axis (Phase 32, Stage 7, dimensions/hidden "electromagnetic-spectrum").
 * Pure and deterministic.
 *
 * Band edges: the concept page says band boundaries are conventions and gives one (gamma rays "above about 500 keV");
 * that edge is used here, converted with λ = hc/E (CODATA h, c and e, all exact). The other edges are approximate
 * conventional round values, labelled as approximate on the page. Photon energy E = hc/λ; frequency f = c/λ.
 *
 * The "sky" is eight invented sources (labelled A to H), each given an invented set of bands in which it would show.
 * They are not astronomical objects: they show how a source can appear in one band's layer and be absent from another.
 */
import { CONSTANTS } from '@/core/constants/constants';

const H = CONSTANTS.h.value, C = CONSTANTS.c.value, EV = CONSTANTS.e.value;
/** wavelength (m) of a photon of energy E (eV) */
export const lambdaOfEv = (ev: number) => (H * C) / (ev * EV);
/** photon energy (eV) at wavelength λ (m) */
export const evOfLambda = (m: number) => (H * C) / (m * EV);
/** frequency (Hz) at wavelength λ (m) */
export const hzOfLambda = (m: number) => C / m;

export type BandId = 'radio' | 'microwave' | 'infrared' | 'visible' | 'ultraviolet' | 'xray' | 'gamma';
export interface Band { id: BandId; label: string; min: number; max: number; colour: string; edgeNote: string }

/** the axis drawn: 10⁻¹⁴ m to 10⁵ m (19 decades) */
export const AXIS: [number, number] = [1e-14, 1e5];
export const GAMMA_EDGE = lambdaOfEv(500e3);

/** shortest wavelength first */
export const BANDS: Band[] = [
  { id: 'gamma', label: 'Gamma rays', min: AXIS[0], max: GAMMA_EDGE, colour: '#c77dff', edgeNote: 'upper edge from the concept page (about 500 keV)' },
  { id: 'xray', label: 'X-rays', min: GAMMA_EDGE, max: 10e-9, colour: '#7aa2ff', edgeNote: 'approximate' },
  { id: 'ultraviolet', label: 'Ultraviolet', min: 10e-9, max: 400e-9, colour: '#8fd3ff', edgeNote: 'approximate' },
  { id: 'visible', label: 'Visible', min: 400e-9, max: 700e-9, colour: '#f5e66b', edgeNote: 'approximate' },
  { id: 'infrared', label: 'Infrared', min: 700e-9, max: 1e-3, colour: '#ff9a62', edgeNote: 'approximate' },
  { id: 'microwave', label: 'Microwave', min: 1e-3, max: 1, colour: '#ff6b8b', edgeNote: 'approximate' },
  { id: 'radio', label: 'Radio', min: 1, max: AXIS[1], colour: '#7be0a5', edgeNote: 'approximate; the axis stops at 100 km' },
];
export const BAND_IDS = BANDS.map((b) => b.id);
export const bandById = (id: BandId) => BANDS.find((b) => b.id === id)!;

/** position (0 to 1) of a wavelength on the log axis */
export const axisPos = (m: number) => (Math.log10(m) - Math.log10(AXIS[0])) / (Math.log10(AXIS[1]) - Math.log10(AXIS[0]));
/** decades of the axis a band spans */
export const decades = (b: Band) => Math.log10(b.max) - Math.log10(b.min);

/** share of the log axis covered by the selected bands, and the uncovered stretches (shortest wavelength first) */
export function coverage(selected: BandId[]): { fraction: number; gaps: [number, number][] } {
  const on = BANDS.filter((b) => selected.includes(b.id));
  const total = Math.log10(AXIS[1]) - Math.log10(AXIS[0]);
  const covered = on.reduce((s, b) => s + decades(b), 0);
  const gaps: [number, number][] = [];
  let start: number | null = null;
  for (const b of BANDS) {
    if (selected.includes(b.id)) { if (start !== null) { gaps.push([start, b.min]); start = null; } }
    else if (start === null) start = b.min;
  }
  if (start !== null) gaps.push([start, AXIS[1]]);
  return { fraction: covered / total, gaps };
}

export interface SkySource { id: string; x: number; y: number; bands: BandId[] }
/** eight invented sources (illustrative), on a unit square */
export const SKY: SkySource[] = [
  { id: 'A', x: 0.2, y: 0.25, bands: ['infrared', 'visible', 'ultraviolet'] },
  { id: 'B', x: 0.72, y: 0.2, bands: ['radio', 'microwave'] },
  { id: 'C', x: 0.5, y: 0.5, bands: ['xray', 'gamma'] },
  { id: 'D', x: 0.85, y: 0.62, bands: ['infrared'] },
  { id: 'E', x: 0.3, y: 0.72, bands: ['visible'] },
  { id: 'F', x: 0.12, y: 0.55, bands: ['radio'] },
  { id: 'G', x: 0.62, y: 0.85, bands: ['gamma'] },
  { id: 'H', x: 0.45, y: 0.15, bands: ['microwave', 'infrared'] },
];
/** which invented sources show in at least one selected band, and which in none */
export function detected(selected: BandId[]): { seen: string[]; hidden: string[] } {
  const seen = SKY.filter((s) => s.bands.some((b) => selected.includes(b))).map((s) => s.id);
  return { seen, hidden: SKY.map((s) => s.id).filter((id) => !seen.includes(id)) };
}

/** "3.2e-7 m" → readable wavelength */
export function fmtLength(m: number): string {
  const units: [number, string][] = [[1e3, 'km'], [1, 'm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm'], [1e-15, 'fm']];
  for (const [u, n] of units) if (m >= u * 0.9999) return `${Number((m / u).toPrecision(3))} ${n}`;
  return `${m.toExponential(2)} m`;
}
export function fmtEnergy(ev: number): string {
  const units: [number, string][] = [[1e9, 'GeV'], [1e6, 'MeV'], [1e3, 'keV'], [1, 'eV'], [1e-3, 'meV'], [1e-6, 'µeV'], [1e-9, 'neV'], [1e-12, 'peV']];
  for (const [u, n] of units) if (ev >= u * 0.9999) return `${Number((ev / u).toPrecision(3))} ${n}`;
  return `${ev.toExponential(2)} eV`;
}
export function fmtFreq(hz: number): string {
  const units: [number, string][] = [[1e18, 'EHz'], [1e15, 'PHz'], [1e12, 'THz'], [1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz'], [1, 'Hz']];
  for (const [u, n] of units) if (hz >= u * 0.9999) return `${Number((hz / u).toPrecision(3))} ${n}`;
  return `${hz.toExponential(2)} Hz`;
}
