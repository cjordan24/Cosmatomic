/**
 * Phase 29 — the life zoom: every drawn size is a quoted fact (or a labelled model/schematic derivation), masses, volumes and
 * counts are never drawn as lengths, the layout places each drawn structure once, and every fact, entry and entity resolves.
 */
import { describe, expect, it } from 'vitest';
import { ANIMALS, LIFE_FACTS, LIFE_STRUCTURES, anchorOf, formatFact, layout, structuresOf, zRange } from '@/modes/biologic/zoom/lifeZoom';
import { SOURCES } from '@/shared/sources/sources';
import { getEntity } from '@/shared/scientific-relationships/registry';
import life from '@datasets/encyclopedia/life.json';

const LINEAR = ['length', 'diameter', 'width', 'thickness'];
const ids = new Set(SOURCES.map((s) => s.id));

describe('life zoom data', () => {
  it('covers the eight chosen animals, each with a drawn body and at least three drawn structures', () => {
    expect(ANIMALS.map((a) => a.id)).toEqual(['human', 'mouse', 'chicken', 'xenopus', 'zebrafish', 'octopus', 'drosophila', 'celegans']);
    for (const a of ANIMALS) {
      const s = structuresOf(a.id);
      expect(s.filter((x) => x.level === 'body' && x.draw), a.id).toHaveLength(1);
      expect(s.filter((x) => x.draw).length, a.id).toBeGreaterThanOrEqual(4);
    }
  });
  it('every fact cites a Source-index entry and quotes something', () => {
    for (const f of Object.values(LIFE_FACTS)) {
      expect(ids.has(f.source), `${f.id} → ${f.source}`).toBe(true);
      expect(f.quote.length, f.id).toBeGreaterThan(8);
    }
  });
  it('a drawn structure is drawn from one of its own linear facts, or says how it was derived', () => {
    for (const s of LIFE_STRUCTURES) {
      for (const id of s.facts) expect(LIFE_FACTS[id], `${s.id}: ${id}`).toBeDefined();
      if (!s.draw) continue;
      if (!s.draw.fact) { expect(s.draw.derived, s.id).toBeTruthy(); continue; }
      const f = LIFE_FACTS[s.draw.fact];
      expect(s.facts.includes(f.id) || s.level === 'body', s.id).toBe(true);
      expect(LINEAR, s.id).toContain(f.quantity);
      const axis = f.quantity === 'thickness' ? s.draw.h : s.draw.w;
      expect(axis / f.m!, s.id).toBeCloseTo(1, 9);
      expect(s.draw.rangeMid, s.id).toBe(f.value == null);
    }
  });
  it('structures quoted only by mass, volume or count are not drawn (no conversions)', () => {
    for (const s of LIFE_STRUCTURES) {
      const lin = s.facts.some((id) => LIFE_FACTS[id].m != null);
      if (!lin && !s.draw?.derived) expect(s.draw, s.id).toBeNull();
    }
    expect(LIFE_STRUCTURES.find((s) => s.id === 'mouse:heart')!.draw).toBeNull();          // organ mass only
    expect(LIFE_STRUCTURES.find((s) => s.id === 'celegans:intestine')!.draw).toBeNull();   // cell count only
  });
  it('quoted sizes: human 1.71 m tall, C. elegans 1 mm × 80 µm, Xenopus SVL 12.1 cm, octopus L2 arm 405 mm, chicken RBC 12.1 × 7.3 µm', () => {
    const d = (id: string) => LIFE_STRUCTURES.find((s) => s.id === id)!.draw!;
    expect(d('human:body').h).toBeCloseTo(1.707, 2); // standing: width × height
    expect(d('celegans:body').w).toBeCloseTo(1e-3, 12); expect(d('celegans:body').h).toBeCloseTo(80e-6, 12);
    expect(d('xenopus:body').w).toBeCloseTo(0.121, 9);
    expect(d('octopus:arm').w).toBeCloseTo(0.405, 9);
    expect(d('chicken:red-blood-cell').w).toBeCloseTo(12.1e-6, 12); expect(d('chicken:red-blood-cell').h).toBeCloseTo(7.3e-6, 12);
  });
  it('misleading ids are relabelled: the mouse "hepatocyte" value is its nucleus; the mouse alveolus is a mean linear intercept', () => {
    expect(LIFE_STRUCTURES.find((s) => s.id === 'mouse:hepatocyte')!.label).toMatch(/nucleus/i);
    expect(LIFE_STRUCTURES.find((s) => s.id === 'mouse:alveolus')!.label).toMatch(/linear intercept/i);
    expect(LIFE_STRUCTURES.find((s) => s.id === 'zebrafish:neuron')!.draw).toBeNull(); // 11.62 µm is a threshold, not a size
  });
});

