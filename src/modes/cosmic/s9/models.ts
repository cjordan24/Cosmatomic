/**
 * Phase 32, Stage 9 (cosmic): pure scene models, one per route or tab. Each takes the route's own state (the same
 * address keys and data the page already uses) and returns a SceneSpec, a readout and a description. All numbers come
 * from the app's existing physics modules; anything drawn out of scale says so in its readout.
 */
import { CONSTANTS, PARSEC_M } from '@/core/constants/constants';
import { alfvenSpeed, debyeLengthM, ELECTRON_MASS, gyroFrequencyHz, thermalSpeed } from '@/core/physics/plasma';
import { perihelionAdvancePerOrbit, photonPath, schwarzschildRadius, staticTimeRate } from '@/core/physics/relativity';
import { lightDeflectionArcsec, perihelionArcsecPerCentury, RAD_ARCSEC } from '@/core/physics/grTests';
import { imageMagnifications, imagePositions, totalMagnification, deltaMag } from '@/core/physics/lensing';
import { ageGyr, angularDiameterDistanceMpc, comovingDistanceMpc, hubbleParameter, lookbackTimeGyr, luminosityDistanceMpc, particleHorizonMpc, redshiftAtAge, type Cosmology } from '@/core/physics/cosmology';
import { rarPredict, rarScatterDex } from '@/core/physics/rar';
import { cyclesBetween, iscoFrequency, chirpMass, orbitalSpeedOverC, separationAt, timeToCoalescence } from '@/core/physics/gravitationalWaves';
import { cmbTemperature } from '@/core/physics/cmb';
import { WIEN_B } from '@/core/physics/em/em';
import { skyOffsetArcsec } from '@/core/physics/darkMatter';
import { orbitPath } from '@/modes/cosmic/star-systems/exoplanets';
import { ring, ringXY, clamp, type S9Model, type SLine, type SSphere, type V3 } from './spec';

export const sig = (x: number, d = 3) => (Number.isFinite(x) ? (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0) ? x.toExponential(d - 1) : x.toLocaleString('en-US', { maximumSignificantDigits: d })) : '—');
export const fmtLen = (m: number) => (m >= 1e3 ? `${sig(m / 1e3)} km` : m >= 1 ? `${sig(m)} m` : m >= 1e-3 ? `${sig(m * 1e3)} mm` : `${sig(m * 1e6)} µm`);

// ------------------------------------------------------------------ plasma: gyration and Debye shielding
/** electron gyroradius r_L = v_te / (2π f_ce) (m) */
export const gyroRadiusM = (TeV: number, B: number) => thermalSpeed(TeV, ELECTRON_MASS) / (2 * Math.PI * gyroFrequencyHz(B));
/** n in cm⁻³, T in eV, B in gauss (the plasma page's own units) */
export function plasmaModel(nCm: number, TeV: number, Bg: number): S9Model {
  const n = nCm * 1e6, B = Bg * 1e-4;
  const rL = gyroRadiusM(TeV, B), lD = debyeLengthM(n, TeV);
  const big = Math.max(rL, lD), S = 2 / big;
  // to scale unless one length is under 1/40 of the other; then the smaller is drawn at 1/40 and the readout says so
  const draw = (L: number) => Math.max(L * S, 2 / 40);
  const R = draw(rL), D = draw(lD);
  const helix: V3[] = Array.from({ length: 361 }, (_, k) => { const t = (k / 360) * 4 * Math.PI; return [R * Math.cos(t), -2.4 + (t / (4 * Math.PI)) * 4.8, R * Math.sin(t)]; });
  const field: SLine[] = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => ({ pts: [[sx * 2.6, -2.6, sz * 2.6], [sx * 2.6, 2.6, sz * 2.6]] as V3[], color: '#3c5a8a', dashed: true, opacity: 0.6 })));
  const scaled = Math.min(rL, lD) / big < 1 / 40;
  return {
    spec: { extent: 3, flat: 'xz', spheres: [{ p: [0, 0, 0], r: D, color: '#5cf2a6', wire: true, opacity: 0.5, label: 'Debye sphere' }, { p: helix[360], r: 0.09, color: '#f5c76b', label: 'electron' }], lines: [{ pts: helix, color: '#f5c76b' }, ...field] },
    readout: [['electron gyroradius r_L', fmtLen(rL)], ['Debye length λ_D', fmtLen(lD)], ['r_L / λ_D', sig(rL / lD)], ['Alfvén speed', `${sig(alfvenSpeed(B, n) / 1e3)} km/s`], ['drawn', scaled ? 'the smaller length is enlarged to 1/40 of the larger' : 'to scale']],
    description: `An electron spirals along the magnetic field (vertical) with gyroradius ${fmtLen(rL)}; the green sphere is the Debye length, ${fmtLen(lD)}. Field ${sig(Bg)} G, density ${sig(nCm)} per cubic centimetre, temperature ${sig(TeV)} eV.`,
  };
}

