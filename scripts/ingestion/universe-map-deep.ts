/**
 * Catalogues for the universe map's Phase 28 layers → datasets/astronomical/universe-map-deep.json (small, bundled)
 * and datasets/astronomical/universe-map-survey.json (large, lazy-loaded).
 *
 *   node --experimental-strip-types scripts/ingestion/universe-map-deep.ts
 *
 * All through the official VizieR mirror at the Harvard–Smithsonian Center for Astrophysics (the CDS site refuses
 * scripts), one request per second:
 *  - Globular clusters: Baumgardt, Hilker, Sollima & Bellini (2019) MNRAS 482, 5138, VizieR J/MNRAS/482/5138/table1 —
 *    name, J2000 position (deg) and heliocentric distance Rsun ± e_Rsun (kpc), 154 clusters.
 *  - The 2MASS Redshift Survey: Huchra et al. (2012) ApJS 199, 26, VizieR J/ApJS/199/26/table3 — J2000 position and
 *    heliocentric cz (km/s, "corrected to solar system barycenter reference frame"); 43,533 of 44,599 rows have a cz.
 *  - SDSS DR16 quasars: Lyke et al. (2020) ApJS 250, 8, VizieR VII/289 — a deterministic subsample (every Nth row) of
 *    position and redshift, so the layer stays small.
 *  - SIMBAD positions (Sesame) for the named clusters, groups and distant objects in research/phase28; their
 *    distances and redshifts come from the research files, never from SIMBAD.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, fetchText, writeDataset } from './lib/ingest.ts';

const MIRROR = 'https://vizier.cfa.harvard.edu/viz-bin';
const OPTS = { minIntervalMs: 1000 };
function parseTsv(txt: string): Record<string, string>[] {
  const lines = txt.split('\n').filter((l) => l && !l.startsWith('#'));
  const head = lines[0].split('\t').map((s) => s.trim());
  return lines.slice(3).map((l) => { const c = l.split('\t'); return Object.fromEntries(head.map((h, i) => [h, (c[i] ?? '').trim()])); }).filter((r) => Object.values(r).some(Boolean));
}
const num = (s: string | undefined) => (s === undefined || s.trim() === '' ? null : Number(s));
const r3 = (x: number) => Math.round(x * 1000) / 1000;
async function sesame(name: string) {
  const xml = await fetchText(`${MIRROR}/nph-sesame/-oxp/SN?${encodeURIComponent(name)}`, { ...OPTS, cacheKey: `sesame-sn/${name.replace(/[^A-Za-z0-9+.-]/g, '_')}.xml` });
  const ra = xml.match(/<jradeg>([-\d.]+)<\/jradeg>/)?.[1], dec = xml.match(/<jdedeg>([-\d.]+)<\/jdedeg>/)?.[1];
  if (!ra || !dec) return ned(name);
  return { ra: Number(ra), dec: Number(dec), resolver: /<Resolver name="N/.test(xml.split("<jradeg>")[0].split("<Resolver").pop()!.replace(/^/, "<Resolver")) ? "NED" : "SIMBAD", refPos: xml.match(/<refPos>([^<]+)<\/refPos>/)?.[1]?.replace(/&amp;/g, '&') ?? null, simbadName: xml.match(/<oname>([^<]+)<\/oname>/)?.[1]?.replace(/\s+/g, ' ').trim() ?? name };
}

/** NASA/IPAC NED name lookup (objects SIMBAD does not list, e.g. recent JWST galaxies). */
async function ned(name: string) {
  await new Promise((r) => setTimeout(r, 1000));
  const res = await fetch('https://ned.ipac.caltech.edu/srs/ObjectLookup', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: `json=${encodeURIComponent(JSON.stringify({ name: { v: name } }))}` });
  if (!res.ok) return null;
  const j = (await res.json()) as { Preferred?: { Name?: string; Position?: { RA: number; Dec: number; RefCode?: string } } };
  const pos = j.Preferred?.Position;
  if (!pos || !Number.isFinite(pos.RA)) return null;
  return { ra: pos.RA, dec: pos.Dec, resolver: 'NED', refPos: pos.RefCode ?? null, simbadName: j.Preferred?.Name ?? name };
}

// ---------------------------------------------------------------- globular clusters (Baumgardt et al. 2019)
const gcRows = parseTsv(await fetchText(`${MIRROR}/asu-tsv?-source=J/MNRAS/482/5138/table1&-out.max=unlimited&-out=Name,RAJ2000,DEJ2000,Rsun,e_Rsun`, { ...OPTS, cacheKey: 'vizier/baumgardt2019-gc.tsv' }));
const globulars = gcRows.map((r) => ({ name: r.Name, ra: num(r.RAJ2000), dec: num(r.DEJ2000), dKpc: num(r.Rsun), eKpc: num(r.e_Rsun) })).filter((g) => g.name && g.ra !== null && g.dec !== null && g.dKpc !== null && g.dKpc > 0);
console.log(`  globular clusters: ${globulars.length}/${gcRows.length}`);

