/**
 * Expansion Wave 4 — user decisions of 2026-12-13:
 *  1. every concept is sourced (no `sources: []`);
 *  2. knowledge entities register lazily when #/relations opens, never at startup;
 *  3. physics/engineering circuit pairs stay separate and each page explains the other field (`crossField`).
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONCEPTS, getConcept } from '@/shared/knowledge/index';
import { SOURCES, getSource } from '@/shared/sources/sources';

const PAIRS: [string, string][] = [
  ['current-voltage-resistance', 'ohms-law-engineering'],
  ['kirchhoffs-circuit-rules', 'kirchhoff-circuit-laws'],
  ['rc-circuit-time-constant', 'rc-time-constant'],
];

describe('W4: sourcing', () => {
  it('every concept cites at least one source', () => {
    expect(CONCEPTS.filter((c) => c.sources.length === 0).map((c) => c.slug)).toEqual([]);
  });
  it('no knowledge source points at an off-limits site (briefs rule 3a)', () => {
    const banned = /openstax\.org|wikipedia\.org|education\.jlab\.org|ams\.org|iopscience\.iop\.org|export\.arxiv\.org|link\.springer|wiki\.cosmos\.esa\.int|kinetics\.nist\.gov|nap\.nationalacademies\.org|goldbook\.iupac|webb\.nasa\.gov|adsabs/;
    const used = new Set(CONCEPTS.flatMap((c) => c.sources));
    const bad = [...used].map((id) => getSource(id)).filter((s) => s && banned.test(s.url ?? '')).map((s) => s!.id);
    expect(bad).toEqual([]);
  });
  it('re-checked sections extend usedFor on sources defined in the Source index', () => {
    expect(SOURCES.find((s) => s.id === 'johnson-fundamentals-ee')?.usedFor.some((u) => u.startsWith('§3.6'))).toBe(true);
    expect(SOURCES.find((s) => s.id === 'ellingson-2018-vol1')?.usedFor.some((u) => u.startsWith('§7.5'))).toBe(true);
  });
});

describe('W4: in other fields', () => {
  it.each(PAIRS)('%s ↔ %s explain each other', (a, b) => {
    for (const [self, other] of [[a, b], [b, a]]) {
      const c = getConcept(self)!, o = getConcept(other)!;
      expect(c, self).toBeTruthy();
      const x = c.crossField?.find((e) => e.concept === other);
      expect(x, `${self} has no crossField entry for ${other}`).toBeTruthy();
      expect(x!.discipline).toBe(o.discipline);
      expect(x!.text.length).toBeGreaterThan(0);
      expect(x!.text.every((p) => p.trim().length > 40)).toBe(true);
      expect(c.related, `${self}.related`).toContain(other);
    }
  });
  it('every crossField entry resolves to a concept in the stated, different discipline', () => {
    for (const c of CONCEPTS) for (const x of c.crossField ?? []) {
      const o = getConcept(x.concept);
      expect(o, `${c.slug} → ${x.concept}`).toBeTruthy();
      expect(o!.discipline).toBe(x.discipline);
      expect(x.discipline).not.toBe(c.discipline);
    }
  });
  it('the concept page renders the section with a link to the partner', async () => {
    const { createElement } = await import('react');
    const { renderToString } = await import('react-dom/server');
    const { default: ConceptPage } = await import('@/modes/index/ConceptPage');
    const html = renderToString(createElement(ConceptPage, { slug: 'rc-time-constant', level: 'foundational' }));
    expect(html).toContain('In other fields');
    expect(html).toContain('href="#/index/concept/rc-circuit-time-constant"');
  });
});

describe('W4: lazy relationship registration', () => {
  const app = readFileSync('src/App.tsx', 'utf8');
  it('App registers knowledge entities inside the lazy Relationships loader only', () => {
    expect(app).toMatch(/const RelationsView = lazy\(\(\) => Promise\.all\(\[[\s\S]*?import\('@\/shared\/knowledge'\)\.then\(\(k\) => k\.registerKnowledgeEntities\(\)\)/);
    expect(app).not.toMatch(/^import[^\n]*'@\/shared\/knowledge(\/index)?'/m);
    expect(app.match(/registerKnowledgeEntities\(\)/g)?.length).toBe(1);
  });
});

describe('W4: contract tweaks', () => {
  it('simulation docs in the Librarian corpus carry the spec fidelity', async () => {
    const { SIMULATIONS } = await import('@/shared/knowledge/index');
    const { simulationDoc } = await import('@/shared/librarian/corpus');
    const { chipsFor } = await import('@/ui/Librarian');
    for (const s of SIMULATIONS) expect(simulationDoc(s).fidelity, s.slug).toBe(s.fidelity);
    const doc = simulationDoc(SIMULATIONS[0]);
    expect(chipsFor({ doc } as never)).toContain(SIMULATIONS[0].fidelity);
  });
  it('SimShell shows the clock with the view’s time unit (default s)', () => {
    const shell = readFileSync('src/shared/simulation/SimShell.tsx', 'utf8');
    expect(shell).toContain("timeUnit = 's'");
    expect(shell).toContain('{fmtTime(clock.t)} {timeUnit}');
    expect(readFileSync('src/modes/sim/evolution/SelectionView.tsx', 'utf8')).toContain('timeUnit="generations"');
  });
});