// ------------------------------------------------------------------ relativity: radii around a Schwarzschild mass
/** dτ/dt of a static clock at r (units of r_s); null inside the horizon */
export const clockRate = (rRel: number) => (rRel > 1 ? Math.sqrt(1 - 1 / rRel) : null);
/** probe distance in scene units: true (r_s = 1) out to 4 r_s, then compressed logarithmically */
export const probeDraw = (rRel: number) => (rRel <= 4 ? rRel : 4 + 1.5 * Math.log10(rRel / 4));
export function relRadiiModel(rRel: number, gm = CONSTANTS.GMsun.value): S9Model {
  const rate = clockRate(rRel), x = probeDraw(rRel);
  const rs = schwarzschildRadius(gm);
  const check = staticTimeRate(gm, rRel * rs);
  return {
    spec: {
      extent: Math.max(5, x + 1), flat: 'xz',
      spheres: [{ p: [0, 0, 0], r: 1, color: '#111', label: 'horizon r_s' }, { p: [0, 0, 0], r: 1.02, color: '#ff7a90', wire: true, opacity: 0.35 }, { p: [x, 0, 0], r: 0.14, color: rate === null ? '#ff7a90' : '#5cf2a6', label: 'clock' }],
      lines: [{ pts: ring(1.5), color: '#f5c76b' }, { pts: ring(3), color: '#7df9ff', dashed: true }, { pts: [[0, 0, 0], [x, 0, 0]], color: '#9aa4b2', dashed: true, opacity: 0.6 }],
    },
    readout: [['probe radius', `${sig(rRel, 4)} r_s`], ['clock rate dτ/dt', rate === null ? 'inside the horizon: no static clock' : sig(rate, 5)], ['check (staticTimeRate)', check === null ? '—' : sig(check, 5)], ['photon sphere', '1.5 r_s (amber)'], ['ISCO', '3 r_s (dashed)'], ['drawn', rRel > 4 ? 'beyond 4 r_s the probe distance is compressed (log)' : 'to scale in r_s']],
    description: `Black horizon of radius r_s, amber photon-sphere ring at 1.5 r_s, dashed ISCO ring at 3 r_s; the clock at ${sig(rRel, 4)} r_s ticks at ${rate === null ? 'no static rate (inside the horizon)' : `${sig(rate, 4)} of the rate far away`}.`,
  };
}

// ------------------------------------------------------------------ relativity: light paths
export function relLightModel(b: number): S9Model {
  const path = photonPath(b, { dphi: 2e-3 });
  const pts: V3[] = path.points.filter(([x, y]) => Math.hypot(x, y) < 40).map(([x, y]) => [x, 0, -y] as V3);
  const crit = (3 * Math.sqrt(3)) / 2;
  return {
    spec: { extent: 10, flat: 'xz', spheres: [{ p: [0, 0, 0], r: 1, color: '#111', label: 'horizon' }, { p: [0, 0, 0], r: 1.02, color: '#ff7a90', wire: true, opacity: 0.35 }], lines: [{ pts: ring(1.5), color: '#f5c76b', opacity: 0.6 }, { pts: [[14, 0, -b], [-14, 0, -b]], color: '#9aa4b2', dashed: true, opacity: 0.4 }, { pts, color: '#7df9ff' }] },
    readout: [['impact parameter b', `${sig(b, 4)} r_s`], ['critical b', `${sig(crit, 4)} r_s`], ['outcome', path.outcome], ['closest approach', path.outcome === 'captured' ? 'crosses the horizon' : `${sig(path.rMin, 4)} r_s`]],
    description: `A light ray arrives with impact parameter ${sig(b, 4)} r_s (dashed: its straight line) and is ${path.outcome}; below ${sig(crit, 4)} r_s every ray is captured.`,
  };
}

// ------------------------------------------------------------------ tests of GR: Mercury's perihelion
export interface Orbit { aAu: number; e: number; LDot: number }
/** GR perihelion advance per orbit (arcsec) from relativity.ts's 6πGM/(c²a(1−e²)) */
export const advancePerOrbitArcsec = (o: Orbit) => perihelionAdvancePerOrbit(CONSTANTS.GMsun.value, o.aAu * CONSTANTS.au.value, o.e) * RAD_ARCSEC;
export function perihelionModel(o: Orbit, orbits: number, exaggeration: number): S9Model {
  const per = advancePerOrbitArcsec(o), drawnDeg = (per / 3600) * exaggeration;
  const S = 3.2 / (o.aAu * (1 + o.e));
  const lines: SLine[] = Array.from({ length: orbits }, (_, k) => ({ pts: orbitPath(o.aAu * S, o.e, k * drawnDeg, 120).map(([x, y]) => [x, 0, -y] as V3), color: k === orbits - 1 ? '#f5c76b' : '#7df9ff', opacity: k === orbits - 1 ? 1 : 0.35 + (0.4 * k) / Math.max(1, orbits - 1) }));
  const peri: V3[] = Array.from({ length: orbits }, (_, k) => { const w = (k * drawnDeg * Math.PI) / 180, r = o.aAu * S * (1 - o.e); return [r * Math.cos(w), 0, -r * Math.sin(w)]; });
  return {
    spec: { extent: 4.4, flat: 'xz', spheres: [{ p: [0, 0, 0], r: 0.22, color: '#ffd27a', label: 'Sun' }, ...peri.map((p, i) => ({ p, r: 0.06, color: i === orbits - 1 ? '#f5c76b' : '#b18cff' }))], lines },
    readout: [['GR advance per orbit', `${sig(per, 4)}″`], ['per century (eq. 75)', `${sig(perihelionArcsecPerCentury(o.aAu, o.e, o.LDot), 4)}″`], ['orbits drawn', String(orbits)], ['drawn turn per orbit', `${sig(drawnDeg, 3)}° (× ${sig(exaggeration)})`]],
    description: `${orbits} successive orbits of Mercury, each turned by the GR perihelion advance of ${sig(per, 3)} arcseconds multiplied by ${sig(exaggeration)} so the turn is visible; small dots mark each perihelion.`,
  };
}

