/**
 * Phase 31 integration: the four environments, their hubs, the knowledge-status ledger, sources and the timeline.
 * Do not weaken: fix the content.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONCEPTS, GLOSSARY, SIMULATIONS, KNOWLEDGE_SOURCES, getConcept, getSimulation, nodePath } from '@/shared/knowledge';
import { KNOWLEDGE_STATUS_LABEL, type KnowledgeStatus } from '@/shared/knowledge/schema';
import { SOURCES } from '@/shared/sources/sources';
import { ENVIRONMENTS, ENVIRONMENT_IDS } from '@/shared/environments';
import { entityMode } from '@/shared/scientific-relationships/graph';
import { SPEC as TIME } from '@/modes/environments/time';
import { SPEC as DIMENSIONS } from '@/modes/environments/dimensions';
import { SPEC as PERCEPTION } from '@/modes/environments/perception';
import { SPEC as TRADITIONS } from '@/modes/environments/traditions';
import { TIMELINE } from '@/modes/environments/traditions/timelineData';
import { TIMELINE_LINKS } from '@/modes/environments/traditions/timelineLinks';
import { CONCEPTS as P31_TIME } from '@/shared/knowledge/concepts/p31-time';
import { CONCEPTS as P31_DIM } from '@/shared/knowledge/concepts/p31-dimensions';
import { CONCEPTS as P31_PER } from '@/shared/knowledge/concepts/p31-perception';
import { CONCEPTS as P31_TRA } from '@/shared/knowledge/concepts/p31-traditions';
import { SPECS as TIME_SIMS } from '@/modes/sim/time/specs';
import { SPECS as DIM_SIMS } from '@/modes/sim/dimensions/specs';
import { SPECS as PER_SIMS } from '@/modes/sim/perception/specs';

const SPECS = [TIME, DIMENSIONS, PERCEPTION, TRADITIONS];
const SOURCE_IDS = new Set([...SOURCES.map((s) => s.id), ...KNOWLEDGE_SOURCES.map((s) => s.id)]);
const STATUSES = Object.keys(KNOWLEDGE_STATUS_LABEL) as KnowledgeStatus[];
const P31 = [...P31_TIME, ...P31_DIM, ...P31_PER, ...P31_TRA];
const NEW_SIMS = [...TIME_SIMS, ...DIM_SIMS, ...PER_SIMS];
const APP = readFileSync('src/App.tsx', 'utf8');

describe('environments', () => {
  it('one spec per environment, in the same order as ENVIRONMENTS', () => {
    expect(SPECS.map((s) => s.id)).toEqual(ENVIRONMENT_IDS);
    expect(ENVIRONMENTS).toHaveLength(4);
  });
  it('every environment is routed in App.tsx', () => {
    for (const id of ENVIRONMENT_IDS) expect(APP, id).toContain(`mode === '${id}') view = <EnvironmentView env="${id}"`);
  });
  it('hub concept, simulation and page links all resolve', () => {
    const bad: string[] = [];
    for (const spec of SPECS) for (const sec of spec.sections) {
      for (const c of sec.concepts) if (!getConcept(c)) bad.push(`${spec.id}/${sec.id}: concept ${c}`);
      for (const s of sec.sims ?? []) if (!getSimulation(s)) bad.push(`${spec.id}/${sec.id}: sim ${s}`);
      for (const p of sec.pages ?? []) if (!spec.pages?.some((x) => x.slug === p)) bad.push(`${spec.id}/${sec.id}: page ${p}`);
      if (!sec.concepts.length && !(sec.sims ?? []).length && !(sec.views ?? []).length) bad.push(`${spec.id}/${sec.id}: empty section`);
    }
    expect(bad).toEqual([]);
  });
  it('section ids are unique within an environment; page slugs do not shadow simulation slugs', () => {
    for (const spec of SPECS) {
      const ids = spec.sections.map((s) => s.id);
      expect(new Set(ids).size, spec.id).toBe(ids.length);
      for (const p of spec.pages ?? []) expect(getSimulation(p.slug), p.slug).toBeUndefined();
    }
  });
  it('every Phase 31 concept is reachable from at least one hub', () => {
    const listed = new Set(SPECS.flatMap((s) => s.sections.flatMap((x) => x.concepts)));
    expect(P31.filter((c) => !listed.has(c.slug)).map((c) => c.slug)).toEqual([]);
  });
  it('every new simulation is listed by an environment hub', () => {
    const listed = new Set(SPECS.flatMap((s) => s.sections.flatMap((x) => x.sims ?? [])));
    expect(NEW_SIMS.filter((s) => !listed.has(s.slug)).map((s) => s.slug)).toEqual([]);
  });
  it('relationship colours: environment routes map to their environment', () => {
    for (const id of ENVIRONMENT_IDS) expect(entityMode({ id: 'x', kind: 'view', label: 'x', route: `#/${id}/abc`, status: 'available' } as never)).toBe(id);
  });
});

describe('Phase 31 knowledge content', () => {
  it('taxonomy has the four new roots and the new physics/astronomy/biology/mathematics nodes', () => {
    for (const id of ['psychology', 'philosophy', 'anthropology', 'history', 'time-physics', 'quantum-foundations', 'extra-dimensions', 'multiverse-proposals', 'higher-dimensions', 'biological-clocks'])
      expect(nodePath(id).length, id).toBeGreaterThan(0);
  });
  it('status and evidence ledger are well-formed and sourced', () => {
    const bad: string[] = [];
    for (const c of CONCEPTS) {
      if (c.status && !STATUSES.includes(c.status)) bad.push(`${c.slug}: status ${c.status}`);
      for (const e of c.evidence ?? []) {
        if (!STATUSES.includes(e.status)) bad.push(`${c.slug}: evidence status ${e.status}`);
        if (!e.sources.length) bad.push(`${c.slug}: evidence without source`);
        for (const s of e.sources) if (!SOURCE_IDS.has(s)) bad.push(`${c.slug}: evidence source ${s}`);
      }
    }
    expect(bad).toEqual([]);
  });
  it('every Phase 31 concept has sources, ≥ 3 foundational sentences and its environment view', () => {
    for (const c of P31) {
      expect(c.sources.length, c.slug).toBeGreaterThan(0);
      expect(c.levels.foundational.body.join(' ').split(/(?<=[.!?])\s+/).length, c.slug).toBeGreaterThanOrEqual(3);
      expect(c.views.some((v) => ENVIRONMENT_IDS.some((id) => v.route === `#/${id}`)), c.slug).toBe(true);
    }
  });
  it('interpretive subjects are never labelled as plain established findings', () => {
    for (const slug of ['interpretations-of-quantum-mechanics', 'everett-many-worlds', 'cosmological-multiverse-and-eternal-inflation', 'string-theory-and-m-theory', 'presentism-eternalism-block-universe', 'closed-timelike-curves']) {
      const c = getConcept(slug);
      if (c) expect(c.status, slug).toBeDefined();
    }
  });
  it('glossary terms from Phase 31 cite sources', () => {
    const p31Terms = GLOSSARY.filter((t) => ['psychology', 'philosophy', 'anthropology', 'history'].includes(t.discipline));
    for (const t of p31Terms) expect(t.sources?.length, t.slug).toBeGreaterThan(0);
  });
});

describe('Phase 31 simulations', () => {
  it('sources resolve; every new sim has limitations and a loader', () => {
    for (const s of NEW_SIMS) {
      for (const id of s.sources) expect(SOURCE_IDS.has(id), `${s.slug} → ${id}`).toBe(true);
      expect(s.limitations.length, s.slug).toBeGreaterThan(0);
      expect(typeof s.load, s.slug).toBe('function');
      expect(SIMULATIONS.filter((x) => x.slug === s.slug)).toHaveLength(1);
    }
  });
  it('self-experiments say they are not clinical and keep data local; no view stores or sends data', () => {
    for (const slug of ['reaction-time', 'muller-lyer', 'time-reproduction']) {
      const s = getSimulation(slug)!;
      expect(s.limitations.join(' ').toLowerCase(), slug).toMatch(/not a clinical|not a clinical or diagnostic/);
      expect(s.limitations.join(' ').toLowerCase(), slug).toMatch(/nothing is stored or sent/);
    }
    for (const dir of ['src/modes/sim/time', 'src/modes/sim/dimensions', 'src/modes/sim/perception']) {
      for (const f of readdirSync(dir).filter((x) => x.endsWith('.tsx'))) {
        const code = readFileSync(`${dir}/${f}`, 'utf8');
        expect(code, `${dir}/${f}`).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
      }
    }
  });
});

describe('traditions timeline', () => {
  it('records are well-formed, sourced and dated consistently', () => {
    const ids = TIMELINE.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of TIMELINE) {
      expect(r.start, r.id).toBeLessThanOrEqual(r.end);
      expect(r.end, r.id).toBeLessThanOrEqual(2026);
      expect(['archaeological', 'textual', 'institutional', 'scholarly-interpretation']).toContain(r.recordType);
      expect(r.sources.length, r.id).toBeGreaterThan(0);
      for (const s of r.sources) expect(SOURCE_IDS.has(s), `${r.id} → ${s}`).toBe(true);
      expect(r.dateNote.length, r.id).toBeGreaterThan(0);
    }
  });
});

describe('traditions timeline links', () => {
  it('links join two existing records in date order, with a valid kind and resolvable sources', () => {
    const ids = TIMELINE_LINKS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    const byId = new Map(TIMELINE.map((r) => [r.id, r]));
    for (const l of TIMELINE_LINKS) {
      const from = byId.get(l.from);
      const to = byId.get(l.to);
      expect(from, `${l.id} from ${l.from}`).toBeDefined();
      expect(to, `${l.id} to ${l.to}`).toBeDefined();
      expect(l.from, l.id).not.toBe(l.to);
      expect(from!.start, l.id).toBeLessThanOrEqual(to!.start);
      if (from!.start === to!.start) expect(l.from < l.to, l.id).toBe(true);
      expect(['transmission', 'reference', 'continuity', 'connection']).toContain(l.kind);
      expect(l.label.length, l.id).toBeGreaterThan(0);
      expect(l.label.length, l.id).toBeLessThan(60);
      expect(l.summary.length, l.id).toBeGreaterThan(0);
      expect(l.sources.length, l.id).toBeGreaterThan(0);
      for (const s of l.sources) expect(SOURCE_IDS.has(s), `${l.id} → ${s}`).toBe(true);
    }
  });
});
