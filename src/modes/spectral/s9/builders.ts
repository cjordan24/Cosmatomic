/**
 * Phase 32, Stage 9 (spectral): pure builders. Each turns one route's or tab's EXISTING model (the same core functions
 * and the same inputs the tab uses) into a scene description and a readout. Tested in
 * tests/science/phase32-s9-spectral.test.ts.
 */
import { formatSig } from '@/core/units/units';
import { planckLambda, peakWavelength, netExchange, equilibriumTemperature } from '@/core/physics/thermal/radiation';
import { airMass, molecularDepth, rayleighRelative } from '@/core/physics/atmosphere/radiation';
import { arrayMainLobes, arrayPattern, dB, dipolePattern, freeSpacePathLoss, hertzianInstant, wavelength, type ArraySpec, type Dipole, type Pattern } from '@/core/physics/em/antennas';
import { normalise, type DisplayTransform } from '@/core/fields/fields';
import { slantRange } from '../rf/rf';
import { coneAngle, dopplerShift, intensityAt, levelDb, reflectedFraction } from '@/core/physics/waves/acoustics';
import { aliasFrequency } from '@/core/physics/signals/dsp';
import { partialSum, type Coeffs } from '@/core/physics/signals/synthesis';
import { absorbingPower, addPulse, createFdtd, modeShape, sabineTime, sampleAt, stepFdtd, type Mode, type RoomDims } from '@/core/physics/waves/roomAcoustics';
import { capacity, fmBandwidth, fmLines, theoreticalBer, type Scheme } from '@/core/physics/signals/modulation';
import { brewsterAngle, extraordinaryIndex, fresnel, twoReflections } from '@/core/physics/optics/polarisation';
import { dopplerFwhm, gaussian, rotationalConstant, rotationalTerm, vibrationalTerm, type DiatomicConstants } from '@/core/physics/optics/spectroscopy';
import { mirrorFocal, refractAngle, traceLens, traceMirror, tracePrism, tracedFocus, type Lens } from '@/core/physics/optics/geometric';
import { filmMinimaDispersive, filmReflectance, fringeSpacing, gratingIntensity, orderAngle, pathDifference, slitFirstZero, slitIntensity, twoSourceIntensity } from '@/core/physics/optics/wave';
import { airyAngle, airyIntensityFast, airyZero, doubleStar, toArcsec } from '@/core/physics/optics/telescopes';
import { clamp01, curveOf, lin, logPos, logSpan, span, surfaceOf, type BarsLayer, type CurveLayer, type Layer, type S9Result, type V3 } from './spec';

export const S9_COLOURS = ['#ff7a90', '#f5c76b', '#7df9ff', '#9dff8a', '#c59bff', '#ffb36b'];
const DEG = Math.PI / 180;
const f4 = (x: number) => formatSig(x, 4);
/** position on a log axis that keeps `decades` below the maximum */
const logY = (v: number, max: number, decades: number) => (v > 0 ? clamp01(1 + Math.log10(v / max) / decades) : 0);

// ------------------------------------------------------------------ thermal
/** Planck curves of the tab's temperatures, one per depth row, on a log wavelength axis and a 6-decade log radiance axis */
export function thermalBlackbody(Ts: number[]): S9Result {
  const lo = peakWavelength(Math.max(...Ts)) / 5, hi = peakWavelength(Math.min(...Ts)) * 20, xs = logSpan(lo, hi, 160);
  const max = Math.max(...Ts.map((T) => planckLambda(peakWavelength(T), T)));
  const layers: Layer[] = Ts.map((T, i) => ({ kind: 'curve', pts: xs.map((x) => [logPos(x, lo, hi), logY(planckLambda(x, T), max, 6), (i + 0.5) / Ts.length] as V3), color: S9_COLOURS[i], label: `${T} K` }));
  Ts.forEach((T, i) => layers.push({ kind: 'point', at: [logPos(peakWavelength(T), lo, hi), logY(planckLambda(peakWavelength(T), T), max, 6), (i + 0.5) / Ts.length], color: S9_COLOURS[i] }));
  const lm = peakWavelength(Ts[0]);
  return {
    spec: { layers, axes: ['wavelength (log)', 'radiance B_λ (log, 6 decades)', 'temperature'] },
    readout: { label: `Wien peak at T1 = ${Ts[0]} K`, value: lm * 1e6, text: `${f4(lm * 1e6)} µm` },
    description: `Planck curves for ${Ts.join(', ')} K side by side; a dot marks each peak λ_m = b/T. Raising T1 moves its curve up and its peak to shorter wavelengths.`,
  };
}

/** net radiative loss εσ(T⁴ − T₀⁴) over surface temperature × emissivity, with the tab's point marked */
export function thermalGrey(e: number, T: number, T0: number): S9Result {
  const Tmax = Math.max(T, T0) * 1.5, s = surfaceOf(48, 24, (u, w) => netExchange(w, 3 + u * (Tmax - 3), T0), true);
  const q = netExchange(e, T, T0), m = Math.max(...[netExchange(1, Tmax, T0), Math.abs(netExchange(1, 3, T0))]);
  return {
    spec: { layers: [s, { kind: 'point', at: [lin(T, 3, Tmax), 0.5 + (q / m) / 2, e], color: '#ffffff', label: 'your surface' }, { kind: 'curve', pts: span(0, 1, 20).map((w) => [lin(T0, 3, Tmax), 0.5, w] as V3), color: '#7df9ff', label: 'T = T₀' }], axes: ['surface temperature T', 'net loss (signed)', 'emissivity ε 0 → 1'] },
    readout: { label: 'Net loss εσ(T⁴ − T₀⁴)', value: q, text: `${f4(q)} W/m²` },
    description: `Net radiative loss of a grey surface facing surroundings at ${T0} K, for every surface temperature and emissivity: zero along T = T₀ (cyan), loss above, gain below. The point is ε = ${e}, T = ${T} K.`,
  };
}

/** balance temperature of each body as a bar; the selected body uses the tab's albedo and emissivity */
export function thermalPlanets(rows: { id: string; S: number; A: number }[], sel: string, A: number, e: number): S9Result {
  const Ts = rows.map((r) => (r.id === sel ? equilibriumTemperature(r.S, A, e) : equilibriumTemperature(r.S, r.A)));
  const max = Math.max(...Ts, 1);
  const bars = rows.map((r, i) => ({ at: [(i + 0.5) / rows.length, 0.5] as [number, number], h: Ts[i] / max, color: r.id === sel ? '#f5c76b' : '#5f7cc0', label: r.id === sel ? `${r.id} ${Ts[i].toFixed(0)} K` : undefined }));
  const T = Ts[rows.findIndex((r) => r.id === sel)];
  return {
    spec: { layers: [{ kind: 'bars', bars }], axes: ['bodies, nearest the Sun first', 'balance temperature', ''] },
    readout: { label: `Balance temperature of ${sel}`, value: T, text: `${f4(T)} K` },
    description: `Radiative-balance temperature T = [S(1 − A)/(4εσ)]^¼ of each body (fact-sheet S and albedo); ${sel} (gold) uses A = ${A}, ε = ${e}. No atmosphere or internal heat in this model.`,
  };
}

// ------------------------------------------------------------------ atmosphere
const VIS = span(380, 750, 75);
/** sunlight (5772 K model) and the λ⁻⁴ scattered light as two curves; the tab's wavelength marked on both */
export function atmosphereSky(wl: number): S9Result {
  const sun = VIS.map((l) => planckLambda(l * 1e-9, 5772)), sc = VIS.map((l, i) => sun[i] * rayleighRelative(l * 1e-9));
  const ms = Math.max(...sun), mc = Math.max(...sc), x = (l: number) => lin(l, 380, 750);
  const sAt = planckLambda(wl * 1e-9, 5772), cAt = sAt * rayleighRelative(wl * 1e-9);
  return {
    spec: { layers: [curveOf(VIS, sun, 0.25, x, ms, '#f5c76b', 'sunlight'), curveOf(VIS, sc, 0.75, x, mc, '#7db8ff', 'scattered'), { kind: 'point', at: [x(wl), sAt / ms, 0.25], color: '#ffffff' }, { kind: 'point', at: [x(wl), cAt / mc, 0.75], color: '#ffffff', label: `${wl} nm` }], axes: ['wavelength 380–750 nm', 'relative intensity', 'sunlight → scattered'] },
    readout: { label: `Scattering at ${wl} nm relative to 550 nm`, value: rayleighRelative(wl * 1e-9), text: f4(rayleighRelative(wl * 1e-9)) },
    description: `Front row: the 5772 K sunlight model. Back row: the same light multiplied by Rayleigh's λ⁻⁴, each scaled to its own peak. The marked wavelength is ${wl} nm.`,
  };
}

/** transmitted fraction exp(−τ(λ)·sec z) over wavelength × zenith angle; the tab's zenith angle marked */
export function atmosphereExtinction(z: number, n: number): S9Result {
  const T = (l: number, zd: number) => Math.exp(-molecularDepth(l * 1e-9, n) * (airMass(zd * DEG) ?? Infinity));
  const s = surfaceOf(40, 30, (u, w) => T(380 + u * 370, w * 85), false, 1);
  const row: CurveLayer = { kind: 'curve', pts: VIS.map((l) => [lin(l, 380, 750), T(l, z) + 0.01, z / 85] as V3), color: '#ffffff', label: `z = ${z}°` };
  return {
    spec: { layers: [s, row], axes: ['wavelength 380–750 nm', 'transmitted fraction', 'zenith angle 0–85°'] },
    readout: { label: `Air mass and transmission at 450 nm (z = ${z}°)`, value: T(450, z), text: `m = ${f4(airMass(z * DEG)!)}, T(450 nm) = ${f4(T(450, z))}` },
    description: `Transmission through a molecular (Rayleigh) atmosphere for every wavelength and zenith angle; blue is lost first and low suns lose more. The white line is z = ${z}°.`,
  };
}

