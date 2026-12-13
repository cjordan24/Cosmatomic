import { describe, expect, it } from 'vitest';
import { advanceAccumulator, clampSpeed, MAX_FRAME_S, MAX_STEPS_PER_FRAME, SIM_SPEEDS } from '@/shared/simulation/useSimClock';
import { backingSize } from '@/shared/simulation/canvas';
import { SIMULATIONS, duplicateSimulationSlugs } from '@/modes/sim/registry';
import { EXISTING_SIMS } from '@/modes/sim/existing';
import { getSource } from '@/shared/sources/sources';
import { readFileSync } from 'node:fs';

describe('fixed-step accumulator', () => {
  it('runs whole steps and keeps the remainder', () => {
    const r = advanceAccumulator(0, 0.05, 1, 1, 0.02);
    expect(r.steps).toBe(2);
    expect(r.acc).toBeCloseTo(0.01, 12);
  });
  it('carries leftover time into the next frame', () => {
    let acc = 0, steps = 0;
    for (let i = 0; i < 60; i++) { const r = advanceAccumulator(acc, 1 / 60, 1, 1, 0.01); acc = r.acc; steps += r.steps; }
    // one real second at rate 1 → 100 steps of 0.01 s (floating-point may leave the last one in the accumulator)
    expect(steps).toBeGreaterThanOrEqual(99);
    expect(steps).toBeLessThanOrEqual(100);
    expect(steps * 0.01 + acc).toBeCloseTo(1, 9);
  });
  it('scales with rate and speed', () => {
    expect(advanceAccumulator(0, 0.1, 2, 1, 0.01).steps).toBe(20);
    expect(advanceAccumulator(0, 0.1, 1, 4, 0.01).steps).toBe(40);
    expect(advanceAccumulator(0, 0.1, 1, 0.25, 0.01).steps).toBe(2);
  });
  it('is frame-rate independent', () => {
    const run = (fps: number) => { let acc = 0, n = 0; for (let i = 0; i < fps * 2; i++) { const r = advanceAccumulator(acc, 1 / fps, 1, 1, 0.005); acc = r.acc; n += r.steps; } return n; };
    expect(Math.abs(run(30) - run(144))).toBeLessThanOrEqual(1);
  });
  it('caps long frames and the step count', () => {
    expect(advanceAccumulator(0, 10, 1, 1, 0.01).steps).toBe(Math.round(MAX_FRAME_S / 0.01));
    const r = advanceAccumulator(0, 0.1, 1000, 1, 0.001);
    expect(r.steps).toBe(MAX_STEPS_PER_FRAME);
    expect(r.acc).toBe(0);
  });
  it('ignores zero, negative and non-finite frames', () => {
    expect(advanceAccumulator(0.3, 0, 1, 1, 0.1)).toEqual({ steps: 0, acc: 0.3 });
    expect(advanceAccumulator(0.3, -1, 1, 1, 0.1)).toEqual({ steps: 0, acc: 0.3 });
    expect(advanceAccumulator(0.3, NaN, 1, 1, 0.1)).toEqual({ steps: 0, acc: 0.3 });
    expect(advanceAccumulator(0, 0.1, 1, 1, 0).steps).toBe(0);
  });
});

describe('speed choices', () => {
  it('offers 0.25, 0.5, 1, 2, 4', () => expect([...SIM_SPEEDS]).toEqual([0.25, 0.5, 1, 2, 4]));
  it('clamps to the offered range', () => {
    expect(clampSpeed(10)).toBe(4);
    expect(clampSpeed(0.01)).toBe(0.25);
    expect(clampSpeed(NaN)).toBe(1);
    expect(clampSpeed(2)).toBe(2);
  });
});

describe('canvas backing size', () => {
  it('multiplies by the pixel ratio (max 3) and never returns 0', () => {
    expect(backingSize(300, 150, 2)).toEqual({ w: 600, h: 300 });
    expect(backingSize(300, 150, 5)).toEqual({ w: 900, h: 450 });
    expect(backingSize(0, 0, 1)).toEqual({ w: 1, h: 1 });
    expect(backingSize(100, 50, NaN)).toEqual({ w: 100, h: 50 });
  });
});

describe('simulation registry', () => {
  it('has unique kebab-case slugs', () => {
    expect(duplicateSimulationSlugs()).toEqual([]);
    for (const s of SIMULATIONS) expect(s.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it('lists the planned existing views', () => {
    const slugs = EXISTING_SIMS.map((s) => s.slug);
    for (const s of ['wave-lab', 'n-body', 'diffusion-osmosis', 'coriolis', 'parcel-lifting', 'quantum-wells', 'geometric-optics', 'induction']) expect(slugs).toContain(s);
  });
  it('existing entries point at routes handled in App.tsx and cite known sources', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    for (const s of EXISTING_SIMS) {
      expect(s.load).toBeUndefined();
      const m = /^#\/([a-z]+)(?:\/([a-z]+))?(?:\/([a-z]+))?(?:\?tab=([a-z]+))?$/.exec(s.existingRoute ?? '');
      expect(m, s.slug).not.toBeNull();
      const [, mode, view, sub] = m!;
      expect(app).toContain(`mode === '${mode}'`);
      if (view) expect(app).toContain(`path[1] === '${view}'`);
      if (sub) expect(app).toContain(`tab={path[2]`);
      expect(s.limitations.length).toBeGreaterThan(0);
      for (const id of s.sources) expect(getSource(id), `${s.slug}: ${id}`).toBeDefined();
    }
  });
  it('every new simulation has a loader or an existing route', () => {
    for (const s of SIMULATIONS) expect(!!s.load || !!s.existingRoute, s.slug).toBe(true);
  });
});