// ---------------------------------------------------------------- named objects from the research files
interface Fact { id: string; value: number | null; unit: string | null; object?: string | null }
const facts = (f: string) => (JSON.parse(readFileSync(join(ROOT, 'research/phase28', f), 'utf8')) as { facts: Fact[] }).facts;
const names = new Set<string>();
for (const f of ['structure.json', 'deep.json']) { try { for (const x of facts(f)) if (x.object) names.add(x.object); } catch { /* not yet written */ } }
const named: Record<string, unknown> = {};
const unresolved: string[] = [];
const ALIAS: Record<string, string> = { "GN-z11": "[OBV2016] GN-z11", "EGSY-2008532660": "EGSY8p7" };
for (const n of [...names].sort()) { const p = await sesame(ALIAS[n] ?? n); if (!p) { unresolved.push(n); console.warn(`  ${n}: not resolved`); continue; } named[n] = p; }
console.log(`  named objects: ${Object.keys(named).length} resolved, ${unresolved.length} not`);

writeDataset('datasets/astronomical/universe-map-deep.json', { version: '1.0.0', frame: 'ICRS J2000 (degrees)', globulars, named }, {
  dataset: 'universe-map-deep', version: '1.0.0', records: globulars.length + Object.keys(named).length,
  sources: [
    { institution: 'Baumgardt, Hilker, Sollima & Bellini (2019) MNRAS 482, 5138, via VizieR J/MNRAS/482/5138 (CfA mirror)', url: 'https://vizier.cfa.harvard.edu/viz-bin/VizieR?-source=J/MNRAS/482/5138', notes: 'Milky Way globular clusters: J2000 positions and heliocentric distances (kpc)' },
    { institution: 'SIMBAD (Wenger et al. 2000) via the Sesame name resolver on the VizieR CfA mirror', url: 'https://vizier.cfa.harvard.edu/viz-bin/nph-sesame', notes: 'J2000 positions of named clusters, groups and distant objects; distances come from research/phase28' },
  ],
  adapter: 'scripts/ingestion/universe-map-deep.ts',
  warnings: unresolved.map((n) => `${n}: not resolved by Sesame; not drawn`),
});

// ---------------------------------------------------------------- 2MRS (Huchra et al. 2012), lazy-loaded
const twoRows = parseTsv(await fetchText(`${MIRROR}/asu-tsv?-source=J/ApJS/199/26/table3&-out.max=unlimited&-out=RAJ2000,DEJ2000,cz`, { ...OPTS, cacheKey: 'vizier/2mrs-table3.tsv' }));
const two: number[] = [];
for (const r of twoRows) { const ra = num(r.RAJ2000), dec = num(r.DEJ2000), cz = num(r.cz); if (ra === null || dec === null || cz === null || cz <= 0) continue; two.push(r3(ra), r3(dec), Math.round(cz)); }
console.log(`  2MRS: ${two.length / 3} galaxies with cz > 0 of ${twoRows.length} rows`);

// ---------------------------------------------------------------- SDSS DR16Q (Lyke et al. 2020), subsampled
const QSO_TABLE = process.env.QSO_TABLE ?? 'VII/289/dr16q';
const QSO_COLS = process.env.QSO_COLS ?? 'RAJ2000,DEJ2000,z';
const QSO_EVERY = 25;
let qso: number[] = [], qsoRows = 0;
try {
  const rows = parseTsv(await fetchText(`${MIRROR}/asu-tsv?-source=${QSO_TABLE}&-out.max=unlimited&-out=${QSO_COLS}`, { ...OPTS, cacheKey: 'vizier/dr16q.tsv', maxBytes: 40 * 1024 * 1024 }));
  qsoRows = rows.length;
  const [cra, cdec, cz] = QSO_COLS.split(',');
  rows.forEach((r, i) => { if (i % QSO_EVERY) return; const ra = num(r[cra]), dec = num(r[cdec]), z = num(r[cz]); if (ra === null || dec === null || z === null || !(z > 0)) return; qso.push(r3(ra), r3(dec), Math.round(z * 1e4) / 1e4); });
  console.log(`  DR16Q: ${qso.length / 3} of ${rows.length} rows (every ${QSO_EVERY}th)`);
} catch (e) { console.warn(`  DR16Q not fetched: ${(e as Error).message}`); qso = []; }

writeDataset('datasets/astronomical/universe-map-survey.json', {
  version: '1.0.0', frame: 'ICRS J2000 (degrees)',
  twoMrs: { fields: ['ra', 'dec', 'czKms'], note: 'heliocentric cz (barycentric) in km/s; rows with no cz or cz ≤ 0 dropped', rows: two },
  dr16q: { fields: ['ra', 'dec', 'z'], every: QSO_EVERY, totalRows: qsoRows, rows: qso },
}, {
  dataset: 'universe-map-survey', version: '1.0.0', records: two.length / 3 + qso.length / 3,
  sources: [
    { institution: 'Huchra et al. (2012) ApJS 199, 26 — the 2MASS Redshift Survey, via VizieR J/ApJS/199/26 (CfA mirror)', url: 'https://vizier.cfa.harvard.edu/viz-bin/VizieR?-source=J/ApJS/199/26', notes: 'J2000 positions and heliocentric cz of galaxies with Ks ≤ 11.75' },
    { institution: 'Lyke et al. (2020) ApJS 250, 8 — SDSS DR16 quasar catalogue, via VizieR VII/289 (CfA mirror)', url: 'https://vizier.cfa.harvard.edu/viz-bin/VizieR?-source=VII/289', notes: `every ${QSO_EVERY}th row: J2000 position and redshift` },
  ],
  adapter: 'scripts/ingestion/universe-map-deep.ts',
  warnings: [`DR16Q is subsampled (every ${QSO_EVERY}th row) to keep the map light`],
}, 4.5 * 1024 * 1024);