/** sunlight and a surface at Ts on a log wavelength axis, with the Landsat bands as bars */
export function atmosphereLandsat(Ts: number, bands: { band: number; lo: number; hi: number; sensor: string }[]): S9Result {
  const lams = logSpan(0.3, 15, 160), x = (l: number) => logPos(l, 0.3, 15);
  const sun = lams.map((l) => planckLambda(l * 1e-6, 5772)), earth = lams.map((l) => planckLambda(l * 1e-6, Ts));
  return {
    spec: { layers: [curveOf(lams, sun, 0.2, x, Math.max(...sun), '#f5c76b', 'sunlight'), curveOf(lams, earth, 0.8, x, Math.max(...earth), '#ff7a90', `${Ts} K`), { kind: 'bars', bars: bands.filter((b) => b.band !== 8).map((b) => ({ at: [x(Math.sqrt(b.lo * b.hi)), 0.5] as [number, number], h: 0.25, color: b.sensor === 'TIRS' ? '#ff7a90' : '#7df9ff', size: 0.02 })) }], axes: ['wavelength 0.3–15 µm (log)', 'relative (each to its peak)', 'sunlight · bands · surface'] },
    readout: { label: `Wien peak of a ${Ts} K surface`, value: peakWavelength(Ts) * 1e6, text: `${f4(peakWavelength(Ts) * 1e6)} µm` },
    description: `Reflected sunlight (front) peaks in the visible; the surface's own emission at ${Ts} K (back) peaks in the thermal infrared, where the TIRS bands (pink) sit. Cyan bars: OLI bands.`,
  };
}

// ------------------------------------------------------------------ telescopes
const logBright = (I: number) => Math.max(0, 1 + Math.log10(Math.max(I, 1e-4)) / 4);
/** Airy pattern of a circular aperture over a fixed patch of sky (±1.6″ at the default 0.1 m): shorter λ shrinks it */
export function telescopeAiry(D: number, wl: number): S9Result {
  const lam = wl * 1e-9, ext = 1.6 / 206264.806, k = (2 * Math.PI / lam) * (D / 2);
  const s = surfaceOf(64, 64, (u, w) => logBright(airyIntensityFast(k * Math.sin(Math.hypot((u - 0.5) * 2 * ext, (w - 0.5) * 2 * ext)))), false, 1);
  const th = airyAngle(lam, D);
  return {
    spec: { layers: [s, { kind: 'curve', pts: span(0, 2 * Math.PI, 64).map((a) => [0.5 + (Math.cos(a) * th) / (2 * ext), 0.02, 0.5 + (Math.sin(a) * th) / (2 * ext)] as V3), color: '#ff7a90', label: 'first dark ring' }], axes: ['angle (±1.6″)', 'brightness (log, 4 decades)', 'angle (±1.6″)'] },
    readout: { label: `First dark ring θ = 1.2197 λ/D (D = ${D} m, λ = ${wl} nm)`, value: toArcsec(th), text: `${f4(toArcsec(th))}″` },
    description: `The image of a star through a ${D} m circular aperture at ${wl} nm on a fixed ±1.6″ patch; height is log brightness so the rings show. The pink circle is the first dark ring; a longer wavelength widens it.`,
  };
}
/** two equal stars, sep in units of the first dark ring (Airy's n units, as the tab's image) */
export function telescopeResolve(D: number, wl: number, sep: number): S9Result {
  const z1 = airyZero(1), ext = 9, f = (x: number, y: number) => airyIntensityFast(Math.hypot(x - (sep * z1) / 2, y)) + airyIntensityFast(Math.hypot(x + (sep * z1) / 2, y));
  const peak = Math.max(...span(-ext, ext, 241).map((x) => f(x, 0)));
  const s = surfaceOf(72, 48, (u, w) => f((u - 0.5) * 2 * ext, (w - 0.5) * 2 * ext * (48 / 72)) / peak, false, 1);
  const lam = wl * 1e-9, th = airyAngle(lam, D), mid = doubleStar(lam, D, sep * th, 0), pk = Math.max(...span(-2.5, 2.5, 401).map((x) => doubleStar(lam, D, sep * th, x * th)));
  return {
    spec: { layers: [s, { kind: 'curve', pts: span(0, 1, 120).map((u) => [u, f((u - 0.5) * 2 * ext, 0) / peak + 0.01, 0.5] as V3), color: '#ffffff', label: 'profile' }], axes: ['angle along the pair', 'brightness (linear)', 'angle across'] },
    readout: { label: 'Midpoint brightness / peak', value: mid / pk, text: f4(mid / pk) },
    description: `Two equal stars ${sep} first-dark-ring radii apart (θ₁ = ${f4(toArcsec(th))}″). The white line is the profile through both; a dip at the midpoint means the pair is resolved.`,
  };
}
/** first dark ring against wavelength for each telescope (log–log), the tab's wavelength marked */
export function telescopeInstruments(wl: number, scopes: readonly { name: string; D: number; range: readonly number[] }[]): S9Result {
  const lams = logSpan(0.09, 28, 120), x = (l: number) => logPos(l, 0.09, 28), all = scopes.flatMap((s) => [toArcsec(airyAngle(s.range[0] * 1e-6, s.D)), toArcsec(airyAngle(s.range[1] * 1e-6, s.D))]);
  const lo = Math.min(...all), hi = Math.max(...all), y = (v: number) => logPos(v, lo, hi);
  const layers: Layer[] = scopes.map((s, i) => ({ kind: 'curve', pts: lams.filter((l) => l >= s.range[0] && l <= s.range[1]).map((l) => [x(l), y(toArcsec(airyAngle(l * 1e-6, s.D))), (i + 0.5) / scopes.length] as V3), color: i ? '#f5c76b' : '#7df9ff', label: `${s.D} m` }));
  scopes.forEach((s, i) => { if (wl >= s.range[0] && wl <= s.range[1]) layers.push({ kind: 'point', at: [x(wl), y(toArcsec(airyAngle(wl * 1e-6, s.D))), (i + 0.5) / scopes.length], color: '#ffffff' }); });
  const inR = scopes.filter((s) => wl >= s.range[0] && wl <= s.range[1]);
  const v = inR.length ? toArcsec(airyAngle(wl * 1e-6, inR[inR.length - 1].D)) : NaN;
  return {
    spec: { layers, axes: ['wavelength 0.09–28 µm (log)', 'first dark ring (log)', scopes.map((s) => s.name).join(' · ')] },
    readout: { label: `First dark ring at ${wl} µm`, value: v, text: inR.length ? inR.map((s) => `${s.name}: ${f4(toArcsec(airyAngle(wl * 1e-6, s.D)))}″`).join('; ') : 'outside both telescopes’ ranges' },
    description: `Diffraction limit θ₁ = 1.2197 λ/D of each telescope over its stated wavelength range (one row each). White dots mark ${wl} µm where it is in range.`,
  };
}

// ------------------------------------------------------------------ wave optics
/** two coherent point sources d apart, screen at distance a: intensity over a patch of the screen (exact path difference) */
export function waveTwo(wl: number, dMm: number, a: number): S9Result {
  const lam = wl * 1e-9, d = dMm * 1e-3, s = fringeSpacing(a, lam, d), half = 4 * s;
  const surf = surfaceOf(96, 48, (u, w) => { const x = (u - 0.5) * 2 * half, y = (w - 0.5) * half; return twoSourceIntensity(1, 1, pathDifference(x, d, Math.hypot(a, y)), lam); }, false, 4);
  return {
    spec: { layers: [surf], axes: [`screen x (±${f4(half * 1e3)} mm)`, 'intensity J / A² (0–4)', 'screen y'] },
    readout: { label: 'Fringe spacing aλ/d', value: s * 1e3, text: `${f4(s * 1e3)} mm` },
    description: `Fringes on a screen ${a} m from two coherent sources ${dMm} mm apart at ${wl} nm, over ±4 fringe spacings; heights are the exact two-source intensity. Moving the sources apart packs the fringes closer.`,
  };
}
/** single slit: intensity against sin φ for every visible wavelength; the tab's wavelength marked */
export function waveSlit(wl: number, wUm: number): S9Result {
  const a = wUm * 1e-6, smax = Math.min(1, 4 * (750e-9 / a));
  const surf = surfaceOf(96, 30, (u, w) => { const sn = (u - 0.5) * 2 * smax; return Math.sqrt(slitIntensity(a, (380 + w * 370) * 1e-9, Math.asin(sn))); }, false, 1);
  const row: CurveLayer = { kind: 'curve', pts: span(0, 1, 160).map((u) => [u, Math.sqrt(slitIntensity(a, wl * 1e-9, Math.asin((u - 0.5) * 2 * smax))) + 0.01, lin(wl, 380, 750)] as V3), color: '#ffffff', label: `${wl} nm` };
  const z = slitFirstZero(a, wl * 1e-9);
  return {
    spec: { layers: [surf, row], axes: [`sin φ (±${f4(smax)})`, 'brightness √(J/J′)', 'wavelength 380–750 nm'] },
    readout: { label: `First zero for a ${wUm} µm slit at ${wl} nm`, value: z !== null ? z / DEG : NaN, text: z !== null ? `${f4(z / DEG)}°` : 'none (λ ≥ slit width)' },
    description: `Diffraction by a ${wUm} µm slit for every visible wavelength (rows); height is √J to show the weak side bands. Red light spreads wider than blue; a narrower slit spreads all of it.`,
  };
}
/** grating overview (at most 40 lines) against sin φ for every visible wavelength; the source's mean wavelength marked */
export function waveGrating(N: number, pUm: number, wUm: number, h: number, mean: number): S9Result {
  const d = pUm * 1e-6, a = Math.min(wUm, pUm) * 1e-6, M = Math.min(N, 40);
  const surf = surfaceOf(160, 24, (u, w) => { const sn = -0.999 + u * 1.998; return gratingIntensity(M, d, a, (380 + w * 370) * 1e-9, Math.asin(sn)); });
  const ang = orderAngle(h, mean * 1e-9, d);
  const layers: Layer[] = [surf];
  if (ang !== null) layers.push({ kind: 'point', at: [(Math.sin(ang) + 0.999) / 1.998, 1.02, lin(mean, 380, 750)], color: '#ffffff', label: `order ${h}` });
  return {
    spec: { layers, axes: ['sin φ (−1…1)', `intensity (${M} lines shown)`, 'wavelength 380–750 nm'] },
    readout: { label: `Angle of order ${h} at ${f4(mean)} nm (spacing ${pUm} µm)`, value: ang !== null ? ang / DEG : NaN, text: ang !== null ? `${f4(ang / DEG)}°` : 'order does not exist (hλ/d > 1)' },
    description: `Principal maxima of a grating with ${pUm} µm spacing for every visible wavelength (rows): each order fans out into a spectrum, wider at higher orders. A smaller spacing spreads the orders further.`,
  };
}
/** thin film: reflected fraction over wavelength × thickness; the tab's thickness marked */
export function waveFilm(t: number, phi: number, nAt: (nm: number) => number | null): S9Result {
  const R = (nm: number, tt: number) => { const n = nAt(nm); return n !== null ? filmReflectance(tt * 1e-9, n, nm * 1e-9, phi * DEG) : 0; };
  const surf = surfaceOf(74, 90, (u, w) => R(380 + u * 370, 10 + w * 2990), false, 1);
  const row: CurveLayer = { kind: 'curve', pts: VIS.map((nm) => [lin(nm, 380, 750), R(nm, t) + 0.01, lin(t, 10, 3000)] as V3), color: '#ffffff', label: `${t} nm` };
  const minima = filmMinimaDispersive(t * 1e-9, (l) => nAt(l * 1e9), phi * DEG, 380e-9, 750e-9);
  return {
    spec: { layers: [surf, row], axes: ['wavelength 380–750 nm', 'reflected / maximum', 'thickness 10–3000 nm'] },
    readout: { label: `Dark wavelengths for ${t} nm`, value: minima.length, text: minima.length ? minima.map((m) => `${f4(m.lambda * 1e9)} nm`).join(', ') : 'none in 380–750 nm' },
    description: `Light reflected by a thin film for every visible wavelength and thickness up to 3000 nm at ${phi}° incidence; the white line is your ${t} nm film. Thicker films have more, closer dark bands.`,
  };
}

