/**
 * Phase 35 (cosmic): nine more scene models, one per tab that had no scene of its own. Same contract as models.ts:
 * pure functions of the page's own state and data that return a SceneSpec, a readout and a description. Surfaces
 * are drawn as rows of lines; anything out of scale or schematic says so in the readout.
 */
import { CONSTANTS } from '@/core/constants/constants';
import { gravitationalRadius, massiveOrbit } from '@/core/physics/relativity';
import { logLForRadius } from '@/modes/cosmic/star-systems/hr';
import { cepheidMu, leavittAbsMag, mpcFromMu, type LeavittLaw } from '@/core/physics/distanceLadder';
import { angularDiameterDistanceBetweenMpc, angularDiameterDistanceMpc, type Cosmology } from '@/core/physics/cosmology';
import { einsteinRadiusD } from '@/core/physics/lensing';
import { MPC_M } from '@/core/physics/gravitationalWaves';
import { blackbodyMJy, chi2About, firasIntensity, ghzFromWavenumber, type FirasPoint } from '@/core/physics/cmb';
import { peakFrequency } from '@/core/physics/em/em';
import type { ComaModel } from '@/core/physics/darkMatter';
import { rarPredict, rarScatterDex, rowAccelerations, G_DAGGER } from '@/core/physics/rar';
import { fmtLen, sig } from './models';
import { ring, clamp, type S9Model, type SLine, type SPoints, type SSphere, type V3 } from './spec';

const GREY = '#9aa4b2', FAINT = '#334866';
/** a small labelled dot: axis names and marks */
const tag = (p: V3, label: string, color = GREY): SSphere => ({ p, r: 0.045, color, label });
/** split a polyline into the runs where `ok` holds (so a clipped curve is not joined across the gap) */
export function runs<T>(items: T[], ok: (t: T) => boolean): T[][] {
  const out: T[][] = []; let cur: T[] = [];
  for (const it of items) { if (ok(it)) cur.push(it); else { if (cur.length > 1) out.push(cur); cur = []; } }
  if (cur.length > 1) out.push(cur);
  return out;
}
/** camera for the box-shaped plots (front view, far enough back that the depth axis stays in frame) */
const CAM_BOX: V3 = [0.9, 0.7, 2.6];
const lin = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));

// ------------------------------------------------------------------ relativity: a massive particle's orbit
/** V(r) − ½ in units of c², r in GM/c², L̃ in GM/c (the Orbits tab's own form of Carroll 7.48) */
export const vGr = (r: number, L: number) => -1 / r + (L * L) / (2 * r * r) - (L * L) / (r * r * r);
export const vNewton = (r: number, L: number) => -1 / r + (L * L) / (2 * r * r);
/** radii of the circular orbits for L̃ (unstable, stable), or null below √12 */
export function circularRadii(L: number): [number, number] | null {
  const d = Math.abs(L * L - 12) < 1e-9 ? 0 : L * L - 12; // √12 squared is not exactly 12 in floating point
  return d >= 0 ? [(L * L - L * Math.sqrt(d)) / 2, (L * L + L * Math.sqrt(d)) / 2] : null;
}
const V_LO = -0.08, V_HI = 0.06; // the page plot's own range
export function orbitModel(L: number, r0: number, gm = CONSTANTS.GMsun.value): S9Model {
  const o = massiveOrbit(L, r0, { orbits: 6 });
  const R = clamp(Math.max(o.outcome === 'escapes' ? 60 : o.rMax, r0, 8) * 1.08, 8, 60);
  const S = 3.3 / R, cz = -1.9;
  const path: V3[] = o.points.filter(([x, y]) => Math.hypot(x, y) <= R * 1.001).map(([x, y]) => [x * S, 0, cz - y * S]);
  // the potential, lying in the same plane below the orbit: x is radius (2 → R), up the page is higher V
  const px = (r: number) => -3.6 + (7.2 * (r - 2)) / (R - 2), pz = (v: number) => 3.6 - v / 0.07;
  const rr = lin(2.05, R, 220);
  const inRange = (p: [number, number]) => p[1] >= V_LO && p[1] <= V_HI;
  const curve = (f: (r: number) => number, color: string, dashed = false): SLine[] => runs(rr.map((r) => [r, f(r)] as [number, number]), inRange).map((run) => ({ pts: run.map(([r, v]) => [px(r), 0, pz(v)] as V3), color, dashed }));
  const e = (o.E * o.E - 1) / 2;
  const circ = circularRadii(L);
  const lines: SLine[] = [
    { pts: ring(6 * S, 96, 0, 0, cz), color: '#7df9ff', dashed: true, opacity: 0.7 }, { pts: ring(3 * S, 64, 0, 0, cz), color: '#f5c76b', opacity: 0.45 },
    ...(path.length > 1 ? [{ pts: path, color: '#5cf2a6' }] : []),
    { pts: [[px(2), 0, pz(0)], [px(R), 0, pz(0)]], color: FAINT }, { pts: [[px(6), 0, pz(V_LO)], [px(6), 0, pz(V_HI)]], color: '#7df9ff', dashed: true, opacity: 0.5 },
    ...curve((r) => vGr(r, L), '#b18cff'), ...curve((r) => vNewton(r, L), '#f5c76b', true),
    ...(e >= V_LO && e <= V_HI ? [{ pts: [[px(clamp(o.rMin, 2, R)), 0, pz(e)], [px(clamp(o.rMax, 2, R)), 0, pz(e)]] as V3[], color: '#5cf2a6' }] : []),
  ];
  const v0 = vGr(r0, L);
  const spheres: SSphere[] = [
    { p: [0, 0, cz], r: Math.max(0.06, 2 * S), color: '#111', label: 'horizon' }, { p: [0, 0, cz], r: Math.max(0.06, 2 * S) * 1.03, color: '#ff7a90', wire: true, opacity: 0.35 },
    { p: [r0 * S, 0, cz], r: 0.09, color: '#5cf2a6', label: 'start' },
    ...(v0 >= V_LO && v0 <= V_HI ? [{ p: [px(r0), 0, pz(v0)] as V3, r: 0.09, color: '#5cf2a6' }] : []),
    tag([px(R), 0, pz(0) - 0.25], 'V(r) − ½ against r'), tag([px(6), 0, pz(V_HI) - 0.1], 'ISCO 6', '#7df9ff'),
  ];
  const outcome = o.outcome === 'bound' ? (o.circular ? 'circular orbit' : 'bound orbit') : o.outcome === 'plunges' ? 'falls through the horizon' : 'escapes';
  return {
    spec: { extent: 6.4, flat: 'xz', camera: [0, 1.5, 1.5], spheres, lines },
    readout: [
      ['angular momentum L̃', `${sig(L, 3)} GM/c`], ['start radius (no radial motion)', `${sig(r0, 3)} GM/c² = ${sig(r0 / 2, 3)} r_s`], ['energy Ẽ', sig(o.E, 5)], ['outcome', outcome],
      ['closest and farthest', o.outcome === 'bound' ? `${sig(o.rMin, 4)} and ${sig(o.rMax, 4)} GM/c²` : o.outcome === 'plunges' ? `reaches r = 2 (horizon) from ${sig(o.rMax, 4)}` : `leaves from ${sig(o.rMin, 4)} GM/c²`],
      ['turn of the orbit per radial period', o.precession === null ? '—' : `${sig((o.precession * 180) / Math.PI, 4)}° beyond one full turn`],
      ['circular orbits for this L̃', circ ? `${sig(circ[0], 4)} (unstable) and ${sig(circ[1], 4)} GM/c² (stable)` : 'none: L̃ is below √12'],
      ['GM/c² for the page’s mass', fmtLen(gravitationalRadius(gm))], ['integration check', `Ẽ² drifts by at most ${o.energyError.toExponential(1)}`],
    ],
    description: `A particle starts ${sig(r0, 3)} GM/c² from a non-rotating mass with angular momentum ${sig(L, 3)} GM/c and no radial motion: ${outcome}${o.precession !== null ? `, its closest point turning ${sig((o.precession * 180) / Math.PI, 3)} degrees per radial period` : ''}. Above: the path, with the horizon (black), the photon sphere at 3 and the innermost stable circular orbit at 6 (dashed). Below: the effective potential against radius, general relativity (violet) and Newtonian (dashed amber), with the particle's energy level (green).`,
  };
}

