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

describe('meteorology scene framing', () => {
  it('bounds cover boxes, balls, lines and label cards; empty scenes fall back to a unit sphere', async () => {
    const { sceneBounds } = await import('@/modes/meteorology/s9/model');
    const b = sceneBounds([
      { k: 'box', p: [0, 1, 0], s: [2, 2, 2], c: '#fff' },
      { k: 'ball', p: [5, 0, 0], r: 1, c: '#fff' },
      { k: 'line', pts: [[0, 0, -4], [0, 6, 0]], c: '#fff' },
      { k: 'text', p: [-3, 0, 0], t: 'abcd', h: 1 },
    ]);
    expect(b.min).toEqual([-3 - 1.1, -1, -4]);
    expect(b.max).toEqual([6, 6, 1]);
    expect(b.center).toEqual([(6 - 4.1) / 2, 2.5, -1.5]);
    expect(b.radius).toBeCloseTo(Math.hypot(10.1, 7, 5) / 2, 12);
    expect(sceneBounds([]).radius).toBe(1);
  });
});

describe('Phase 33 round 2', () => {
  it('capacity columns brighten with height; orbit camera fits the drawn orbit', async () => {
    const S = await import('@/modes/engineering/s9/scenes');
    expect(S.capacityShade(0)).toBe('#4a638c');
    expect(S.capacityShade(1)).toBe('#a8d0ff');
    expect(S.capacityShade(2)).toBe('#a8d0ff');
    const RE = 6.371e6, len = (v: number[]) => Math.hypot(...v);
    expect(len(S.orbitCamera(400, RE))).toBeCloseTo(5, 9); // low orbit: Earth fills the view
    const geo = S.orbitCamera(35786, RE), R = ((RE + 35786e3) / RE) * 1.2;
    expect(len(geo)).toBeCloseTo(Math.min(29, R * 2.2), 9);
    expect(geo[1] / geo[2]).toBeCloseTo(8 / 13, 12);
  });
  it('fitDistance: every corner of the box lands inside the view', async () => {
    const { fitDistance } = await import('@/modes/meteorology/s9/model');
    const min: [number, number, number] = [-6, 0, -1], max: [number, number, number] = [6, 2, 1], dir: [number, number, number] = [0, 4, 13];
    const v = (45 * Math.PI) / 180, aspect = 390 / 500;
    const d = fitDistance(min, max, dir, v, aspect, 1);
    const n = Math.hypot(...dir), f = dir.map((x) => x / n), cam = f.map((x) => x * d);
    const right = [f[2], 0, -f[0]].map((x) => x / Math.hypot(f[2], f[0])), up = [f[1] * right[2] - f[2] * right[1], f[2] * right[0] - f[0] * right[2], f[0] * right[1] - f[1] * right[0]];
    let worst = 0;
    for (const X of [-6, 6]) for (const Y of [-1, 1]) for (const Z of [-1, 1]) {
      const p = [X - cam[0], Y - cam[1], Z - cam[2]], depth = -(p[0] * f[0] + p[1] * f[1] + p[2] * f[2]);
      const x = Math.abs(p[0] * right[0] + p[1] * right[1] + p[2] * right[2]) / (depth * Math.tan(v / 2) * aspect);
      const y = Math.abs(p[0] * up[0] + p[1] * up[1] + p[2] * up[2]) / (depth * Math.tan(v / 2));
      worst = Math.max(worst, x, y);
    }
    expect(worst).toBeLessThanOrEqual(1 + 1e-9);
    expect(worst).toBeGreaterThan(0.999); // tight: one corner touches the edge
  });
});