// ------------------------------------------------------------------ polarisation
/** reflectance of s, p and unpolarised light against the angle of incidence, one row each; the tab's angle marked */
export function polFresnel(n1: number, n2: number, a: number): S9Result {
  const ps = span(0, 89.9, 180), F = ps.map((p) => fresnel(n1, n2, p * DEG));
  const rows: [keyof Pick<NonNullable<ReturnType<typeof fresnel>>, 'Rs' | 'Rp' | 'R'>, string, string][] = [['Rs', '#ff7a90', 's'], ['Rp', '#7df9ff', 'p'], ['R', '#f5c76b', 'unpolarised']];
  const layers: Layer[] = rows.map(([k, c, l], i) => ({ kind: 'curve', pts: ps.map((p, j) => [p / 90, F[j] ? F[j]![k] : 1, (i + 0.5) / 3] as V3), color: c, label: l }));
  const h = fresnel(n1, n2, a * DEG);
  rows.forEach(([k, c], i) => layers.push({ kind: 'point', at: [a / 90, h ? h[k] : 1, (i + 0.5) / 3], color: c }));
  const pb = brewsterAngle(n1, n2);
  layers.push({ kind: 'curve', pts: [[pb / 90 / DEG, 0, 0], [pb / 90 / DEG, 0, 1]], color: '#5cf2a6', label: 'polarizing angle' });
  return {
    spec: { layers, axes: ['angle of incidence 0–90°', 'reflectance', 's · p · unpolarised'] },
    readout: { label: `Reflectance at φ = ${a}°`, value: h ? h.Rp : 1, text: h ? `R_s = ${f4(h.Rs)}, R_p = ${f4(h.Rp)}` : 'total reflection (R = 1)' },
    description: `Fresnel reflectance from n = ${f4(n1)} into n = ${f4(n2)}: s (front), p (middle) and unpolarised (back). R_p falls to zero at the polarizing angle (green line). Dots mark φ = ${a}°.`,
  };
}
/** intensity after two reflections at the polarizing angle, drawn round a circle of the angle α between the planes */
export function polReflection(n: number, al: number): S9Result {
  const as = span(0, 360, 181), ring = (r: number, h: number): V3 => [0.5 + 0.38 * Math.cos(r * DEG), h, 0.5 + 0.38 * Math.sin(r * DEG)];
  const I = twoReflections(n, al * DEG);
  return {
    spec: { layers: [{ kind: 'curve', pts: as.map((x) => ring(x, twoReflections(n, x * DEG))), color: '#f5c76b', label: 'I(α)' }, { kind: 'curve', pts: as.map((x) => ring(x, 0)), color: '#5d6a8c' }, { kind: 'point', at: ring(al, I), color: '#ffffff', label: `α = ${al}°` }, { kind: 'curve', pts: [ring(al, 0), ring(al, I)], color: '#ffffff' }], axes: ['α round the circle', 'I / I(α = 0)', ''] },
    readout: { label: `Intensity after two reflections at α = ${al}°`, value: I, text: f4(I) },
    description: `Light reflected twice at the polarizing angle (n = ${f4(n)}); turning the second mirror's plane of incidence by α round the circle changes the intensity, which vanishes at 90° and 270°.`,
  };
}
/** index surfaces of a uniaxial crystal: a sphere for the ordinary wave and the extraordinary surface, radius n − 1 */
export function polCrystal(no: number, ne: number, g: number): S9Result {
  const nT = 37, nP = 48, max = Math.max(no, ne) - 1, r = (n: number) => (n - 1) / max;
  const ord: number[] = [], ext: number[] = [];
  for (let a = 0; a < nT; a++) for (let b = 0; b < nP; b++) { const th = (Math.PI * a) / (nT - 1); ord.push(r(no)); ext.push(r(extraordinaryIndex(no, ne, th))); }
  const ng = extraordinaryIndex(no, ne, g * DEG), rr = r(ng) * 1.3;
  const tip: V3 = [0.5 + (rr * Math.sin(g * DEG)) / 4 + 0.02, 0.5 + (rr * Math.cos(g * DEG)) / 1.5, 0.5];
  return {
    spec: { layers: [{ kind: 'radial', nT, nP, r: ord, color: '#7df9ff', opacity: 0.35 }, { kind: 'radial', nT, nP, r: ext, color: '#ff7a90', opacity: 0.8 }, { kind: 'curve', pts: [[0.5, 0.5 - 0.6, 0.5], [0.5, 0.5 + 0.6, 0.5]], color: '#f5c76b', label: 'optic axis' }, { kind: 'curve', pts: [[0.5, 0.5, 0.5], tip], color: '#ffffff' }, { kind: 'point', at: tip, color: '#ffffff', label: `g = ${g}°` }], axes: ['', 'radius = n − 1 (optic axis up)', ''] },
    readout: { label: `Extraordinary index at g = ${g}° to the optic axis`, value: ng, text: `n = ${f4(ng)} (n_o = ${f4(no)}, n_e = ${f4(ne)})` },
    description: `Index surfaces of the crystal, radius n − 1 so the difference shows: ordinary wave (cyan sphere, same in every direction) and extraordinary wave (pink), equal along the optic axis and most different across it. The white line is the wave normal at g = ${g}°.`,
  };
}

// ------------------------------------------------------------------ spectroscopy
/** Bohr levels as rings (height 1 − 1/n²) with the series lines into the lower level ni as vertical strokes */
export function specHydrogen(ni: number, lines: { nk: number; wl: number }[], col: (nm: number) => string): S9Result {
  const y = (n: number) => 1 - 1 / (n * n), ringR = (n: number) => 0.12 + 0.035 * n;
  const layers: Layer[] = [];
  for (let n = 1; n <= 9; n++) layers.push({ kind: 'curve', pts: span(0, 2 * Math.PI, 49).map((a) => [0.5 + (ringR(n) * Math.cos(a)) * 0.75, y(n), 0.5 + ringR(n) * Math.sin(a)] as V3), color: n === ni ? '#f5c76b' : '#5d6a8c', label: n <= 4 || n === ni ? `n = ${n}` : undefined });
  lines.forEach((l, i) => { const a = (i / lines.length) * 1.6 * Math.PI, x = 0.5 + Math.cos(a) * 0.3 * 0.75, z = 0.5 + Math.sin(a) * 0.3; layers.push({ kind: 'curve', pts: [[x, y(l.nk), z], [x, y(ni), z]], color: l.wl >= 380 && l.wl <= 750 ? col(l.wl) : '#c9d3f5', label: i < 3 ? `${f4(l.wl)} nm` : undefined }); });
  const first = lines[0];
  return {
    spec: { layers, axes: ['', 'energy, 1 − 1/n² of the ionisation energy', ''] },
    readout: { label: `First line of the series into n = ${ni}`, value: first?.wl ?? NaN, text: first ? `${first.nk} → ${ni}: ${f4(first.wl)} nm` : 'unknown (nuclear mass missing)' },
    description: `Energy levels of the one-electron atom as rings at height 1 − 1/n²; strokes are the transitions n_k → ${ni} (visible ones in their colour). Lower final levels give shorter wavelengths.`,
  };
}
/** Doppler (Gaussian) profile of one line over wavelength offset × temperature (10 K to 100 000 K, log); the tab's T marked */
export function specWidths(lam: number, T: number, M: number): S9Result {
  const fwMax = dopplerFwhm(lam, 1e5, M), span4 = 2.5 * fwMax, Tof = (w: number) => 10 * 10 ** (4 * w);
  const s = surfaceOf(90, 40, (u, w) => gaussian(lam + (u - 0.5) * 2 * span4, lam, dopplerFwhm(lam, Tof(w), M)), false, 1);
  const fw = dopplerFwhm(lam, T, M);
  const row: CurveLayer = { kind: 'curve', pts: span(0, 1, 160).map((u) => [u, gaussian(lam + (u - 0.5) * 2 * span4, lam, fw) + 0.01, logPos(T, 10, 1e5)] as V3), color: '#ffffff', label: `${T} K` };
  return {
    spec: { layers: [s, row], axes: [`wavelength ${f4(lam)} nm ± ${f4(span4 * 1e3)} pm`, 'relative intensity', 'temperature 10 K – 100 000 K (log)'] },
    readout: { label: `Doppler FWHM at ${T} K`, value: fw * 1e3, text: `${f4(fw * 1e3)} pm` },
    description: `The Doppler-broadened profile of the ${f4(lam)} nm line (atomic mass ${f4(M)} u) for temperatures from 10 K to 100 000 K; the width grows as √T. The white line is ${T} K.`,
  };
}
/** vibration–rotation levels: one ladder of rotational levels J = 0…11 per vibrational level v = 0…5 */
export function specMolecule(c: DiatomicConstants, v: number): S9Result {
  const Gmax = vibrationalTerm(c, 5) + rotationalTerm(c, 5, 11);
  const layers: Layer[] = Array.from({ length: 6 }, (_, k) => ({ kind: 'curve', pts: span(0, 11, 12).map((J) => [J / 11, (vibrationalTerm(c, k) + rotationalTerm(c, k, J)) / Gmax, (k + 0.5) / 6] as V3), color: k === v ? '#f5c76b' : '#7df9ff', label: `v = ${k}` }));
  for (let J = 0; J <= 11; J++) layers.push({ kind: 'point', at: [J / 11, (vibrationalTerm(c, v) + rotationalTerm(c, v, J)) / Gmax, (v + 0.5) / 6], color: '#f5c76b', r: 0.035 });
  const B = rotationalConstant(c, v);
  return {
    spec: { layers, axes: ['rotational quantum number J = 0…11', 'term value G(v) + F_v(J)', 'vibrational level v = 0…5'] },
    readout: { label: `Rotational constant B_${v}`, value: B, text: `${formatSig(B, 6)} cm⁻¹` },
    description: `Term values of the molecule: each row is one vibrational level with its rotational ladder (to scale); level v = ${v} is gold. Higher v sits higher and has a slightly smaller B.`,
  };
}