// ------------------------------------------------------------------ tests of GR: starlight passing the Sun
export const DEFLECTION_EXAGGERATION = 20000;
export function grLightModel(bSolarRadii: number): S9Model {
  const alpha = lightDeflectionArcsec(CONSTANTS.GMsun.value, bSolarRadii * CONSTANTS.Rsun.value);
  const drawn = Math.min(0.6, (alpha / RAD_ARCSEC) * DEFLECTION_EXAGGERATION);
  const b = clamp(bSolarRadii * 0.25, 0.25, 5), L = 6;
  // incoming along +x towards −x at z = −b; after the Sun it bends towards the Sun by `drawn`
  const pts: V3[] = [[L, 0, -b], [0, 0, -b], [-L * Math.cos(drawn), 0, -b + L * Math.sin(drawn)]];
  return {
    spec: { extent: 6.4, flat: 'xz', spheres: [{ p: [0, 0, 0], r: 0.25, color: '#ffd27a', label: 'Sun' }], lines: [{ pts: [[L, 0, -b], [-L, 0, -b]], color: '#9aa4b2', dashed: true, opacity: 0.5 }, { pts, color: '#7df9ff' }] },
    readout: [['closest approach', `${sig(bSolarRadii)} R☉`], ['deflection (eq. 74)', `${sig(alpha, 4)}″`], ['drawn angle', `× ${DEFLECTION_EXAGGERATION.toLocaleString('en-US')}${drawn >= 0.6 ? ', capped' : ''}`], ['scaling', 'α ∝ 1/b']],
    description: `Starlight passing ${sig(bSolarRadii)} solar radii from the Sun's centre is bent by ${sig(alpha, 3)} arcseconds; the drawn bend is ${DEFLECTION_EXAGGERATION.toLocaleString('en-US')} times larger. The dashed line is the unbent path.`,
  };
}

// ------------------------------------------------------------------ compact objects: sizes
export interface SizedObject { id: string; name: string; kind: string; radiusKm: number; massSun: number; horizon: boolean }
/** drawn radius: logarithmic in km (labelled) */
export const sizeDraw = (km: number) => 0.12 + 0.22 * Math.log10(Math.max(1, km));
export function compactModel(objs: SizedObject[], selId: string | null): S9Model {
  const sorted = [...objs].sort((a, b) => a.radiusKm - b.radiusKm);
  let x = 0;
  const spheres: SSphere[] = [];
  const placed = sorted.map((o) => { const r = sizeDraw(o.radiusKm); x += r; const p: V3 = [x, 0, 0]; x += r + 0.25; return { o, p, r }; });
  const shift = x / 2;
  for (const { o, p, r } of placed) {
    const q: V3 = [p[0] - shift, 0, 0];
    spheres.push({ p: q, r, color: o.kind === 'black-hole' ? '#222' : o.kind === 'neutron-star' ? '#7df9ff' : '#f5f5ff', label: o.name });
    if (o.id === selId) spheres.push({ p: q, r: r * 1.25, color: '#f5c76b', wire: true, opacity: 0.8 });
  }
  const sel = objs.find((o) => o.id === selId) ?? null;
  const gmS = CONSTANTS.GMsun.value;
  return {
    spec: { extent: Math.max(3, shift + 0.5), flat: 'xz', spheres, lines: [] },
    readout: sel ? [['object', sel.name], [sel.horizon ? 'horizon radius (non-rotating)' : 'radius (published)', `${sig(sel.radiusKm)} km`], ['mass', `${sig(sel.massSun)} M☉`], ['compactness r_s / R', sig(schwarzschildRadius(sel.massSun * gmS) / 1e3 / sel.radiusKm)], ['drawn', 'radius on a log scale']] : [['objects', String(objs.length)], ['drawn', 'radius on a log scale; pick one to compare']],
    description: `${objs.length} compact objects side by side, smallest to largest, with radii drawn on a logarithmic scale${sel ? `; selected: ${sel.name}, ${sig(sel.radiusKm)} km` : ''}.`,
  };
}