// ------------------------------------------------------------------ HR: temperature, luminosity and radius
export interface HrLtIn { seq: number; name: string; teff: number; logL: number; radius: number }
export const HR_BANDS: { above: number; color: string }[] = [{ above: 7500, color: '#a9c8ff' }, { above: 6000, color: '#fff3c4' }, { above: 5000, color: '#ffd27a' }, { above: 3700, color: '#ffad66' }, { above: 0, color: '#ff7a5a' }];
export const hrLtXYZ = (teff: number, logL: number, radius: number): V3 => [-(Math.log10(teff) - 3.67) * 9.5, (logL + 1.6) * 1.25, Math.log10(radius) * 2.2];
const HR_T = [1800, 12000] as const, HR_R = [0.01, 0.1, 1, 10];
export function hrLtModel(stars: HrLtIn[], selSeq: number | null): S9Model {
  const groups: SPoints[] = HR_BANDS.map((b, i) => ({ pts: stars.filter((s) => s.teff >= b.above && (i === 0 || s.teff < HR_BANDS[i - 1].above)).map((s) => hrLtXYZ(s.teff, s.logL, s.radius)), color: b.color, size: 0.09 })).filter((g) => g.pts.length);
  const rLines: SLine[] = HR_R.flatMap((R) => runs(lin(Math.log10(HR_T[0]), Math.log10(HR_T[1]), 24).map((lt) => hrLtXYZ(10 ** lt, logLForRadius(R, 10 ** lt), R)), (p) => Math.abs(p[1]) <= 4.4).map((pts) => ({ pts, color: '#b18cff', dashed: true, opacity: 0.7 })));
  const rTags = HR_R.flatMap((R) => { const p = hrLtXYZ(3000, logLForRadius(R, 3000), R); return Math.abs(p[1]) <= 4.4 ? [tag(p, `${R} R☉`, '#b18cff')] : []; });
  const sel = stars.find((s) => s.seq === selSeq) ?? null;
  const o: V3 = [-4.2, -4.4, -4.4];
  return {
    spec: {
      extent: 5.6, flat: 'xy', camera: CAM_BOX, points: groups,
      spheres: [{ p: hrLtXYZ(5772, 0, 1), r: 0.11, color: '#fff3c4', label: 'Sun' }, ...rTags, ...(sel ? [{ p: hrLtXYZ(sel.teff, sel.logL, sel.radius), r: 0.16, color: '#f5c76b', wire: true, opacity: 0.9, label: sel.name }] : []), tag([4.2, -4.4, -4.4], 'cooler →'), tag([-4.2, 4.4, -4.4], 'more luminous ↑'), tag([-4.2, -4.4, 2.4], 'larger radius')],
      lines: [{ pts: [o, [4.2, -4.4, -4.4]], color: FAINT }, { pts: [o, [-4.2, 4.4, -4.4]], color: FAINT }, { pts: [o, [-4.2, -4.4, 2.4]], color: FAINT }, ...rLines],
    },
    readout: [
      ['stars placed', String(stars.length)], ['axes', 'right: cooler (log T_eff); up: log L/L☉; depth: log R/R☉'], ['dashed lines', 'constant radius, L = 4πR²σT⁴'],
      ...(sel ? [['selected', sel.name], ['T_eff (class calibration)', `${sig(sel.teff, 4)} K`], ['luminosity', `${sig(10 ** sel.logL, 3)} L☉`], ['radius from L and T', `${sig(sel.radius, 3)} R☉`]] as [string, string][] : [['selected', 'none: pick a star']] as [string, string][]),
      ['colours', 'five temperature bands, for telling points apart only'],
    ],
    description: `${stars.length} stars within 10 parsecs placed by temperature (right is cooler), luminosity (up) and radius (depth). Because L = 4πR²σT⁴ fixes the radius from the other two, every star lies on one tilted plane; the dashed lines are radii of 0.01, 0.1, 1 and 10 solar radii.${sel ? ` Selected: ${sel.name}, ${sig(sel.teff, 4)} K, ${sig(10 ** sel.logL, 3)} solar luminosities, ${sig(sel.radius, 3)} solar radii.` : ''}`,
  };
}

