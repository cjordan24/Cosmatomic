/**
 * Phase 32, Stage 7: sense-path and sleep-night (perception/senses and perception/sleep).
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { KNOWLEDGE_SOURCES, getConcept } from '@/shared/knowledge';
import { SOURCES } from '@/shared/sources/sources';
import { SPECS } from '@/modes/sim/senses/specs';
import {
  ADAPT_G, AXON_VELOCITY, NODAL_TO_RETINA_MM, SQUID, SYNAPSE_STEPS, TEXTBOOK, VISIBLE_NM, adaptResponse, adaptState, bandCentreLog, depAt, formChanges,
  restingPotentials, retinalSpotMm, runSpike, schematicSignal, spectrumAt, spikeThreshold, syncPair,
} from '@/modes/sim/senses/senseModel';
import {
  EXPERIENCES, THEORY_KEYS, buildNight, exampleMarkers, linkedSpans, markerAt, nightAt, nightLength, registrySentences, sentencesMentioning, theoriesIn, transitions,
} from '@/modes/sim/senses/sleepModel';

const SOURCE_IDS = new Set([...SOURCES.map((s) => s.id), ...KNOWLEDGE_SOURCES.map((s) => s.id)]);
const read = (f: string) => readFileSync(`src/modes/sim/senses/${f}`, 'utf8');
const FORBIDDEN = ['localStorage', 'sessionStorage', 'indexedDB', 'fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket'];
const sentencesOf = (slug: string) => { const c = getConcept(slug)!; return registrySentences([c.summary, ...c.levels.foundational.body, ...(c.misconceptions ?? []).map((m) => m.correction), ...(c.openQuestions ?? [])]); };

describe('sense-path model', () => {
  it('reduced eye: 17.1 mm nodal distance, inverted image, zero on axis', () => {
    expect(NODAL_TO_RETINA_MM).toBeCloseTo(17.1, 6);
    expect(retinalSpotMm(0, 0).r).toBe(0);
    const a = retinalSpotMm(30, 0), b = retinalSpotMm(-30, 0);
    expect(a.x).toBeCloseTo(-17.1 * Math.tan(Math.PI / 6), 9);
    expect(a.x).toBeCloseTo(-b.x, 12);
    expect(retinalSpotMm(0, 10).y).toBeLessThan(0);
  });
  it('schematic signal is 0.5 at σ, monotonic, saturating', () => {
    expect(schematicSignal(3)).toBeCloseTo(0.5, 12);
    expect(schematicSignal(4)).toBeGreaterThan(schematicSignal(2));
    expect(schematicSignal(9)).toBeGreaterThan(0.999);
  });
  it('adaptation: exact first-order solution, onset = S, steady = (1 − g)S, undershoot after offset', () => {
    const p = { S: 4, tau: 1, on: 1, off: 6 };
    expect(adaptState(1, p)).toBe(0);
    expect(adaptState(2, p)).toBeCloseTo(4 * (1 - Math.exp(-1)), 12);
    expect(adaptResponse(1.000001, p)).toBeCloseTo(4, 4);
    expect(adaptResponse(5.99, p)).toBeCloseTo(4 * (1 - ADAPT_G), 1);
    expect(adaptResponse(6.01, p)).toBeLessThan(0);
    expect(adaptResponse(30, p)).toBeCloseTo(0, 8);
  });
  it('sync pair arithmetic', () => {
    expect(syncPair(0).first).toBe('together');
    expect(syncPair(120)).toMatchObject({ beepMs: 120, first: 'flash' });
    expect(syncPair(-80).first).toBe('beep');
  });
  it('Hodgkin–Huxley: no spike at 0, full spike well above threshold, threshold bracketed; travel at eq. 34 velocity', () => {
    expect(AXON_VELOCITY).toBeCloseTo(18.8, 1);
    expect(runSpike(0).fired).toBe(false);
    const big = runSpike(30);
    expect(big.fired).toBe(true);
    expect(big.peak).toBeGreaterThan(80);
    const thr = spikeThreshold();
    expect(thr).toBeGreaterThan(5);
    expect(thr).toBeLessThan(30);
    expect(runSpike(thr - 0.5).fired).toBe(false);
    expect(runSpike(thr + 0.5).fired).toBe(true);
    // the peak reaches x = v·Δt later
    expect(depAt(big, 0, big.peakAt)).toBeCloseTo(big.peak, 6);
    expect(depAt(big, AXON_VELOCITY * 2, big.peakAt + 2)).toBeCloseTo(big.peak, 6);
    expect(depAt(big, 50, 0.5)).toBe(0);
  });
  it('synapse: electrical → chemical at release, chemical → electrical at the channels', () => {
    const c = formChanges();
    expect(c).toHaveLength(2);
    expect(SYNAPSE_STEPS[c[0].at].id).toBe('release');
    expect(c[0]).toMatchObject({ from: 'electrical', to: 'chemical' });
    expect(SYNAPSE_STEPS[c[1].at].id).toBe('channels');
  });
  it('Nernst and GHK at 37 °C', () => {
    const r = restingPotentials(TEXTBOOK.inside, TEXTBOOK.outside, TEXTBOOK.P);
    expect(r.EK).toBeCloseTo(-89.06, 1);
    expect(r.ENa).toBeCloseTo(60.63, 1);
    expect(r.ECl).toBeCloseTo(-64.09, 1);
    expect(r.Vm).toBeCloseTo(-64.9, 1);
    // K only → V_m = E_K
    const k = restingPotentials(TEXTBOOK.inside, TEXTBOOK.outside, { K: 1, Na: 0, Cl: 0 });
    expect(k.Vm).toBeCloseTo(k.EK, 9);
    expect(k.dominant).toBe('K');
    // equal concentrations → 0
    const e = restingPotentials({ K: 10, Na: 10, Cl: 10 }, { K: 10, Na: 10, Cl: 10 }, TEXTBOOK.P);
    expect(e.Vm).toBeCloseTo(0, 12);
    expect(restingPotentials(SQUID.inside, SQUID.outside, SQUID.P).Vm).toBeLessThan(-50);
  });
  it('spectrum: ISO 21348 visible 380–760 nm, c/λ, hc/λ', () => {
    expect(VISIBLE_NM).toEqual([380, 760]);
    const g = spectrumAt(Math.log10(550e-9));
    expect(g.eye).toBe(true);
    expect(g.topBand).toContain('Visible');
    expect(g.freqHz).toBeCloseTo(299792458 / 550e-9, -3);
    expect(g.energyEV).toBeCloseTo(2.2543, 3);
    expect(spectrumAt(-5).eye).toBe(false);
    expect(spectrumAt(-9).eye).toBe(false);
    expect(spectrumAt(Math.log10(379e-9)).eye).toBe(false);
    expect(spectrumAt(Math.log10(760e-9)).eye).toBe(false);
    expect(bandCentreLog('Infrared')).not.toBeNull();
  });
});

describe('sleep-night model', () => {
  const night = buildNight(5, 90);
  it('nightAt: stage, cycle and neighbours', () => {
    const p0 = nightAt(night, 0);
    expect(p0.seg.stage).toBe('N1');
    expect(p0.cycle).toBe(1);
    expect(p0.prev).toBeNull();
    const rem = night.find((s) => s.stage === 'REM')!;
    const p = nightAt(night, rem.start + 1);
    expect(p.seg.stage).toBe('REM');
    expect(p.cycle).toBe(1);
    expect(p.prev).toBe('N2');
    expect(nightAt(night, rem.end + 1).cycle).toBe(2);
    expect(nightAt(night, 1e6).index).toBe(night.length - 1);
    expect(nightAt(night, nightLength(night) - 1).cycle).toBe(5);
    expect(transitions(night).every((x) => x.from !== x.to)).toBe(true);
  });
  it('markers are deterministic and labelled invented; stage follows the minute', () => {
    expect(exampleMarkers(night, 7)).toEqual(exampleMarkers(night, 7));
    for (const m of exampleMarkers(night, 7)) expect(m.text).toContain('invented');
    const rem = night.find((s) => s.stage === 'REM')!;
    expect(markerAt(night, rem.start + 1, 0).stage).toBe('REM');
  });
  it('theories come from the registry text; every key is found', () => {
    const th = theoriesIn(sentencesOf('theories-of-consciousness'));
    expect(th.map((t) => t.id)).toEqual(THEORY_KEYS.map((k) => k.id));
    for (const t of th) expect(t.text.length).toBeGreaterThan(0);
  });
  it('every experience finds its report sentence in the registry; spans', () => {
    const pool = [...sentencesOf('hallucinations-and-altered-states'), ...sentencesOf('dreaming-rem-and-lucid-dreams')];
    for (const e of EXPERIENCES) {
      expect(sentencesMentioning(pool, [...e.report]).length, e.id).toBeGreaterThan(0);
      if (e.accounts.length) expect(sentencesMentioning(pool, [...e.accounts]).length, e.id).toBeGreaterThan(0);
      if (e.limits.length) expect(sentencesMentioning(pool, [...e.limits]).length, e.id).toBeGreaterThan(0);
    }
    expect(linkedSpans(night, null)).toEqual([]);
    expect(linkedSpans(night, 'onset')[0]).toEqual([0, 10]);
    expect(linkedSpans(night, 'remWake').length).toBeGreaterThan(0);
  });
  it('dream stage sentences exist for REM and non-REM', () => {
    const s = sentencesOf('dreaming-rem-and-lucid-dreams');
    expect(sentencesMentioning(s, ['most vivid in REM']).length).toBeGreaterThan(0);
    expect(sentencesMentioning(s, ['non-REM']).length).toBeGreaterThan(0);
  });
});

describe('specs and views', () => {
  const DO: Record<string, string[]> = {
    'sense-path': ['light', 'adapt', 'sync', 'spike', 'synapse', 'rest', 'receptors'],
    'sleep-night': ['scrub', 'theories', 'reports', 'compare'],
  };
  const FILES: Record<string, string> = { 'sense-path': 'SensePathView.tsx', 'sleep-night': 'SleepNightView.tsx' };
  for (const s of SPECS) {
    it(`${s.slug}: loader, real concepts, sources, do values, privacy`, () => {
      expect(s.load).toBeDefined();
      expect(s.limitations.length).toBeGreaterThan(0);
      for (const c of s.concepts) expect(getConcept(c), c).toBeDefined();
      for (const id of s.sources) {
        expect(SOURCE_IDS.has(id), id).toBe(true);
        expect(s.concepts.some((c) => getConcept(c)!.sources.includes(id)), `${id} cited by a concept`).toBe(true);
      }
      const src = read(FILES[s.slug]) + (s.slug === 'sense-path' ? read('senseScene.ts') : read('sleepScene.ts'));
      for (const d of DO[s.slug]) expect(src).toContain(`'${d}'`);
      for (const f of ['senseModel.ts', 'sleepModel.ts', FILES[s.slug], 'SensePath3D.tsx', 'SleepNight3D.tsx', 'SenseFlat.tsx', 'ConceptText.tsx']) {
        const t = read(f);
        for (const bad of FORBIDDEN) expect(t.includes(bad), `${f}: ${bad}`).toBe(false);
      }
      expect(read(FILES[s.slug])).toContain(`data-testid="${s.slug}-scene"`);
    });
  }
  it('personal answers live inside data-private and never in the address', () => {
    const v = read('SensePathView.tsx');
    expect((v.match(/data-private/g) ?? []).length).toBeGreaterThanOrEqual(2);
    const write = v.slice(v.indexOf('q.write('), v.indexOf('q.write(') + 200);
    expect(write).not.toMatch(/answer|guess/);
    expect(read('SleepNightView.tsx')).toContain('Not a clinical tool');
  });
});
