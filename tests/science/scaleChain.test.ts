import { describe, expect, it } from 'vitest';
import { SCALE_FACTS, SCALE_ITEMS, fitZ, zRange } from '@/modes/atomic/scale/scaleChain';
import { getSource } from '@/shared/sources/sources';

/** Phase 30: every drawn size must trace to a quoted or sourced fact; nothing is converted from a mass, volume or count. */
describe('atom → object scale chain', () => {
  it('covers all 118 elements and the curated molecules', () => {
    expect(SCALE_ITEMS.filter((i) => i.kind === 'element').map((i) => i.Z)).toEqual(Array.from({ length: 118 }, (_, k) => k + 1));
    expect(SCALE_ITEMS.filter((i) => i.kind === 'molecule').length).toBeGreaterThanOrEqual(20);
  });
  it('every fact has an indexed source, and every quote is non-empty unless it is the PubChem dataset value', () => {
    for (const f of Object.values(SCALE_FACTS)) {
      expect(getSource(f.source), `${f.id}: source ${f.source}`).toBeTruthy();
      if (f.source !== 'pubchem') expect(f.quote && f.quote.length > 2, f.id).toBeTruthy();
    }
  });
  it('every drawn rung points to a fact with a length unit whose size matches the drawn size', () => {
    const TO_M: Record<string, number> = { fm: 1e-15, pm: 1e-12, nm: 1e-9, 'µm': 1e-6, um: 1e-6, mm: 1e-3, cm: 1e-2, m: 1, in: 0.0254, inch: 0.0254, ft: 0.3048, mil: 2.54e-5, 'Å': 1e-10, angstrom: 1e-10 };
    for (const it of SCALE_ITEMS) for (const r of it.rungs) {
      const f = SCALE_FACTS[r.fact];
      expect(f, `${it.id} ${r.level}`).toBeTruthy();
      const k = TO_M[f.unit ?? ''];
      expect(k, `${f.id} unit ${f.unit}`).toBeGreaterThan(0);
      const v = f.value ?? Math.sqrt((f.range![0] as number) * (f.range![1] as number));
      const factor = r.derived ? 2 : 1; // nucleus and atom are drawn as twice a radius
      expect(r.m / (v * k * factor), `${it.id} ${r.level}`).toBeCloseTo(1, 6);
      expect(r.rangeMid, `${it.id} ${r.level}`).toBe(f.value == null);
      if (r.derived) expect(r.derived).toMatch(/twice/);
    }
  });
  it('masses, volumes, counts and ages are never drawn', () => {
    for (const it of SCALE_ITEMS) for (const r of it.rungs) expect(['mass', 'volume', 'count', 'certified useful life']).not.toContain(SCALE_FACTS[r.fact].quantity);
    for (const it of SCALE_ITEMS.filter((i) => (i.Z ?? 0) >= 99)) expect(it.rungs.filter((r) => r.level === 'object'), it.id).toEqual([]);
  });
  it('rungs run small to large and the zoom range frames them all', () => {
    for (const it of SCALE_ITEMS.filter((i) => i.rungs.length > 1)) {
      const ms = it.rungs.map((r) => r.m);
      expect(ms, it.id).toEqual([...ms].sort((a, b) => a - b));
      const [lo, hi] = zRange(it);
      expect(lo).toBeLessThan(fitZ(Math.min(...ms)));
      expect(hi).toBeGreaterThan(fitZ(Math.max(...ms)));
    }
  });
  it('the quoted gaps are honest: an item with no object rung says why', () => {
    for (const it of SCALE_ITEMS.filter((i) => i.kind === 'element' && i.Z! <= 98 && !i.rungs.some((r) => r.level === 'object'))) expect(it.gaps.join(' '), it.id).toMatch(/no sourced object size/);
  });
});
