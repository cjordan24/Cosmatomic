/** The sandbox's live state and its clock, shared by the 3D scene and the flat view. */
import type { MutableRefObject } from 'react';
import type { TimeSeries } from '@/shared/instruments/instruments';
import { diagnostics, step, type Integrator, type SimState } from './nbody';

export const AU = 149_597_870.7;
export const TRAIL = 600;
const MAX_STEPS_PER_FRAME = 4000;

export interface Live { sim: SimState; initial: SimState; E0: number; L0: number; trails: Map<string, Float32Array>; trailN: Map<string, number>; drift: number[]; series: TimeSeries; modified: boolean; extentAu: number; trailEvery: number; sinceTrail: number }

export interface SceneProps {
  live: MutableRefObject<Live>; running: boolean; dt: number; speedDaysPerSec: number; integrator: Integrator; showL: boolean; lPair: [string, string] | null; compare: boolean; jd0: number; onTick: () => void; showVectors: boolean; showField: boolean; fieldOpacity: number;
  achieved: MutableRefObject<{ rate: number; capped: boolean }>;
}

/** drawn radius (au): by mass class, not to scale */
export const bodySize = (m: number, ext: number) => ext * (m > 1e29 ? 0.03 : m > 1e26 ? 0.018 : m > 1e23 ? 0.012 : 0.007);

function pushTrails(L: Live) {
  for (const b of L.sim.bodies) {
    let tr = L.trails.get(b.id);
    if (!tr) { tr = new Float32Array(TRAIL * 3); L.trails.set(b.id, tr); L.trailN.set(b.id, 0); }
    const n = L.trailN.get(b.id)!;
    const p = [b.x[0] / AU, b.x[2] / AU, -b.x[1] / AU];
    if (n < TRAIL) { tr.set(p, n * 3); L.trailN.set(b.id, n + 1); } else { tr.copyWithin(0, 3); tr.set(p, (TRAIL - 1) * 3); }
  }
}

/**
 * Honours wall-clock time: the simulated seconds owed for `delta` real seconds, integrated in whole fixed steps.
 * Returns the simulated seconds still owed.
 */
export function advanceLive(L: Live, carry: number, delta: number, { dt, speedDaysPerSec, integrator, achieved }: Pick<SceneProps, 'dt' | 'speedDaysPerSec' | 'integrator' | 'achieved'>): number {
  let owed = carry + speedDaysPerSec * 86400 * Math.min(delta, 0.25);
  let n = Math.floor(owed / dt);
  const capped = n > MAX_STEPS_PER_FRAME;
  if (capped) { n = MAX_STEPS_PER_FRAME; owed = 0; } else owed -= n * dt;
  for (let k = 0; k < n; k++) {
    step(L.sim, dt, integrator);
    L.sinceTrail += dt;
    if (L.sinceTrail >= L.trailEvery) { L.sinceTrail = 0; pushTrails(L); }
  }
  achieved.current = { rate: delta > 0 ? (n * dt) / 86400 / delta : 0, capped };
  const d = diagnostics(L.sim.bodies), rel = (d.E - L.E0) / Math.abs(L.E0);
  L.drift.push(rel);
  if (L.drift.length > 400) L.drift.shift();
  L.series.push(L.sim.t / 86400 / 365.25, rel);
  return owed;
}