// ------------------------------------------------------------------ geometric optics
/** the plane of incidence standing on the boundary: incident, reflected and refracted rays (or total reflection) */
export function opticsRefraction(n1: number, n2: number, a: number): S9Result {
  const R = 0.75, P = (ang: number, up: boolean): V3 => [0.5 + (R * Math.sin(ang)) / 4, 0.5 + ((up ? 1 : -1) * R * Math.cos(ang)) / 1.5, 0.5];
  const b = refractAngle(n1, n2, a * DEG), O: V3 = [0.5, 0.5, 0.5];
  const plane = surfaceOf(2, 2, () => 0.5, false, 1);
  const inc: V3 = [0.5 - (R * Math.sin(a * DEG)) / 4, 0.5 + (R * Math.cos(a * DEG)) / 1.5, 0.5];
  const layers: Layer[] = [plane, { kind: 'curve', pts: [inc, O], color: '#ffffff', label: 'incident' }, { kind: 'curve', pts: [O, P(a * DEG, true)], color: '#f5c76b', label: 'reflected' }, { kind: 'curve', pts: [[0.5, 0.15, 0.5], [0.5, 0.85, 0.5]], color: '#5d6a8c' }];
  if (b !== null) layers.push({ kind: 'curve', pts: [O, P(b, false)], color: '#7df9ff', label: 'refracted' });
  return {
    spec: { layers, axes: ['', `n = ${f4(n1)} above, ${f4(n2)} below`, ''] },
    readout: { label: `Angle of refraction for φ = ${a}°`, value: b !== null ? b / DEG : NaN, text: b !== null ? `${f4(b / DEG)}°` : 'none: total reflection' },
    description: `A ray in a medium of index ${f4(n1)} meets one of index ${f4(n2)} at ${a}°; the plane of incidence stands on the boundary. Snell's law gives the refracted ray${b === null ? ', which here does not exist: the light is totally reflected' : ''}.`,
  };
}
/** exact rays through a spherical lens, parallel bundle, traced in one plane and turned about the axis into a 3D fan */
export function opticsLens(L: Lens): S9Result {
  const D = L.diameter, x0 = -D, f = tracedFocus(L, D * 0.005), m = tracedFocus(L, D * 0.45);
  const far = Math.max(60, Math.min(2000, 1.4 * Math.abs(f.backFocus ?? f.efl ?? 100)));
  const X = (x: number) => lin(x, x0, far), rad = (h: number) => (h / (D / 2)) * 0.55;
  const layers: Layer[] = [];
  for (let k = 0; k < 6; k++) {
    const phi = (k * Math.PI) / 6;
    for (let i = 1; i <= 4; i++) for (const sgn of [1, -1]) {
      const h = sgn * (i / 4) * D * 0.45, t = traceLens({ p: [x0, h], u: [1, 0] }, L);
      if (!t.out) continue;
      const end: [number, number] = [far, t.out.p[1] + (t.out.u[1] * (far - t.out.p[0])) / Math.max(1e-9, t.out.u[0])];
      const pts = [...t.path, end].map(([x, y]) => [X(x), 0.5 + (rad(y) * Math.cos(phi)) / 1.5, 0.5 + (rad(y) * Math.sin(phi)) / 3] as V3);
      layers.push({ kind: 'curve', pts, color: i === 4 ? '#ff7a90' : '#f5c76b', width: 1.2 });
    }
  }
  layers.push({ kind: 'curve', pts: [[X(x0), 0.5, 0.5], [1, 0.5, 0.5]], color: '#5d6a8c', label: 'axis' });
  if (f.backFocus !== null) layers.push({ kind: 'point', at: [X(L.thickness + f.backFocus), 0.5, 0.5], color: '#7df9ff', label: 'paraxial focus' });
  return {
    spec: { layers, axes: ['optical axis (mm)', '', ''] },
    readout: { label: `Back focus: near-axis ray / edge ray (D = ${D} mm)`, value: f.backFocus ?? NaN, text: `${f.backFocus !== null ? f4(f.backFocus) : 'none'} / ${m.backFocus !== null ? f4(m.backFocus) : 'none'} mm` },
    description: `A parallel bundle traced exactly through the lens surfaces in one plane, then turned about the axis (the lens is round, so every plane is the same). Edge rays (pink) cross the axis closer to the lens than near-axis rays: spherical aberration, which grows with the aperture.`,
  };
}
/** concave spherical mirror: parallel rays reflected exactly, as a 3D fan about the axis */
export function opticsMirror(Rr: number, D: number): S9Result {
  const r = -Rr, x0 = -1.3 * Rr, x1 = 0.15 * Rr, X = (x: number) => lin(x, x0, x1), rad = (h: number) => (h / (D / 2)) * 0.55;
  const layers: Layer[] = [];
  for (let k = 0; k < 6; k++) {
    const phi = (k * Math.PI) / 6;
    for (let i = 1; i <= 4; i++) for (const sgn of [1, -1]) {
      const h = sgn * (i / 4) * (D / 2) * 0.999, ry = traceMirror(r, h, D / 2);
      if (!ry) continue;
      const endY = ry.hit[1] + ((x0 - ry.hit[0]) * ry.u[1]) / ry.u[0];
      const pts = ([[x0, h], ry.hit, [x0, endY]] as [number, number][]).map(([x, y]) => [X(x), 0.5 + (rad(y) * Math.cos(phi)) / 1.5, 0.5 + (rad(y) * Math.sin(phi)) / 3] as V3);
      layers.push({ kind: 'curve', pts, color: i === 4 ? '#ff7a90' : '#f5c76b', width: 1.2 });
    }
  }
  const fm = mirrorFocal(r), marg = traceMirror(r, (D / 2) * 0.999, D / 2);
  layers.push({ kind: 'point', at: [X(fm), 0.5, 0.5], color: '#7df9ff', label: 'F = R/2' });
  return {
    spec: { layers, axes: ['optical axis (mm)', '', ''] },
    readout: { label: `Focal length R/2 and edge-ray axis crossing (R = ${Rr} mm)`, value: Math.abs(fm), text: `${f4(Math.abs(fm))} mm / ${marg?.crossing != null ? f4(Math.abs(marg.crossing)) : 'none'} mm` },
    description: `Parallel rays reflected exactly by a concave spherical mirror of radius ${Rr} mm and aperture ${D} mm, as a fan about the axis. Near-axis rays meet at R/2 (cyan); edge rays (pink) cross nearer the mirror.`,
  };
}
/** prism dispersion: the exact path of each wavelength, one depth row per wavelength */
export function opticsPrism(A: number, a: number, wls: number[], nAt: (nm: number) => number | null, col: (nm: number) => string): S9Result {
  const depth = 1.4, paths = wls.map((w) => { const n = nAt(w); return n !== null ? { w, n, t: tracePrism(n, A * DEG, a * DEG, depth) } : null; }).filter(Boolean) as { w: number; n: number; t: ReturnType<typeof tracePrism> }[];
  const xs = paths.flatMap((p) => p.t.path.map((q) => q[0])), ys = paths.flatMap((p) => p.t.path.map((q) => q[1]));
  const half = (A * DEG) / 2, tri: [number, number][] = [[0, 0], [-depth * Math.tan(half), -depth], [depth * Math.tan(half), -depth], [0, 0]];
  const allX = [...xs, ...tri.map((q) => q[0])], allY = [...ys, ...tri.map((q) => q[1])];
  const X = (x: number) => lin(x, Math.min(...allX), Math.max(...allX)), Y = (y: number) => lin(y, Math.min(...allY), Math.max(...allY));
  const layers: Layer[] = paths.map((p, i) => ({ kind: 'curve', pts: p.t.path.map(([x, y]) => [X(x), Y(y), (i + 0.5) / paths.length] as V3), color: col(p.w), label: i === 0 || i === paths.length - 1 ? `${p.w} nm` : undefined }));
  for (const z of [0, 1]) layers.push({ kind: 'curve', pts: tri.map(([x, y]) => [X(x), Y(y), z] as V3), color: '#7df9ff' });
  const d0 = paths[0]?.t.deviation ?? null, d1 = paths[paths.length - 1]?.t.deviation ?? null;
  return {
    spec: { layers, axes: ['', '', `wavelength ${wls[0]}–${wls[wls.length - 1]} nm`] },
    readout: { label: `Angular spread ε(${wls[0]} nm) − ε(${wls[wls.length - 1]} nm) at α = ${a}°`, value: d0 !== null && d1 !== null ? (d0 - d1) / DEG : NaN, text: d0 !== null && d1 !== null ? `${f4((d0 - d1) / DEG)}°` : 'a ray does not leave the prism' },
    description: `Exact paths of seven wavelengths through a ${A}° prism at ${a}° incidence, one row each: shorter wavelengths see a larger index and are bent more.`,
  };
}