// ------------------------------------------------------------------ gravitational waves: the catalogue in three numbers
export interface GwCatIn { n: string; label: string; r: string; m1: [number, number, number]; m2: [number, number, number]; dL: [number, number, number] }
const gwM = (m: number) => clamp((Math.log10(m) - 1.2) * 3.4, -4.4, 4.4), gwD = (d: number) => clamp((Math.log10(d) - 2.9) * 2.6, -4.4, 4.4);
export const gwXYZ = (e: { m1: number[]; m2: number[]; dL: number[] }): V3 => [gwM(e.m1[0]), gwM(e.m2[0]), gwD(e.dL[0])];
export function gwCatalogModel(events: GwCatIn[], total: number, selName: string | null, colors: Record<string, string>, hiddenCount = 0): S9Model {
  const rels = [...new Set(events.map((e) => e.r))];
  const points: SPoints[] = rels.map((r) => ({ pts: events.filter((e) => e.r === r).map(gwXYZ), color: colors[r] ?? '#c9d1e8', size: 0.1 }));
  const sel = events.find((e) => e.n === selName) ?? null;
  const bars: SLine[] = sel ? [
    { pts: [[gwM(sel.m1[0] - sel.m1[1]), gwM(sel.m2[0]), gwD(sel.dL[0])], [gwM(sel.m1[0] + sel.m1[2]), gwM(sel.m2[0]), gwD(sel.dL[0])]], color: '#ffffff' },
    { pts: [[gwM(sel.m1[0]), gwM(Math.max(0.1, sel.m2[0] - sel.m2[1])), gwD(sel.dL[0])], [gwM(sel.m1[0]), gwM(sel.m2[0] + sel.m2[2]), gwD(sel.dL[0])]], color: '#ffffff' },
    { pts: [[gwM(sel.m1[0]), gwM(sel.m2[0]), gwD(Math.max(1, sel.dL[0] - sel.dL[1]))], [gwM(sel.m1[0]), gwM(sel.m2[0]), gwD(sel.dL[0] + sel.dL[2])]], color: '#ffffff' },
  ] : [];
  const o: V3 = [gwM(1), gwM(1), gwD(30)];
  const pm = (t: number[], u: string) => `${sig(t[0])} (−${sig(t[1])} / +${sig(t[2])}) ${u}`;
  const left = total - events.length - hiddenCount;
  return {
    spec: {
      extent: 5.8, flat: 'xy', camera: CAM_BOX, points,
      spheres: [...(sel ? [{ p: gwXYZ(sel), r: 0.15, color: '#f5c76b', wire: true, opacity: 0.95, label: sel.label }] : []), tag([gwM(200), gwM(1), gwD(30)], 'heavier mass m₁ →'), tag([gwM(1), gwM(200), gwD(30)], 'lighter mass m₂ ↑'), tag([gwM(1), gwM(1), gwD(2e4)], 'farther'), tag([gwM(200), gwM(200), gwD(30)], 'm₁ = m₂')],
      lines: [{ pts: [o, [gwM(200), gwM(1), gwD(30)]], color: FAINT }, { pts: [o, [gwM(1), gwM(200), gwD(30)]], color: FAINT }, { pts: [o, [gwM(1), gwM(1), gwD(2e4)]], color: FAINT }, { pts: [o, [gwM(200), gwM(200), gwD(30)]], color: GREY, dashed: true, opacity: 0.6 }, ...bars],
    },
    readout: [
      ['events drawn', `${events.length} of ${total}`], ['left out', `${left} without released masses or distance${hiddenCount ? `; ${hiddenCount} in releases hidden on the page` : ''}`],
      ['axes (all logarithmic)', 'right: m₁ 1–200 M☉; up: m₂ 1–200 M☉; depth: luminosity distance 30–20 000 Mpc'],
      ...(sel ? [['selected', sel.label], ['m₁ (source frame)', pm(sel.m1, 'M☉')], ['m₂ (source frame)', pm(sel.m2, 'M☉')], ['luminosity distance', pm(sel.dL, 'Mpc')], ['release', sel.r]] as [string, string][] : [['selected', 'none drawn: the chosen event has no released masses or distance, or its release is hidden']] as [string, string][]),
      ['bars', 'the selected event’s 90 % credible ranges'],
    ],
    description: `${events.length} of ${total} catalogue events placed by the heavier mass (right), the lighter mass (up) and the luminosity distance (depth), all on logarithmic axes and coloured by data release; ${left} events without released masses or distance are left out. Every point lies on or below the dashed line of equal masses.${sel ? ` Selected: ${sel.label}, ${sig(sel.m1[0])} and ${sig(sel.m2[0])} solar masses at ${sig(sel.dL[0])} megaparsecs.` : ''}`,
  };
}

