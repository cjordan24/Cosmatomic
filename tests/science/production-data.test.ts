/**
 * Phase 27 — production-science data integrity: every fact the view uses exists and is sourced, every encyclopedia
 * excerpt is from an openly usable source and opens its tab, and the arithmetic agrees with the sources' own numbers.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import facts from '@datasets/engineering/production.json';
import enc from '@datasets/encyclopedia/production.json';
import viewSrc from '../../src/modes/engineering/production/ProductionView.tsx?raw';
import { getSource } from '@/shared/sources/sources';
import { getEntity } from '@/shared/scientific-relationships/registry';
import { entriesIn, entryForEntity, loadEncyclopedia, searchEntries } from '@/shared/encyclopedia/encyclopedia';
import { amdahl, fmChannelMHz, rotationalLatencyS, bdpBits, transferSeconds, decimalToBinary, flashLevels } from '@/core/computing/production';

const F = (facts as unknown as { facts: Record<string, { value: unknown; unit: string | null; quote: string; where: string; source: string }> }).facts;
let E: ReturnType<typeof entriesIn> = [];
beforeAll(async () => { await loadEncyclopedia(); E = entriesIn('production'); });
const TABS = ['light', 'wireless', 'internet', 'storage', 'compute'];

/** Every fact id the view refers to, by the ways it refers to them. */
function idsUsedInView(): string[] {
  const ids = new Set<string>();
  for (const m of viewSrc.matchAll(/\b(?:fv|fact)\('([^']+)'\)/g)) ids.add(m[1]);
  for (const m of viewSrc.matchAll(/<Q id="([^"]+)"/g)) ids.add(m[1]);
  for (const m of viewSrc.matchAll(/\b(?:id|fact): '([^']+)'/g)) ids.add(m[1]);
  for (const m of viewSrc.matchAll(/ids: \[([^\]]*)\]/g)) for (const x of m[1].matchAll(/'([^']+)'/g)) ids.add(x[1]);
  for (const m of viewSrc.matchAll(/(?:FactTable label="[^"]+" ids=\{\[|export const (?:STORAGE|COMPUTE)_\w+: string\[\] = \[|const QE_PRESETS = \[)([^\]]*)\]/g)) for (const x of m[1].matchAll(/'([^']+)'/g)) ids.add(x[1]);
  return [...ids];
}

describe('facts', () => {
  it('250+ facts, each with a quote, a location and an indexed source', () => {
    expect(Object.keys(F).length).toBeGreaterThan(250);
    for (const [id, f] of Object.entries(F)) {
      expect(f.quote.length, id).toBeGreaterThan(5);
      expect(f.where, id).toBeTruthy();
      expect(getSource(f.source), `${id} → ${f.source}`).toBeTruthy();
    }
  });
  it('every fact id used by the view exists (no invented values)', () => {
    const used = idsUsedInView();
    expect(used.length).toBeGreaterThan(120);
    for (const id of used) expect(F[id], id).toBeTruthy();
  });
  it('quoted values are kept as published (spot checks)', () => {
    expect(F['atsc1-8vsb-data-rate'].quote).toContain('19.39 Mbps');
    expect(F['fcc-fixed-benchmark-download'].quote).toContain('from 25/3 Mbps to 100/20 Mbps');
    expect(F['fm-deviation-100pct'].quote).toContain('±75kHz is defined as 100% modulation');
    expect(F['bayer-green-fraction'].quote).toContain('occur at half of the element positions');
    expect(F['film-projection-24fps'].quote).toContain('24 frames per second');
    expect(F['hdd-platter-rpm-max'].quote).toContain('between 5000 rpm and 7200 rpm');
    expect(F['rfc6349-bdp-formula'].quote).toContain('BDP (bits) = RTT (sec) X BB (bps)');
  });
});

describe('arithmetic against the sources’ own numbers', () => {
  it('Amdahl reproduces LLNL’s table: P = .90, N = 10 → 5.26; P = .95, N = 100 000 → 19.99; 95 % → never better than 20×', () => {
    expect(amdahl(0.9, 10)).toBeCloseTo(5.26, 2);
    expect(Math.floor(amdahl(0.95, 100000) * 100) / 100).toBe(19.99); // LLNL truncates 19.996 to two decimals
    expect(amdahl(0.95, 1e15)).toBeLessThanOrEqual(20);
  });
  it('FM channel 201 = 88.1 MHz and the last of 100 channels = 107.9 MHz (47 CFR §73.201)', () => {
    expect(fmChannelMHz(201)).toBeCloseTo(Number(F['fm-first-channel-centre'].value), 10);
    expect(fmChannelMHz(200 + Number(F['fm-channel-count'].value))).toBeCloseTo(Number(F['fm-last-channel-centre'].value), 10);
  });
  it('AM carriers 540…1700 kHz in 10 kHz steps are 117 carriers (§73.14)', () => {
    expect((Number(F['am-last-carrier'].value) - Number(F['am-first-carrier'].value)) / Number(F['am-channel-step'].value) + 1).toBe(Number(F['am-carrier-count'].value));
  });
  it('RFC 6349 examples: 100 Mb/s × 1 ms = 100 000 bits; a 100 MB file takes 8 s of pure line time at 100 Mb/s (the RFC table allows 9 s)', () => {
    expect(bdpBits(100e6, 1e-3)).toBeCloseTo(Number(F['rfc6349-table-100mbps-1ms-bdp'].value), 6);
    expect(transferSeconds(100e6, 100e6)).toBe(8);
    expect(Number(F['rfc6349-100mb-file-100mbps'].value)).toBeGreaterThanOrEqual(8);
  });
  it('NIST binary prefixes: 1 GiB = 1 073 741 824 B; 1 GB = 10⁹ B', () => {
    expect(2 ** 30).toBe(Number(F['gibibyte-bytes'].value));
    expect(decimalToBinary(Number(F['gigabyte-bytes'].value), 3)).toBeCloseTo(0.9313, 4);
  });
  it('QLC: 4 bits per cell needs the 16 levels Goda (2021) programs; TLC has 7 programmed states plus erased', () => {
    expect(flashLevels(Number(F['nand-qlc-bits'].value))).toBe(Number(F['nand-qlc-levels'].value));
    expect(flashLevels(Number(F['nand-tlc-bits'].value)) - 1).toBe(Number(F['nand-tlc-programmed-states'].value));
  });
  it('the sourced spindle range 5000–7200 rpm gives average rotational latency 6.0–4.17 ms (derived)', () => {
    expect(rotationalLatencyS(Number(F['hdd-platter-rpm-min'].value)) * 1e3).toBeCloseTo(6, 10);
    expect(rotationalLatencyS(Number(F['hdd-platter-rpm-max'].value)) * 1e3).toBeCloseTo(4.1667, 4);
  });
});

describe('encyclopedia excerpts (category production)', () => {
  it('40+ entries from openly usable sources: U.S. Government works, U.S. patents or CC BY', () => {
    expect(E.length).toBeGreaterThanOrEqual(40);
    expect((enc as { entries: unknown[] }).entries.length).toBe(E.length);
    for (const e of E) {
      expect(getSource(e.source), `${e.id} → ${e.source}`).toBeTruthy();
      expect(e.url, e.id).toMatch(/^https:\/\//);
      expect(e.license, e.id).toMatch(/public domain|Government|CC BY|Creative Commons|patent/i);
      expect(e.citation.length, e.id).toBeGreaterThan(20);
      expect(e.sections.length, e.id).toBeGreaterThan(0);
      for (const s of e.sections) for (const p of s.paragraphs) {
        expect(p.length, e.id).toBeGreaterThan(40);
        expect(p, e.id).not.toMatch(/<[a-z]/i);
      }
      const markers = e.sections.flatMap((s) => s.paragraphs).join(' ').match(/\[…\]/g)?.length ?? 0;
      if (markers) expect(e.omittedSentences, e.id).toBeGreaterThanOrEqual(markers);
    }
  });
  it('no excerpt from the LLNL tutorial (no licence stated) and none from ITU or IETF (short quotes only)', () => {
    expect(E.map((e) => e.source)).not.toContain('llnl-intro-parallel-computing');
    for (const e of E) expect(e.source, e.id).not.toMatch(/^(itu-|rfc-)/);
  });
  it('every tab has readings and every entry opens its tab through a registered entity', () => {
    for (const t of TABS) {
      const ent = getEntity(`instrument:production-${t}`);
      expect(ent?.route, t).toBe(`#/engineering/production?tab=${t}`);
      expect(E.filter((e) => e.entity === ent!.id).length, t).toBeGreaterThan(1);
      expect(entryForEntity(ent!.id)).toBeTruthy();
    }
    for (const e of E) for (const id of e.seeAlso) expect(E.some((x) => x.id === id), `${e.id} see also ${id}`).toBe(true);
  });
  it('search reaches the new entries', () => {
    expect(searchEntries('Bayer').some((e) => e.id === 'prod-bayer-colour-filter-array')).toBe(true);
    expect(searchEntries('8-VSB').some((e) => e.category === 'production')).toBe(true);
  });
});