// ------------------------------------------------------------------ acoustics
/** sound level (incoherent sum of point sources, inverse square) over the 20 m × 20 m floor; sources and listener marked */
export function acousticsLevel(srcs: [number, number, number][], lx: number, ly: number, ROOM = 20): S9Result {
  const L = (x: number, y: number) => levelDb(srcs.reduce((s, [sx, sy, P]) => s + intensityAt(P, Math.max(0.05, Math.hypot(x - sx, y - sy))), 0));
  const vals: number[] = []; for (let j = 0; j < 50; j++) for (let i = 0; i < 50; i++) vals.push(L(((i + 0.5) / 50) * ROOM, ROOM - ((j + 0.5) / 50) * ROOM));
  const lo = Math.min(...vals), hi = Math.max(...vals), h = (b: number) => lin(b, lo, hi);
  const s = { kind: 'surface' as const, nx: 50, nz: 50, v: vals.map(h) };
  const at = (x: number, y: number): [number, number] => [x / ROOM, 1 - y / ROOM];
  const here = L(lx, ly);
  const layers: Layer[] = [s, ...srcs.map(([x, y], i) => ({ kind: 'point' as const, at: [at(x, y)[0], h(L(x, y)) + 0.05, at(x, y)[1]] as V3, color: '#ff7a90', label: `source ${i + 1}` })), { kind: 'point', at: [at(lx, ly)[0], h(here) + 0.05, at(lx, ly)[1]], color: '#7df9ff', label: 'listener' }];
  return {
    spec: { layers, axes: ['x 0–20 m', `sound level ${f4(lo)}–${f4(hi)} dB`, 'y 20–0 m'] },
    readout: { label: `Sound level at the listener (${lx.toFixed(1)}, ${ly.toFixed(1)} m)`, value: here, text: `${f4(here)} dB` },
    description: `Sound level from ${srcs.length} point source${srcs.length > 1 ? 's' : ''} on the floor (intensities add, each falling as 1/r²); peaks sit on the sources. The cyan dot is the listener.`,
  };
}
/** two media as blocks of height ∝ log₁₀ Z, with the incident, reflected and transmitted intensity as bars */
export function acousticsBoundary(m1: { name: string; Z: number }, m2: { name: string; Z: number }): S9Result {
  const R = reflectedFraction(m1.Z, m2.Z), zl = (Z: number) => lin(Math.log10(Z), 1, 8);
  return {
    spec: { layers: [{ kind: 'bars', bars: [
      { at: [0.2, 0.3], h: zl(m1.Z), color: '#7df9ff', size: 0.06, label: `${m1.name}: Z = ${f4(m1.Z)}` },
      { at: [0.8, 0.3], h: zl(m2.Z), color: '#f5c76b', size: 0.06, label: `${m2.name}: Z = ${f4(m2.Z)}` },
      { at: [0.35, 0.75], h: 0.8, color: '#ffffff', size: 0.03, label: 'incident 1' },
      { at: [0.5, 0.75], h: 0.8 * R, color: '#ff7a90', size: 0.03, label: `reflected ${f4(R)}` },
      { at: [0.65, 0.75], h: 0.8 * (1 - R), color: '#9dff8a', size: 0.03, label: `transmitted ${f4(1 - R)}` },
    ] }], axes: ['first medium → second medium', 'log₁₀ Z (back) · intensity fraction (front)', ''] },
    readout: { label: 'Reflected fraction of the intensity', value: R, text: f4(R) },
    description: `Acoustic impedances Z = ρv of the two media (back blocks, log scale) and how the sound intensity divides at normal incidence (front bars): the bigger the mismatch, the more is reflected.`,
  };
}
/** wavefronts of a moving source stacked by how long ago each was emitted: below M = 1 nested rings, above it a cone */
export function acousticsMoving(M: number, f: number, v: number): S9Result {
  const n = 9, R = n, xmin = -Math.max(M, 1) * n - R, xmax = R * 0.6 + 1;
  const X = (x: number) => lin(x, xmin, xmax), Z = (z: number) => 0.5 + z / (2 * (R + 1));
  const layers: Layer[] = [];
  for (let k = 1; k <= n; k++) { const cx = -M * k, r = k; layers.push({ kind: 'curve', pts: span(0, 2 * Math.PI, 49).map((a) => [X(cx + r * Math.cos(a)), k / n, Z(r * Math.sin(a))] as V3), color: k === n ? '#f5c76b' : '#7df9ff', width: 1.2 }); }
  layers.push({ kind: 'curve', pts: span(0, n, 10).map((k) => [X(-M * k), k / n, 0.5] as V3), color: '#ff7a90', label: 'source path' });
  layers.push({ kind: 'point', at: [X(0), 0, 0.5], color: '#ff7a90', label: 'source now' });
  const ahead = dopplerShift(f, v, M * v, 0), cone = coneAngle(M);
  return {
    spec: { layers, axes: ['position along the path (units of v·Δt)', 'how long ago the front left the source', ''] },
    readout: { label: M > 1 ? 'Mach-cone half-angle' : 'Frequency heard straight ahead', value: M > 1 ? cone! / DEG : ahead ?? NaN, text: M > 1 ? `${f4(cone! / DEG)}° (sin μ = 1/M)` : ahead !== null ? `${f4(ahead)} Hz (emitted ${f} Hz)` : 'none' },
    description: `Each ring is a wavefront, drawn at the height of how long ago it was emitted; the source moves at M = ${M}. Below M = 1 the rings nest and crowd ahead (higher pitch); above M = 1 they overlap on a cone.`,
  };
}

// ------------------------------------------------------------------ audio (no sound is made here)
/** the partial sums of the Fourier series, one row per number of harmonics, front row the waveform itself */
export function audioSynth(c: Coeffs, n: number, ideal: (u: number) => number): S9Result {
  const ks = Array.from(new Set(span(1, n, Math.min(n, 10)).map(Math.round)));
  const us = span(0, 1, 160), y = (v: number) => lin(v, -1.4, 1.4);
  const layers: Layer[] = [{ kind: 'curve', pts: us.map((u) => [u, y(ideal(u)), 0.04] as V3), color: '#ffffff', label: 'waveform' }];
  ks.forEach((k, i) => layers.push({ kind: 'curve', pts: us.map((u) => [u, y(partialSum(c, k, u)), 0.14 + (0.86 * (i + 1)) / ks.length] as V3), color: k === n ? '#f5c76b' : '#7df9ff', label: k === n || i === 0 ? `${k} harmonic${k > 1 ? 's' : ''}` : undefined }));
  const over = Math.max(...us.map((u) => partialSum(c, n, u))) - Math.max(...us.map(ideal));
  return {
    spec: { layers, axes: ['time t/T (one period)', 'amplitude', 'number of harmonics →'] },
    readout: { label: `Overshoot with ${n} harmonics`, value: over, text: f4(over) },
    description: `One period of the waveform (white, front) and its Fourier partial sums with more and more harmonics (rows going back); the gold row uses ${n}. Adding harmonics sharpens the edges, while the overshoot next to a jump does not go away.`,
  };
}
/** the signal, the apparent (alias) sinusoid and the shared samples, as two rows */
export function audioSampling(f: number, fs: number): S9Result {
  const alias = aliasFrequency(f, fs), dur = Math.max(4 / Math.max(alias, 1), 3 / f);
  const ts = span(0, dur, 600), x = (t: number) => t / dur, y = (v: number) => lin(v, -1.3, 1.3);
  const r = ((f % fs) + fs) % fs, sign = r > fs / 2 ? -1 : 1;
  const layers: Layer[] = [{ kind: 'curve', pts: ts.map((t) => [x(t), y(Math.sin(2 * Math.PI * f * t)), 0.3] as V3), color: '#7df9ff', label: `${f4(f)} Hz` }, { kind: 'curve', pts: ts.map((t) => [x(t), y(sign * Math.sin(2 * Math.PI * alias * t)), 0.7] as V3), color: '#ff7a90', label: `apparent ${f4(alias)} Hz` }];
  const nS = Math.min(120, Math.floor(dur * fs));
  for (let k = 0; k <= nS; k++) { const t = k / fs, v = Math.sin(2 * Math.PI * f * t); layers.push({ kind: 'curve', pts: [[x(t), y(v), 0.3], [x(t), y(v), 0.7]], color: '#f5c76b', width: 1 }); }
  return {
    spec: { layers, axes: ['time', 'amplitude', 'signal (front) · apparent (back)'] },
    readout: { label: `Apparent frequency at ${f4(fs)} samples/s`, value: alias, text: `${f4(alias)} Hz (Nyquist ${f4(fs / 2)} Hz)` },
    description: `The signal (front) and the lowest-frequency sinusoid through the same samples (back). Gold rungs join each sample on both: the samples cannot tell the two apart. Above the Nyquist frequency the apparent frequency folds down.`,
  };
}
/** a spectrogram (time × frequency up to 4 kHz) as a surface, heights in dB above −90 */
export function audioSpectrogram(sg: { t: number[]; f: Float64Array; db: Float32Array[] }, fs: number, label: string): S9Result {
  const cols = sg.db.length, kMax = Math.min(sg.f.length - 1, Math.round((4000 / (fs / 2)) * (sg.f.length - 1)));
  const nx = Math.min(80, cols), nz = Math.min(64, kMax);
  const v: number[] = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const c = Math.floor((i / nx) * cols), k = Math.floor((j / nz) * kMax); v.push(clamp01((sg.db[c][k] + 90) / 90)); }
  const last = sg.db[cols - 1]; let kp = 1; for (let k = 1; k < kMax; k++) if (last[k] > last[kp]) kp = k;
  return {
    spec: { layers: [{ kind: 'surface', nx, nz, v }], axes: ['time 0–2 s', 'level (dB above −90)', 'frequency 0–4 kHz'] },
    readout: { label: `Strongest frequency in the last frame (${label})`, value: sg.f[kp], text: `${f4(sg.f[kp])} Hz` },
    description: `Spectrogram of the ${label} as a landscape: time runs left to right, frequency front to back, height is the level of each Hanning-windowed frame. Nothing is played.`,
  };
}

