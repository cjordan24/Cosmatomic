/**
 * Universe map, Phase 28: the layers between the planets and the last-scattering surface that Gate 10.8 left empty.
 * Every position is built from bundled, sourced quantities (datasets/astronomical/universe-map-facts.json, curated from
 * research/phase28, and universe-map-deep.json / universe-map-survey.json from VizieR, SIMBAD and NED):
 *  - Voyager boundary crossings: the JPL Horizons trajectory evaluated on the crossing dates NASA gives.
 *  - Kuiper Belt and Oort Cloud: point samples spread over the ranges NASA states (illustrative: the clouds are not mapped).
 *  - Spiral arms: Reid et al. (2019) Table 2 log-periodic fits, drawn over each arm's fitted azimuth range only.
 *  - Bar and bulge: Bland-Hawthorn & Gerhard (2016) angle, scale lengths and long-bar half-length.
 *  - Globular clusters: Baumgardt et al. (2019) distances and positions.
 *  - Groups and clusters: SBF / TRGB / Fundamental-Plane distances where measured, otherwise redshift → comoving distance.
 *  - The 2MASS Redshift Survey and SDSS DR16 quasars: redshift → comoving distance (Planck 2018), i.e. redshift space.
 *  - The most distant galaxies and quasars: spectroscopic redshifts → comoving distance today.
 */
import { CONSTANTS } from '@/core/constants/constants';
import { PLANCK18, comovingDistanceMpc, lookbackTimeGyr } from '@/core/physics/cosmology';
import { heliocentric } from '@/modes/cosmic/solar-system/ephemeris';
import type { Vec3 } from '@/modes/cosmic/star-systems/stars';
import factsData from '@datasets/astronomical/universe-map-facts.json';
import deep from '@datasets/astronomical/universe-map-deep.json';
import { AU, PC, eclipticToGalactic, fromRaDec, type MapObject } from './mapData';

// ---------------------------------------------------------------- facts
export interface MapFact { id: string; value: unknown; unit: string | null; uncertainty?: string; quote: string; where: string; source: string; object?: string; note?: string }
export const FACTS = (factsData as unknown as { facts: Record<string, MapFact> }).facts;
export const fact = (id: string): MapFact => { const f = FACTS[id]; if (!f) throw new Error(`missing universe-map fact ${id}`); return f; };
export const fv = (id: string): number => { const v = fact(id).value; if (typeof v !== 'number') throw new Error(`fact ${id} is not a number`); return v; };
/** Both ends of a range fact such as "2000–5000" (en dash). */
export const frange = (id: string): [number, number] => { const v = String(fact(id).value).replace(/,/g, ''); const m = v.match(/^([\d.]+)\s*[–-]\s*([\d.]+)$/); if (!m) throw new Error(`fact ${id} is not a range`); return [Number(m[1]), Number(m[2])]; };

interface Named { ra: number; dec: number; resolver: string; refPos: string | null; simbadName: string }
const NAMED = (deep as unknown as { named: Record<string, Named> }).named;
const posSource = (n: Named) => (n.resolver === 'NED' ? 'nasa-ipac-ned' : 'simbad');
const MPC = 1e6 * PC;
const C_KMS = CONSTANTS.c.value / 1000;

// ---------------------------------------------------------------- redshift → comoving distance (interpolated table)
const ZGRID: number[] = [], DGRID: number[] = [];
for (let i = 0; i <= 400; i++) { const z = i < 200 ? (i / 200) * 0.2 : 0.2 + ((i - 200) / 200) * 15; ZGRID.push(z); DGRID.push(comovingDistanceMpc(z, PLANCK18)); }
/** Comoving distance today (m) for redshift z in the Planck 2018 cosmology (linear interpolation of a 401-point table, z ≤ 15.2). */
export function comovingM(z: number): number {
  if (z <= 0) return 0;
  let i = 1; while (i < ZGRID.length - 1 && ZGRID[i] < z) i++;
  const t = (z - ZGRID[i - 1]) / (ZGRID[i] - ZGRID[i - 1]);
  return (DGRID[i - 1] + t * (DGRID[i] - DGRID[i - 1])) * MPC;
}

