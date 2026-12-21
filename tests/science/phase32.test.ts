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
import { TIMELINE } from '@/modes/environments/traditions/timelineData';
import { TIMELINE_LINKS } from '@/modes/environments/traditions/timelineLinks';
import { compareRecords, comparisonText, filterRecords, inPeriod, linksBetween, traceLinks } from '@/modes/environments/traditions/archiveModel';
import { SHOW_STATES, buildCards, decodeKinds, entryState, filterCards, hubConcepts } from '@/modes/environments/traditions/evidenceModel';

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
    for (const dir of ['src/modes/sim/life', 'src/modes/sim/dimensions', 'src/modes/sim/perception', 'src/rendering', 'src/shared/simulation', 'src/modes/environments/traditions', 'src/modes/sim/quantum', 'src/modes/sim/frontier', 'src/modes/sim/cosmos', 'src/modes/sim/timekeeping', 'src/modes/sim/senses', 'src/modes/sim/attention', 'src/modes/biologic/p32']) {
      for (const f of readdirSync(dir).filter((x) => /\.tsx?$/.test(x))) {
        const code = readFileSync(`${dir}/${f}`, 'utf8');
        expect(code, `${dir}/${f}`).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
      }
    }
  });
});

describe('Phase 32 privacy: older self-experiments', () => {
  it('reaction time, Müller-Lyer and time reproduction mark their readouts and drawing private', () => {
    for (const f of ['src/modes/sim/perception/ReactionTimeView.tsx', 'src/modes/sim/perception/MullerLyerView.tsx', 'src/modes/sim/time/TimeReproductionView.tsx'])
      expect(readFileSync(f, 'utf8'), f).toMatch(/<SimShell spec=\{spec\} personal /);
    const shell = readFileSync('src/shared/simulation/SimShell.tsx', 'utf8');
    expect(shell.match(/data-private=\{personal/g)?.length).toBe(2);
  });
});

describe('Phase 32 coverage', () => {
  it('counts match the brief (93 placements, 23 sections) and the covered rows are exactly those finished', async () => {
    const { coverageSummary, coverageRows } = await import('@/modes/environments/coverage');
    const s = coverageSummary(SPECS);
    expect(s.placements).toBe(93);
    expect(s.sections).toBe(23);
    // a section counts as done only when every one of its concepts has an action and the section has a lead and a Life experiment
    const done = SPECS.flatMap((sp) => sp.sections.filter((x) => x.action && x.life && x.concepts.every((c) => x.actions?.[c])).map((x) => `${sp.id}/${x.id}`));
    expect(s.sectionsDone).toEqual(done);
    expect(s.sectionsDone).toEqual(expect.arrayContaining(['dimensions/geometry', 'time/relativity', 'perception/memory', 'traditions/origins', 'traditions/myth', 'traditions/mind', 'traditions/society', 'traditions/science']));
    const expected = SPECS.flatMap((sp) => sp.sections).filter((x) => x.action && x.life).reduce((n, x) => n + x.concepts.filter((c) => x.actions?.[c]).length, 0);
    expect(s.covered).toBe(expected);
    // Stage 7: every placement of the four hubs is covered
    expect(s.covered).toBe(93);
    expect(s.sectionsDone).toHaveLength(23);
    for (const sp of SPECS) for (const d of sp.distinctions ?? []) expect(d.action, `${sp.id} card ${d.title}`).toBeDefined();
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

describe('Traditions · origins and myth (Phase 32)', () => {
  const sec = (id: string) => TRA.sections.find((s) => s.id === id)!;
  const traditionsActions = actions(TRA).map(({ where, a }) => ({ where, a, slug: /^#\/traditions\/([a-z0-9-]+)/.exec(a.to)![1], q: new URLSearchParams(a.to.split('?')[1] ?? '') }));
  const ids = new Set(TIMELINE.map((r) => r.id));

  it('both sections are fully wired; the hub lead opens the archive; later sections are still open', () => {
    const PRES = { origins: 'compare', myth: 'compare', mind: 'compare', society: 'compare', science: 'predict' } as const;
    for (const id of ['origins', 'myth', 'mind', 'society', 'science'] as const) {
      const s = sec(id), preset = `traditions-${id}`;
      expect(Object.keys(s.actions ?? {}).sort(), id).toEqual([...s.concepts].sort());
      expect(s.action, id).toBeDefined();
      expect(s.life?.preset, id).toBe(preset);
      expect(s.life!.question.endsWith('?'), id).toBe(true);
      expect(getPreset(preset).id, id).toBe(preset);
      expect(getPreset(preset).presentation, id).toBe(PRES[id]);
    }
    // every Traditions card has its action now
    for (const d of TRA.distinctions ?? []) expect(d.action, d.title).toBeDefined();
    expect(TRA.lead?.to).toBe('#/traditions/timeline?do=archive');
    expect(sec('origins').action?.to).toContain('#/traditions/timeline');
    expect(TRA.distinctions?.find((d) => d.title === 'Transmission or resemblance')?.action?.to).toBe('#/traditions/timeline?do=links');
    // the evidence desk is a registered page that sections list
    expect(TRA.pages?.map((p) => p.slug)).toEqual(['timeline', 'evidence']);
    expect(sec('origins').pages).toContain('evidence');
    // concept actions sit on one line (the hub does not wrap them), so they must stay short enough for a 390 px screen
    for (const id of ['origins', 'myth', 'mind', 'society', 'science']) for (const [slug, act] of Object.entries(sec(id).actions ?? {})) expect(act.label.length, slug).toBeLessThanOrEqual(50);
    // no action label uses an em dash
    for (const { where, a } of traditionsActions) expect(a.label, where).not.toMatch(/\u2014/);
  });

  it('every value inside a timeline action address is one the page accepts', () => {
    const themes = new Set(TIMELINE.map((r) => r.theme)), regions = new Set(TIMELINE.map((r) => r.region)), types = new Set<string>(TIMELINE.map((r) => r.recordType));
    const tl = traditionsActions.filter((x) => x.slug === 'timeline');
    expect(tl.length).toBeGreaterThanOrEqual(7);
    for (const { where, q } of tl) {
      for (const k of q.keys()) expect(['do', 'theme', 'type', 'region', 'sel', 'cmp', 'by', 'hide', 'links', 'like', 'flat', 'trace', 'from', 'to'], `${where}: ${k}`).toContain(k);
      if (q.has('do')) expect(['archive', 'compare', 'links', 'regroup', 'layers', 'trace', 'period'], where).toContain(q.get('do'));
      for (const k of ['from', 'to']) if (q.has(k)) expect(Number.isInteger(Number(q.get(k))), where).toBe(true);
      // a trace starts from a record that has at least one documented link, so it shows a chain
      if (q.get('do') === 'trace') expect(traceLinks(q.get('sel')!, TIMELINE, TIMELINE_LINKS).links.length, where).toBeGreaterThan(0);
      // a period entry shows at least one record under its filters
      if (q.get('do') === 'period') {
        const p = { from: Number(q.get('from')), to: Number(q.get('to')) };
        expect(filterRecords(TIMELINE, { theme: q.get('theme') ?? 'all', type: q.get('type') ?? 'all', region: q.get('region') ?? 'all' }).filter((r) => inPeriod(r, p)).length, where).toBeGreaterThan(0);
      }
      if (q.has('theme')) expect(themes.has(q.get('theme')!), where).toBe(true);
      if (q.has('region')) expect(regions.has(q.get('region')!), where).toBe(true);
      if (q.has('type')) expect(types.has(q.get('type')!), where).toBe(true);
      if (q.has('hide')) expect(q.get('hide'), where).toMatch(/^[atis]{1,3}$/);
      for (const k of ['sel', 'cmp']) if (q.has(k)) {
        const r = TIMELINE.find((x) => x.id === q.get(k));
        expect(r, `${where}: ${k}=${q.get(k)}`).toBeDefined();
        // a chosen record must pass the filters the same address sets, or the page drops it
        if (q.has('theme')) expect(r!.theme, where).toBe(q.get('theme'));
      }
      if (q.has('cmp')) { expect(q.has('sel'), where).toBe(true); expect(q.get('cmp'), where).not.toBe(q.get('sel')); }
      if (q.get('do') === 'compare') expect(q.has('sel') && q.has('cmp'), where).toBe(true);
    }
  });

  it('every evidence-desk action names a hub subject and an entry state that shows something', () => {
    const hub = new Map(hubConcepts().map((c) => [c.slug, c]));
    const ev = traditionsActions.filter((x) => x.slug === 'evidence');
    expect(ev.length).toBeGreaterThanOrEqual(4);
    for (const { where, q } of ev) {
      for (const k of q.keys()) expect(['c', 'show', 'a', 'b', 'layers', 'status'], `${where}: ${k}`).toContain(k);
      const c = hub.get(q.get('c')!);
      expect(c, `${where}: ${q.get('c')}`).toBeDefined();
      if (q.has('show')) expect(SHOW_STATES as readonly string[], where).toContain(q.get('show'));
      const cards = buildCards(c!);
      const st = entryState((q.get('show') ?? '') as (typeof SHOW_STATES)[number] | '', cards);
      const kinds = decodeKinds(q.get('layers')) ?? st.kinds;
      expect(filterCards(cards, { kinds, status: (q.get('status') ?? 'all') as never, limitsOnly: st.limitsOnly, source: 'all' }).length, where).toBeGreaterThan(0);
      // compare slots named in the address are real cards of that subject, and differ
      const idsOf = new Set(cards.map((x) => x.id));
      for (const k of ['a', 'b']) if (q.has(k)) expect(idsOf.has(q.get(k)!), `${where}: ${k}=${q.get(k)}`).toBe(true);
      if (q.get('show') === 'compare') { expect(q.has('a') && q.has('b'), where).toBe(true); expect(q.get('a'), where).not.toBe(q.get('b')); }
      // "two terms side by side" needs two terms
      if (q.get('show') === 'terms') { expect(st.a, where).toBeTruthy(); expect(st.b, where).toBeTruthy(); }
    }
    // a concept action that opens the evidence desk opens it on its own concept
    for (const s of TRA.sections) for (const [slug, a] of Object.entries(s.actions ?? {})) if (a.to.includes('/evidence')) expect(a.to, slug).toContain(`c=${slug}&`);
  });

  it('a label promises a documented link only where the collection holds one, and the model never claims contact without one', () => {
    for (const { where, a, q } of traditionsActions) {
      if (!q.has('sel') || !q.has('cmp')) continue;
      const linked = linksBetween(q.get('sel')!, q.get('cmp')!, TIMELINE_LINKS).length > 0;
      // "check ... for a cited link" is honest either way; any other wording about a link needs a real one
      if (!linked) expect(a.label, where).toMatch(/^Check two .* for a cited link$/);
    }
    // the myth section action shows a pair that has a documented link
    const m = new URLSearchParams(sec('myth').action!.to.split('?')[1]);
    expect(linksBetween(m.get('sel')!, m.get('cmp')!, TIMELINE_LINKS).length).toBeGreaterThan(0);
    // every link joins two real records
    for (const l of TIMELINE_LINKS) { expect(ids.has(l.from), l.id).toBe(true); expect(ids.has(l.to), l.id).toBe(true); expect(l.sources.length, l.id).toBeGreaterThan(0); }
    // for every pair of records: documented wording if and only if a link exists
    for (const a of TIMELINE) for (const b of TIMELINE) {
      if (a.id === b.id) continue;
      const c = compareRecords(a, b, TIMELINE_LINKS), text = comparisonText(c);
      const linked = TIMELINE_LINKS.some((l) => (l.from === a.id && l.to === b.id) || (l.from === b.id && l.to === a.id));
      expect(c.verdict === 'documented-link', `${a.id} / ${b.id}`).toBe(linked);
      if (linked) expect(text, `${a.id} / ${b.id}`).toMatch(/^(A cited source in this collection documents a link|\d+ cited links in this collection document links) between /);
      else { expect(text.startsWith('No source in this collection documents contact between '), `${a.id} / ${b.id}`).toBe(true); expect(text, `${a.id} / ${b.id}`).toMatch(/resemblance only\.$/); }
    }
  });

  it('the hub states the number of documented links as it is, and the pages keep to shareable view state', () => {
    const gap = sec('myth').gaps!.find((g) => g.includes('relationship map'))!;
    expect(gap).toContain(`only the ${TIMELINE_LINKS.length} documented links recorded so far`);
    expect(sec('myth').gaps).toContain('a theme-by-tradition comparison explorer');
    const page = readFileSync('src/modes/environments/traditions/TimelinePage.tsx', 'utf8');
    expect(page).toMatch(/data-testid="archive-documented"[\s\S]*data-testid="archive-resemblance"/);
    const writes = [...page.matchAll(/q\.write\(/g)];
    expect(writes).toHaveLength(1);
    for (const f of ['TimelinePage.tsx', 'Archive3D.tsx', 'ArchiveFlat.tsx', 'EvidencePage.tsx', 'archiveModel.ts', 'evidenceModel.ts']) {
      expect(readFileSync(`src/modes/environments/traditions/${f}`, 'utf8'), f).not.toMatch(/console\./);
    }
    // the hub spec does not pull the pages or the 3D scene into its own chunk
    const hub = readFileSync('src/modes/environments/traditions.ts', 'utf8');
    expect(hub).not.toMatch(/^import (?!type )/m);
  });
});
