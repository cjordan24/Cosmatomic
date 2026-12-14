/**
 * Data explorer (#/explore): one schema over the large catalogues the app already ships, so any of them can be
 * drawn as a 3D scatter with any three numeric fields as axes, coloured by a category or a fourth number.
 *
 * Pure TypeScript (no React, no three.js) so tests/science/explore.test.ts can check it. Values are read straight
 * from the bundled datasets; nothing is invented. A record that lacks a value on a chosen axis is not drawn and the
 * view says how many were left out. Fields marked `derived` are computed here from catalogue values (formula given).
 */

export interface Row { id: string; name: string; route: string | null; [k: string]: unknown }
export interface FieldDef { key: string; label: string; unit: string; get: (r: Row) => number | null; log?: boolean; derived?: string }
export interface CategoryDef { key: string; label: string; get: (r: Row) => string | null }
export interface DatasetDef {
  id: string;
  label: string;
  blurb: string;
  sources: string[];
  load: () => Promise<Row[]>;
  fields: FieldDef[];
  categories: CategoryDef[];
  /** default axes [x, y, z] and colour */
  axes: [string, string, string];
  color: string;
}

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
/** catalogue values given as [median, +err, −err] (GWOSC, exoplanet.eu) → the median */
const med = (v: unknown): number | null => (Array.isArray(v) ? num(v[0]) : num(v));
const DEG = Math.PI / 180;
/** ICRS unit vector × distance → heliocentric x (towards RA 0, Dec 0), y (RA 90°), z (north celestial pole) */
export function raDecToXyz(raDeg: number, decDeg: number, d: number): [number, number, number] {
  const ra = raDeg * DEG, dec = decDeg * DEG;
  return [d * Math.cos(dec) * Math.cos(ra), d * Math.cos(dec) * Math.sin(ra), d * Math.sin(dec)];
}
const field = (key: string, label: string, unit: string, extra: Partial<FieldDef> = {}): FieldDef => ({ key, label, unit, get: (r) => num(r[key]), ...extra });
const cat = (key: string, label: string): CategoryDef => ({ key, label, get: (r) => (r[key] === null || r[key] === undefined || r[key] === '' ? null : String(r[key])) });