// ---------------------------------------------------------------- the Sun's outer realm
const jdOf = (iso: string) => Date.parse(`${iso}T12:00:00Z`) / 86400000 + 2440587.5;
export function boundaryCrossings(): MapObject[] {
  const rows: [string, string, string, string, string][] = [
    ['v1-ts', 'Voyager 1 crosses the termination shock', 'voyager-1', 'voyager1-termination-shock-date', 'voyager1-termination-shock-distance'],
    ['v2-ts', 'Voyager 2 crosses the termination shock', 'voyager-2', 'voyager2-termination-shock-date', 'voyager2-termination-shock-distance'],
    ['v1-hp', 'Voyager 1 crosses the heliopause', 'voyager-1', 'voyager1-heliopause-date', 'voyager1-heliopause-distance'],
    ['v2-hp', 'Voyager 2 crosses the heliopause', 'voyager-2', 'voyager2-heliopause-date', 'voyager2-heliopause-distance'],
  ];
  return rows.flatMap(([id, name, craft, dateId, distId]) => {
    const date = String(fact(dateId).value), p = eclipticToGalactic(heliocentric(craft, jdOf(date)).map((x) => x * 1000) as Vec3);
    if (!p.every(Number.isFinite)) return [];
    const d = Math.hypot(...p);
    return [{ id: `boundary-${id}`, name, kind: 'boundary' as const, pos: p, distance: d, note: `${date}; NASA gives ${fv(distId)} AU, the JPL Horizons trajectory gives ${(d / AU).toFixed(1)} AU on that date`, sources: [fact(dateId).source, fact(distId).source, 'jpl-horizons'], route: `#/cosmic/${craft}` }];
  });
}
/** Deterministic pseudo-random numbers. */
const rng = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return (s + 0.5) / 4294967296; }; };
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r());
/** Kuiper Belt: points spread uniformly in radius between NASA's inner and outer edges, near the ecliptic (illustrative thickness). */
export function kuiperSample(n = 3000): Float32Array {
  const r = rng(11), a = fv('kuiper-belt-inner-edge') * AU, b = fv('kuiper-belt-main-outer-edge') * AU, out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const R = a + (b - a) * r(), phi = 2 * Math.PI * r(), z = 0.08 * R * gauss(r);
    const g = eclipticToGalactic([R * Math.cos(phi), R * Math.sin(phi), z]); out.set(g, 3 * i);
  }
  return out;
}
/** Oort Cloud: an isotropic shell, log-uniform in radius between NASA's inner (2,000 AU) and outer (100,000 AU) figures. */
export const OORT_RANGE_AU: [number, number] = [frange('oort-cloud-inner-edge')[0], frange('oort-cloud-outer-edge')[1]];
export function oortSample(n = 5000): Float32Array {
  const r = rng(23), [a, b] = OORT_RANGE_AU.map((x) => Math.log(x * AU)), out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const R = Math.exp(a + (b - a) * r()), u = 2 * r() - 1, phi = 2 * Math.PI * r(), s = Math.sqrt(1 - u * u);
    out[3 * i] = R * s * Math.cos(phi); out[3 * i + 1] = R * s * Math.sin(phi); out[3 * i + 2] = R * u;
  }
  return out;
}