// ------------------------------------------------------------------ room acoustics
/** pressure pattern of one room mode on a horizontal slice at height z, with the room's floor outline */
export function roomMode(d: RoomDims, m: Mode, z: number): S9Result {
  const nz = Math.max(8, Math.round((48 * d.W) / d.L));
  const s = surfaceOf(48, nz, (u, w) => modeShape(d, m, u * d.L, (1 - w) * d.W, z), true, 1);
  return {
    spec: { layers: [s], axes: [`length ${d.L} m`, 'pressure (signed)', `width ${d.W} m`] },
    readout: { label: `Mode (${m.p}, ${m.q}, ${m.r})`, value: m.f, text: `${f4(m.f)} Hz, ${m.kind}` },
    description: `Standing-wave pressure of mode (${m.p}, ${m.q}, ${m.r}) on a slice ${z} m above the floor: crests up (red), troughs down (blue), nodal lines at the middle height.`,
  };
}
/** absorbing power of each surface as a bar, and the Sabine decay as a curve behind */
export function roomReverb(surfaces: { label: string; area: number; coefficient: number }[], V: number): S9Result {
  const a = absorbingPower(surfaces), t = sabineTime(V, a), max = Math.max(...surfaces.map((s) => s.area * s.coefficient), 1e-9);
  const tmax = Math.min(3 * t, 30), ts = span(0, tmax, 80);
  return {
    spec: { layers: [
      { kind: 'bars', bars: surfaces.map((s, i) => ({ at: [(i + 0.5) / surfaces.length, 0.25] as [number, number], h: (s.area * s.coefficient) / max * 0.8, color: S9_COLOURS[i % S9_COLOURS.length], label: s.label.split(':')[0] })) },
      { kind: 'curve', pts: ts.map((x) => [x / tmax, lin(-60 * (x / t), -80, 0), 0.85] as V3), color: '#ffffff', label: '−60 dB' },
    ], axes: ['surfaces (front) · time (back)', 'absorbing power (front) · level (back)', ''] },
    readout: { label: 'Reverberation time t = 0.164 V/a', value: t, text: Number.isFinite(t) ? `${f4(t)} s` : 'no absorption: endless' },
    description: `Each surface's absorbing power (area × Sabine's coefficient) as a bar in front; behind, the level falling 60 dB in the reverberation time. More absorbers make the decay steeper.`,
  };
}
/** the 2-D wave simulation of the tab, run for a chosen number of steps from the same clap, as a signed surface */
export function roomFdtd(d: RoomDims, c: number, steps: number): S9Result {
  const s = createFdtd(d.L, d.W, 64, c, 0.5);
  addPulse(s, d.L * 0.23, d.W * 0.31, Math.min(d.L, d.W) / 25);
  for (let k = 0; k < steps; k++) stepFdtd(s);
  let m = 1e-12; for (const v of s.p) m = Math.max(m, Math.abs(v));
  const nz = Math.min(64, s.ny);
  const surf = surfaceOf(64, nz, (u, w) => s.p[Math.min(s.ny - 1, Math.floor(w * (s.ny - 1) + 0.5)) * s.nx + Math.min(s.nx - 1, Math.floor(u * (s.nx - 1) + 0.5))] / m, true, 1);
  const probe = sampleAt(s, d.L * 0.87, d.W * 0.83) / m;
  return {
    spec: { layers: [surf, { kind: 'point', at: [0.87, 0.5 + probe / 2 + 0.04, 0.83], color: '#5cf2a6', label: 'probe' }], axes: [`length ${d.L} m`, 'pressure (scaled to its largest value)', `width ${d.W} m`] },
    readout: { label: `Probe pressure after ${steps} steps (${f4(s.t * 1000)} ms)`, value: probe, text: `${f4(probe)} of the largest value on the floor` },
    description: `The finite-difference pressure field of a clap after ${steps} time steps (${f4(s.t * 1000)} ms): the ring spreads, reflects from the rigid walls and interferes. Raise the steps to move forward in time; nothing runs by itself.`,
  };
}

// ------------------------------------------------------------------ modulation
/** spectral lines (carrier and sidebands) for a range of modulation indices, one row each; the tab's index in gold */
export function modAnalog(kind: 'am' | 'fm', fc: number, fm: number, m: number, dev: number): S9Result {
  const rows = 12, layers: Layer[] = [], span0 = kind === 'am' ? Math.max(4 * fm, 1500) : Math.max(1.6 * (dev + 3 * fm), 2000), X = (f: number) => lin(f, fc - span0, fc + span0);
  const idx = kind === 'am' ? m : dev / fm, top = kind === 'am' ? 1.5 : Math.max(5, (dev / fm) * 1.5);
  const lineSet = (x: number) => (kind === 'am' ? [{ f: fc, a: 1 }, { f: fc - fm, a: x / 2 }, { f: fc + fm, a: x / 2 }] : fmLines(x, 30).map((l) => ({ f: fc + l.n * fm, a: Math.abs(l.amp) })));
  const bars: BarsLayer['bars'] = [];
  for (let r = 0; r <= rows; r++) { const x = (top * r) / rows; for (const l of lineSet(x)) if (l.a > 1e-3) bars.push({ at: [X(l.f), r / rows], h: l.a * 0.8, color: '#5f7cc0', size: 0.012 }); }
  for (const l of lineSet(idx)) if (l.a > 1e-3) bars.push({ at: [X(l.f), idx / top], h: l.a * 0.8, color: '#f5c76b', size: 0.016 });
  layers.push({ kind: 'bars', bars });
  const bw = kind === 'fm' ? fmBandwidth(idx, fm) : null;
  return {
    spec: { layers, axes: [`frequency ${f4((fc - span0) / 1000)}–${f4((fc + span0) / 1000)} kHz`, 'line amplitude', kind === 'am' ? 'modulation index m →' : 'β = Δf/f_m →'] },
    readout: kind === 'am' ? { label: `Power in the sidebands at m = ${m}`, value: (m * m / 2) / (1 + m * m / 2), text: `${f4(100 * (m * m / 2) / (1 + m * m / 2))} % of the total` } : { label: `99 % bandwidth at β = ${f4(idx)}`, value: bw!.bandwidth, text: `${f4(bw!.bandwidth / 1000)} kHz (${bw!.K} line pairs)` },
    description: kind === 'am' ? `AM spectra for indices 0 to 1.5 (rows): the carrier stays, two sidebands grow as m/2. Gold: m = ${m}.` : `FM spectra for β from 0 to ${f4(top)} (rows): line amplitudes |J_n(β)| spread out as β grows and the carrier can vanish. Gold: β = ${f4(idx)}.`,
  };
}
/** theoretical bit-error rate against E_b/N₀ for BPSK and FSK (log scale), the tab's E_b/N₀ marked */
export function modDigital(sch: Scheme, eb: number): S9Result {
  const es = span(-4, 14, 90), y = (p: number) => logPos(p, 1e-9, 0.5);
  const th = theoreticalBer(sch, eb);
  return {
    spec: { layers: [
      { kind: 'curve', pts: es.map((e) => [lin(e, -4, 14), y(theoreticalBer('bpsk', e)), 0.3] as V3), color: sch === 'bpsk' ? '#f5c76b' : '#7df9ff', label: 'BPSK' },
      { kind: 'curve', pts: es.map((e) => [lin(e, -4, 14), y(theoreticalBer('fsk', e)), 0.7] as V3), color: sch === 'fsk' ? '#f5c76b' : '#b18cff', label: 'FSK' },
      { kind: 'point', at: [lin(eb, -4, 14), y(th), sch === 'bpsk' ? 0.3 : 0.7], color: '#ffffff', label: `${eb} dB` },
    ], axes: ['E_b/N₀ −4…14 dB', 'bit-error rate (log, 10⁻⁹…0.5)', 'BPSK · FSK'] },
    readout: { label: `Theoretical bit-error rate, ${sch.toUpperCase()} at ${eb} dB`, value: th, text: formatSig(th, 3) },
    description: `Closed-form error probability of coherent BPSK (front) and FSK (back) against the energy per bit over the noise density; FSK needs 3 dB more for the same rate (its error probability is Q(√(E_b/N₀)) against Q(√(2E_b/N₀))).`,
  };
}
/** Shannon capacity over bandwidth × SNR (log of C as height), the tab's channel marked */
export function modCapacity(W: number, snrDb: number): S9Result {
  const Cof = (u: number, w: number) => capacity(10 ** (2 + u * 7), 10 ** ((-10 + w * 70) / 10));
  const s = surfaceOf(40, 36, (u, w) => logPos(Cof(u, w), 1, 1e11), false, 1);
  const C = capacity(W, 10 ** (snrDb / 10));
  return {
    spec: { layers: [s, { kind: 'point', at: [logPos(W, 100, 1e9), logPos(C, 1, 1e11) + 0.03, lin(snrDb, -10, 60)], color: '#ffffff', label: 'your channel' }], axes: ['bandwidth W 100 Hz – 1 GHz (log)', 'capacity C (log, 1 bit/s – 100 Gbit/s)', 'SNR −10…60 dB'] },
    readout: { label: `Capacity W log₂(1 + SNR) at ${f4(W)} Hz, ${snrDb} dB`, value: C, text: `${f4(C)} bit/s` },
    description: `Shannon's capacity for every bandwidth and signal-to-noise ratio: more bandwidth raises it in proportion, more SNR only logarithmically. The white dot is ${f4(W)} Hz at ${snrDb} dB.`,
  };
}