// ------------------------------------------------------------------ lensing: point lens geometry
const LENS_S = 1.4; // θ_E in scene units
export function lensPlaneModel(bx: number, by: number): S9Model {
  const u = Math.max(1e-3, Math.hypot(bx, by)), ux = bx / u, uy = by / u;
  const [tp, tm] = imagePositions(u), [mp, mm] = imageMagnifications(u);
  const src: V3 = [bx * LENS_S, by * LENS_S, -6], obs: V3 = [0, 0, 6];
  const img = (t: number): V3 => [t * ux * LENS_S, t * uy * LENS_S, 0];
  return {
    spec: {
      extent: 6.5, flat: 'xy',
      spheres: [{ p: [0, 0, 0], r: 0.14, color: '#b18cff', label: 'lens' }, { p: src, r: 0.12, color: '#f5c76b', label: 'source' }, { p: img(tp), r: 0.1, color: '#5cf2a6', label: 'image +' }, { p: img(tm), r: 0.08, color: '#ff7a90', label: 'image −' }, { p: obs, r: 0.12, color: '#7df9ff', label: 'observer' }],
      lines: [{ pts: ringXY(LENS_S), color: '#b18cff', dashed: true }, { pts: [src, img(tp), obs], color: '#5cf2a6', opacity: 0.8 }, { pts: [src, img(tm), obs], color: '#ff7a90', opacity: 0.8 }, { pts: ringXY(1.2 * LENS_S, 64, -6), color: '#334', opacity: 0.5 }],
    },
    readout: [['source offset u', `${sig(u, 3)} θ_E`], ['image +', `${sig(tp, 3)} θ_E, µ = ${sig(mp, 3)}`], ['image −', `${sig(tm, 3)} θ_E, µ = ${sig(mm, 3)}`], ['total magnification', sig(totalMagnification(u), 4)]],
    description: `Schematic: observer, lens plane with the Einstein ring (dashed) and source plane. The source sits ${sig(u, 3)} Einstein radii from the axis; two images appear at ${sig(tp, 3)} and ${sig(tm, 3)} Einstein radii, total magnification ${sig(totalMagnification(u), 3)}.`,
  };
}
export function lensCurveModel(umin: number): S9Model {
  const track: V3[] = [[-2.5 * LENS_S, umin * LENS_S, 0], [2.5 * LENS_S, umin * LENS_S, 0]];
  const mu = totalMagnification(umin);
  return {
    spec: { extent: 4, flat: 'xy', spheres: [{ p: [0, 0, 0], r: 0.14, color: '#b18cff', label: 'lens' }, { p: [0, umin * LENS_S, 0], r: 0.12, color: '#f5c76b', label: 'closest approach' }], lines: [{ pts: ringXY(LENS_S), color: '#b18cff', dashed: true }, { pts: track, color: '#f5c76b' }, { pts: [[0, 0, 0], [0, umin * LENS_S, 0]], color: '#9aa4b2', dashed: true }] },
    readout: [['impact u_min', `${sig(umin, 3)} θ_E`], ['peak magnification', sig(mu, 4)], ['peak brightening', `${sig(-deltaMag(mu), 3)} mag`]],
    description: `The source crosses the lens plane along a straight track ${sig(umin, 3)} Einstein radii from the lens (dashed ring: Einstein radius); at closest approach it is magnified ${sig(mu, 3)} times.`,
  };
}

// ------------------------------------------------------------------ galaxies: differential rotation
/** km/s → kpc per Myr */
export const KMS_KPC_PER_MYR = (1e3 * 3.15576e13) / (PARSEC_M * 1e3);
export interface RingPoint { R: number; vObs: number; vBar: number }
export const ringAngle = (v: number, R: number, tMyr: number) => (v * KMS_KPC_PER_MYR * tMyr) / R;
export function galaxyModel(name: string, rings: RingPoint[], tMyr: number): S9Model {
  const Rmax = Math.max(...rings.map((r) => r.R)), S = 4.5 / Rmax;
  const spheres: SSphere[] = [], obs: V3[] = [], bar: V3[] = [];
  for (const r of rings) {
    const a = ringAngle(r.vObs, r.R, tMyr), b = ringAngle(r.vBar, r.R, tMyr);
    const po: V3 = [r.R * S * Math.cos(a), 0, -r.R * S * Math.sin(a)], pb: V3 = [r.R * S * Math.cos(b), 0, -r.R * S * Math.sin(b)];
    obs.push(po); bar.push(pb);
    spheres.push({ p: po, r: 0.07, color: '#ffffff' }, { p: pb, r: 0.06, color: '#f5c76b', wire: true });
  }
  const outer = rings.reduce((m, r) => (r.R > m.R ? r : m), rings[0]);
  const periodMyr = (2 * Math.PI * outer.R) / (outer.vObs * KMS_KPC_PER_MYR);
  return {
    spec: { extent: 5, flat: 'xz', spheres: [{ p: [0, 0, 0], r: 0.12, color: '#ffd27a' }, ...spheres], lines: [{ pts: [[0, 0, 0], ...obs], color: '#ffffff', opacity: 0.8 }, { pts: [[0, 0, 0], ...bar], color: '#f5c76b', dashed: true, opacity: 0.8 }, { pts: ring(4.5, 96), color: '#1c2a4a' }, { pts: [[0, 0, 0], [4.6, 0, 0]], color: '#334', dashed: true }] },
    readout: [['galaxy', name], ['time since start', `${sig(tMyr)} Myr`], ['outermost point', `R = ${sig(outer.R)} kpc, V_obs = ${sig(outer.vObs)} km/s, V_bar = ${sig(outer.vBar)} km/s`], ['outer orbit (observed speed)', `${sig(periodMyr)} Myr`], ['outer angle: observed vs visible only', `${sig((ringAngle(outer.vObs, outer.R, tMyr) * 180) / Math.PI)}° vs ${sig((ringAngle(outer.vBar, outer.R, tMyr) * 180) / Math.PI)}°`]],
    description: `${name}: one tracer per measured radius, all starting on the dashed line. After ${sig(tMyr)} million years the white tracers (observed speeds) and amber rings (speeds from visible matter only) have turned by different angles; the gap grows outward.`,
  };
}

