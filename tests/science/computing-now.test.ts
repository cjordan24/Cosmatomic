/** Computing now: the dataset's evidence rules and the arithmetic behind the four tabs. */
import { describe, expect, it } from 'vitest';
import { chipsForWeights, combinations, spareForOneZone, tokenCeiling, waterLitresPerYear, weightsGB, zoneLoad } from '@/core/computing/scale';
import { getSource } from '@/shared/sources/sources';
import { DRAWN_CHIPS, llmChipsScene, mineralsScene, ratesScene, zonesScene } from '@/modes/engineering/s9/scenes';
import data from '@datasets/engineering/computing-now.json';

const claims = [data.needs, data.cloud, data.llm, data.race].flatMap((s) => s.claims as { text: string; source: string; label: string; quote: string; date?: string }[]);

describe('evidence', () => {
  it('every claim has a contiguous quote of 40–300 characters, a registered source and a label', () => {
    for (const c of claims) {
      expect(c.quote.length, c.text).toBeGreaterThanOrEqual(40);
      expect(c.quote.length, c.text).toBeLessThanOrEqual(300);
      expect(c.quote.includes('…'), c.text).toBe(false);
      expect(getSource(c.source)?.datasets, c.source).toContain('computing-now');
      expect(['company', 'estimate', 'official']).toContain(c.label);
    }
  });
  it('every statement about the race is dated', () => { for (const c of data.race.claims) expect((c as { date?: string }).date, c.text).toBeTruthy(); });
  it('company pages are labelled company-reported', () => {
    for (const c of claims) if (/^(aws|nvidia|google|amd|skhynix|anthropic)-/.test(c.source)) expect(c.label, c.text).toBe('company');
  });
});

describe('arithmetic', () => {
  it('AWS: three zones need 50 % extra and run at 66 %; losing one fills the rest exactly', () => {
    expect(spareForOneZone(3)).toBeCloseTo(0.5, 12);
    expect(zoneLoad(3, 0)).toBeCloseTo(2 / 3, 12);
    for (const n of [3, 4, 5, 6]) expect(zoneLoad(n, 1)).toBeCloseTo(1, 12);
    expect(zoneLoad(3, 2)).toBe(2); expect(zoneLoad(3, 3)).toBe(0);
  });
  it('AWS: eight workers give 28 pairs; four of 2,048 name servers give about 730 billion', () => {
    expect(combinations(8, 2)).toBe(28);
    expect(combinations(2048, 4) / 1e9).toBeCloseTo(730.9, 0);
  });
  it('10 MW for a year at 0.12 L/kWh is 10.5 million litres', () => { expect(waterLitresPerYear(10, 0.12)).toBeCloseTo(10_512_000, 3); });
  it('70 billion parameters: 140 GB at 16 bits, half at 8, 40 GB at 4 with scale factors', () => {
    expect(weightsGB(70, 'fp16')).toBe(140); expect(weightsGB(70, 'fp8')).toBe(70); expect(weightsGB(70, 'nvfp4')).toBeCloseTo(40, 10);
    expect(chipsForWeights(140, 80)).toBe(2); expect(chipsForWeights(160, 80)).toBe(2); expect(chipsForWeights(1, 80)).toBe(1);
    expect(tokenCeiling(2, 3.35, 140)).toBeCloseTo(47.86, 2);
  });
  it('unit conversions in the chip table: 192 GiB = 206.2 GB; 372 GB and 16 TB/s are two GPUs', () => {
    const c = Object.fromEntries(data.llm.chips.map((x) => [x.id, x]));
    expect((192 * 2 ** 30) / 1e9).toBeCloseTo(c.tpu7x.gb, 1);
    expect([c.gb200.gb * 2, c.gb200.tbs * 2]).toEqual([372, 16]);
  });
});

describe('scenes follow their control', () => {
  it('zones: red when overloaded', () => {
    expect(zonesScene(3, 1).readout.at(-1)![1]).toBe('all work carried');
    expect(zonesScene(3, 2).readout.at(-1)![1]).toBe('too much for the zones left');
    expect(zonesScene(3, 3).readout.at(-1)![1]).toBe('nothing left running');
  });
  it('chips: more parameters or longer numbers need more chips; the drawing is capped and says so', () => {
    const h = data.llm.chips[0];
    const n = (b: number, f: 'fp16' | 'fp8' | 'nvfp4') => Number(llmChipsScene(b, f, h).readout[1][1]);
    expect(n(405, 'fp16')).toBe(11); expect(n(405, 'fp8')).toBe(6); expect(n(405, 'nvfp4')).toBe(3);
    const big = llmChipsScene(1995, 'fp16', { ...h, gb: 20 });
    expect(big.prims.length).toBe(1 + 3 * DRAWN_CHIPS); expect(big.description).toContain('Only the first 72');
  });
  it('minerals and rates', () => {
    expect(mineralsScene(data.needs.minerals, 4).readout[2][1]).toBe('100 %');
    expect(ratesScene(data.race.rates, 2).readout[0]).toEqual(['training compute', '× 25']);
  });
});