// ------------------------------------------------------------------ antennas
/** instantaneous H of the Hertzian dipole at t = 0 over ±w λ, multiplied by r so the far-zone ripples keep their height */
export function antennaField(f: number, m: number, w: number): S9Result {
  const lam = wavelength(f), half = w * lam, d = { IdL: m, f };
  const s = surfaceOf(72, 72, (u, v) => { const x = (u - 0.5) * 2 * half, y = (0.5 - v) * 2 * half, r = Math.hypot(x, y); return r < lam * 0.04 ? 0 : hertzianInstant(d, x, y, 0).Hz * r; }, true);
  return {
    spec: { layers: [s, { kind: 'curve', pts: [[0.5, 0.5, 0.47], [0.5, 0.5, 0.53]], color: '#ffffff', label: 'dipole (axis up the page)' }], axes: [`x ±${f4(w)} λ`, 'H_z × r at t = 0 (signed)', `y ±${f4(w)} λ`] },
    readout: { label: `Wavelength at ${f4(f / 1e6)} MHz and the half-width shown`, value: lam, text: `λ = ${f4(lam)} m; ±${f4(half)} m` },
    description: `A snapshot (t = 0) of the dipole's magnetic field over ±${w} wavelengths, multiplied by the distance r so that the outgoing ripples keep their height. No radiation along the axis (top and bottom); strongest broadside. Widen the view to see more wavefronts.`,
  };
}
const radialOf = (U: Pattern, nT = 37, nP = 48) => {
  const v: number[] = []; let max = 0;
  for (let a = 0; a < nT; a++) for (let b = 0; b < nP; b++) { const x = U((Math.PI * a) / (nT - 1), (2 * Math.PI * b) / nP); v.push(x); if (x > max) max = x; }
  return { kind: 'radial' as const, nT, nP, r: v.map((x) => Math.sqrt(x / (max || 1))), color: '#7df9ff' };
};
/** the far-field power pattern as a closed surface (radius ∝ √U, as the tab's 3D view), dipole axis up */
export function antennaPattern(dip: Dipole, DmaxDbi: number): S9Result {
  return {
    spec: { layers: [radialOf(dipolePattern(dip)), { kind: 'curve', pts: [[0.5, 0.3, 0.5], [0.5, 0.7, 0.5]], color: '#ffffff', label: 'dipole axis' }], axes: ['', 'radius ∝ √U (field strength)', ''] },
    readout: { label: dip.kind === 'hwd' ? 'Directivity of the half-wave dipole' : `Directivity of a ${dip.lengthL} λ short dipole`, value: DmaxDbi, text: `${f4(DmaxDbi)} dBi` },
    description: `Far-field radiation pattern of the ${dip.kind === 'hwd' ? 'half-wave dipole' : 'electrically short dipole'}: a doughnut round the axis, with nothing radiated along it. The half-wave dipole's doughnut is a little flatter (more directive).`,
  };
}
/** array pattern (element pattern × array factor), array axis along x, as a closed surface */
export function antennaArray(spec: ArraySpec, DmaxDbi: number): S9Result {
  const lobes = arrayMainLobes(spec).filter((p) => p <= Math.PI + 1e-9);
  return {
    spec: { layers: [radialOf(arrayPattern(spec), 37, 72), { kind: 'curve', pts: [[0.2, 0.5, 0.5], [0.8, 0.5, 0.5]], color: '#f5c76b', label: `array axis (${spec.N} elements)` }], axes: ['', 'radius ∝ √U', ''] },
    readout: { label: `Directivity of ${spec.N} elements, d = ${spec.d} λ`, value: DmaxDbi, text: `${f4(DmaxDbi)} dBi; ${lobes.length} main lobe${lobes.length === 1 ? '' : 's'} in the horizontal plane` },
    description: `Pattern of ${spec.N} identical elements spaced ${spec.d} λ along the array axis (gold), with ${f4(spec.alpha / DEG)}° progressive phase. More elements narrow the beam; spacing above λ adds grating lobes.`,
  };
}
/** received power against range for the tab's frequency and a decade either side (Friis, free space) */
export function antennaLink(f: number, R: number, PT: number, GT: number, GR: number): S9Result {
  const rs = logSpan(R / 100, R * 100, 120), P = (r: number, ff: number) => PT + GT + GR - dB(freeSpacePathLoss(r, wavelength(ff)));
  const fs = [f / 10, f, f * 10], all = fs.flatMap((ff) => [P(R / 100, ff), P(R * 100, ff)]), lo = Math.min(...all), hi = Math.max(...all);
  const layers: Layer[] = fs.map((ff, i) => ({ kind: 'curve', pts: rs.map((r) => [logPos(r, R / 100, R * 100), lin(P(r, ff), lo, hi), (i + 0.5) / 3] as V3), color: i === 1 ? '#f5c76b' : '#7df9ff', label: `${f4(ff / 1e6)} MHz` }));
  const here = P(R, f);
  layers.push({ kind: 'point', at: [0.5, lin(here, lo, hi), 0.5], color: '#ffffff', label: `R = ${f4(R)} m` });
  return {
    spec: { layers, axes: [`range ${f4(R / 100)}–${f4(R * 100)} m (log)`, `received power ${f4(lo)}…${f4(hi)} dBm`, 'f/10 · f · 10 f'] },
    readout: { label: `Received power at ${f4(R)} m`, value: here, text: `${f4(here)} dBm` },
    description: `Friis free-space link with fixed antenna gains: received power falls 20 dB per decade of range, and with these gains also 20 dB per decade of frequency (rows). The white dot is your link.`,
  };
}

// ------------------------------------------------------------------ RF atlas and GPS geometry
/** every allocation as a bar on the log frequency axis, one row per group; the selected one tall and gold */
export function rfAtlas(entries: { id: string; lo: number; hi: number; group: string; color: string }[], groups: string[], sel: string, R: number): S9Result {
  const X = (f: number) => logPos(f, 1e5, 3e11);
  const bars = entries.map((e) => ({ at: [X(Math.sqrt(e.lo * e.hi)), (groups.indexOf(e.group) + 0.5) / groups.length] as [number, number], h: e.id === sel ? 0.9 : 0.25, color: e.id === sel ? '#ffffff' : e.color, size: 0.012 }));
  const s = entries.find((e) => e.id === sel)!, fc = (s.lo + s.hi) / 2, lam = 299_792_458 / fc, L = dB(freeSpacePathLoss(R, lam));
  return {
    spec: { layers: [{ kind: 'bars', bars }], axes: ['frequency 100 kHz – 300 GHz (log)', '', groups.join(' · ')] },
    readout: { label: `Free-space loss at ${f4(R)} m for the selected allocation`, value: L, text: `${f4(L)} dB (λ = ${f4(lam)} m)` },
    description: `The bundled allocations and carriers on one logarithmic frequency axis, a row per group; the selected one stands tall. Higher frequency, shorter wavelength and more free-space loss over the same distance.`,
  };
}
/** Earth, the GPS orbit and the line of sight to a satellite at the chosen elevation (to scale) */
export function rfGps(elDeg: number, RE: number, altKm: number, fL1: number): S9Result {
  const Rorb = RE + altKm * 1e3, s = 1.3 / Rorb, rho = slantRange(RE, altKm * 1e3, elDeg * DEG);
  const toU = (x: number, y: number): V3 => [0.5 + (x * s) / 4, 0.5 + (y * s) / 1.5, 0.5];
  const obs: [number, number] = [0, RE], sat: [number, number] = [rho * Math.cos(elDeg * DEG), RE + rho * Math.sin(elDeg * DEG)];
  const nT = 25, nP = 36, earth = { kind: 'radial' as const, nT, nP, r: new Array(nT * nP).fill(RE / Rorb), color: '#3a6fd8' };
  const L = dB(freeSpacePathLoss(rho, 299_792_458 / fL1));
  return {
    spec: { layers: [earth, { kind: 'curve', pts: span(0, 2 * Math.PI, 97).map((a) => toU(Rorb * Math.cos(a), Rorb * Math.sin(a))), color: '#5d6a8c', label: 'GPS orbit (~20 200 km up)' }, { kind: 'curve', pts: [toU(...obs), toU(...sat)], color: '#f5c76b', label: `${f4(rho / 1e3)} km` }, { kind: 'point', at: toU(...obs), color: '#9dff8a', label: 'receiver' }, { kind: 'point', at: toU(...sat), color: '#ffffff', label: 'satellite' }], axes: ['', 'to scale', ''] },
    readout: { label: `Slant range and L1 space loss at ${elDeg}° elevation`, value: rho / 1e3, text: `${f4(rho / 1e3)} km, ${f4(L)} dB` },
    description: `Earth and the GPS orbit to scale; the gold line is the path from a receiver to a satellite ${elDeg}° above its horizon. A low satellite is farther away, so its signal loses more.`,
  };
}

// ------------------------------------------------------------------ comms room
/** the received-power map at receiver height as a relief on the floor, the traced rays and both antennas, inside the room */
export function roomRadio(L: number, W: number, H: number, cov: { coherent: Float32Array; nx: number; ny: number } | null, range: [number, number], rays: { points: [number, number, number][]; order: number }[], tx: number[], rx: number[], pdbm: number): S9Result {
  const P = (p: number[]): V3 => [p[0] / L, p[2] / H, 1 - p[1] / W];
  const layers: Layer[] = [];
  if (cov) {
    const nx = Math.min(60, cov.nx), nz = Math.min(50, cov.ny), v: number[] = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = Math.floor((i / nx) * cov.nx), b = cov.ny - 1 - Math.floor((j / nz) * cov.ny), x = cov.coherent[b * cov.nx + a]; v.push(Number.isFinite(x) ? 0.25 * lin(x, range[0], range[1]) : 0); }
    layers.push({ kind: 'surface', nx, nz, v });
  }
  rays.slice(0, 60).forEach((r) => layers.push({ kind: 'curve', pts: r.points.map(P), color: r.order === 0 ? '#ffffff' : S9_COLOURS[r.order % S9_COLOURS.length], width: r.order === 0 ? 2 : 1 }));
  const box: [number, number, number][] = [[0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0], [0, 0, 0], [0, 0, H], [L, 0, H], [L, W, H], [0, W, H], [0, 0, H]];
  layers.push({ kind: 'curve', pts: box.map(P), color: '#5d6a8c' });
  layers.push({ kind: 'point', at: P(tx), color: '#ff7a90', label: 'TX' }, { kind: 'point', at: P(rx), color: '#9dff8a', label: 'RX' });
  return {
    spec: { layers, axes: [`length ${L} m`, `height ${H} m (map relief: received power)`, `width ${W} m`] },
    readout: { label: 'Received power at the receiver, all paths', value: pdbm, text: `${f4(pdbm)} dBm` },
    description: `The room with its traced paths (white: direct; colours: reflections up to the chosen order) and, on the floor, the received-power map at the receiver's height as a relief. ${cov ? '' : 'The map is still being computed. '}More reflections add paths that interfere.`,
  };
}