// ------------------------------------------------------------------ nebulae: distance ruler
export interface Placed { id: string; name: string; pc: number }
export const distX = (pc: number, log: boolean, maxPc: number) => (log ? -4 + (8 * Math.log10(Math.max(1, pc))) / Math.log10(Math.max(10, maxPc)) : -4 + (8 * pc) / maxPc);
export function nebulaeModel(items: Placed[], selId: string | null, log: boolean): S9Model {
  const maxPc = Math.max(...items.map((i) => i.pc));
  const spheres: SSphere[] = items.map((it, k) => ({ p: [distX(it.pc, log, maxPc), 0, (k % 2 ? 0.6 : -0.6)] as V3, r: it.id === selId ? 0.2 : 0.13, color: it.id === selId ? '#f5c76b' : '#b18cff', label: it.name }));
  const ticks = (log ? [1, 10, 100, 1000, 1e4] : [0, maxPc / 4, maxPc / 2, (3 * maxPc) / 4, maxPc]).filter((t) => t <= maxPc * 1.0001);
  const sel = items.find((i) => i.id === selId) ?? null;
  return {
    spec: { extent: 4.6, flat: 'xz', spheres: [{ p: [-4, 0, 0], r: 0.1, color: '#ffd27a', label: 'Sun' }, ...spheres], lines: [{ pts: [[-4, 0, 0], [4, 0, 0]], color: '#9aa4b2' }, ...ticks.map((t) => ({ pts: [[distX(t, log, maxPc), 0, -0.25], [distX(t, log, maxPc), 0, 0.25]] as V3[], color: '#9aa4b2' }))] },
    readout: [['nebulae with a distance', String(items.length)], ['axis', log ? 'log₁₀ distance (ticks 1, 10, 100, 1000, 10 000 pc)' : 'linear distance'], ...(sel ? [['selected', `${sel.name}: ${sig(sel.pc)} pc`] as [string, string]] : [])],
    description: `Nebulae placed by their published distance from the Sun along one ${log ? 'logarithmic' : 'linear'} axis. Directions on the sky are not modelled: the objects alternate sides only to keep labels apart.${sel ? ` Selected: ${sel.name}, ${sig(sel.pc)} pc.` : ''}`,
  };
}

// ------------------------------------------------------------------ universe: distances to a redshift, expansion history
export function universeShellModel(z: number, c: Cosmology): S9Model {
  const hor = particleHorizonMpc(c), dc = comovingDistanceMpc(z, c), S = 5 / hor;
  return {
    spec: { extent: 5.5, flat: 'xz', spheres: [{ p: [0, 0, 0], r: 0.08, color: '#7df9ff', label: 'us' }, { p: [0, 0, 0], r: Math.max(0.02, dc * S), color: '#f5c76b', wire: true, opacity: 0.55, label: `z = ${sig(z)}` }], lines: [{ pts: ring(5), color: '#9aa4b2', dashed: true }, { pts: ring(comovingDistanceMpc(1, c) * S), color: '#5cf2a6', opacity: 0.5 }, { pts: ring(comovingDistanceMpc(1090, c) * S), color: '#ff7a90', opacity: 0.6 }] },
    readout: [['redshift z', sig(z, 4)], ['comoving distance', `${sig(dc)} Mpc`], ['luminosity distance', `${sig(luminosityDistanceMpc(z, c))} Mpc`], ['angular-diameter distance', `${sig(angularDiameterDistanceMpc(z, c))} Mpc`], ['lookback time', `${sig(lookbackTimeGyr(z, c))} Gyr`], ['model', c.name]],
    description: `Comoving distances to scale: the amber shell is redshift ${sig(z, 3)} at ${sig(dc)} Mpc; green ring z = 1, red ring z = 1090 (last scattering), dashed ring the particle horizon, ${sig(hor)} Mpc. ${c.name}.`,
  };
}
export function universeHistoryModel(tGyr: number, c: Cosmology): S9Model {
  const now = ageGyr(0, c), t = clamp(tGyr, 0.05, now);
  const z = t >= now - 1e-9 ? 0 : redshiftAtAge(t, c) ?? 0, a = 1 / (1 + z);
  const pts: V3[] = [], ref: V3[] = [];
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let k = -1; k <= 1; k++) { pts.push([i * 1.6 * a, k * 1.6 * a, j * 1.6 * a]); ref.push([i * 1.6, k * 1.6, j * 1.6]); }
  return {
    spec: { extent: 4, flat: 'xz', spheres: [], lines: [{ pts: [[-1.6 * 2 * a, 0, 0], [1.6 * 2 * a, 0, 0]], color: '#f5c76b' }], points: [{ pts: ref, color: '#334866', size: 0.06 }, { pts, color: '#7df9ff', size: 0.12 }] },
    readout: [['cosmic time', `${sig(t)} Gyr (today ${sig(now)})`], ['redshift', sig(z, 4)], ['scale factor a = 1/(1+z)', sig(a, 4)], ['H(z)', `${sig(hubbleParameter(z, c))} km/s/Mpc`], ['model', c.name]],
    description: `A comoving grid of markers (faint: today's spacing) shrunk by the scale factor ${sig(a, 3)} at ${sig(t)} billion years, redshift ${sig(z, 3)}. ${c.name}.`,
  };
}

