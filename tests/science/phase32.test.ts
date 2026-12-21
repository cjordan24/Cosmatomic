/** Phase 32 structure checks: actions resolve to real interactive routes, Life presets exist, privacy holds. */
import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { SPEC as DIM } from '@/modes/environments/dimensions';
import { SPEC as TIME } from '@/modes/environments/time';
import { SPEC as PER } from '@/modes/environments/perception';
import { SPEC as TRA } from '@/modes/environments/traditions';
import type { EnvAction, EnvironmentSpec } from '@/modes/environments/types';
import { getSimulation } from '@/modes/sim/registry';
import { PRESETS, getPreset } from '@/modes/sim/life/presets';
import { LIFE_SLUG } from '@/modes/sim/life/route';
import { readQuery, encodeMap, decodeMap } from '@/shared/simulation/useSimQuery';

const SPECS: EnvironmentSpec[] = [DIM, TIME, PER, TRA];

/** every action in a spec, with where it was found */
function actions(spec: EnvironmentSpec): { where: string; a: EnvAction }[] {
  const out: { where: string; a: EnvAction }[] = [];
  if (spec.lead) out.push({ where: `${spec.id} lead`, a: spec.lead });
  for (const d of spec.distinctions ?? []) if (d.action) out.push({ where: `${spec.id} card ${d.title}`, a: d.action });
  for (const s of spec.sections) {
    if (s.action) out.push({ where: `${spec.id}/${s.id}`, a: s.action });
    for (const [slug, a] of Object.entries(s.actions ?? {})) out.push({ where: `${spec.id}/${s.id}/${slug}`, a });
  }
  return out;
}

describe('Phase 32 actions', () => {
  it('every action opens a page or simulation of its own environment that exists and loads', () => {
    for (const spec of SPECS) for (const { where, a } of actions(spec)) {
      const m = /^#\/([a-z]+)\/([a-z0-9-]+)(\?.*)?$/.exec(a.to);
      expect(m, `${where}: ${a.to}`).not.toBeNull();
      const [, env, slug] = m!;
      expect(env, where).toBe(spec.id);
      const isPage = spec.pages?.some((p) => p.slug === slug);
      const sim = getSimulation(slug);
      expect(isPage || (sim && sim.load), `${where}: ${slug}`).toBeTruthy();
      if (!isPage) expect(spec.sections.some((s) => s.sims?.includes(slug)), `${where}: ${slug} not listed by ${spec.id}`).toBe(true);
      expect(a.label.trim().length, where).toBeGreaterThan(3);
    }
  });
  it('concept actions belong to concepts the section lists', () => {
    for (const spec of SPECS) for (const s of spec.sections) for (const slug of Object.keys(s.actions ?? {})) expect(s.concepts, `${spec.id}/${s.id}`).toContain(slug);
  });
  it('every section Life experiment names an existing preset made for that section', () => {
    for (const spec of SPECS) for (const s of spec.sections) if (s.life) {
      const p = PRESETS.find((x) => x.id === s.life!.preset);
      expect(p, `${spec.id}/${s.id}`).toBeDefined();
      expect(p!.key).toBe(`${spec.id}/${s.id}`);
    }
  });
  it('Dimensions · geometry is fully wired (lead, card, section, three concepts, Life)', () => {
    const g = DIM.sections.find((s) => s.id === 'geometry')!;
    expect(DIM.lead?.label).toBe('Slice a tesseract');
    expect(DIM.distinctions?.[0].action).toBeDefined();
    expect(Object.keys(g.actions ?? {}).sort()).toEqual([...g.concepts].sort());
    expect(g.life?.preset).toBe('dimensions-geometry');
  });
});

describe('Life presets', () => {
  it('ids are unique; each asks a question and says where the comparison stops', () => {
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
    for (const p of PRESETS) {
      expect(p.question.endsWith('?'), p.id).toBe(true);
      expect(p.breaks.length, p.id).toBeGreaterThan(40);
      const g = p.start(p.w, p.h, 1);
      expect([g.w, g.h]).toEqual([p.w, p.h]);
      if (p.presentation === 'compare') expect(p.compare, p.id).toBeDefined();
      if (p.presentation === 'mask') expect(p.mask, p.id).toBeDefined();
    }
    expect(getPreset('nope').id).toBe('classic');
  });
  it('the Life simulation is registered and says nothing is stored or sent', () => {
    const s = getSimulation(LIFE_SLUG)!;
    expect(s.load).toBeDefined();
    expect(s.limitations.join(' ').toLowerCase()).toMatch(/nothing is stored or sent/);
  });
});