// ------------------------------------------------------------------ tests of GR: Gravity Probe B
export const MAS_RAD = Math.PI / (180 * 3600 * 1000);
/** the altitude in the mission statement quoted on the page ("a polar orbit 400 miles above the Earth"), in metres */
export const GPB_ALTITUDE_M = 400 * 1609.344;
export const GPB_ENLARGE = { geodetic: 5000, frame: 500000 } as const;
/** rate triple from the page's data: [measured, ± uncertainty, predicted] in mas/yr */
export type GpbRate = number[];
export function gpbModel(geodetic: GpbRate, frame: GpbRate, years: number): S9Model {
  const t = clamp(years, 0, 3);
  const rOrb = 1.7, rE = (rOrb * CONSTANTS.ReEarth.value) / (CONSTANTS.ReEarth.value + GPB_ALTITUDE_M), A = 3.2;
  const tg = Math.abs(geodetic[0]) * t * GPB_ENLARGE.geodetic * MAS_RAD, tf = Math.abs(frame[0]) * t * GPB_ENLARGE.frame * MAS_RAD;
  const P: V3 = [0, rOrb, 0], T0: V3 = [0, rOrb, A], G: V3 = [0, rOrb - A * Math.tan(tg), A], tip: V3 = [A * Math.tan(tf), rOrb - A * Math.tan(tg), A];
  const orbit: V3[] = Array.from({ length: 97 }, (_, k) => { const a = (2 * Math.PI * k) / 96; return [0, rOrb * Math.cos(a), rOrb * Math.sin(a)]; });
  const dial: V3[] = Array.from({ length: 65 }, (_, k) => { const a = (2 * Math.PI * k) / 64; return [1.2 * Math.cos(a), rOrb + 1.2 * Math.sin(a), A]; });
  const sigma = (r: GpbRate) => Math.abs(r[0] - r[2]) / r[1];
  return {
    spec: {
      extent: 5, flat: 'xy', camera: [1.5, 0.75, 1.25],
      spheres: [{ p: [0, 0, 0], r: rE, color: '#4f8fe6' }, tag([0, -rE - 0.5, 0], 'Earth'), { p: P, r: 0.08, color: '#c9d1e8' }, { p: T0, r: 0.06, color: GREY }, tag([0, rOrb, A + 1.5], 'start: towards the guide star'), { p: tip, r: 0.09, color: '#f5c76b', label: 'spin axis now' }],
      lines: [
        { pts: orbit, color: '#7df9ff', opacity: 0.7 }, { pts: [[0, -2.4, 0], [0, 2.4, 0]], color: GREY, dashed: true, opacity: 0.5 },
        { pts: [P, [0, rOrb, A + 1.5]], color: GREY, dashed: true }, { pts: dial, color: FAINT }, { pts: [P, tip], color: '#f5c76b' },
        { pts: [T0, G], color: '#5cf2a6' }, { pts: [G, tip], color: '#b18cff' },
      ],
    },
    readout: [
      ['elapsed time', `${sig(t, 3)} yr`],
      ['geodetic drift so far (measured rate)', `${sig((Math.abs(geodetic[0]) * t) / 1000, 4)}″ (green, drawn × ${GPB_ENLARGE.geodetic.toLocaleString('en-US')})`],
      ['frame-dragging drift so far (measured rate)', `${sig((Math.abs(frame[0]) * t) / 1000, 3)}″ (violet, drawn × ${GPB_ENLARGE.frame.toLocaleString('en-US')})`],
      ['geodetic: measured against predicted', `${geodetic[0]} ± ${geodetic[1]} against ${geodetic[2]} mas/yr (${sig(sigma(geodetic), 2)} σ apart)`],
      ['frame dragging: measured against predicted', `${frame[0]} ± ${frame[1]} against ${frame[2]} mas/yr (${sig(sigma(frame), 2)} σ apart)`],
      ['ratio of the two rates', sig(Math.abs(geodetic[0] / frame[0]), 3)],
      ['drawn', 'Earth and the orbit height to scale (IAU radius, 400 miles); the two drift directions are schematic, set at right angles so they can be told apart'],
    ],
    description: `Schematic of Gravity Probe B: a gyroscope in a polar orbit 400 miles above the Earth, its spin axis first pointing at a guide star. After ${sig(t, 3)} years the axis has drifted by ${sig((Math.abs(geodetic[0]) * t) / 1000, 4)} arcseconds (geodetic, green, enlarged ${GPB_ENLARGE.geodetic.toLocaleString('en-US')} times) and ${sig((Math.abs(frame[0]) * t) / 1000, 3)} arcseconds (frame dragging, violet, enlarged ${GPB_ENLARGE.frame.toLocaleString('en-US')} times). The flat view looks along the starting axis, so the drift is the movement of the amber dot.`,
  };
}