describe('life zoom layout', () => {
  for (const a of ANIMALS) {
    it(`${a.id}: every drawn structure placed once; nested ones centred inside their container; zoom spans the sizes`, () => {
      const ps = layout(a.id);
      const drawn = structuresOf(a.id).filter((s) => s.draw);
      expect(ps.map((p) => p.s.id).sort()).toEqual(drawn.map((s) => s.id).sort());
      expect(ps[0].s.level).toBe('body'); expect([ps[0].x, ps[0].y]).toEqual([0, 0]);
      for (const p of ps) {
        expect(p.w).toBe(p.s.draw!.w);
        const anc = ps.find((q) => q.s.id === anchorOf(p.s).id)!;
        if (p.s.level !== 'organ' && p !== ps[0] && p.w < anc.w * 0.8) {
          expect(Math.abs(p.y - anc.y), p.s.id).toBeLessThanOrEqual(anc.h / 2);
        }
      }
      const [lo, hi] = zRange(a.id);
      expect(hi - lo, a.id).toBeGreaterThan(2);
    });
  }
});

describe('life encyclopedia entries', () => {
  it('15 entries, each tied to a registered animal entity and a Source-index entry', () => {
    const entries = (life as { entries: { id: string; entity: string; source: string; category: string }[] }).entries;
    expect(entries).toHaveLength(15);
    for (const e of entries) {
      expect(e.category).toBe('life');
      expect(getEntity(e.entity), e.id).toBeDefined();
      expect(ids.has(e.source), e.id).toBe(true);
    }
  });
  it('facts print as the source gives them', () => {
    expect(formatFact(LIFE_FACTS['xenopus-body-svl-lab-female-mean'])).toBe('12.1 cm (range 8.44–13.97) ± 1 cm');      // quote: “12.1 ± 1.0 8.44–13.97”
    expect(formatFact({ ...LIFE_FACTS['xenopus-body-svl-lab-female-mean'], uncertainty: 'SD 0.41 cm' })).toMatch(/\(SD 0\.41 cm\)$/);
  });

  it('every drawn cell has a drawing with a note saying what is schematic', async () => {
    const { glyphFor } = await import('@/modes/biologic/zoom/glyphs');
    for (const s of LIFE_STRUCTURES) if (s.draw && s.level === 'cell') { const g = glyphFor(s); expect(g, s.id).not.toBeNull(); expect(g!.note.length, s.id).toBeGreaterThan(20); }
  });
  it('human organ pictures exist, sit inside the body, and keep the quoted outline size', async () => {
    const { SPRITES, spritePlacement } = await import('@/modes/biologic/zoom/lifeZoom');
    const { existsSync } = await import('node:fs');
    for (const sp of Object.values(SPRITES)) expect(existsSync(`public/models/sprites/${sp.file}`), sp.file).toBe(true);
    const body = LIFE_STRUCTURES.find((s) => s.id === 'human:body')!;
    for (const s of LIFE_STRUCTURES.filter((x) => x.sprites && x.level !== 'body')) {
      const p = spritePlacement(s)!;
      expect(Math.abs(p.x), s.id).toBeLessThan(body.draw!.w / 2);
      expect(Math.abs(p.y), s.id).toBeLessThan(body.draw!.h / 2);
      expect(s.draw!.derived, s.id).toContain('scaled uniformly');
    }
  });
});
