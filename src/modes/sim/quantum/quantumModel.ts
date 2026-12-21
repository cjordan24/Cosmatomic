/**
 * quantum-bench model (Phase 32, Stage 7, dimensions/quantum). Pure TypeScript, no React. Every number the page shows
 * is the arithmetic of a textbook model stated here, with CODATA constants (h, ħ, m_e, e, c from
 * src/core/constants/constants.ts). Nothing here is measured data.
 *
 *  slit / whichpath / decohere  far-field two-slit intensity and Born-rule sampling, reused from
 *                               ../dimensions/doubleSlitModel (I(θ) = sinc²·cos²; which-path mixture, V = 1 − f)
 *  phase        two-path (Mach–Zehnder style) interferometer: amplitudes ½ and ½e^{iφ} add at port A, ½ and −½e^{iφ}
 *               at port B; P_A = |a₁ + a₂|² = cos²(φ/2) (= pBright of ../dimensions/qubitModel for an equal superposition)
 *  bell         singlet-state correlation E(a, b) = −cos(a − b); CHSH S = E(a,b) − E(a,b′) + E(a′,b) + E(a′,b′)
 *  uncertainty  Gaussian wave packet: σx·σp = ħ/2 (minimum-uncertainty case)
 *  box          infinite square well: E_n = n²h²/(8 m_e L²), ψ_n(x) = √(2/L)·sin(nπx/L)
 *  tunnel       exact transmission through a rectangular barrier (electron), for E < V₀, E = V₀ and E > V₀
 *  photo        K_max = hf − φ, f₀ = φ/h, eV_s = K_max
 */
import { CONSTANTS } from '@/core/constants/constants';
import { mulberry32 } from '@/core/simulation/random';
import { electronWavelength, fringeSpacing, intensity, makeSampler, visibility, type SlitGeometry } from '@/modes/sim/dimensions/doubleSlitModel';
import { pBright, superposed } from '@/modes/sim/dimensions/qubitModel';

export const H = CONSTANTS.h.value;
export const HBAR = CONSTANTS.hbar.value;
export const ME = CONSTANTS.me.value;
export const QE = CONSTANTS.e.value;
export const C = CONSTANTS.c.value;
const DEG = Math.PI / 180;

export const ENTRIES = ['slit', 'phase', 'whichpath', 'decohere', 'bell', 'uncertainty', 'box', 'tunnel', 'photo'] as const;
export type Entry = (typeof ENTRIES)[number];

/** the concept page each entry demonstrates */
export const ENTRY_CONCEPT: Record<Entry, string> = {
  slit: 'wave-particle-duality-double-slit',
  phase: 'superposition-and-probability-amplitudes',
  whichpath: 'which-path-information-and-complementarity',
  decohere: 'quantum-decoherence',
  bell: 'quantum-entanglement-and-bell-tests',
  uncertainty: 'heisenberg-uncertainty-principle',
  box: 'particle-in-a-box',
  tunnel: 'quantum-tunnelling',
  photo: 'photoelectric-effect',
};
export const ENTRY_LABEL: Record<Entry, string> = {
  slit: 'Two slits, one electron at a time',
  phase: 'Two paths and a phase dial',
  whichpath: 'Marking which path',
  decohere: 'Coherence and the density matrix',
  bell: 'Entangled pairs and two analysers',
  uncertainty: 'Squeezing a wave packet',
  box: 'An electron in a box',
  tunnel: 'Through a barrier',
  photo: 'Light on a metal surface',
};

// ───────────── two slits (shared by slit, whichpath, decohere) ─────────────

/** fixed beam for the screen entries: 50 kV electrons, slit width 50 nm, screen 1 m away (illustrative geometry) */
export const BEAM_KV = 50;
export const SLIT_WIDTH_NM = 50;
export const SCREEN_M = 1;
export const slitGeometry = (dNm: number): SlitGeometry => ({ lambda: electronWavelength(BEAM_KV * 1e3), a: SLIT_WIDTH_NM * 1e-9, d: dNm * 1e-9, L: SCREEN_M });
/** half-width of the screen region shown (m): a little beyond the first zero of the single-slit envelope */
export const screenHalfWidth = (g: SlitGeometry) => (1.2 * g.lambda * g.L) / g.a;

/** predicted distribution across the screen, normalised to a peak of 1; u runs from −1 to 1 (fraction of the half-width) */
export function screenCurve(dNm: number, f: number, samples = 241): { u: number; p: number }[] {
  const g = slitGeometry(dNm), Y = screenHalfWidth(g);
  const pts = Array.from({ length: samples }, (_, i) => { const u = -1 + (2 * i) / (samples - 1); return { u, p: intensity(u * Y, g, f) }; });
  const max = Math.max(...pts.map((q) => q.p)) || 1;
  return pts.map((q) => ({ u: q.u, p: q.p / max }));
}