// ------------------------------------------------------------------ distance ladder: the Leavitt law as a plane
export interface CepheidIn { P: number; oh: number; m: number; law: LeavittLaw; periodRange: [number, number]; place?: string | null }
const OH_MAX = 0.6;
export function cepheidModel({ P, oh, m, law, periodRange, place }: CepheidIn): S9Model {
  const [lp0, lp1] = [Math.log10(periodRange[0]), Math.log10(periodRange[1])];
  const M = (lp: number, o: number) => leavittAbsMag(10 ** lp, o, law);
  const corners = [M(lp0, -OH_MAX), M(lp0, OH_MAX), M(lp1, -OH_MAX), M(lp1, OH_MAX)], mLo = Math.min(...corners), mHi = Math.max(...corners), mMid = (mLo + mHi) / 2;
  const X = (lp: number) => -3.6 + (7.2 * (lp - lp0)) / (lp1 - lp0), Z = (o: number) => (o / OH_MAX) * 2.6, Y = (mag: number) => (-(mag - mMid) / (mHi - mLo)) * 5.2; // brighter is up
  const at = (lp: number, o: number): V3 => [X(lp), Y(M(lp, o)), Z(o)];
  const alongP: SLine[] = [-0.6, -0.3, 0, 0.3, 0.6].map((o) => ({ pts: lin(lp0, lp1, 24).map((lp) => at(lp, o)), color: o === 0 ? '#7df9ff' : '#3c6f8a', opacity: o === 0 ? 1 : 0.8 }));
  const alongOh: SLine[] = lin(lp0, lp1, 7).map((lp) => ({ pts: [at(lp, -OH_MAX), at(lp, OH_MAX)], color: '#3c6f8a', opacity: 0.8 }));
  const lp = Math.log10(P), Ms = leavittAbsMag(P, oh, law), mu = cepheidMu(m, P, oh, law), star = at(lp, oh), floor = -3.2;
  const fid: SLine[] = lp0 <= 1 && lp1 >= 1 ? [{ pts: [at(1, -OH_MAX), at(1, OH_MAX)], color: GREY, dashed: true }] : [];
  return {
    spec: {
      extent: 4.8, flat: 'xy', camera: [1.3, 1.5, 1.9],
      spheres: [{ p: star, r: 0.13, color: '#f5c76b', label: `P = ${sig(P, 3)} d` }, tag([X(lp1), floor, Z(-OH_MAX)], 'longer period →'), tag([X(lp0), floor, Z(OH_MAX)], 'more metal-rich'), tag([X(lp0), Y(mLo) + 0.3, Z(-OH_MAX)], 'brighter ↑')],
      lines: [...alongP, ...alongOh, ...fid, { pts: [star, [star[0], floor, star[2]]], color: '#f5c76b', dashed: true }, { pts: [[X(lp0), floor, Z(-OH_MAX)], [X(lp1), floor, Z(-OH_MAX)]], color: FAINT }, { pts: [[X(lp0), floor, Z(-OH_MAX)], [X(lp0), floor, Z(OH_MAX)]], color: FAINT }, { pts: [[X(lp0), floor, Z(-OH_MAX)], [X(lp0), Y(mLo) + 0.3, Z(-OH_MAX)]], color: FAINT }],
    },
    readout: [
      ['period', `${sig(P, 3)} d`], ['metallicity [O/H]', sig(oh, 2)], ['absolute magnitude M', `${sig(Ms, 4)} mag`], ['apparent magnitude m', `${sig(m, 4)} mag${place ? ` (placed at ${place})` : ''}`],
      ['distance modulus μ = m − M', `${sig(mu, 4)} mag`], ['distance', `${sig(mpcFromMu(mu), 3)} Mpc`],
      ['plane', `M = ${law.MW1} + (${law.bW})(log P − 1) + (${law.ZW})[O/H]`], ['axes', `right: log period ${sig(periodRange[0])}–${sig(periodRange[1])} d; depth: [O/H] −0.6 to 0.6; up: brighter, ${sig(mHi, 3)} to ${sig(mLo, 3)} mag`],
    ],
    description: `The Leavitt law drawn as a plane: absolute magnitude (brighter is up) over the logarithm of the period (right) and the metallicity (depth). It rises steeply with period and only slightly with metallicity. The chosen Cepheid, period ${sig(P, 3)} days and [O/H] ${sig(oh, 2)}, sits at ${sig(Ms, 4)} magnitudes; with an apparent magnitude of ${sig(m, 4)} its distance is ${sig(mpcFromMu(mu), 3)} megaparsecs. The dashed line across the plane is the 10-day reference period.`,
  };
}

