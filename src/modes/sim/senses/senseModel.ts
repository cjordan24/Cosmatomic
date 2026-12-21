/**
 * sense-path model (Phase 32, Stage 7, perception/senses). Pure, no React.
 *
 * Seven small pieces, one per entry. Where a textbook model exists in the repo it is imported, never re-derived:
 *  - light      Gullstrand's reduced eye (n = 4/3, r = 5.7 mm; `@/core/biology/senses`): a ray through the nodal
 *               point lands (f₂ − r)·tan θ from the axis. The "signal" curve is a SCHEMATIC saturating curve
 *               I/(I + σ) written for this page, not a fitted photoreceptor response.
 *  - adapt      an ILLUSTRATIVE first-order adaptation: a slow variable A follows the stimulus S with time constant τ,
 *               dA/dt = (S − A)/τ, and the response is R = S − g·A. Solved exactly for a step on and off.
 *  - sync       arithmetic of a flash and a beep placed on one time line. No claim about perception.
 *  - spike      the Hodgkin–Huxley (1952) membrane equations (`@/core/biology/hodgkinHuxley`) with a short current
 *               pulse; the trace is drawn along a schematic axon as V(t − x/θ), θ from their eq. (34).
 *  - synapse    a stepper through the stages named on the concept page, each tagged electrical or chemical.
 *  - rest       Nernst and Hodgkin–Katz (1949) eq. (4) from `@/core/biology/membrane` (R = N_A k_B, F = N_A e, exact SI).
 *  - receptors  the ISO 21348 band table bundled with the spectral atlas (`@/modes/spectral/atlas/bands`).
 */
import { GULLSTRAND_REDUCED, reducedFocal } from '@/core/biology/senses';
import { conductionVelocity, simulateMembrane } from '@/core/biology/hodgkinHuxley';
import { celsiusToKelvin, hodgkinKatzE, nernst, type Ions } from '@/core/biology/membrane';
import { bandsAt, getConvention } from '@/modes/spectral/atlas/bands';
import { CONSTANTS } from '@/core/constants/constants';

// ─────────────────────────────── light: stimulus to signal ───────────────────────────────

export const LIGHT_STAGES = [
  { id: 'light', label: 'Light leaves the source' },
  { id: 'optics', label: 'Cornea and lens bend it' },
  { id: 'retina', label: 'It reaches the retina' },
  { id: 'receptor', label: 'Photoreceptors transduce it' },
  { id: 'nerve', label: 'Electrical signal along the optic nerve' },
] as const;
export type LightStageId = (typeof LIGHT_STAGES)[number]['id'];

/** Distance (mm) from the nodal point to the retina in the reduced eye: f₂ − r (= f₁ = 17.1 mm). */
export const NODAL_TO_RETINA_MM = reducedFocal(GULLSTRAND_REDUCED.n, GULLSTRAND_REDUCED.rMm).f2 - GULLSTRAND_REDUCED.rMm;

/**
 * Where a distant point source at (azimuth, elevation) in degrees lands on the reduced eye's retina, in mm from the
 * axis (horizontal, vertical). The image is inverted: a source to the right lands to the left.
 */
export function retinalSpotMm(azDeg: number, elDeg: number): { x: number; y: number; r: number } {
  const x = -NODAL_TO_RETINA_MM * Math.tan((azDeg * Math.PI) / 180);
  const y = -NODAL_TO_RETINA_MM * Math.tan((elDeg * Math.PI) / 180);
  return { x, y, r: Math.hypot(x, y) };
}

/** Schematic saturating signal (0 to 1) for a stimulus of `logI` log units above an arbitrary reference. σ at 3. */
export const SCHEMATIC_HALF = 3;
export function schematicSignal(logI: number): number {
  const I = 10 ** logI, s = 10 ** SCHEMATIC_HALF;
  return I / (I + s);
}

// ─────────────────────────────── adapt: a constant stimulus ───────────────────────────────

/** illustrative weight of the adapting variable: the steady response is (1 − g) of the onset response */
export const ADAPT_G = 0.8;
export interface AdaptParams { S: number; tau: number; on: number; off: number; g?: number }
/** Adapting variable A(t) for a step S between `on` and `off` (s), A(0) = 0. Exact solution of dA/dt = (S − A)/τ. */
export function adaptState(t: number, p: AdaptParams): number {
  if (t <= p.on) return 0;
  const tau = Math.max(1e-6, p.tau);
  if (t <= p.off) return p.S * (1 - Math.exp(-(t - p.on) / tau));
  const atOff = p.S * (1 - Math.exp(-(p.off - p.on) / tau));
  return atOff * Math.exp(-(t - p.off) / tau);
}
export const stimulusAt = (t: number, p: AdaptParams) => (t > p.on && t <= p.off ? p.S : 0);
/** Illustrative response R = S − g·A. Jumps to S at onset, relaxes toward (1 − g)·S, dips below 0 after offset. */
export function adaptResponse(t: number, p: AdaptParams): number {
  return stimulusAt(t, p) - (p.g ?? ADAPT_G) * adaptState(t, p);
}
/** Sampled trace for plotting. */
export function adaptTrace(p: AdaptParams, tMax: number, n = 300): { t: number; S: number; R: number }[] {
  return Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * tMax; return { t, S: stimulusAt(t, p), R: adaptResponse(t, p) }; });
}