// ---------------------------------------------------------------- the Milky Way: spiral arms (Reid et al. 2019)
export const ARMS: { id: string; name: string }[] = [
  { id: '3kpc-n', name: '3-kpc arm (near)' }, { id: 'norma', name: 'Norma arm' }, { id: 'sct-cen', name: 'Scutum–Centaurus arm' },
  { id: 'sgr-car', name: 'Sagittarius–Carina arm' }, { id: 'local', name: 'Local (Orion) arm' }, { id: 'perseus', name: 'Perseus arm' }, { id: 'outer', name: 'Outer arm' },
];
const R0_REID = fv('reid19-table2-r0') * 1e3 * PC;
/** Heliocentric Galactic position (m) of Galactocentric radius R (m) and Reid azimuth β (deg; 0 toward the Sun, increasing with rotation). */
export const fromGalactocentric = (R: number, betaDeg: number, z = 0): Vec3 => { const b = (betaDeg * Math.PI) / 180; return [R0_REID - R * Math.cos(b), R * Math.sin(b), z]; };
/** R(β) of one arm: ln(R/R_kink) = −(β − β_kink) tan ψ, with ψ< before the kink and ψ> after it. */
export function armRadius(arm: string, betaDeg: number): number {
  const bk = fv(`reid19-${arm}-beta-kink`), rk = fv(`reid19-${arm}-r-kink`) * 1e3 * PC;
  const psi = fv(betaDeg <= bk ? `reid19-${arm}-pitch-before` : `reid19-${arm}-pitch-after`);
  return rk * Math.exp(-((betaDeg - bk) * Math.PI / 180) * Math.tan((psi * Math.PI) / 180));
}
export const armRange = (arm: string): [number, number] => [fv(`reid19-${arm}-beta-min`), fv(`reid19-${arm}-beta-max`)];
/** Points along every arm over its fitted azimuth range, spread across the arm by its Table 2 width (Gaussian σ). */
export function armSample(perKpc = 60): { points: Float32Array; labels: MapObject[] } {
  const r = rng(5), pts: number[] = [], labels: MapObject[] = [];
  for (const a of ARMS) {
    const [b0, b1] = armRange(a.id), w = fv(`reid19-${a.id}-width`) * 1e3 * PC;
    const len = (armRadius(a.id, (b0 + b1) / 2) * ((b1 - b0) * Math.PI) / 180) / (1e3 * PC), n = Math.max(40, Math.round(len * perKpc));
    for (let i = 0; i < n; i++) {
      const beta = b0 + (b1 - b0) * r(), R = armRadius(a.id, beta) + w * gauss(r);
      pts.push(...fromGalactocentric(R, beta, w * 0.3 * gauss(r)));
    }
    const mid = (b0 + b1) / 2, p = fromGalactocentric(armRadius(a.id, mid), mid);
    labels.push({ id: `arm-${a.id}`, name: a.name, kind: 'arm', pos: p, distance: Math.hypot(...p), note: `log-periodic spiral fitted to maser parallaxes, drawn over its fitted azimuth range β = ${b0}° to ${b1}° (R₀ = ${fv('reid19-table2-r0')} kpc); width ${fv(`reid19-${a.id}-width`)} kpc at the kink`, sources: ['reid-2019-arms'], route: null });
  }
  return { points: new Float32Array(pts), labels };
}

// ---------------------------------------------------------------- the bar and bulge (Bland-Hawthorn & Gerhard 2016)
/** Unit vector of the bar's near end from the Galactic Centre: angle φ from the Sun–Centre line, near end at l > 0. */
export const barAxis = (phiDeg: number): Vec3 => { const p = (phiDeg * Math.PI) / 180; return [-Math.cos(p), Math.sin(p), 0]; };
export const BAR_ANGLE = fv('bhg16-bp-bar-angle');
export const LONG_BAR = { halfLength: fv('bhg16-long-bar-half-length') * 1e3 * PC, angleRange: [28, 33] as [number, number] };
/** Box/peanut bulge: exponential profiles along the bar axes with the measured scale lengths (0.70 : 0.44 : 0.18 kpc), inside the ±2.2 × 1.4 × 1.2 kpc box. */
export function bulgeSample(centre: Vec3, n = 6000): Float32Array {
  const r = rng(31), [sx, sy, sz] = [0.7, 0.44, 0.18].map((k) => k * 1e3 * PC), [bx, by, bz] = [2.2, 1.4, 1.2].map((k) => k * 1e3 * PC);
  const u = barAxis(BAR_ANGLE), v: Vec3 = [-u[1], u[0], 0], out = new Float32Array(n * 3);
  const lap = (s: number, lim: number) => { let x: number; do x = (r() < 0.5 ? -1 : 1) * -s * Math.log(r()); while (Math.abs(x) > lim); return x; };
  for (let i = 0; i < n; i++) {
    const a = lap(sx, bx), b = lap(sy, by), c = lap(sz, bz);
    out[3 * i] = centre[0] + a * u[0] + b * v[0]; out[3 * i + 1] = centre[1] + a * u[1] + b * v[1]; out[3 * i + 2] = centre[2] + c;
  }
  return out;
}