// ------------------------------------------------------------------ distance ladder: parallax
export const parallaxMas = (dPc: number) => 1000 / dPc;
export function parallaxModel(dPc: number): S9Model {
  const D = 1.5 + 2.2 * Math.log10(Math.max(1, dPc)) / 4;
  const star: V3 = [0, 0, -Math.min(6, 1.2 + D)];
  return {
    spec: { extent: 6.5, flat: 'xz', spheres: [{ p: [0, 0, 0], r: 0.18, color: '#ffd27a', label: 'Sun' }, { p: [1, 0, 0], r: 0.08, color: '#4f8fe6', label: 'Earth (January)' }, { p: [-1, 0, 0], r: 0.08, color: '#4f8fe6', label: 'Earth (July)' }, { p: star, r: 0.12, color: '#f5c76b', label: 'star' }], lines: [{ pts: ring(1), color: '#4f8fe6', opacity: 0.6 }, { pts: [[1, 0, 0], star], color: '#5cf2a6' }, { pts: [[-1, 0, 0], star], color: '#5cf2a6' }, { pts: [[0, 0, 0], star], color: '#9aa4b2', dashed: true }] },
    readout: [['distance', `${sig(dPc)} pc`], ['parallax ϖ = 1/d', `${sig(parallaxMas(dPc))} mas`], ['baseline', '1 au (Earth–Sun)'], ['drawn', 'distance compressed (log); the angle is not to scale']],
    description: `The Sun, Earth's orbit (radius 1 au) and a star ${sig(dPc)} parsecs away; sight lines from opposite sides of the orbit meet at the star. Its parallax is ${sig(parallaxMas(dPc))} milliarcseconds; the drawn angle is enlarged.`,
  };
}

// ------------------------------------------------------------------ CMB: temperature at a redshift
export function cmbModel(z: number, T0: number, c: Cosmology): S9Model {
  const zls = 1090, S = 5 / comovingDistanceMpc(zls, c), dc = comovingDistanceMpc(z, c);
  const T = cmbTemperature(z, T0), lam = WIEN_B / T;
  return {
    spec: { extent: 5.5, flat: 'xz', spheres: [{ p: [0, 0, 0], r: 0.08, color: '#7df9ff', label: 'us' }, { p: [0, 0, 0], r: 5, color: '#ff7a90', wire: true, opacity: 0.2, label: 'last scattering' }, { p: [0, 0, 0], r: Math.max(0.02, dc * S), color: '#f5c76b', wire: true, opacity: 0.6, label: `z = ${sig(z)}` }], lines: [] },
    readout: [['redshift z', sig(z, 4)], ['T(z) = T₀(1 + z)', `${sig(T, 4)} K`], ['Wien peak wavelength', lam >= 1e-3 ? `${sig(lam * 1e3, 3)} mm` : `${sig(lam * 1e6, 3)} µm`], ['comoving distance of that shell', `${sig(dc)} Mpc`], ['age then', `${sig(ageGyr(z, c) * 1e3)} Myr`]],
    description: `The amber shell is where light of redshift ${sig(z, 3)} was emitted (comoving distance ${sig(dc)} Mpc, to scale against the red last-scattering sphere at z = 1090). The background there was ${sig(T, 3)} kelvin.`,
  };
}