// ─────────────────────────────── sync: flash and beep ───────────────────────────────

export interface SyncPair { flashMs: number; beepMs: number; offsetMs: number; first: 'flash' | 'beep' | 'together' }
/** The flash is at 0 ms; the beep at `offsetMs` (negative = the beep comes first). */
export function syncPair(offsetMs: number): SyncPair {
  const o = Math.round(offsetMs);
  return { flashMs: 0, beepMs: o, offsetMs: o, first: o === 0 ? 'together' : o > 0 ? 'flash' : 'beep' };
}

// ─────────────────────────────── spike: Hodgkin–Huxley ───────────────────────────────

/** The fibre HH used for propagation (p. 528, 18.5 °C): K = 10.47 ms⁻¹, a = 238 µm, R₂ = 35.4 Ω cm. */
export const HH_FIBRE = { K: 10.47, aCm: 0.0238, R2: 35.4, tempC: 18.5 };
export const AXON_VELOCITY = conductionVelocity(HH_FIBRE.K, HH_FIBRE.aCm, HH_FIBRE.R2); // m/s (= mm/ms)
export const PULSE = { start: 1, duration: 0.5 }; // ms
export const SPIKE_T_MAX = 14; // ms
export const SPIKE_DT = 0.02; // ms
/** a depolarisation peak above this counts as a full spike in this page's readout (the model's own spikes reach ~100 mV) */
export const SPIKE_CRITERION_MV = 50;

export interface SpikeRun { t: number[]; dep: number[]; peak: number; peakAt: number; fired: boolean }
/**
 * Space-clamped HH membrane at 18.5 °C, a depolarising current pulse of `currentUA` µA/cm² (0.5 ms from 1 ms).
 * `dep` is the depolarisation from rest in mV (the modern sign, −V in the paper's convention).
 */
export function runSpike(currentUA: number): SpikeRun {
  const tr = simulateMembrane({ tMax: SPIKE_T_MAX, dt: SPIKE_DT, tempC: HH_FIBRE.tempC, pulse: { ...PULSE, I: -Math.max(0, currentUA) } });
  const dep = tr.V.map((v) => -v);
  let peak = -Infinity, peakAt = 0;
  dep.forEach((d, i) => { if (d > peak) { peak = d; peakAt = tr.t[i]; } });
  return { t: tr.t, dep, peak, peakAt, fired: peak > SPIKE_CRITERION_MV };
}
/** Smallest pulse (µA/cm², to 0.1) that gives a full spike in this model, by bisection between lo and hi. */
export function spikeThreshold(lo = 0, hi = 60): number {
  if (!runSpike(hi).fired) return NaN;
  let a = lo, b = hi;
  while (b - a > 0.1) { const m = (a + b) / 2; if (runSpike(m).fired) b = m; else a = m; }
  return Math.round(b * 10) / 10;
}
/** Depolarisation at distance x (mm) along the axon at time t (ms): the membrane trace delayed by x/θ. */
export function depAt(run: SpikeRun, xMm: number, tMs: number): number {
  const tt = tMs - xMm / AXON_VELOCITY;
  if (tt <= 0) return 0;
  const i = Math.min(run.dep.length - 1, Math.round(tt / SPIKE_DT));
  return run.dep[i];
}

// ─────────────────────────────── synapse: electrical → chemical → electrical ───────────────────────────────

export type SignalForm = 'electrical' | 'chemical';
export const SYNAPSE_STEPS: { id: string; label: string; form: SignalForm; where: 'pre' | 'cleft' | 'post' }[] = [
  { id: 'arrive', label: 'Impulse arrives at the axon ending', form: 'electrical', where: 'pre' },
  { id: 'calcium', label: 'Ca²⁺ enters', form: 'electrical', where: 'pre' },
  { id: 'release', label: 'Vesicles release neurotransmitter', form: 'chemical', where: 'pre' },
  { id: 'bind', label: 'Transmitter crosses the gap and binds', form: 'chemical', where: 'cleft' },
  { id: 'channels', label: 'Channels open on the next cell', form: 'electrical', where: 'post' },
  { id: 'psp', label: 'Postsynaptic potential', form: 'electrical', where: 'post' },
];
/** Indices i where the signal changes form between step i − 1 and step i. */
export function formChanges(): { at: number; from: SignalForm; to: SignalForm }[] {
  const out: { at: number; from: SignalForm; to: SignalForm }[] = [];
  for (let i = 1; i < SYNAPSE_STEPS.length; i++) if (SYNAPSE_STEPS[i].form !== SYNAPSE_STEPS[i - 1].form) out.push({ at: i, from: SYNAPSE_STEPS[i - 1].form, to: SYNAPSE_STEPS[i].form });
  return out;
}

