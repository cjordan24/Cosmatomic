/**
 * Cosmatomic expansion (2026-12-14) — the data explorer (#/explore) and the spacecraft 3D models.
 * Explorer: every dataset loads, its default axes and colour exist, derived positions match the catalogue distance,
 * records lacking a value are counted rather than drawn, and log axes refuse values ≤ 0.
 * Fleet models: every model file exists, matches its recorded size and SHA-256, is a binary glTF, and cites a source
 * in the Source index; every new craft's source is in the index.
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DATASETS, axisScale, correlation, niceTicks, plotPoints, raDecToXyz, type Row } from '@/modes/explore/datasets';
import { SOURCES } from '@/shared/sources/sources';
import space from '@datasets/engineering/space.json';

const ids = new Set(SOURCES.map((s) => s.id));

describe('data explorer', () => {
  it('every dataset loads, has unique ids, valid default axes/colour, and cites sources in the index', async () => {
    for (const d of DATASETS) {
      const rows = await d.load();
      expect(rows.length, d.id).toBeGreaterThan(50);
      expect(new Set(rows.map((r) => r.id)).size, d.id).toBe(rows.length);
      for (const a of d.axes) expect(d.fields.some((f) => f.key === a), `${d.id}:${a}`).toBe(true);
      expect(d.categories.some((c) => c.key === d.color) || d.fields.some((f) => f.key === d.color), d.id).toBe(true);
      for (const s of d.sources) expect(ids.has(s), `${d.id}:${s}`).toBe(true);
      const [fx, fy, fz] = d.axes.map((k) => d.fields.find((f) => f.key === k)!);
      const { pts, missing } = plotPoints(rows, fx, fy, fz, [!!fx.log, !!fy.log, !!fz.log]);
      expect(pts.length + missing, d.id).toBe(rows.length);
      expect(pts.length, d.id).toBeGreaterThan(20);
      for (const q of pts) for (const v of q.p) expect(Math.abs(v)).toBeLessThanOrEqual(1 + 1e-9);
    }
  });
  it('dataset sizes match the bundled catalogues (118 elements, 154 globulars, 175 SPARC galaxies, 85 planets)', async () => {
    const n = async (id: string) => (await DATASETS.find((d) => d.id === id)!.load()).length;
    expect(await n('elements')).toBe(118);
    expect(await n('globulars')).toBe(154);
    expect(await n('sparc')).toBe(175);
    expect(await n('planets')).toBe(85);
  });
  it('derived star positions have length = 1000/parallax (Proxima Centauri ≈ 1.30 pc)', async () => {
    const rows = await DATASETS.find((d) => d.id === 'stars')!.load();
    for (const r of rows.filter((x) => typeof x.plx === 'number').slice(0, 50)) {
      const [x, y, z] = [r.x, r.y, r.z] as number[];
      expect(Math.hypot(x, y, z)).toBeCloseTo(1000 / (r.plx as number), 9);
    }
    const prox = rows.find((r) => /Proxima/.test(r.name));
    expect(prox).toBeTruthy();
    expect(prox!.dPc as number).toBeCloseTo(1.30, 2);
  });
  it('raDecToXyz points at the celestial pole for Dec 90° and along +x for RA 0°, Dec 0°', () => {
    const p = raDecToXyz(123, 90, 2); expect(p[2]).toBeCloseTo(2, 12); expect(Math.hypot(p[0], p[1])).toBeLessThan(1e-12);
    const q = raDecToXyz(0, 0, 5); expect(q).toEqual([5, 0, 0]);
  });
  it('axes: log scales ignore values ≤ 0; ticks are powers of ten on log axes', () => {
    const s = axisScale([0, -1, 1, 10, 100], true);
    expect(s.map(0)).toBeNull(); expect(s.map(-1)).toBeNull(); expect(s.map(1)).toBe(-1); expect(s.map(100)).toBe(1); expect(s.map(10)).toBeCloseTo(0, 12);
    expect(niceTicks(0, 3, true)).toEqual([1, 10, 100, 1000]);
    const lin = niceTicks(0, 10, false); expect(lin[0]).toBe(0); expect(lin.at(-1)).toBe(10);
  });
  it('correlation: perfect line gives r = 1; records missing a value are skipped', () => {
    const rows: Row[] = [1, 2, 3, 4, 5].map((v) => ({ id: `r${v}`, name: `${v}`, route: null, a: v, b: 2 * v + 1 }));
    rows.push({ id: 'gap', name: 'gap', route: null, a: 9, b: null });
    const fa = { key: 'a', label: 'a', unit: '', get: (r: Row) => r.a as number | null }, fb = { key: 'b', label: 'b', unit: '', get: (r: Row) => r.b as number | null };
    expect(correlation(rows, fa, fb)).toEqual({ r: 1, n: 5 });
  });
});

describe('spacecraft fleet and 3D models', () => {
  const fleet = (space as unknown as { fleet: { id: string; src: string; model?: { file: string; src: string; bytes?: number; sha256?: string } }[] }).fleet;
  it('eighteen craft; the six added on 2026-12-14 cite sources in the index', () => {
    expect(fleet).toHaveLength(18);
    for (const id of ['juno', 'parker-solar-probe', 'dawn', 'messenger', 'osiris-rex', 'tess']) {
      const c = fleet.find((x) => x.id === id);
      expect(c, id).toBeTruthy();
      expect(ids.has(c!.src), c!.src).toBe(true);
    }
  });
  it('every model file exists, is binary glTF 2, matches its size and SHA-256, and its source is indexed', () => {
    const withModels = fleet.filter((c) => c.model);
    expect(withModels.length).toBe(15);
    for (const c of withModels) {
      const m = c.model!;
      const p = join(process.cwd(), 'public', m.file);
      expect(existsSync(p), p).toBe(true);
      const b = readFileSync(p);
      expect(b.subarray(0, 4).toString('latin1'), c.id).toBe('glTF');
      expect(b.readUInt32LE(4), c.id).toBe(2);
      if (m.sha256) { expect(b.length).toBe(m.bytes); expect(createHash('sha256').update(b).digest('hex')).toBe(m.sha256); }
      expect(ids.has(m.src), m.src).toBe(true);
      expect(b.length, `${c.id} model under 3 MB`).toBeLessThan(3e6);
    }
  });
});