// ------------------------------------------------------------------ universe: the lensing distance ratio
/** D_ds / D_s: how much of a lens's bending survives for a source at z_s (0 when the source is not behind the lens) */
export function lensRatio(zl: number, zs: number, c: Cosmology): number | null {
  const dds = angularDiameterDistanceBetweenMpc(zl, zs, c), ds = angularDiameterDistanceMpc(zs, c);
  return dds === null || !(ds > 0) ? null : dds / ds;
}
export const LENS_ZL = [0.01, 3] as const, LENS_ZS = [0.02, 8] as const;
const lzX = (zl: number) => -3.6 + (7.2 * Math.log10(zl / LENS_ZL[0])) / Math.log10(LENS_ZL[1] / LENS_ZL[0]);
const lzZ = (zs: number) => -3.6 + (7.2 * Math.log10(zs / LENS_ZS[0])) / Math.log10(LENS_ZS[1] / LENS_ZS[0]);
const lzY = (ratio: number) => -2.6 + 5.2 * ratio;
export const lensXYZ = (zl: number, zs: number, ratio: number): V3 => [lzX(zl), lzY(ratio), lzZ(zs)];
const logs = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a * (b / a) ** (i / (n - 1)));
/** the surface as rows of lines (depends on the cosmology only: memoise it) */
export function lensRatioGrid(c: Cosmology): SLine[] {
  const out: SLine[] = [];
  const pt = (zl: number, zs: number): V3 | null => { const q = lensRatio(zl, zs, c); return q === null ? null : lensXYZ(zl, zs, q); };
  for (const zl of logs(LENS_ZL[0], LENS_ZL[1], 8)) { const pts = logs(Math.max(LENS_ZS[0], zl * 1.001), LENS_ZS[1], 22).map((zs) => pt(zl, zs)).filter((p): p is V3 => !!p); if (pts.length > 1) out.push({ pts, color: '#3c6f8a', opacity: 0.85 }); }
  for (const zs of logs(LENS_ZS[0] * 1.5, LENS_ZS[1], 9)) { const pts = logs(LENS_ZL[0], Math.min(LENS_ZL[1], zs / 1.001), 22).map((zl) => pt(zl, zs)).filter((p): p is V3 => !!p); if (pts.length > 1) out.push({ pts, color: '#3c6f8a', opacity: 0.85 }); }
  return out;
}
export function lensRatioModel(zl: number, zs: number, logM: number, c: Cosmology, grid: SLine[]): S9Model {
  const Dd = angularDiameterDistanceMpc(zl, c), Ds = angularDiameterDistanceMpc(zs, c), Dds = angularDiameterDistanceBetweenMpc(zl, zs, c);
  const q = Dds === null ? null : Dds / Ds, naive = (Ds - Dd) / Ds;
  const th = Dds === null ? null : einsteinRadiusD(10 ** logM * CONSTANTS.GMsun.value, Dd * MPC_M, Ds * MPC_M, Dds * MPC_M);
  const asec = th === null ? null : (th * 180 * 3600) / Math.PI;
  const zlD = clamp(zl, LENS_ZL[0], LENS_ZL[1]), zsD = clamp(zs, LENS_ZS[0], LENS_ZS[1]);
  const p: V3 | null = q === null ? null : lensXYZ(zlD, zsD, q), pn: V3 = lensXYZ(zlD, zsD, clamp(naive, -0.2, 1.2));
  const f = -2.6;
  // this lens's own curve over source redshift
  const own: V3[] = logs(Math.max(LENS_ZS[0], zl * 1.001), LENS_ZS[1], 40).flatMap((z) => { const r = lensRatio(zl, z, c); return r === null ? [] : [lensXYZ(zlD, z, r)]; });
  return {
    spec: {
      extent: 4.8, flat: 'xy', camera: CAM_BOX,
      spheres: [...(p ? [{ p, r: 0.13, color: '#f5c76b', label: `z_l ${sig(zl, 2)}, z_s ${sig(zs, 2)}` }] : []), { p: pn, r: 0.1, color: GREY, wire: true, opacity: 0.9, label: 'plain difference' }, tag([lzX(LENS_ZL[1]), f, lzZ(LENS_ZS[0])], 'lens redshift →'), tag([lzX(LENS_ZL[0]), f, lzZ(LENS_ZS[1])], 'source redshift'), tag([lzX(LENS_ZL[0]), lzY(1), lzZ(LENS_ZS[0])], 'D_ds / D_s = 1')],
      lines: [...grid, ...(own.length > 1 ? [{ pts: own, color: '#f5c76b' }] : []), ...(p ? [{ pts: [p, pn] as V3[], color: GREY, dashed: true }, { pts: [p, [p[0], f, p[2]]] as V3[], color: '#f5c76b', dashed: true, opacity: 0.6 }] : []),
        { pts: [[lzX(LENS_ZL[0]), f, lzZ(LENS_ZS[0])], [lzX(LENS_ZL[1]), f, lzZ(LENS_ZS[0])]], color: FAINT }, { pts: [[lzX(LENS_ZL[0]), f, lzZ(LENS_ZS[0])], [lzX(LENS_ZL[0]), f, lzZ(LENS_ZS[1])]], color: FAINT }, { pts: [[lzX(LENS_ZL[0]), f, lzZ(LENS_ZS[0])], [lzX(LENS_ZL[0]), lzY(1), lzZ(LENS_ZS[0])]], color: FAINT }],
    },
    readout: [
      ['lens redshift z_l', sig(zl, 3)], ['source redshift z_s', sig(zs, 3)], ['D_d (observer to lens)', `${sig(Dd, 4)} Mpc`], ['D_s (observer to source)', `${sig(Ds, 4)} Mpc`], ['D_ds (lens to source)', Dds === null ? 'not defined for this model' : `${sig(Dds, 4)} Mpc`],
      ['ratio D_ds / D_s (amber)', q === null ? '—' : sig(q, 4)], ['plain difference (D_s − D_d) / D_s (grey ring)', sig(naive, 4)],
      ['Einstein radius for 10^' + sig(logM, 3) + ' M☉', asec === null ? '—' : asec >= 0.1 ? `${sig(asec, 4)}″` : `${sig(asec * 1000, 4)} mas`], ['model', c.name],
    ],
    description: `The surface is the lensing distance ratio D_ds/D_s (up, from 0 to 1) over the lens redshift (right, 0.01 to 3) and the source redshift (depth, 0.02 to 8), both logarithmic; it exists only where the source lies behind the lens. For a lens at ${sig(zl, 3)} and a source at ${sig(zs, 3)} the ratio is ${q === null ? 'not defined' : sig(q, 3)}; simply subtracting the two distances would give ${sig(naive, 3)} (grey ring). ${c.name}.`,
  };
}