/** fringe spacing λL/d in micrometres (small-angle limit) */
export const fringeSpacingUm = (dNm: number) => fringeSpacing(slitGeometry(dNm)) * 1e6;
export { visibility };

/** coherence k (0..1) as the which-path fraction that gives the same screen: visibility 2|c| = k ⇒ f = 1 − k */
export const coherenceToMarked = (k: number) => 1 - Math.max(0, Math.min(1, k));

/** A seeded source of single hits: u in [−1, 1] across the screen, v in [0, 1] up the screen. Same seed, same hits. */
export function hitSource(dNm: number, f: number, seed: number) {
  const g = slitGeometry(dNm), Y = screenHalfWidth(g);
  const across = makeSampler(g, f, Y, seed);
  const up = mulberry32(seed ^ 0x9e3779b9);
  return () => ({ u: across() / Y, v: up() });
}

/** counts of hits in `bins` equal bins across the screen */
export function histogram(us: number[], bins = 60): number[] {
  const out = new Array<number>(bins).fill(0);
  for (const u of us) out[Math.min(bins - 1, Math.max(0, Math.floor(((u + 1) / 2) * bins)))]++;
  return out;
}

// ───────────── phase: two-path interferometer ─────────────

export interface Phasor { re: number; im: number }
/** the two amplitudes arriving at port A (a₁ = ½, a₂ = ½e^{iφ}) and port B (a₁ = ½, a₂ = −½e^{iφ}) */
export function portAmplitudes(phiDeg: number): { A: [Phasor, Phasor]; B: [Phasor, Phasor] } {
  const p = phiDeg * DEG;
  const a2: Phasor = { re: 0.5 * Math.cos(p), im: 0.5 * Math.sin(p) };
  return { A: [{ re: 0.5, im: 0 }, a2], B: [{ re: 0.5, im: 0 }, { re: -a2.re, im: -a2.im }] };
}
export const sumAbs2 = ([a, b]: [Phasor, Phasor]) => (a.re + b.re) ** 2 + (a.im + b.im) ** 2;
/** P_A and P_B; they add to 1. P_A equals pBright of an equal superposition at the same phase */
export function portProbabilities(phiDeg: number): { A: number; B: number } {
  const A = pBright(superposed(0.5, 0), phiDeg * DEG);
  return { A, B: 1 - A };
}

/** seeded detector clicks: 0 = port A, 1 = port B */
export function clickSource(phiDeg: number, seed: number) {
  const r = mulberry32(seed), pA = portProbabilities(phiDeg).A;
  return () => (r() < pA ? 0 : 1);
}

// ───────────── decohere: 2×2 density matrix ─────────────

/** ρ for an equal superposition whose coherence is scaled by k (0 = fully mixed, 1 = pure) */
export function densityMatrix(k: number): [[number, number], [number, number]] {
  const kk = Math.max(0, Math.min(1, k));
  return [[0.5, 0.5 * kk], [0.5 * kk, 0.5]];
}
export const purityOf = (rho: [[number, number], [number, number]]) => rho[0][0] ** 2 + rho[1][1] ** 2 + 2 * rho[0][1] ** 2;

// ───────────── bell: singlet correlations and CHSH ─────────────

export const correlation = (aDeg: number, bDeg: number) => -Math.cos((aDeg - bDeg) * DEG);
export interface ChshSettings { a: number; a2: number; b: number; b2: number }
export function chsh(s: ChshSettings): { terms: { label: string; E: number; sign: 1 | -1 }[]; S: number } {
  const terms: { label: string; E: number; sign: 1 | -1 }[] = [
    { label: 'E(a, b)', E: correlation(s.a, s.b), sign: 1 },
    { label: 'E(a, b′)', E: correlation(s.a, s.b2), sign: -1 },
    { label: 'E(a′, b)', E: correlation(s.a2, s.b), sign: 1 },
    { label: 'E(a′, b′)', E: correlation(s.a2, s.b2), sign: 1 },
  ];
  return { terms, S: terms.reduce((acc, t) => acc + t.sign * t.E, 0) };
}
export const LHV_BOUND = 2;
export const TSIRELSON = 2 * Math.SQRT2;
/** probability that the two ±1 outcomes are equal, from E = P(same) − P(different) */
export const pSame = (aDeg: number, bDeg: number) => (1 + correlation(aDeg, bDeg)) / 2;
/** seeded pairs drawn from the model at one setting: true when the two outcomes are equal */
export function pairSource(aDeg: number, bDeg: number, seed: number) {
  const r = mulberry32(seed), p = pSame(aDeg, bDeg);
  return () => r() < p;
}

// ───────────── uncertainty: Gaussian packet ─────────────