// ─────────────────────────────── rest: Nernst and Goldman–Hodgkin–Katz ───────────────────────────────

export const BODY_TEMP_C = 37;
/** Typical textbook values for a mammalian neuron (mM; permeability ratios). Illustrative: not from a concept page. */
export const TEXTBOOK = { inside: { K: 140, Na: 15, Cl: 10 } as Ions, outside: { K: 5, Na: 145, Cl: 110 } as Ions, P: { K: 1, Na: 0.05, Cl: 0.45 } as Ions };
/** Hodgkin & Katz (1949): squid axoplasm (p. 66) and sea water (Table 7 footnote), resting permeabilities 1 : 0.04 : 0.45. */
export const SQUID = { inside: { K: 345, Na: 72, Cl: 61 } as Ions, outside: { K: 10, Na: 455, Cl: 540 } as Ions, P: { K: 1, Na: 0.04, Cl: 0.45 } as Ions };

export interface RestResult { EK: number; ENa: number; ECl: number; Vm: number; dominant: 'K' | 'Na' | 'Cl' }
/** All in mV, inside − outside, at `tempC` (default 37 °C). */
export function restingPotentials(inside: Ions, outside: Ions, P: Ions, tempC = BODY_TEMP_C): RestResult {
  const T = celsiusToKelvin(tempC);
  const EK = nernst(1, inside.K, outside.K, T) * 1000, ENa = nernst(1, inside.Na, outside.Na, T) * 1000, ECl = nernst(-1, inside.Cl, outside.Cl, T) * 1000;
  const Vm = -hodgkinKatzE(P, inside, outside, T) * 1000;
  const d = { K: Math.abs(Vm - EK), Na: Math.abs(Vm - ENa), Cl: Math.abs(Vm - ECl) };
  const dominant = (Object.keys(d) as ('K' | 'Na' | 'Cl')[]).reduce((a, b) => (d[b] < d[a] ? b : a));
  return { EK, ENa, ECl, Vm, dominant };
}

// ─────────────────────────────── receptors: the spectrum ───────────────────────────────

const ISO = getConvention('iso-21348')!;
export const C_LIGHT = CONSTANTS.c.value;
export const H_PLANCK = CONSTANTS.h.value;
export const E_CHARGE = CONSTANTS.e.value;
/** ISO 21348 "Visible" category edges, nm (from the bundled table). */
export const VISIBLE_NM = (() => { const b = ISO.bands!.find((x) => x.id === 'iso-vis')!; return [b.lo, b.hi] as [number, number]; })();
/** log10(λ / m) range shown on the axis */
export const LOG_LAMBDA_MIN = -12, LOG_LAMBDA_MAX = 3;
/** the top-level ISO 21348 categories, in wavelength order, as shown on the axis */
export const TOP_BANDS = ISO.bands!.filter((b) => b.level === 0).sort((a, b) => a.lo - b.lo);

export interface SpectrumPoint { lambdaM: number; freqHz: number; energyEV: number; bands: string[]; topBand: string; eye: boolean }
export function spectrumAt(logLambda: number): SpectrumPoint {
  const lambdaM = 10 ** logLambda;
  const hits = bandsAt(ISO, lambdaM);
  const top = hits.filter((h) => h.band.level === 0).map((h) => h.band.name);
  const nm = lambdaM * 1e9;
  return {
    lambdaM, freqHz: C_LIGHT / lambdaM, energyEV: (H_PLANCK * C_LIGHT) / lambdaM / E_CHARGE,
    bands: hits.map((h) => h.band.name), topBand: top.length ? top.join(' / ') : 'outside the ISO 21348 table',
    eye: nm >= VISIBLE_NM[0] && nm < VISIBLE_NM[1],
  };
}
/** Presets: one point inside each top-level band (log10 of λ in m), chosen as the geometric middle of the band. */
export function bandCentreLog(name: string): number | null {
  const b = TOP_BANDS.find((x) => x.name === name); if (!b) return null;
  return Math.log10(Math.sqrt(b.lo * b.hi) * 1e-9);
}