// ------------------------------------------------------------------ CMB: Planck curves over temperature
export const CMB_T = [2.6, 2.85] as const;
const cmbX = (ghz: number) => -3.8 + (7.6 * (ghz - 60)) / 600, cmbY = (mjy: number) => -2.7 + (5.4 * mjy) / 420, cmbZ = (T: number) => -3 + (6 * (T - CMB_T[0])) / (CMB_T[1] - CMB_T[0]);
export const cmbXYZ = (perCm: number, T: number, depthT = T): V3 => [cmbX(ghzFromWavenumber(perCm)), cmbY(blackbodyMJy(perCm, T)), cmbZ(depthT)];
export function cmbSpectrumModel(T: number, firas: FirasPoint[], tRef: number): S9Model {
  const Tc = clamp(T, CMB_T[0], CMB_T[1]);
  const nus = lin(2, 22, 81);
  const curveAt = (t: number): V3[] => nus.map((n) => cmbXYZ(n, t));
  const family: SLine[] = lin(CMB_T[0], CMB_T[1], 6).map((t) => ({ pts: curveAt(t), color: '#3c6f8a', opacity: 0.85 }));
  const data: V3[] = firas.map((p) => [cmbX(ghzFromWavenumber(p.nu)), cmbY(firasIntensity(p, tRef)), cmbZ(tRef)]);
  const nuPeak = peakFrequency(Tc), perCmPeak = nuPeak / (CONSTANTS.c.value * 100), top = blackbodyMJy(perCmPeak, Tc);
  const chi2 = chi2About(firas, tRef, Tc);
  const f = -2.7;
  return {
    spec: {
      extent: 4.8, flat: 'xy', camera: CAM_BOX, points: [{ pts: data, color: '#ffffff', size: 0.11 }],
      spheres: [{ p: cmbXYZ(perCmPeak, Tc), r: 0.11, color: '#f5c76b', label: `T = ${sig(Tc, 4)} K` }, tag([cmbX(660), f, cmbZ(CMB_T[0])], 'frequency →'), tag([cmbX(60), f, cmbZ(CMB_T[1])], 'warmer'), tag([cmbX(60), cmbY(420), cmbZ(CMB_T[0])], 'brighter ↑')],
      lines: [...family, { pts: curveAt(Tc), color: '#f5c76b' }, { pts: nus.map((n) => cmbXYZ(n, tRef)), color: '#ffffff', opacity: 0.5 },
        { pts: [[cmbX(60), f, cmbZ(CMB_T[0])], [cmbX(660), f, cmbZ(CMB_T[0])]], color: FAINT }, { pts: [[cmbX(60), f, cmbZ(CMB_T[0])], [cmbX(60), f, cmbZ(CMB_T[1])]], color: FAINT }, { pts: [[cmbX(60), f, cmbZ(CMB_T[0])], [cmbX(60), cmbY(420), cmbZ(CMB_T[0])]], color: FAINT }],
    },
    readout: [
      ['temperature T', `${sig(Tc, 5)} K`], ['peak of Planck’s law', `${sig(nuPeak / 1e9, 4)} GHz, ${sig(top, 4)} MJy/sr`], ['FIRAS points', `${firas.length} (white), drawn at the file’s reference temperature ${tRef} K`],
      ['χ² of the points about this T', sig(chi2, 4)], ['axes', 'right: frequency 60–660 GHz; up: intensity 0–420 MJy/sr; depth: temperature 2.60–2.85 K'],
    ],
    description: `Planck's law drawn as a family of curves: intensity (up) against frequency (right), one curve for each temperature from 2.60 to 2.85 kelvin (depth). The amber curve is ${sig(Tc, 5)} K, peaking at ${sig(nuPeak / 1e9, 4)} GHz. The ${firas.length} white points are the FIRAS measurements, placed at ${tRef} K; they lie on one curve of the family and off the others. Chi-squared about the chosen temperature: ${sig(chi2, 4)}.`,
  };
}

