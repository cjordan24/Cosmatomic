/**
 * Phase 32 · atomic: reaction chamber (stoichiometry arithmetic, conservation, rejected input) and the context hand-off
 * address builder between the periodic table, the atom viewer and the 3D lab.
 */
import { describe, expect, it } from 'vitest';
import { REACTIONS, getReaction } from '@/modes/atomic/reactions/library';
import {
  CHAMBER_REACTIONS, MAX_AMOUNT, chamberConservation, checkAmount, checkChamberInput, defaultAmounts, encodeAmounts, equationConserves,
  maxExtent, parseAmounts, scorePrediction, setupOf, stateAt,
} from '@/modes/atomic/reactions/chamber';
import { clusterOffsets, layoutBox, unitAtoms } from '@/modes/atomic/reactions/chamberLayout';
import { ATOMIC_LIFE_HREF, backLabel, chamberHref, currentPath, elementHref, labHref, safeBack, tableHref, validZ } from '@/modes/atomic/context';

const rx = (id: string) => setupOf(getReaction(id)!);

describe('reaction chamber: conservation for every curated reaction', () => {
  it('the chamber can run every reaction in the library', () => {
    expect(CHAMBER_REACTIONS.length).toBe(REACTIONS.length);
    expect(REACTIONS.length).toBeGreaterThan(40);
  });

  for (const r of REACTIONS) {
    it(`${r.id}: equation and chamber conserve atoms per element and total charge at every step`, () => {
      expect(equationConserves(r)).toBe(true);
      const s = setupOf(r);
      for (const amounts of [defaultAmounts(s), s.reactants.map((x) => (x.counted ? MAX_AMOUNT : 0)), s.reactants.map((x, i) => (x.counted ? x.coef * (3 - (i % 2)) + i : 0))]) {
        const { events } = maxExtent(s, amounts);
        expect(events).toBeGreaterThanOrEqual(1);
        for (let k = 0; k <= events; k++) {
          const c = chamberConservation(s, amounts, k);
          expect(c.pass, `${r.id} k=${k}`).toBe(true);
          const st = stateAt(s, amounts, k);
          expect(Math.min(...st.reactants)).toBeGreaterThanOrEqual(0);
        }
        // the run stops because at least one reactant cannot supply another event
        const end = stateAt(s, amounts, events);
        expect(s.reactants.some((x, i) => x.counted && end.reactants[i] < x.coef)).toBe(true);
      }
    });
  }
});

describe('reaction chamber: stoichiometry arithmetic', () => {
  it('methane: 4 CH4 + 9 O2 → limited by O2, 4 events, 4 CO2 and 8 H2O, 1 O2 left', () => {
    const s = rx('methane-combustion');
    const { events, limiting } = maxExtent(s, [5, 8]);
    expect(events).toBe(4);
    expect(limiting).toEqual([1]);
    const st = stateAt(s, [5, 8], 99); // clamped
    expect(st.k).toBe(4);
    expect(st.reactants).toEqual([1, 0]);
    expect(st.products).toEqual([4, 8]);
  });
  it('default amounts leave the first reactant limiting', () => {
    const s = rx('methane-combustion');
    expect(defaultAmounts(s)).toEqual([2, 6]);
    expect(maxExtent(s, defaultAmounts(s))).toEqual({ events: 2, limiting: [0] });
  });
  it('ties make both reactants limiting', () => {
    expect(maxExtent(rx('hydrogen-combustion'), [4, 2]).limiting).toEqual([0, 1]);
  });
  it('photons are counted per event but carry no atoms; the third body is unchanged', () => {
    const s = rx('chapman-o2-photolysis');
    expect(s.reactants.find((x) => x.raw === 'hν')!.counted).toBe(false);
    const st = stateAt(s, [3, 0], 3);
    expect(st.photonsAbsorbed).toBe(3);
    expect(st.products).toEqual([6]);
    expect(stateAt(rx('chapman-o3-formation'), defaultAmounts(rx('chapman-o3-formation')), 1).thirdBody).toBe(true);
  });
  it('ionic reaction keeps total charge: permanganate/iron(II)', () => {
    const s = rx('permanganate-iron');
    const c = chamberConservation(s, [2, 10, 16], 2);
    expect(c.chargeBefore).toBe(2 * -1 + 10 * 2 + 16);
    expect(c.chargeAfter).toBe(c.chargeBefore);
  });
  it('amounts: whole numbers 0…MAX accepted; fractions, negatives, too large and text rejected with a reason, old value kept', () => {
    expect(checkAmount('7', 3)).toEqual({ ok: true, value: 7 });
    for (const bad of ['2.5', '-1', String(MAX_AMOUNT + 1), 'abc', '']) {
      const c = checkAmount(bad, 3);
      expect(c.ok).toBe(false);
      expect(c.value).toBe(3);
      expect(c.reason).toBeTruthy();
    }
  });
  it('address amounts round-trip; malformed lists fall back to the defaults', () => {
    const s = rx('propane-combustion');
    expect(parseAmounts(encodeAmounts([3, 11]), s)).toEqual([3, 11]);
    expect(parseAmounts('3', s)).toEqual(defaultAmounts(s));
    expect(parseAmounts('3.x', s)).toEqual(defaultAmounts(s));
    expect(parseAmounts('3.999', s)).toEqual(defaultAmounts(s));
  });
  it('prediction scoring compares with the arithmetic only', () => {
    const s = rx('methane-combustion');
    const r = scorePrediction(s, [5, 8], { limiting: 1, product: 4 });
    expect(r).toMatchObject({ limitingRight: true, productRight: true, firstProductCount: 4 });
    expect(scorePrediction(s, [5, 8], { limiting: 0, product: null })).toMatchObject({ limitingRight: false, productRight: null });
  });
});

