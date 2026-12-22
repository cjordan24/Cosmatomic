/** Phase 34: the flat renderer (projection, fit, rasteriser), the sandbox clock, and the lab tools shared by 3D and flat. */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { boundsOf, cameraFrom, fitScale, projector, rasterise } from '@/rendering/flat/project';
import { projectAtoms } from '@/modes/atomic/s9/s9model';
import { advanceLive, type Live } from '@/modes/cosmic/sandbox/live';
import { arrowLength } from '@/modes/cosmic/sandbox/instruments';
import { PRESETS } from '@/modes/cosmic/sandbox/presets';
import { cloneState, diagnostics, step, suggestDt } from '@/modes/cosmic/sandbox/nbody';
import { TimeSeries } from '@/shared/instruments/instruments';
import { applyToAtom, applyToBond, carried, shifted } from '@/modes/atomic/laboratory/tools';
import { labFrame } from '@/modes/atomic/laboratory/LabFlat';
import { addAtom, addBondedAtom, EMPTY } from '@/modes/atomic/laboratory/builder';
import { useLab } from '@/modes/atomic/laboratory/store';

const near = (a: ArrayLike<number>, b: number[], d = 9) => b.forEach((v, i) => expect(a[i]).toBeCloseTo(v, d));

describe('flat projection', () => {
  it('front view keeps x and y; a quarter turn brings +x to the front; from above, −z is up', () => {
    near(projector({ az: 0, el: 0 })(1, 2, 3), [1, 2, 3]);
    near(projector({ az: Math.PI / 2, el: 0 })(1, 2, 3), [-3, 2, 1]);
    near(projector({ az: 0, el: Math.PI / 2 })(1, 2, 3), [1, -3, 2]);
  });
  it('is a rotation, and the camera’s own direction points at the viewer', () => {
    const p: [number, number, number] = [1.9, 1.0, 2.3], P = projector(cameraFrom(p));
    near(P(...p), [0, 0, Math.hypot(...p)]);
    const a = P(1, -2, 0.5), b = P(0.3, 0.7, -1);
    expect(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]).toBeCloseTo(0.3 - 1.4 - 0.5, 12);
  });
  it('fitScale keeps every corner of a box inside the canvas at any azimuth', () => {
    const b = { min: [-3, 0, -1] as [number, number, number], max: [5, 2, 1] as [number, number, number] };
    for (const el of [0, 0.5, 1.4]) {
      const s = fitScale(b, 400, 300, el);
      for (let az = 0; az < 6.3; az += 0.2) for (const x of [-4, 4]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
        const [u, v] = projector({ az, el })(x, y, z);
        expect(Math.abs(u * s)).toBeLessThanOrEqual(200); expect(Math.abs(v * s)).toBeLessThanOrEqual(150);
      }
    }
  });
});

describe('software rasteriser', () => {
  const quad = (id: string, z: number, color: [number, number, number], opacity?: number) => ({ id, pos: [-1, -1, z, 1, -1, z, 1, 1, z, -1, 1, z], idx: [0, 1, 2, 0, 2, 3], color, opacity });
  const opts = { centre: [0, 0, 0] as const, scale: 10, light: [0, 0, 1] as const }, front = { az: 0, el: 0, zoom: 1 };
  const px = (r: ReturnType<typeof rasterise>, x: number, y: number) => ({ rgba: [...r.rgba.slice(4 * (y * 40 + x), 4 * (y * 40 + x) + 4)], hit: r.hit[y * 40 + x] });
  it('the nearer surface wins whatever the order, and from behind the other one does', () => {
    const a = quad('red', 0, [200, 0, 0]), b = quad('blue', 0.5, [0, 0, 200]);
    for (const m of [[a, b], [b, a]]) {
      const p = px(rasterise(m, front, 40, 40, opts), 20, 20);
      expect(m[p.hit].id).toBe('blue'); expect(p.rgba).toEqual([0, 0, 200, 255]);
      expect(m[px(rasterise(m, { ...front, az: Math.PI }, 40, 40, opts), 20, 20).hit].id).toBe('red');
    }
  });
  it('covers exactly the square (20 × 20 px at scale 10), nothing outside', () => {
    const r = rasterise([quad('a', 0, [9, 9, 9])], front, 40, 40, opts);
    expect(r.hit.filter((h) => h === 0).length).toBe(400);
    expect(px(r, 5, 20)).toEqual({ rgba: [0, 0, 0, 0], hit: -1 });
  });
  it('blends a see-through surface over a solid one and leaves the click to the solid one', () => {
    const p = px(rasterise([quad('glass', 0.5, [0, 0, 200], 0.25), quad('solid', 0, [200, 0, 0])], front, 40, 40, opts), 20, 20);
    expect(p.hit).toBe(1); near(p.rgba, [150, 0, 50, 255], 0);
  });
  it('faces turned from the lamp are darker, and wire mode keeps edges only', () => {
    const tilted = rasterise([quad('a', 0, [200, 200, 200])], { ...front, az: 1 }, 40, 40, opts);
    expect(px(tilted, 20, 20).rgba[0]).toBeLessThan(200);
    const w = rasterise([quad('a', 0, [200, 200, 200])], front, 40, 40, { ...opts, wire: true });
    expect(px(w, 26, 16).hit).toBe(-1); expect(w.hit.some((h) => h === 0)).toBe(true);
  });
  it('boundsOf: null when there is nothing to draw', () => { expect(boundsOf([])).toBeNull(); expect(boundsOf([{ pos: [1, 2, 3, -1, 5, 0] }])).toEqual({ min: [-1, 2, 0], max: [1, 5, 3] }); });
});