describe('address state', () => {
  it('reads numbers within bounds, allowed strings and angle maps', () => {
    const r = readQuery(new URLSearchParams('n=9&do=slice&bad=zz&a=xw30.zw-20&flag=1'));
    expect(r.num('n', 4, 3, 5)).toBe(5);
    expect(r.num('missing', 4)).toBe(4);
    expect(r.str('do', 'explore', ['explore', 'slice'])).toBe('slice');
    expect(r.str('bad', 'x', ['a'])).toBe('x');
    expect(r.map('a')).toEqual({ xw: 30, zw: -20 });
    expect(r.flag('flag')).toBe(true);
    expect(encodeMap({ xw: 30, zw: 0 })).toBe('xw30');
    expect(encodeMap({})).toBeNull();
    expect(decodeMap('xwabc.<s>1.xw:30')).toEqual({});
  });
});

describe('Phase 32 privacy', () => {
  it('new views neither store nor send data', () => {
    for (const dir of ['src/modes/sim/life', 'src/modes/sim/dimensions', 'src/modes/sim/perception', 'src/rendering', 'src/shared/simulation']) {
      for (const f of readdirSync(dir).filter((x) => /\.tsx?$/.test(x))) {
        const code = readFileSync(`${dir}/${f}`, 'utf8');
        expect(code, `${dir}/${f}`).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
      }
    }
  });
});

describe('Phase 32 coverage', () => {
  it('counts match the brief (93 placements, 23 sections) and the covered rows are exactly those finished', async () => {
    const { coverageSummary, coverageRows } = await import('@/modes/environments/coverage');
    const s = coverageSummary(SPECS);
    expect(s.placements).toBe(93);
    expect(s.sections).toBe(23);
    expect(s.sectionsDone).toEqual(['dimensions/geometry', 'time/relativity', 'perception/memory']);
    expect(s.covered).toBe(12);
    for (const r of coverageRows(SPECS)) if (r.status === 'covered') expect(r.action).toMatch(/^#\//);
  });
});

describe('Time · relativity (Phase 32)', () => {
  it('relativity section is fully wired; the GPS entry exists', () => {
    const r = TIME.sections.find((s) => s.id === 'relativity')!;
    expect(Object.keys(r.actions ?? {}).sort()).toEqual([...r.concepts].sort());
    expect(TIME.lead?.to).toContain('do=gps');
    expect(r.life?.preset).toBe('time-relativity');
  });
});

describe('Perception · memory (Phase 32)', () => {
  it('memory section is fully wired; the hub lead opens the memory room', () => {
    const m = PER.sections.find((s) => s.id === 'memory')!;
    expect(Object.keys(m.actions ?? {}).sort()).toEqual([...m.concepts].sort());
    expect(PER.lead?.to).toBe('#/perception/memory-room');
    expect(m.life?.preset).toBe('perception-memory');
    expect(getSimulation('memory-room')?.limitations.join(' ')).toMatch(/not a clinical or diagnostic test[\s\S]*nothing is stored or sent/);
  });
  it('the memory room writes only seed, n and do to the address, and marks its results private', () => {
    const code = readFileSync('src/modes/sim/perception/MemoryRoomView.tsx', 'utf8');
    const writes = [...code.matchAll(/q\.write\(\{([^}]*)\}/g)].map((m) => m[1]);
    expect(writes).toHaveLength(1);
    expect(writes[0].split(',').map((x) => x.split(':')[0].trim()).sort()).toEqual(['n', 'seed']);
    expect(code).not.toMatch(/console\.|setQuery\(\{(?![^}]*\bdo:)/);
    expect((code.match(/data-private=""/g) ?? []).length).toBe(2);
    const snap = readFileSync('src/ui/Snapshot.tsx', 'utf8');
    expect((snap.match(/closest\(PRIVATE\)/g) ?? []).length).toBe(3);
  });
});