describe('reaction chamber: rejected input', () => {
  it('a balanced but uncurated equation is rejected with an explanation', () => {
    const c = checkChamberInput('N2 + O2 -> NO2');
    expect(c.accepted).toBe(false);
    expect(c.status).toBe('balanced-unverified');
    expect(c.reason).toMatch(/only runs curated reactions/);
  });
  it('an unknown element symbol, an unbalanceable equation and reactants-only input are rejected', () => {
    expect(checkChamberInput('Xx + O2 -> XxO2')).toMatchObject({ accepted: false, status: 'parse-error' });
    expect(checkChamberInput('H2 -> O2')).toMatchObject({ accepted: false, status: 'unbalanceable' });
    const u = checkChamberInput('Xe + F2');
    expect(u).toMatchObject({ accepted: false, status: 'unsupported' });
    expect(u.reason).toMatch(/does not predict products/);
    expect(checkChamberInput('  ').accepted).toBe(false);
  });
  it('a typed curated reaction is accepted and resolves to the library entry', () => {
    const c = checkChamberInput('C3H8 + O2 -> CO2 + H2O');
    expect(c.accepted).toBe(true);
    expect(c.reaction!.id).toBe('propane-combustion');
  });
});

describe('reaction chamber: schematic layout', () => {
  it('one sphere per atom in the chamber, before and after', () => {
    const s = rx('methane-combustion');
    const before = layoutBox(s, stateAt(s, [5, 8], 0)), after = layoutBox(s, stateAt(s, [5, 8], 4));
    expect(before.atoms.length).toBe(5 * 5 + 8 * 2);
    expect(after.atoms.length).toBe(before.atoms.length);
    expect(unitAtoms(new Map([['O', 1], ['H', 2]]))).toEqual(['H', 'H', 'O']);
    expect(clusterOffsets(1)).toEqual([[0, 0, 0]]);
    expect(clusterOffsets(5)).toHaveLength(5);
  });
});

describe('context hand-off address builder', () => {
  it('validates atomic numbers', () => {
    expect(validZ('26')).toBe(26);
    expect(validZ(118)).toBe(118);
    for (const bad of ['0', '119', '2.5', 'Fe', '', null]) expect(validZ(bad)).toBeNull();
  });
  it('table, element, lab and chamber addresses', () => {
    expect(tableHref(26)).toBe('/atomic?sel=26');
    expect(tableHref(26, 'electronegativity')).toBe('/atomic?color=electronegativity&sel=26');
    expect(tableHref(null)).toBe('/atomic');
    expect(elementHref(26)).toBe('/atomic/element/26');
    const el = elementHref(26, tableHref(26, 'electronegativity'));
    expect(new URLSearchParams(el.split('?')[1]).get('back')).toBe('/atomic?color=electronegativity&sel=26');
    const lab = labHref(26, '/atomic/element/26?view=shell');
    const q = new URLSearchParams(lab.split('?')[1]);
    expect(lab.startsWith('/atomic/lab?')).toBe(true);
    expect(q.get('el')).toBe('26');
    expect(q.get('back')).toBe('/atomic/element/26?view=shell');
    expect(chamberHref('haber-bosch')).toBe('/atomic/reactions?do=chamber&rx=haber-bosch');
    expect(ATOMIC_LIFE_HREF).toBe('#/sim/game-of-life?p=atomic');
  });
  it('the chain table → element → lab walks back to the same element and table state', () => {
    const table = tableHref(26, 'electronegativity');
    const element = elementHref(26, table);
    const [p, qs] = element.split('?');
    const lab = labHref(26, currentPath(p.slice(1).split('/'), new URLSearchParams(qs)));
    const back1 = safeBack(new URLSearchParams(lab.split('?')[1]).get('back'), null)!;
    expect(back1).toBe(element);
    const back2 = safeBack(new URLSearchParams(back1.split('?')[1]).get('back'), null)!;
    expect(back2).toBe(table);
    expect(backLabel(back1, () => 'Iron')).toBe('Back to Iron');
    expect(backLabel(back2, () => 'Iron')).toBe('Back to Iron in the periodic table');
    expect(backLabel('/atomic', () => undefined)).toBe('Back to the periodic table');
  });
  it('rejects return addresses outside Atomic mode', () => {
    for (const bad of ['https://example.com', '//evil', '/cosmic/sun', 'javascript:alert(1)', '/atomic//x', '/atomicx']) expect(safeBack(bad, '/atomic')).toBe('/atomic');
    expect(safeBack('#/atomic/element/8', null)).toBe('/atomic/element/8');
    // an unsafe nested return address is dropped, the outer one kept
    expect(safeBack('/atomic/element/8?back=%2Fcosmic%2Fsun', null)).toBe('/atomic/element/8');
  });
});