// ------------------------------------------------------------------ dark matter: Bullet Cluster components
export interface BulletIn { id: string; label: string; ra: string; dec: string; MX: [number, number]; Mstar: [number, number]; kappa: [number, number] }
export type BulletQty = 'MX' | 'Mstar' | 'kappa';
export const BULLET_LABEL: Record<BulletQty, string> = { MX: 'X-ray gas mass', Mstar: 'stellar mass', kappa: 'lensing convergence κ' };
export function bulletModel(comps: BulletIn[], qty: BulletQty): S9Model {
  const ref = comps[0];
  const off = comps.map((c) => skyOffsetArcsec(ref, c));
  const span = Math.max(1, ...off.map((o) => Math.hypot(o.east, o.north)));
  const vmax = Math.max(...comps.map((c) => c[qty][0]));
  const S = 4 / span;
  const spheres: SSphere[] = comps.map((c, i) => ({ p: [-off[i].east * S, 0, -off[i].north * S] as V3, r: 0.15 + 0.85 * Math.cbrt(Math.max(0, c[qty][0]) / vmax), color: qty === 'MX' ? '#ff7a90' : qty === 'Mstar' ? '#f5f5ff' : '#b18cff', opacity: 0.85, label: c.label }));
  return {
    spec: { extent: 5, flat: 'xz', spheres, lines: [{ pts: spheres.map((s) => s.p), color: '#334', dashed: true }] },
    readout: [['shown', BULLET_LABEL[qty]], ...comps.map((c) => [c.label, `${c[qty][0]} ± ${c[qty][1]}`] as [string, string])],
    description: `Bullet Cluster components placed by their published sky positions (east to the left, north up in the flat view); sphere size grows with the cube root of the ${BULLET_LABEL[qty]} (Clowe et al. 2006 Table 2).`,
  };
}

// ------------------------------------------------------------------ dark matter or modified gravity: RAR residuals
export interface Acc { gObs: number; gBar: number }
export function rarModel(points: Acc[], gDagger: number): S9Model {
  const X = (g: number) => (Math.log10(g) + 11) * 1.6, Y = (g: number) => (Math.log10(g) + 11) * 1.6;
  const pts: V3[] = points.map((p) => [X(p.gBar) - 3, Y(p.gObs) - 3, (Math.log10(p.gObs) - Math.log10(rarPredict(p.gBar, gDagger))) * 8]);
  const curve: V3[] = Array.from({ length: 60 }, (_, k) => { const g = 10 ** (-12 + (4 * k) / 59); return [X(g) - 3, Y(rarPredict(g, gDagger)) - 3, 0] as V3; });
  const oneToOne: V3[] = [[X(1e-12) - 3, Y(1e-12) - 3, 0], [X(1e-8) - 3, Y(1e-8) - 3, 0]];
  const s = rarScatterDex(points, gDagger);
  return {
    spec: { extent: 4.5, flat: 'xy', spheres: [], lines: [{ pts: curve, color: '#7df9ff' }, { pts: oneToOne, color: '#9aa4b2', dashed: true }], points: [{ pts, color: '#f5c76b', size: 0.05 }] },
    readout: [['g† (the relation’s scale)', `${sig(gDagger, 3)} m/s²`], ['points', String(points.length)], ['scatter about the relation', `${sig(s, 3)} dex`], ['depth axis', 'residual log g_obs − log g_pred, × 8']],
    description: `${points.length} SPARC points: right is the acceleration from visible matter, up the observed acceleration, depth the residual from the relation with g† = ${sig(gDagger, 3)} metres per second squared. Scatter ${sig(s, 3)} dex. The dashed line is g_obs = g_bar.`,
  };
}

// ------------------------------------------------------------------ gravitational waves: the inspiral
export function chirpModel(m1: number, m2: number, fGw: number): S9Model {
  const M = m1 + m2, fIsco = iscoFrequency(M), f = clamp(fGw, 5, fIsco);
  const a = separationAt(M, f), fLow = f * 0.55, aLow = separationAt(M, fLow);
  const rs = schwarzschildRadius(M * CONSTANTS.GMsun.value);
  const S = 4 / aLow;
  const n = 400, orbitsBetween = cyclesBetween(chirpMass(m1, m2), fLow, f) / 2;
  const spiral1: V3[] = [], spiral2: V3[] = [];
  for (let k = 0; k <= n; k++) {
    const fk = fLow * (f / fLow) ** (k / n), ak = separationAt(M, fk) * S, ph = 2 * Math.PI * (cyclesBetween(chirpMass(m1, m2), fLow, fk) / 2);
    spiral1.push([(ak * m2) / M * Math.cos(ph), 0, -(ak * m2) / M * Math.sin(ph)]);
    spiral2.push([-(ak * m1) / M * Math.cos(ph), 0, (ak * m1) / M * Math.sin(ph)]);
  }
  const r1 = Math.max(0.06, (schwarzschildRadius(m1 * CONSTANTS.GMsun.value) * S)), r2 = Math.max(0.06, (schwarzschildRadius(m2 * CONSTANTS.GMsun.value) * S));
  return {
    spec: { extent: 4.5, flat: 'xz', spheres: [{ p: spiral1[n], r: r1, color: '#7df9ff', label: `${sig(m1)} M☉` }, { p: spiral2[n], r: r2, color: '#b18cff', label: `${sig(m2)} M☉` }], lines: [{ pts: spiral1, color: '#7df9ff', opacity: 0.7 }, { pts: spiral2, color: '#b18cff', opacity: 0.7 }] },
    readout: [['GW frequency', `${sig(f)} Hz (ISCO ${sig(fIsco)} Hz)`], ['separation', `${sig(a / 1e3)} km = ${sig(a / rs)} r_s`], ['orbital speed v/c', sig(orbitalSpeedOverC(M, f), 3)], ['time to coalescence (0PN)', `${sig(timeToCoalescence(chirpMass(m1, m2), f))} s`], ['orbits drawn', `${sig(orbitsBetween)} (from ${sig(fLow)} Hz)`]],
    description: `Two black holes of ${sig(m1)} and ${sig(m2)} solar masses spiral in (leading-order inspiral, source frame). At a gravitational-wave frequency of ${sig(f)} Hz they are ${sig(a / 1e3)} km apart; the paths show the last ${sig(orbitsBetween)} orbits. Merger and ringdown are not modelled.`,
  };
}