/* eslint-disable @typescript-eslint/no-explicit-any */
export const DATASETS: DatasetDef[] = [
  {
    id: 'elements', label: 'Chemical elements (118)', blurb: 'PubChem element properties: periodic trends in three dimensions.', sources: ['pubchem'],
    load: async () => ((await import('@datasets/atomic/elements.json')).default as any[]).map((e) => ({ ...e, id: `el-${e.Z}`, name: `${e.name} (${e.symbol})`, route: `/atomic/element/${e.Z}`, yearNum: /^\d{4}$/.test(String(e.yearDiscovered)) ? Number(e.yearDiscovered) : null })),
    fields: [
      field('Z', 'Atomic number Z', ''), field('atomicWeight', 'Atomic weight', 'u'), field('group', 'Group', ''), field('period', 'Period', ''),
      field('electronegativityPauling', 'Electronegativity (Pauling)', ''), field('ionizationEnergyEV', 'First ionisation energy', 'eV'),
      field('electronAffinityEV', 'Electron affinity', 'eV'), field('vanDerWaalsRadiusPm', 'Van der Waals radius', 'pm'),
      field('meltingPointK', 'Melting point', 'K'), field('boilingPointK', 'Boiling point', 'K'), field('densityGcm3', 'Density', 'g/cm³', { log: true }),
      field('crustalAbundanceMgKg', 'Abundance in Earth’s crust', 'mg/kg', { log: true }), field('yearNum', 'Year discovered', '', { derived: '“Ancient” and missing years are not drawn' }),
    ],
    categories: [cat('groupBlock', 'Group / block'), cat('standardState', 'State at 298 K')],
    axes: ['vanDerWaalsRadiusPm', 'ionizationEnergyEV', 'electronegativityPauling'], color: 'groupBlock',
  },
  {
    id: 'stars', label: 'Stars and brown dwarfs within 10 pc (Reylé et al. 2021)', blurb: 'Every known star, brown dwarf and white dwarf within 10 parsecs, placed by its parallax.', sources: ['reyle-2021'],
    load: async () => ((await import('@datasets/astronomical/nearby-stars-10pc.json')).default as any).objects
      .filter((o: any) => o.type !== 'exoplanet')
      .map((o: any) => {
        const d = o.plx ? 1000 / o.plx : null;
        const [x, y, z] = d ? raDecToXyz(o.ra, o.dec, d) : [null, null, null];
        return { ...o, id: `star-${o.seq}`, name: o.common ? `${o.name} (${o.common})` : o.name, route: `/cosmic/stars?sel=${o.seq}`, dPc: d, x, y, z, bpRp: o.BP !== null && o.RP !== null ? o.BP - o.RP : null, absG: o.G !== null && d ? o.G - 5 * Math.log10(d / 10) : null };
      }),
    fields: [
      field('x', 'x (towards RA 0°, Dec 0°)', 'pc', { derived: 'd·cos δ·cos α, d = 1000/ϖ(mas)' }), field('y', 'y (towards RA 90°)', 'pc', { derived: 'd·cos δ·sin α' }), field('z', 'z (towards the north celestial pole)', 'pc', { derived: 'd·sin δ' }),
      field('dPc', 'Distance', 'pc', { derived: '1000/ϖ(mas)' }), field('plx', 'Parallax ϖ', 'mas'), field('G', 'Gaia G magnitude', 'mag'),
      field('bpRp', 'Colour BP − RP', 'mag', { derived: 'BP − RP' }), field('absG', 'Absolute G magnitude', 'mag', { derived: 'G − 5 log₁₀(d/10 pc)' }),
      field('J', '2MASS J', 'mag'), field('Ks', '2MASS Ks', 'mag'), field('pmra', 'Proper motion μα*', 'mas/yr'), field('pmdec', 'Proper motion μδ', 'mas/yr'), field('rv', 'Radial velocity', 'km/s'),
    ],
    categories: [cat('type', 'Object type'), { key: 'sptClass', label: 'Spectral class (first letter)', get: (r) => (typeof r.spt === 'string' && /^[OBAFGKMLTYD]/.test(r.spt) ? r.spt[0] : null) }],
    axes: ['x', 'y', 'z'], color: 'type',
  },
  {
    id: 'planets', label: 'Exoplanets within 10 pc (exoplanet.eu)', blurb: 'Planets of the nearest stars with their published orbits; minimum masses from radial velocities.', sources: ['exoplanet-eu', 'reyle-2021'],
    load: async () => ((await import('@datasets/astronomical/exoplanets-10pc.json')).default as any).planets.map((p: any) => ({
      id: `pl-${p.seq}`, name: p.name, route: `/cosmic/stars/planets?sys=${p.sys}&pl=${p.seq}`,
      P: med(p.eu?.P), a: med(p.eu?.a), e: med(p.eu?.e), msini: med(p.eu?.msini), mass: med(p.eu?.mass), radius: med(p.eu?.radius), starMass: med(p.eu?.starMass), starDistance: med(p.eu?.starDistance), discovered: num(p.eu?.discovered), detection: p.eu?.detection ?? null,
    })),
    fields: [
      field('P', 'Orbital period', 'days', { log: true }), field('a', 'Semi-major axis', 'au', { log: true }), field('e', 'Eccentricity', ''),
      field('msini', 'Minimum mass m sin i', 'M_Jup', { log: true }), field('mass', 'True mass', 'M_Jup', { log: true }), field('radius', 'Radius', 'R_Jup'),
      field('starMass', 'Host-star mass', 'M☉'), field('starDistance', 'Host-star distance', 'pc'), field('discovered', 'Year discovered', ''),
    ],
    categories: [cat('detection', 'Detection method')],
    axes: ['a', 'msini', 'discovered'], color: 'detection',
  },
  {
    id: 'gw', label: 'Gravitational-wave events (GWOSC)', blurb: 'Compact-binary mergers from GWTC releases: masses, spins and distances (medians).', sources: ['gwosc', 'gwtc-3', 'gwtc-5'],
    load: async () => ((await import('@datasets/astronomical/gravitational-waves.json')).default as any).events.map((e: any) => ({
      id: `gw-${e.n}`, name: e.n, route: `/cosmic/gw?ev=${encodeURIComponent(e.n)}`, release: e.r,
      m1: med(e.m1), m2: med(e.m2), M: med(e.M), Mc: med(e.Mc), Mf: med(e.Mf), dL: med(e.dL), z: med(e.z), chi: med(e.chi), snr: num(e.snr),
      q: med(e.m1) && med(e.m2) ? (med(e.m2) as number) / (med(e.m1) as number) : null,
    })),
    fields: [
      field('m1', 'Primary mass m₁ (source frame)', 'M☉', { log: true }), field('m2', 'Secondary mass m₂ (source frame)', 'M☉', { log: true }), field('M', 'Total mass', 'M☉', { log: true }),
      field('Mc', 'Chirp mass', 'M☉', { log: true }), field('Mf', 'Remnant mass', 'M☉', { log: true }), field('q', 'Mass ratio m₂/m₁', '', { derived: 'ratio of the medians' }),
      field('dL', 'Luminosity distance', 'Mpc', { log: true }), field('z', 'Redshift', ''), field('chi', 'Effective spin χ_eff', ''), field('snr', 'Network SNR', ''),
    ],
    categories: [cat('release', 'Catalogue release')],
    axes: ['m1', 'm2', 'dL'], color: 'release',
  },
  {
    id: 'globulars', label: 'Globular clusters of the Milky Way (Baumgardt et al. 2019)', blurb: '154 globular clusters placed by their heliocentric distances: the halo around the Galactic centre.', sources: ['baumgardt-2019-gc-vizier'],
    load: async () => ((await import('@datasets/astronomical/universe-map-deep.json')).default as any).globulars.map((g: any) => {
      const [x, y, z] = raDecToXyz(g.ra, g.dec, g.dKpc);
      return { ...g, id: `gc-${g.name}`, route: '/cosmic/map', x, y, z, distanceBand: g.dKpc < 10 ? 'under 10 kpc' : g.dKpc < 30 ? '10–30 kpc' : '30 kpc or more' };
    }),
    fields: [
      field('x', 'x (towards RA 0°, Dec 0°)', 'kpc', { derived: 'D·cos δ·cos α' }), field('y', 'y (towards RA 90°)', 'kpc', { derived: 'D·cos δ·sin α' }), field('z', 'z (towards the north celestial pole)', 'kpc', { derived: 'D·sin δ' }),
      field('dKpc', 'Heliocentric distance', 'kpc'), field('ra', 'Right ascension', '°'), field('dec', 'Declination', '°'),
    ],
    categories: [cat('distanceBand', 'Distance band')],
    axes: ['x', 'y', 'z'], color: 'distanceBand',
  },
  {
    id: 'sparc', label: 'Disc galaxies of SPARC (Lelli et al. 2016)', blurb: '175 galaxies with Spitzer photometry and rotation curves: the baryonic Tully–Fisher relation and more.', sources: ['lelli-2016-sparc'],
    load: async () => ((await import('@datasets/astronomical/sparc-galaxies.json')).default as any).galaxies.map((g: any) => ({
      ...g, id: `sparc-${g.name}`, route: `/cosmic/galaxies?g=${encodeURIComponent(g.name)}`,
      hubble: g.T === null || g.T === undefined ? null : ['S0', 'Sa', 'Sab', 'Sb', 'Sbc', 'Sc', 'Scd', 'Sd', 'Sdm', 'Sm', 'Im', 'BCD'][g.T] ?? `T=${g.T}`,
    })),
    fields: [
      field('D', 'Distance', 'Mpc', { log: true }), field('L36', 'Luminosity at 3.6 µm', '10⁹ L☉', { log: true }), field('MHI', 'H I gas mass', '10⁹ M☉', { log: true }),
      field('Vflat', 'Flat rotation speed', 'km/s', { log: true }), field('Reff', 'Effective radius', 'kpc', { log: true }), field('Rdisk', 'Disc scale length', 'kpc', { log: true }),
      field('RHI', 'H I radius', 'kpc', { log: true }), field('inc', 'Inclination', '°'), field('T', 'Hubble type T', ''),
    ],
    categories: [cat('hubble', 'Hubble type'), { key: 'Q', label: 'Data quality flag', get: (r) => (r.Q === null || r.Q === undefined ? null : `Q = ${r.Q}`) }],
    axes: ['L36', 'MHI', 'Vflat'], color: 'hubble',
  },
];
/* eslint-enable @typescript-eslint/no-explicit-any */