// ---------------------------------------------------------------- globular clusters (Baumgardt et al. 2019)
const GC_NAMES: Record<string, string> = { 'NGC 104': '47 Tucanae (NGC 104)', 'NGC 5139': 'Omega Centauri (NGC 5139)', 'NGC 6205': 'M13 (NGC 6205)', 'NGC 6121': 'M4 (NGC 6121)', 'NGC 7078': 'M15 (NGC 7078)', 'NGC 6656': 'M22 (NGC 6656)' };
export function globularObjects(): MapObject[] {
  return (deep as unknown as { globulars: { name: string; ra: number; dec: number; dKpc: number; eKpc: number | null }[] }).globulars.map((g) => {
    const d = g.dKpc * 1e3 * PC;
    return { id: `gc-${g.name}`, name: GC_NAMES[g.name] ?? g.name, kind: 'globular' as const, pos: fromRaDec(g.ra, g.dec, d), distance: d, note: `globular cluster; D = ${g.dKpc}${g.eKpc !== null ? ` ± ${g.eKpc}` : ''} kpc`, sources: ['baumgardt-2019-gc-vizier'], route: null };
  });
}

// ---------------------------------------------------------------- groups, clusters and superclusters
interface ClusterDef { id: string; name: string; object: string; fact: string; how: 'Mpc' | 'kms' | 'z'; what: string }
export const CLUSTERS: ClusterDef[] = [
  { id: 'virgo', name: 'Virgo Cluster', object: 'NGC 4486', fact: 'virgo-distance-sbf', how: 'Mpc', what: 'centre on M87; surface-brightness-fluctuation distance' },
  { id: 'fornax', name: 'Fornax Cluster', object: 'NGC 1399', fact: 'fornax-distance-sbf', how: 'Mpc', what: 'centre on NGC 1399; SBF distance' },
  { id: 'hydra', name: 'Hydra Cluster (Abell 1060)', object: 'Abell 1060', fact: 'hydra-distance-sbf', how: 'Mpc', what: 'SBF distance' },
  { id: 'centaurus', name: 'Centaurus Cluster (Abell 3526)', object: 'Abell 3526', fact: 'centaurus-distance-sbf', how: 'Mpc', what: 'SBF distance' },
  { id: 'norma', name: 'Norma Cluster (Abell 3627)', object: 'Abell 3627', fact: 'norma-distance-fp', how: 'kms', what: 'Fundamental-Plane distance given as a velocity (CMB frame), converted with the Planck 2018 cosmology' },
  { id: 'perseus', name: 'Perseus Cluster (Abell 426)', object: 'Abell 426', fact: 'perseus-redshift-ned', how: 'z', what: 'no redshift-independent distance bundled: NED redshift converted to comoving distance' },
  { id: 'coma', name: 'Coma Cluster (Abell 1656)', object: 'Abell 1656', fact: 'coma-distance-sbf', how: 'Mpc', what: 'SBF distance' },
  { id: 'shapley', name: 'Shapley Supercluster core (Abell 3558)', object: 'Abell 3558', fact: 'shapley-a3558-redshift-ned', how: 'z', what: 'NED redshift converted to comoving distance' },
  { id: 'm81', name: 'M81 Group', object: 'NGC 3031', fact: 'm81-group-distance', how: 'Mpc', what: 'tip-of-the-red-giant-branch distance' },
  { id: 'cen-a', name: 'Centaurus A Group', object: 'NGC 5128', fact: 'cen-a-group-distance', how: 'Mpc', what: 'TRGB distance' },
  { id: 'm83', name: 'M83 Group', object: 'NGC 5236', fact: 'm83-group-distance', how: 'Mpc', what: 'TRGB distance' },
  { id: 'ic342', name: 'IC 342 Group', object: 'IC 342', fact: 'ic342-group-distance', how: 'Mpc', what: 'TRGB distance' },
  { id: 'maffei', name: 'Maffei Group', object: 'Maffei 1', fact: 'maffei-group-distance', how: 'Mpc', what: 'distance flagged uncertain in the source' },
  { id: 'sculptor', name: 'Sculptor Group', object: 'NGC 253', fact: 'sculptor-group-distance', how: 'Mpc', what: 'TRGB distance; a loose filament, not a bound group' },
];
export function clusterObjects(): MapObject[] {
  return CLUSTERS.flatMap((c) => {
    const n = NAMED[c.object]; if (!n) return [];
    const f = fact(c.fact), v = fv(c.fact);
    const d = c.how === 'Mpc' ? v * MPC : comovingM(c.how === 'kms' ? v / C_KMS : v);
    const shown = c.how === 'Mpc' ? `D = ${v} Mpc` : c.how === 'kms' ? `cz = ${v} km/s` : `z = ${v}`;
    return [{ id: `cluster-${c.id}`, name: c.name, kind: 'cluster' as const, pos: fromRaDec(n.ra, n.dec, d), distance: d, note: `${shown}${f.uncertainty ? ` (${f.uncertainty})` : ''}; ${c.what}; position ${n.resolver} (${n.simbadName})`, sources: [f.source, posSource(n)], route: null }];
  });
}
/** Laniakea: its quoted diameter, drawn as a circle centred on the Great Attractor region (towards Norma), where the flows converge. */
export const LANIAKEA = { diameter: fv('laniakea-diameter') * MPC };
/** The Solar System barycentre's velocity relative to the CMB (Planck 2018 dipole). */
export const CMB_DIPOLE = { v: fv('cmb-dipole-velocity'), l: fv('cmb-dipole-l'), b: fv('cmb-dipole-b') };
export const galacticUnit = (lDeg: number, bDeg: number): Vec3 => { const l = (lDeg * Math.PI) / 180, b = (bDeg * Math.PI) / 180; return [Math.cos(b) * Math.cos(l), Math.cos(b) * Math.sin(l), Math.sin(b)]; };