describe('gravity sandbox clock (shared by the 3D scene and the flat view)', () => {
  const live = (): Live => {
    const sim = PRESETS[0].build(2461000), d = diagnostics(sim.bodies);
    return { sim, initial: cloneState(sim), E0: d.E, L0: Math.hypot(...d.L), trails: new Map(), trailN: new Map(), drift: [0], series: new TimeSeries(400), modified: false, extentAu: 5, trailEvery: 86400, sinceTrail: 0 };
  };
  it('honours wall-clock time in whole steps and matches stepping by hand', () => {
    const L = live(), dt = suggestDt(L.sim.bodies), achieved = { current: { rate: 0, capped: false } }, q = { dt, speedDaysPerSec: 30, integrator: 'yoshida4' as const, achieved };
    let carry = 0; for (let i = 0; i < 10; i++) carry = advanceLive(L, carry, 0.1, q);
    expect(L.sim.t + carry).toBeCloseTo(30 * 86400, 3); expect(carry).toBeLessThan(dt);
    const hand = PRESETS[0].build(2461000); for (let i = 0; i < Math.round(L.sim.t / dt); i++) step(hand, dt, 'yoshida4');
    L.sim.bodies.forEach((b, i) => near(b.x, hand.bodies[i].x, 3));
    expect(achieved.current.capped).toBe(false); expect(L.trailN.get(L.sim.bodies[1].id)).toBeGreaterThan(10);
  });
  it('drops the debt when it cannot keep up, and says so', () => {
    const L = live(), achieved = { current: { rate: 0, capped: false } };
    expect(advanceLive(L, 0, 0.25, { dt: 1, speedDaysPerSec: 30, integrator: 'leapfrog', achieved })).toBe(0);
    expect(achieved.current.capped).toBe(true);
  });
  it('arrow lengths grow with size and stop at 12 % of the extent', () => { expect(arrowLength(5, 5, 10)).toBeCloseTo(1.2, 12); expect(arrowLength(0.05, 5, 10)).toBeLessThan(1.2); });
});

describe('atomic lab, flat view', () => {
  const ethane = () => addBondedAtom(addAtom(EMPTY, 6, [0, 0, 0]), 0, 6);
  beforeEach(() => useLab.setState({ s: ethane(), past: [], future: [], tool: 'grow', Z: 1, pendingAtom: null, selectedBond: null, notice: null }));
  it('a fixed frame does not follow the atoms, so a dragged atom moves on the drawing', () => {
    const f = { x: 0, y: 0, span: 10 }, at = (x: number) => projectAtoms([{ x: 0, y: 0, z: 0, r: 0.3, color: '#fff' }, { x, y: 0, z: 0, r: 0.3, color: '#fff' }], 520, 420, 28, f).find((p) => p.i === 1)!;
    expect(at(2).cx - at(1).cx).toBeCloseTo((420 - 56) / 10, 9);
  });
  it('one atom does not fill the drawing', () => expect(labFrame(addAtom(EMPTY, 6, [1, 2, 0]))).toEqual({ x: 1, y: 2, span: 6 }));
  it('move carries one atom, move-fragment all bonded ones; depth is kept', () => {
    const s = ethane();
    expect(carried(s, 0, 'move')).toEqual([0]); expect([...carried(s, 0, 'move-fragment')].sort()).toEqual([0, 1]);
    const one = shifted(s, [0], [0.5, -0.25, 0]), both = shifted(s, [0, 1], [0.5, -0.25, 0]);
    expect(one.atoms[0]).toMatchObject({ x: 0.5, y: -0.25, z: 0 }); expect(one.atoms[1]).toEqual(s.atoms[1]);
    expect(both.atoms[1].x - s.atoms[1].x).toBeCloseTo(0.5, 12); expect(both.atoms[1].z).toBe(s.atoms[1].z);
  });
  it('tools act on atoms and bonds through the store', () => {
    applyToAtom(0); expect(useLab.getState().s.atoms.length).toBe(3);
    useLab.setState({ tool: 'rotate' }); applyToBond(0); expect(useLab.getState().selectedBond).toBe(0);
    useLab.setState({ tool: 'bond' }); applyToBond(0); expect(useLab.getState().s.bonds[0].order).toBe(2);
    useLab.setState({ tool: 'delete' }); applyToBond(0); expect(useLab.getState().s.bonds.length).toBe(1);
  });
});

it('every 3D viewport has a flat view, sits behind a check of its own, or is decorative', () => {
  const files: string[] = [], walk = (d: string) => readdirSync(d).forEach((f) => { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith('.tsx')) files.push(p); });
  walk('src/modes');
  const bare: string[] = [];
  for (const p of files) {
    const s = readFileSync(p, 'utf8'), n = (s.match(/<Viewport\b/g) ?? []).length;
    if (n && !/flatView=/.test(s) && !/S9Wrap|gl3d \?|use3DAvailable/.test(s)) bare.push(p);
  }
  expect(bare).toEqual([]);
});