export const datasetById = (id: string | null) => DATASETS.find((d) => d.id === id) ?? DATASETS[0];

/** Map values onto [−1, 1] along one axis; log axes ignore values ≤ 0 (returned as null). */
export function axisScale(values: (number | null)[], log: boolean): { min: number; max: number; map: (v: number | null) => number | null; ticks: number[] } {
  const xs = values.filter((v): v is number => v !== null && Number.isFinite(v) && (!log || v > 0));
  const t = (v: number) => (log ? Math.log10(v) : v);
  if (!xs.length) return { min: 0, max: 1, map: () => null, ticks: [] };
  let lo = Math.min(...xs.map(t)), hi = Math.max(...xs.map(t));
  if (hi === lo) { lo -= 0.5; hi += 0.5; }
  const map = (v: number | null) => (v === null || !Number.isFinite(v) || (log && v <= 0) ? null : ((t(v) - lo) / (hi - lo)) * 2 - 1);
  return { min: log ? 10 ** lo : lo, max: log ? 10 ** hi : hi, map, ticks: niceTicks(lo, hi, log) };
}

/** 3–7 tick values in data units. */
export function niceTicks(lo: number, hi: number, log: boolean): number[] {
  if (log) {
    const out: number[] = [];
    for (let k = Math.ceil(lo); k <= Math.floor(hi); k++) out.push(10 ** k);
    if (out.length >= 2) return out;
    return [10 ** lo, 10 ** hi];
  }
  const span = hi - lo, raw = span / 5, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= 6) ?? raw;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9 * span; v += step) out.push(Number(v.toPrecision(12)));
  return out;
}