// ------------------------------------------------------------------ fields
/** one field layer of the slice as a surface, with the same display transform the tab uses for its colours */
export function fieldsLayer(grid: { n: number; values: Float64Array; min: number; max: number }, transform: DisplayTransform, signed: boolean, label: string, units: string, symScale?: number, base?: number): S9Result {
  const n = Math.min(80, grid.n), v: number[] = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = grid.values[Math.floor((j / n) * grid.n) * grid.n + Math.floor((i / n) * grid.n)];
    const u = base !== undefined ? normalise('linear', x, base, grid.max) : normalise(transform, x, grid.min, grid.max, symScale);
    v.push(signed ? (u - 0.5) * 2 : u);
  }
  return {
    spec: { layers: [{ kind: 'surface', nx: n, nz: n, v, signed }], axes: ['x across the view', `${label} (${transform === 'symlog' ? 'symmetric log' : transform === 'log10-magnitude' ? 'log magnitude' : 'linear'})`, 'y across the view'] },
    readout: { label: `${label}: range on this slice`, value: grid.max, text: `${formatSig(base ?? grid.min, 3)} … ${formatSig(grid.max, 3)} ${units}` },
    description: `The ${label.toLowerCase()} on the tab's slice as a landscape, using the same display transform as its colour map. Pick another enabled layer to compare their shapes.`,
  };
}

// ------------------------------------------------------------------ compare
/** each layer on the axis in its own row: blackbody curves (log radiance), line bars (NIST log intensity), n(λ) curves */
export function compareRows(rows: { label: string; kind: 'curve' | 'bars'; pts: [number, number][] }[], lo: number, hi: number, z: number): S9Result {
  const X = (lam: number) => lin(Math.log10(lam), lo, hi), layers: Layer[] = [];
  rows.forEach((r, i) => {
    const zz = (i + 0.5) / Math.max(1, rows.length), col = S9_COLOURS[i % S9_COLOURS.length];
    const pts = r.pts.filter(([lam]) => lam >= 10 ** lo && lam <= 10 ** hi);
    if (r.kind === 'curve') {
      const ys = pts.map((p) => p[1]).filter((y) => y > 0 && Number.isFinite(y)), mx = Math.max(...ys, 1e-300), mn = Math.min(...ys, mx);
      const logY = mx / mn > 100;
      layers.push({ kind: 'curve', pts: pts.map(([lam, y]) => [X(lam), logY ? logPos(Math.max(y, mx * 1e-6), mx * 1e-6, mx) : lin(y, mn, mx), zz] as V3), color: col, label: r.label });
    } else layers.push({ kind: 'bars', bars: pts.slice(0, 300).map(([lam, s]) => ({ at: [X(lam), zz] as [number, number], h: s * 0.7, color: col, size: 0.006 })) });
  });
  return {
    spec: { layers, axes: [`vacuum wavelength 10^${lo.toFixed(2)}…10^${hi.toFixed(2)} m (log)`, 'each row scaled to itself', rows.map((r) => r.label).join(' · ') || 'no layers'] },
    readout: { label: z > 0 ? `Redshift: λ_obs = λ_rest × ${f4(1 + z)}` : 'Rest frame (z = 0)', value: 1 + z, text: z > 0 ? `${rows.length} row${rows.length === 1 ? '' : 's'}; shiftable layers moved by ×${f4(1 + z)}` : `${rows.length} row${rows.length === 1 ? '' : 's'}, unshifted` },
    description: `Every layer on the axis in its own row, on the same logarithmic wavelength axis: models as curves, lines as bars. With z > 0 the shiftable layers move to longer wavelengths together (a transformation of the drawing, not a measurement).`,
  };
}

// ------------------------------------------------------------------ atlas
/** each band convention as a row of bands on the log wavelength axis; bands containing λ stand tall */
export function atlasBands(lambda: number, convs: { short: string; bands: { lo: number; hi: number; hit: boolean }[] }[], lmin: number, lmax: number, fText: string): S9Result {
  const X = (l: number) => lin(Math.log10(l), lmin, lmax), layers: Layer[] = [];
  const bars: BarsLayer['bars'] = [];
  convs.forEach((c, i) => c.bands.forEach((b, k) => { const lo = Math.max(b.lo, 10 ** lmin), hi = Math.min(b.hi, 10 ** lmax); if (hi <= lo) return; bars.push({ at: [(X(lo) + X(hi)) / 2, (i + 0.5) / convs.length], h: b.hit ? 0.6 : 0.08 + 0.04 * (k % 2), color: b.hit ? '#f5c76b' : k % 2 ? '#5f7cc0' : '#7df9ff', size: Math.max(0.004, (X(hi) - X(lo)) / 4.2), label: b.hit && i % 2 === 0 ? c.short : undefined }); }));
  layers.push({ kind: 'bars', bars }, { kind: 'curve', pts: [[X(lambda), 0, 0], [X(lambda), 0.8, 0], [X(lambda), 0.8, 1], [X(lambda), 0, 1]], color: '#ffffff', label: 'λ' });
  return {
    spec: { layers, axes: [`vacuum wavelength 10^${lmin}…10^${lmax} m (log)`, 'bands containing λ stand tall', convs.map((c) => c.short).join(' · ')] },
    readout: { label: `λ = ${formatSig(lambda, 4)} m`, value: lambda, text: fText },
    description: `Every bundled band convention as its own row of named bands on one logarithmic wavelength axis; the bands that contain the chosen wavelength (white frame) stand tall. Conventions overlap and disagree at their edges.`,
  };
}
/** E (red) and c·B (blue) along the propagation direction over two wavelengths at t = 0 */
export function atlasWave(p: { Ex0: number; Ey0: number; delta: number }, label: string): S9Result {
  const zs = span(0, 2, 160), E = (z: number) => [p.Ex0 * Math.cos(2 * Math.PI * z), p.Ey0 * Math.cos(2 * Math.PI * z + p.delta)];
  const P = (z: number, a: number, b: number): V3 => [z / 2, 0.5 + b * 0.32, 0.5 + a * 0.32];
  const layers: Layer[] = [
    { kind: 'curve', pts: zs.map((z) => { const [a, b] = E(z); return P(z, a, b); }), color: '#ff6b6b', label: 'E' },
    { kind: 'curve', pts: zs.map((z) => { const [a, b] = E(z); return P(z, -b, a); }), color: '#5fb8ff', label: 'c·B' },
    { kind: 'curve', pts: [[0, 0.5, 0.5], [1, 0.5, 0.5]], color: '#f5c76b', label: 'k' },
  ];
  for (let i = 0; i <= 16; i++) { const z = (i / 16) * 2, [a, b] = E(z); layers.push({ kind: 'curve', pts: [P(z, 0, 0), P(z, a, b)], color: '#ff6b6b', width: 1 }); }
  return {
    spec: { layers, axes: ['propagation z (two wavelengths)', 'E_y', 'E_x'] },
    readout: { label: 'Polarisation', value: p.delta, text: `${label}: E_x0 = ${f4(p.Ex0)}, E_y0 = ${f4(p.Ey0)}, phase δ = ${f4(p.delta / DEG)}°` },
    description: `A snapshot of the plane wave along two wavelengths: the electric field (red, with arrows) and c·B (blue) stay perpendicular to each other and to k. Linear light keeps one plane; circular light traces a helix.`,
  };
}
/** Planck radiance over log wavelength × log temperature (each row scaled to its own peak); the chosen T in white */
export function atlasBlackbody(T: number): S9Result {
  const Tlo = 3, Thi = 3e4, llo = -7.5, lhi = -1.5, Tof = (w: number) => Tlo * (Thi / Tlo) ** w, Lof = (u: number) => 10 ** (llo + u * (lhi - llo));
  const s = surfaceOf(70, 36, (u, w) => { const t = Tof(w); return planckLambda(Lof(u), t) / planckLambda(peakWavelength(t), t); }, false, 1);
  const row: CurveLayer = { kind: 'curve', pts: span(0, 1, 140).map((u) => [u, planckLambda(Lof(u), T) / planckLambda(peakWavelength(T), T) + 0.01, logPos(T, Tlo, Thi)] as V3), color: '#ffffff', label: `${f4(T)} K` };
  return {
    spec: { layers: [s, row], axes: ['wavelength 30 nm – 3 cm (log)', 'B_λ / its peak', 'temperature 3 K – 30 000 K (log)'] },
    readout: { label: `Wien peak at ${f4(T)} K`, value: peakWavelength(T), text: `${formatSig(peakWavelength(T), 4)} m` },
    description: `Planck curves for temperatures from 3 K to 30 000 K, each scaled to its own peak, form a ridge that runs to shorter wavelengths as the temperature rises (Wien's law). The white curve is ${f4(T)} K.`,
  };
}
/** a spectrum's NIST lines as bars on the bundled wavelength range, height = log relative intensity */
export function atlasLines(lines: { wl: number; intensity: number | null }[], lo: number, hi: number, spec: string, col: (nm: number) => string): S9Result {
  const bars = lines.filter((l) => l.wl >= lo && l.wl <= hi).slice(0, 400).map((l) => ({ at: [lin(l.wl, lo, hi), 0.5] as [number, number], h: l.intensity && l.intensity > 0 ? Math.min(1, Math.max(0.08, Math.log10(l.intensity) / 5)) : 0.08, color: l.wl >= 380 && l.wl <= 750 ? col(l.wl) : '#c9d3f5', size: 0.004 }));
  const strongest = lines.filter((l) => l.intensity).sort((a, b) => (b.intensity ?? 0) - (a.intensity ?? 0))[0];
  return {
    spec: { layers: [{ kind: 'bars', bars }], axes: [`vacuum wavelength ${lo}–${hi} nm`, 'relative intensity (log, NIST)', ''] },
    readout: { label: `${spec}: lines in the bundled range`, value: bars.length, text: `${bars.length} lines${strongest ? `; strongest listed ${f4(strongest.wl)} nm` : ''}` },
    description: `The NIST lines of ${spec} between ${lo} and ${hi} nm as bars, coloured where visible; heights are the NIST relative intensities on a log scale, which are not comparable between spectra.`,
  };
}