// ---------------------------------------------------------------- the most distant objects
interface DistantDef { id: string; name: string; object: string; fact: string; what: string }
export const DISTANT: DistantDef[] = [
  { id: 'mom-z14', name: 'MoM-z14', object: 'MoM-z14', fact: 'mom-z14-z', what: 'the most distant spectroscopically confirmed galaxy (2026)' },
  { id: 'jades-gs-z14-0', name: 'JADES-GS-z14-0', object: 'JADES-GS-z14-0', fact: 'jades-gs-z14-0-z-alma', what: 'ALMA oxygen-line redshift' },
  { id: 'jades-gs-z14-1', name: 'JADES-GS-z14-1', object: 'JADES-GS-z14-1', fact: 'jades-gs-z14-1-z', what: 'Webb NIRSpec redshift' },
  { id: 'jades-gs-z13-0', name: 'JADES-GS-z13-0', object: 'JADES-GS-z13-0', fact: 'jades-gs-z13-0-z', what: 'Webb NIRSpec redshift' },
  { id: 'gn-z11', name: 'GN-z11', object: 'GN-z11', fact: 'gn-z11-z', what: 'Webb NIRSpec redshift' },
  { id: 'egsy8p7', name: 'EGSY8p7', object: 'EGSY-2008532660', fact: 'egsy8p7-z', what: 'Lyman-α redshift (Keck)' },
  { id: 'j0313', name: 'Quasar J0313−1806', object: 'QSO J0313-1806', fact: 'j0313-1806-z', what: 'the most distant known quasar' },
  { id: 'j1342', name: 'Quasar J1342+0928', object: 'QSO J1342+0928', fact: 'j1342-0928-z', what: 'quasar' },
  { id: '3c273', name: 'Quasar 3C 273', object: '3C 273', fact: '3c273-z', what: 'the first quasar identified (1963) and the nearest bright one' },
  { id: 'smacs0723', name: 'SMACS 0723 (Webb’s First Deep Field)', object: 'SMACS J0723.3-7327', fact: 'smacs0723-z', what: 'lensing galaxy cluster' },
];
export function distantObjects(): MapObject[] {
  return DISTANT.flatMap((o) => {
    const n = NAMED[o.object]; if (!n) return [];
    const z = fv(o.fact), d = comovingM(z), f = fact(o.fact);
    return [{ id: `distant-${o.id}`, name: o.name, kind: z > 1 ? ('distant' as const) : ('cluster' as const), pos: fromRaDec(n.ra, n.dec, d), distance: d, note: `${o.what}; z = ${z}${f.uncertainty ? ` (${f.uncertainty})` : ''}; light left it ${lookbackTimeGyr(z, PLANCK18).toFixed(2)} billion years ago (Planck 2018); the distance is comoving, today; position ${n.resolver}`, sources: [f.source, posSource(n), 'planck-2018-vi'], route: null }];
  });
}
/** Direction of the Hubble Ultra Deep Field (unit vector, Galactic). */
export const HUDF_DIR: Vec3 | null = (() => { const n = NAMED['NAME Hubble Ultra Deep Field']; return n ? fromRaDec(n.ra, n.dec, 1) : null; })();

