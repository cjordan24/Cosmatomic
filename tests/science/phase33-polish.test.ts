/**
 * Phase 33 polish: the binding-landscape colour ramp and starting camera, and the meteorology nav route for
 * `#/meteorology/structure`.
 */
import { describe, expect, it } from 'vitest';
import { NUCS } from '@/modes/atomic/nuclei/bindingData';
import { nuclideColumns, perAColour } from '@/modes/atomic/s9/s9model';
import { METEOROLOGY_GROUPS, metHere } from '@/ui/navItems';

const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16); return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255); };

describe('binding landscape colour (B/A)', () => {
  it('runs dark blue → teal → green, clamped outside 7 … 8.8 MeV', () => {
    expect(perAColour(7)).toBe('#2f3f86');
    expect(perAColour(7.9)).toBe('#3f9fc9');
    expect(perAColour(8.8)).toBe('#5cf2a6');
    expect(perAColour(1)).toBe(perAColour(7));
    expect(perAColour(9.5)).toBe(perAColour(8.8));
    for (let x = 7; x < 8.8; x += 0.05) expect(lum(perAColour(x + 0.05))).toBeGreaterThanOrEqual(lum(perAColour(x)) - 1e-9);
  });
  it('stable nuclides stay white; unstable ones take the ramp', () => {
    const cols = nuclideColumns(NUCS, 'perA');
    NUCS.forEach((n, i) => expect(cols[i].color).toBe(n.stable ? '#f5f5f5' : perAColour(n.perA)));
  });
});

describe('meteorology nav', () => {
  it('#/meteorology/structure highlights "Structure of the atmosphere"', () => {
    const items = METEOROLOGY_GROUPS.flatMap((g) => g.items);
    expect(items.find(([, to]) => to === metHere(['meteorology', 'structure']))?.[0]).toBe('Structure of the atmosphere');
    expect(metHere(['meteorology'])).toBe('/meteorology');
    expect(metHere(['meteorology', 'air'])).toBe('/meteorology/air');
    expect(metHere(['meteorology', 'structure', 'x'])).toBe('/meteorology/structure/x');
  });
});