// ------------------------------------------------------------------ dark matter: Coma, mass inside a radius
export const COMA_R = [30, 4000] as const;
export function comaShellsModel(m: ComaModel, rKpc: number, alpha: number): S9Model {
  const r = clamp(rKpc, COMA_R[0], COMA_R[1]), S = 4.4 / COMA_R[1];
  const stars = m.stars(r), gas = m.gas(r), dark = m.dark(r), total = stars + gas + dark;
  const D = Math.max(0.12, r * S), ball = (mass: number) => D * Math.cbrt(mass / total);
  const mass = (x: number) => `${sig(x / 1e14, 3)} × 10¹⁴ M☉`;
  const far = (R: number) => R * S <= 4.6;
  return {
    spec: {
      extent: clamp(Math.max(D, far(m.rv) ? m.rv * S : 0) * 1.25, 1.2, 4.9), flat: 'xz', camera: [0, 1.5, 1.5], // framed on the virial radius until the chosen radius passes it
      spheres: [
        { p: [0, 0, 0], r: D, color: '#b18cff', wire: true, opacity: 0.45, label: `r = ${sig(r, 3)} kpc: all mass` },
        { p: [0, 0, 0], r: ball(gas), color: '#ff7a90', opacity: 0.45, label: 'gas' }, { p: [0, 0, 0], r: ball(stars), color: '#f5f5ff', label: 'galaxies' },
        ...(far(m.rv) ? [tag([m.rv * S, 0, 0], 'r_v')] : []), ...(far(m.rs) ? [tag([m.rs * S, 0, 0], 'r_s')] : []),
      ],
      lines: [...(far(m.rv) ? [{ pts: ring(m.rv * S), color: GREY, dashed: true }] : []), ...(far(m.rs) ? [{ pts: ring(m.rs * S), color: FAINT }] : []), { pts: ring(D), color: '#b18cff' }],
    },
    readout: [
      ['radius', `${sig(r, 3)} kpc`], ['galaxies (stars) inside', mass(stars)], ['hot gas inside', mass(gas)], ['dark matter inside (fit)', mass(dark)], ['total inside', mass(total)],
      ['stars + gas as a share of the total', `${sig((100 * (stars + gas)) / total, 3)} %`], ['dark profile', `inner slope α = ${alpha}; r_s = ${sig(m.rs, 3)} kpc, r_v = ${sig(m.rv, 3)} kpc`],
      ['drawn', 'the violet shell is the chosen radius, to scale; each inner ball has the volume share its mass has of the total. The balls show amounts, not where the matter sits'],
    ],
    description: `The Coma cluster inside ${sig(r, 3)} kiloparsecs. The violet shell is that radius; the red ball (hot gas) and the white ball (galaxies) are drawn with the share of its volume that their mass has of the total, ${sig((100 * gas) / total, 3)} and ${sig((100 * stars) / total, 3)} per cent. The rest, ${sig((100 * dark) / total, 3)} per cent, is the fitted dark matter. Dashed ring: the dark halo's virial radius.`,
  };
}

// ------------------------------------------------------------------ models: one galaxy along its radius
const rarAx = (g: number) => (Math.log10(g) + 11) * 1.6 - 3;
export function galaxyRarModel(name: string, rows: number[][], gDagger = G_DAGGER): S9Model {
  const used = rows.filter((r) => r[0] > 0).flatMap((r) => { const a = rowAccelerations(r); return a ? [{ R: r[0], ...a }] : []; });
  const Rmax = Math.max(1e-9, ...used.map((u) => u.R)), Z = (R: number) => -3.6 + (7.2 * R) / Rmax, back = -3.6;
  const obs: V3[] = used.map((u) => [rarAx(u.gBar), rarAx(u.gObs), Z(u.R)]), pred: V3[] = used.map((u) => [rarAx(u.gBar), rarAx(rarPredict(u.gBar, gDagger)), Z(u.R)]);
  const curve: V3[] = Array.from({ length: 60 }, (_, k) => { const g = 10 ** (-12 + (4 * k) / 59); return [rarAx(g), rarAx(rarPredict(g, gDagger)), back] as V3; });
  const scatter = used.length ? rarScatterDex(used, gDagger) : NaN;
  const left = rows.filter((r) => r[0] > 0).length - used.length;
  return {
    spec: {
      extent: 5.6, flat: 'xy', camera: CAM_BOX,
      spheres: [...obs.map((p, i) => ({ p, r: 0.07, color: '#7df9ff', ...(i === obs.length - 1 ? { label: 'outermost' } : i === 0 ? { label: 'innermost' } : {}) })), tag([rarAx(1e-8), rarAx(1e-12), back], 'g from visible matter →'), tag([rarAx(1e-12), rarAx(1e-8), back], 'observed g ↑'), tag([rarAx(1e-12), rarAx(1e-12), 3.6], 'radius')],
      lines: [{ pts: curve, color: '#f5c76b', opacity: 0.6 }, { pts: [[rarAx(1e-12), rarAx(1e-12), back], [rarAx(1e-8), rarAx(1e-8), back]], color: GREY, dashed: true, opacity: 0.6 },
        ...(obs.length > 1 ? [{ pts: obs, color: '#7df9ff' }, { pts: pred, color: '#f5c76b', dashed: true }] : []), ...obs.map((p, i) => ({ pts: [p, pred[i]] as V3[], color: GREY, opacity: 0.5 })),
        { pts: [[rarAx(1e-12), rarAx(1e-12), back], [rarAx(1e-8), rarAx(1e-12), back]], color: FAINT }, { pts: [[rarAx(1e-12), rarAx(1e-12), back], [rarAx(1e-12), rarAx(1e-8), back]], color: FAINT }, { pts: [[rarAx(1e-12), rarAx(1e-12), back], [rarAx(1e-12), rarAx(1e-12), 3.6]], color: FAINT }],
    },
    readout: [
      ['galaxy', name], ['points drawn', `${used.length}${left ? ` (${left} left out: no positive visible-matter acceleration)` : ''}`], ['radius range', used.length ? `${sig(Math.min(...used.map((u) => u.R)), 3)}–${sig(Rmax, 3)} kpc` : '—'],
      ['scatter about the relation', used.length ? `${sig(scatter, 3)} dex` : '—'], ['g† (fixed, not fitted to this galaxy)', `${sig(gDagger, 3)} m/s²`],
      ['axes', 'right: log g from visible matter; up: log observed g (10⁻¹² to 10⁻⁸ m/s²); depth: radius, 0 to the last point'],
    ],
    description: `${name}: ${used.length} measured points (cyan) placed by the acceleration from visible matter (right), the observed acceleration (up) and the radius (depth). The dashed amber track is what the relation predicts for the same visible matter; the grey ties show the difference at each radius. Scatter ${used.length ? sig(scatter, 3) : '—'} dex. The faint curve at the back is the relation itself, the dashed line observed = visible.`,
  };
}