// ------------------------------------------------------------------ HR: colour–magnitude–distance cloud
export interface CmdIn { colour: number; absG: number; plx: number }
export const cmdXYZ = (s: CmdIn): V3 => [(s.colour - 0.8) * 3, -(s.absG - 10) / 2.5, -4 + (8 * (1000 / s.plx)) / 20];
export function hrCloudModel(stars: CmdIn[], maxPc: number): S9Model {
  const shown = stars.filter((s) => 1000 / s.plx <= maxPc);
  return {
    spec: { extent: 5, flat: 'xy', spheres: [], lines: [{ pts: [[-3, -4.5, -4], [-3, 4.5, -4]], color: '#334' }, { pts: [[-3, -4.5, -4], [3.5, -4.5, -4]], color: '#334' }, { pts: [[-3, -4.5, -4], [-3, -4.5, 4]], color: '#334' }], points: [{ pts: shown.map(cmdXYZ), color: '#f5c76b', size: 0.07 }] },
    readout: [['distance cut', `≤ ${sig(maxPc)} pc`], ['stars shown', `${shown.length} of ${stars.length}`], ['axes', 'right: G − RP colour; up: brighter (absolute G); depth: distance 0–20 pc']],
    description: `${shown.length} CNS5 stars within ${sig(maxPc)} parsecs drawn by colour (right is redder), absolute brightness (up is brighter) and distance (depth). The main sequence is a band in colour and brightness at every depth.`,
  };
}

// ------------------------------------------------------------------ exoplanets: a system's orbits
export interface PlanetOrbit { seq: number; name: string; a: number; e: number; omega: number; iDeg: number | null; P: number | null }
export function planetsModel(planets: PlanetOrbit[], selSeq: number | null, tilt: boolean): S9Model {
  const amax = Math.max(...planets.map((p) => p.a * (1 + p.e))), S = 4.5 / amax;
  const tiltOf = (p: PlanetOrbit) => (tilt && p.iDeg !== null ? ((p.iDeg - 90) * Math.PI) / 180 : 0);
  const to = (x: number, y: number, t: number): V3 => [x, -y * Math.sin(t), -y * Math.cos(t)];
  const lines: SLine[] = planets.map((p) => ({ pts: orbitPath(p.a * S, p.e, p.omega, 160).map(([x, y]) => to(x, y, tiltOf(p))), color: p.seq === selSeq ? '#f5c76b' : '#7df9ff', opacity: p.seq === selSeq ? 1 : 0.6 }));
  const spheres: SSphere[] = [{ p: [0, 0, 0], r: 0.16, color: '#ffd27a', label: 'star' }, ...planets.map((p) => { const [x, y] = orbitPath(p.a * S, p.e, p.omega, 4)[0]; return { p: to(x, y, tiltOf(p)), r: p.seq === selSeq ? 0.12 : 0.08, color: p.seq === selSeq ? '#f5c76b' : '#7df9ff', label: p.name }; })];
  const sel = planets.find((p) => p.seq === selSeq) ?? null;
  return {
    spec: { extent: 5, flat: 'xz', spheres, lines },
    readout: [['planets with a and e', String(planets.length)], ...(sel ? [['selected', sel.name], ['a', `${sig(sel.a, 4)} au`], ['e', sig(sel.e, 3)], ['period', sel.P === null ? '—' : `${sig(sel.P, 4)} d`], ['inclination', sel.iDeg === null ? 'not measured' : `${sig(sel.iDeg, 3)}°`]] as [string, string][] : []), ['tilt', tilt ? 'orbits tilted by their published inclination (edge-on = 90°)' : 'all drawn face-on']],
    description: `${planets.length} orbits to scale in astronomical units, each planet drawn at periastron${tilt ? ', tilted by its inclination where one is published' : ''}.${sel ? ` Selected: ${sel.name}, a = ${sig(sel.a, 3)} au, e = ${sig(sel.e, 2)}.` : ''}`,
  };
}