// ---------------------------------------------------------------- surveys (lazy)
export interface Survey { galaxies: Float32Array; galaxyColour: Float32Array; quasars: Float32Array; quasarColour: Float32Array; nGalaxies: number; nQuasars: number; every: number; total: number }
let surveyPromise: Promise<Survey> | null = null;
/** Colour ramp by distance: near = pale blue, far = magenta (illustrative). */
function ramp(t: number): [number, number, number] { const k = Math.max(0, Math.min(1, t)); return [0.55 + 0.45 * k, 0.85 - 0.5 * k, 1.0 - 0.1 * k]; }
export function loadSurvey(): Promise<Survey> {
  surveyPromise ??= import('@datasets/astronomical/universe-map-survey.json').then((m) => {
    const d = (m.default ?? m) as unknown as { twoMrs: { rows: number[] }; dr16q: { rows: number[]; every: number; totalRows: number } };
    const build = (rows: number[], zOf: (x: number) => number, dMax: number) => {
      const n = rows.length / 3, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { const dist = comovingM(zOf(rows[3 * i + 2])); p.set(fromRaDec(rows[3 * i], rows[3 * i + 1], dist), 3 * i); c.set(ramp(dist / dMax), 3 * i); }
      return { p, c, n };
    };
    const g = build(d.twoMrs.rows, (cz) => cz / C_KMS, 300 * MPC), q = build(d.dr16q.rows, (z) => z, comovingM(7));
    return { galaxies: g.p, galaxyColour: g.c, quasars: q.p, quasarColour: q.c, nGalaxies: g.n, nQuasars: q.n, every: d.dr16q.every, total: d.dr16q.totalRows };
  });
  return surveyPromise;
}