/** σp for a Gaussian of width σx (m): ħ/(2σx), in kg·m/s */
export const sigmaP = (sigmaXm: number) => HBAR / (2 * sigmaXm);
/** σk = 1/(2σx) in nm⁻¹ when σx is in nm */
export const sigmaK = (sigmaXnm: number) => 1 / (2 * sigmaXnm);
/** electron speed spread σp/m_e (m/s) */
export const sigmaV = (sigmaXm: number) => sigmaP(sigmaXm) / ME;
/** normal density (not normalised to the peak) */
export const gauss = (x: number, mu: number, s: number) => Math.exp(-((x - mu) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
/** the packet's mean wavenumber, nm⁻¹ (an illustrative choice so the packet moves and oscillates) */
export const K0 = 6;
/** ψ(x) = (2πσ²)^(−¼) e^(−x²/4σ²) e^{ik₀x}, x and σ in nm */
export function packet(x: number, s: number): Phasor {
  const env = Math.exp(-(x * x) / (4 * s * s)) / Math.pow(2 * Math.PI * s * s, 0.25);
  return { re: env * Math.cos(K0 * x), im: env * Math.sin(K0 * x) };
}

// ───────────── box: infinite square well (electron) ─────────────

export const J_PER_EV = QE;
/** E_n in eV for an electron in a well of width L nm */
export const boxEnergyEV = (n: number, Lnm: number) => (n * n * H * H) / (8 * ME * (Lnm * 1e-9) ** 2) / J_PER_EV;
/** ψ_n(x) for x in [0, L] (any length unit; returned in units of 1/√L) */
export const boxPsi = (n: number, x: number, L: number) => (x < 0 || x > L ? 0 : Math.sqrt(2 / L) * Math.sin((n * Math.PI * x) / L));
/** photon wavelength (nm) emitted in the n → m drop */
export const boxTransitionNm = (n: number, m: number, Lnm: number) => (H * C) / ((boxEnergyEV(n, Lnm) - boxEnergyEV(m, Lnm)) * J_PER_EV) * 1e9;

// ───────────── tunnel: rectangular barrier (electron) ─────────────

export type TunnelRegime = 'below' | 'equal' | 'above';
/**
 * Exact transmission T for a rectangular barrier of height V₀ (eV) and width a (nm), particle energy E (eV), electron
 * mass, from the time-independent Schrödinger equation:
 *   E < V₀: T = [1 + V₀² sinh²(κa) / (4E(V₀ − E))]⁻¹,  κ = √(2m(V₀ − E))/ħ
 *   E = V₀: T = [1 + m a² V₀ / (2ħ²)]⁻¹
 *   E > V₀: T = [1 + V₀² sin²(k₂a) / (4E(E − V₀))]⁻¹,  k₂ = √(2m(E − V₀))/ħ
 */
export function transmission(EeV: number, V0eV: number, aNm: number): { T: number; R: number; regime: TunnelRegime; kappa: number } {
  const E = EeV * J_PER_EV, V = V0eV * J_PER_EV, a = aNm * 1e-9;
  if (E <= 0) return { T: 0, R: 1, regime: 'below', kappa: Infinity };
  if (V <= 0) return { T: 1, R: 0, regime: 'above', kappa: 0 };
  let T: number, regime: TunnelRegime, kappa = 0;
  const rel = (E - V) / V;
  if (Math.abs(rel) < 1e-9) { T = 1 / (1 + (ME * a * a * V) / (2 * HBAR * HBAR)); regime = 'equal'; }
  else if (E < V) {
    kappa = Math.sqrt(2 * ME * (V - E)) / HBAR;
    const ka = kappa * a;
    // for large κa, sinh² overflows; T → 16E(V−E)/V² · e^(−2κa)
    T = ka > 300 ? ((16 * E * (V - E)) / (V * V)) * Math.exp(-2 * ka) : 1 / (1 + (V * V * Math.sinh(ka) ** 2) / (4 * E * (V - E)));
    regime = 'below';
  } else {
    const k2 = Math.sqrt(2 * ME * (E - V)) / HBAR;
    T = 1 / (1 + (V * V * Math.sin(k2 * a) ** 2) / (4 * E * (E - V)));
    regime = 'above';
  }
  return { T, R: 1 - T, regime, kappa };
}
/** the thick-barrier approximation on the concept page, T ≈ 16(E/V₀)(1 − E/V₀)e^(−2κa), for E < V₀ only */
export function transmissionApprox(EeV: number, V0eV: number, aNm: number): number | null {
  if (EeV >= V0eV || EeV <= 0) return null;
  const kappa = Math.sqrt(2 * ME * (V0eV - EeV) * J_PER_EV) / HBAR;
  const r = EeV / V0eV;
  return 16 * r * (1 - r) * Math.exp(-2 * kappa * aNm * 1e-9);
}
/** decay length 1/κ in nm (E < V₀), the distance over which the amplitude in the barrier falls by e */
export const decayLengthNm = (EeV: number, V0eV: number) => (EeV < V0eV ? HBAR / Math.sqrt(2 * ME * (V0eV - EeV) * J_PER_EV) * 1e9 : Infinity);
/** de Broglie wavelength of the incoming electron, nm */
export const deBroglieNm = (EeV: number) => (H / Math.sqrt(2 * ME * EeV * J_PER_EV)) * 1e9;

// ───────────── photo: K_max = hf − φ ─────────────

export function photoelectric(lambdaNm: number, phiEV: number) {
  const f = C / (lambdaNm * 1e-9);
  const photonEV = (H * f) / J_PER_EV;
  const K = photonEV - phiEV;
  const f0 = (phiEV * J_PER_EV) / H;
  return {
    f, photonEV, emitted: K > 0, Kmax: Math.max(0, K), stoppingV: Math.max(0, K),
    f0, lambda0Nm: (C / f0) * 1e9,
    /** fastest electron speed (non-relativistic, m/s) */
    vMax: K > 0 ? Math.sqrt((2 * K * J_PER_EV) / ME) : 0,
  };
}

/** a rough display colour for a wavelength (nm); outside 380–750 nm a neutral stand-in. Drawing only, not physics. */
export function wavelengthColour(nm: number): string {
  if (nm < 380) return '#b48cf2';
  if (nm > 750) return '#8a3a3a';
  const stops: [number, [number, number, number]][] = [[380, [120, 60, 200]], [440, [60, 80, 255]], [490, [40, 200, 230]], [530, [60, 220, 90]], [580, [240, 230, 60]], [620, [255, 140, 40]], [750, [220, 40, 40]]];
  for (let i = 1; i < stops.length; i++) if (nm <= stops[i][0]) {
    const [n0, c0] = stops[i - 1], [n1, c1] = stops[i], t = (nm - n0) / (n1 - n0);
    const c = c0.map((v, j) => Math.round(v + t * (c1[j] - v)));
    return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  }
  return '#ffffff';
}

// ───────────── parameters ─────────────

export interface Params {
  d: number;   // slit spacing, nm
  ph: number;  // phase, degrees
  f: number;   // fraction of paths marked, %
  k: number;   // coherence, %
  a: number; a2: number; b: number; b2: number; // analyser angles, degrees
  sx: number;  // σx, nm
  L: number;   // box width, nm
  n: number;   // box level
  E: number; V: number; w: number; // tunnel: energy eV, barrier eV, width nm
  lam: number; phi: number;        // photo: wavelength nm, work function eV (illustrative)
}
export const DEFAULTS: Params = { d: 250, ph: 0, f: 0, k: 100, a: 0, a2: 90, b: 45, b2: 135, sx: 0.5, L: 1, n: 1, E: 5, V: 10, w: 0.3, lam: 400, phi: 2.5 };
export const RANGES: Record<keyof Params, [number, number, number]> = {
  d: [100, 800, 10], ph: [0, 360, 5], f: [0, 100, 5], k: [0, 100, 5],
  a: [0, 180, 5], a2: [0, 180, 5], b: [0, 180, 5], b2: [0, 180, 5],
  sx: [0.1, 1.5, 0.05], L: [0.3, 3, 0.1], n: [1, 6, 1], E: [0.5, 20, 0.5], V: [1, 20, 0.5], w: [0.05, 1.5, 0.05],
  lam: [100, 900, 10], phi: [1, 6, 0.1],
};
/** which address keys each entry writes (shareable controls only) */
export const ENTRY_KEYS: Record<Entry, (keyof Params)[]> = {
  slit: ['d'], phase: ['ph'], whichpath: ['f'], decohere: ['k'], bell: ['a', 'a2', 'b', 'b2'],
  uncertainty: ['sx'], box: ['L', 'n'], tunnel: ['E', 'V', 'w'], photo: ['lam', 'phi'],
};
export const clampParam = (key: keyof Params, v: number) => {
  const [lo, hi, step] = RANGES[key];
  const c = Math.min(hi, Math.max(lo, v));
  return Number((Math.round(c / step) * step).toFixed(4));
};
/** screen-entry inputs: spacing and the marked fraction (0..1) that sets the pattern */
export function screenInputs(entry: Entry, p: Params): { dNm: number; f: number } {
  if (entry === 'whichpath') return { dNm: p.d, f: p.f / 100 };
  if (entry === 'decohere') return { dNm: p.d, f: coherenceToMarked(p.k / 100) };
  return { dNm: p.d, f: 0 };
}
export const isScreenEntry = (e: Entry) => e === 'slit' || e === 'whichpath' || e === 'decohere';