/** Points that have all three axis values; the rest are counted, never guessed. */
export function plotPoints(rows: Row[], fx: FieldDef, fy: FieldDef, fz: FieldDef, logs: [boolean, boolean, boolean]) {
  const sx = axisScale(rows.map(fx.get), logs[0]), sy = axisScale(rows.map(fy.get), logs[1]), sz = axisScale(rows.map(fz.get), logs[2]);
  const pts: { row: Row; p: [number, number, number] }[] = [];
  let missing = 0;
  for (const r of rows) {
    const x = sx.map(fx.get(r)), y = sy.map(fy.get(r)), z = sz.map(fz.get(r));
    if (x === null || y === null || z === null) { missing += 1; continue; }
    pts.push({ row: r, p: [x, y, z] });
  }
  return { pts, missing, scales: [sx, sy, sz] as const };
}

/** Pearson correlation of two fields over records that have both (shown as a reading, not a claim of cause). */
export function correlation(rows: Row[], a: FieldDef, b: FieldDef, logA = false, logB = false): { r: number; n: number } | null {
  const xs: number[] = [], ys: number[] = [];
  for (const row of rows) {
    let x = a.get(row), y = b.get(row);
    if (x === null || y === null || (logA && x <= 0) || (logB && y <= 0)) continue;
    if (logA) x = Math.log10(x);
    if (logB) y = Math.log10(y);
    xs.push(x); ys.push(y);
  }
  const n = xs.length;
  if (n < 3) return null;
  const mx = xs.reduce((s, v) => s + v, 0) / n, my = ys.reduce((s, v) => s + v, 0) / n;
  let sxy = 0, sxx = 0, syy = 0;
  for (let i = 0; i < n; i++) { const dx = xs[i] - mx, dy = ys[i] - my; sxy += dx * dy; sxx += dx * dx; syy += dy * dy; }
  return sxx && syy ? { r: sxy / Math.sqrt(sxx * syy), n } : null;
}

export const PALETTE = ['#7df9ff', '#ff7ab6', '#f5c76b', '#5cf2a6', '#b18cff', '#ff8a65', '#9fc3ff', '#e6ee7a', '#ffb3d9', '#7ad6c8', '#d0a46b', '#c9d1e8'];
