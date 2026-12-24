/** Phase 36: the volumetric engine, colonies, where cells are drawn, the hero camera, and the eleven presets. */
import { describe, expect, it } from 'vitest';
import { makeTopology, neighbourOffsets, ruleLabel3d, step3d, type Rule3D } from '@/core/simulation/life3d';
import { createColony, shapeMask, type SimSpec, type VolumetricSim } from '@/core/simulation/colony';
import { CONWAY, step } from '@/core/simulation/life';
import { makeEmbedding, placement, type Surface } from '@/rendering/automata/embed';
import { Drawn, siteScale } from '@/rendering/automata/look';
import { EL_MAX, IDLE_BEFORE_DRIFT, HALF, ease, fit, makeOrbit, reset, turn, zoom } from '@/rendering/automata/orbit';
import { HERO_PRESETS, type HeroTab } from '@/ui/heroes/presets';
import { forMachine, forSite, siteOf } from '@/ui/heroes/site';
import { shellTab } from '@/ui/heroes/copy';
import { ENVIRONMENT_IDS } from '@/shared/environments';

const box = (n: number, boundary: 'dead' | 'torus' = 'dead') => ({ nx: n, ny: n, nz: n, boundary });
const at = (n: number, x: number, y: number, z: number) => (z * n + y) * n + x;
const alive = (a: Uint8Array) => [...a.keys()].filter((i) => a[i] === 1);
const TABS = Object.keys(HERO_PRESETS) as HeroTab[];

describe('volumetric engine', () => {
  it('neighbourhoods have 6, 18 and 26 members, each with its opposite', () => {
    for (const [n, k] of [['faces', 6], ['edges', 18], ['moore', 26]] as const) {
      const o = neighbourOffsets(n); expect(o).toHaveLength(k);
      for (const [x, y, z] of o) expect(o.some(([a, b, c]) => a === -x && b === -y && c === -z)).toBe(true);
    }
  });
  it('counts neighbours by brute force, with open and with joined edges, and inside a mask', () => {
    const n = 5, cells = new Uint8Array(n ** 3).map((_, i) => (i * 7919) % 3 === 0 ? 1 : 0), mask = new Uint8Array(n ** 3).map((_, i) => (i % 4 ? 1 : 0));
    for (const boundary of ['dead', 'torus'] as const) for (const m of [undefined, mask]) for (const nb of ['faces', 'edges', 'moore'] as const) {
      const state = cells.map((c, i) => (m && !m[i] ? 0 : c)), t = makeTopology({ ...box(n, boundary), mask: m }, nb);
      for (let want = 0; want < 27; want += 1) {
        const out = step3d(state, t, { neighbourhood: nb, birth: [want], survive: [want], states: 2 }, new Uint8Array(n ** 3));
        for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
          const i = at(n, x, y, z); if (m && !m[i]) { expect(out[i]).toBe(0); continue; }
          let k = 0;
          for (const [a, b, c] of neighbourOffsets(nb)) {
            let [X, Y, Z] = [x + a, y + b, z + c];
            if (boundary === 'torus') [X, Y, Z] = [(X + n) % n, (Y + n) % n, (Z + n) % n];
            if (X >= 0 && Y >= 0 && Z >= 0 && X < n && Y < n && Z < n) k += state[at(n, X, Y, Z)];
          }
          if (out[i] !== (k === want ? 1 : 0)) throw new Error(`${boundary} ${nb} site ${i}: ${k} neighbours, wanted ${want}, got ${out[i]}`);
        }
      }
    }
  });
  it('B1 with 6 neighbours grows one cell into an octahedral cross, simultaneously', () => {
    const n = 7, c = new Uint8Array(n ** 3), r: Rule3D = { neighbourhood: 'faces', birth: [1], survive: [0, 1, 2, 3, 4, 5, 6], states: 2 }; c[at(n, 3, 3, 3)] = 1;
    const t = makeTopology(box(n), 'faces'), a = step3d(c, t, r, new Uint8Array(n ** 3));
    expect(alive(a)).toHaveLength(7);
    expect(alive(step3d(a, t, r, new Uint8Array(n ** 3)))).toHaveLength(13); // only the six tips have exactly one live neighbour
  });
  it('a cell that dies fades through the extra states, blocks its site and does not count as alive', () => {
    const t = makeTopology(box(3), 'faces'), r: Rule3D = { neighbourhood: 'faces', birth: [1], survive: [], states: 4 };
    let c = new Uint8Array(27); c[13] = 1; const seen = [];
    for (let i = 0; i < 4; i++) { seen.push(c[13]); c = new Uint8Array(step3d(c, t, r, new Uint8Array(27))); }
    expect(seen).toEqual([1, 2, 3, 0]);
  });
  it('names a rule in full', () => expect(ruleLabel3d({ neighbourhood: 'edges', birth: [2], survive: [], states: 5 })).toBe('B2/S–/5, 18 neighbours'));
});

describe('colonies', () => {
  it('a Conway colony is the existing B3/S23 engine, generation by generation', () => {
    const spec: SimSpec = { mode: 'conway', w: 24, h: 16, boundary: 'torus', seed: { kind: 'soup', density: 0.3 } }, c = createColony(spec, 5);
    for (let i = 0; i < 12; i++) { const want = step({ w: 24, h: 16, cells: c.state.slice() }, CONWAY, 'torus').cells; c.advance(); expect(c.epoch).toBe(0); expect(c.state).toEqual(want); }
  });
  it('history keeps the last generations, newest at the head', () => {
    const c = createColony({ mode: 'conway', w: 8, h: 8, history: 5, boundary: 'dead', seed: { kind: 'soup', density: 0.4 }, warmup: 7 }, 3), slice = (k: number) => c.state.slice(k * 64, (k + 1) * 64);
    const older = slice((c.head + 4) % 5);
    expect(slice(c.head)).toEqual(step({ w: 8, h: 8, cells: older }, CONWAY, 'dead').cells);
  });
  it('mirrored seeds stay mirrored in x, y and z; a twelve-fold motif stays twelve-fold', () => {
    const e = HERO_PRESETS.engineering.sim as VolumetricSim, n = e.nx, c = createColony(e, 1);
    for (let i = 0; i < 20; i++) c.advance();
    expect(c.population).toBeGreaterThan(0);
    for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const v = c.state[at(n, x, y, z)];
      if (v !== c.state[at(n, n - 1 - x, y, z)] || v !== c.state[at(n, x, n - 1 - y, z)] || v !== c.state[at(n, x, y, n - 1 - z)]) throw new Error(`not mirrored at ${x},${y},${z}`);
    }
    const t = createColony(HERO_PRESETS.traditions.sim, 9), w = 120;
    for (let g = 0; g < 100; g++) { t.advance(); for (let i = 0; i < t.sites; i++) { const x = i % w, y = Math.floor(i / w); if (t.state[i] !== t.state[y * w + ((x + 10) % w)]) throw new Error(`generation ${g}`); } }
  });
  it('a colony that freezes or dies is noticed and disturbed', () => {
    const c = createColony({ mode: 'conway', w: 6, h: 6, boundary: 'dead', seed: { kind: 'soup', density: 0.3 } }, 2);
    for (let i = 0; i < 300; i++) c.advance();
    expect(c.epoch).toBeGreaterThan(2);
  });
  it('shapes are symmetric left to right and the galaxy has two equal arms', () => {
    const g = HERO_PRESETS.cosmic.sim as VolumetricSim, m = shapeMask(g)!;
    for (let i = 0; i < m.length; i++) { const x = i % g.nx, y = Math.floor(i / g.nx) % g.ny, z = Math.floor(i / (g.nx * g.ny)); expect(m[(((g.nz - 1 - z) * g.ny + y) * g.nx) + g.nx - 1 - x]).toBe(m[i]); }
  });
});

describe('presets', () => {
  it('cover every primary tab, with both kinds of automaton', () => {
    expect(TABS.sort()).toEqual(['home', 'atomic', 'cosmic', 'spectral', 'biologic', 'engineering', 'meteorology', ...ENVIRONMENT_IDS].sort());
    const modes = TABS.map((t) => HERO_PRESETS[t].sim.mode);
    expect(modes.filter((m) => m === 'conway').length).toBeGreaterThanOrEqual(4); expect(modes.filter((m) => m === 'volumetric').length).toBeGreaterThanOrEqual(4);
  });
  it('differ in shape and behaviour, not only in colour', () => {
    const kind = (t: HeroTab) => { const p = HERO_PRESETS[t]; return p.sim.mode === 'conway' ? p.surface.kind : `${p.sim.shape} ${ruleLabel3d(p.sim.rule)}`; };
    expect(new Set(TABS.map(kind)).size).toBe(TABS.length);
  });
  it.each(TABS)('%s: on both sites and on a small machine it keeps living and keeps changing', (tab) => {
    for (const site of ['voyager', 'cosmatomic'] as const) for (const small of [false, true]) {
      const p = forMachine(forSite(HERO_PRESETS[tab], site), small), c = createColony(p.sim, p.seed), again = createColony(p.sim, p.seed);
      let empty = 0, still = 0; const N = 150;
      for (let i = 0; i < N; i++) { c.advance(); again.advance(); if (c.population < 6) empty++; if (c.state.every((v, k) => v === c.prev[k])) still++; }
      expect(again.state).toEqual(c.state);
      expect(empty / N, `${site} ${small}: nearly empty`).toBeLessThan(0.12);
      expect(still / N, `${site} ${small}: unchanged`).toBeLessThan(0.12);
    }
  });
  it.each(TABS)('%s: every cell is drawn at a finite place inside its stated reach', (tab) => {
    const p = HERO_PRESETS[tab], c = createColony(p.sim, p.seed), e = makeEmbedding(p.sim, p.surface), o = placement(), mask = p.sim.mode === 'volumetric' ? shapeMask(p.sim) : undefined;
    let far = 0;
    for (const time of e.animated ? [0, 3.1, 7.7, 21] : [0]) for (let i = 0; i < c.sites; i++) {
      if (mask && !mask[i]) continue;
      e.at(i, time, c.head, 0.5, o);
      if (![...o.p, ...o.n, ...o.t, o.s].every(Number.isFinite) || o.s < 0) throw new Error(`site ${i}`);
      far = Math.max(far, Math.hypot(o.p[0], o.p[2]) - (p.surface.kind === 'lattice' && mask === undefined ? 1.5 : 0));
      expect(Math.abs(o.n[0] * o.t[0] + o.n[1] * o.t[1] + o.n[2] * o.t[2])).toBeLessThan(0.02);
    }
    expect(far).toBeLessThan(p.reach * 1.25); expect(far).toBeGreaterThan(p.reach * 0.6);
  });
});

describe('surfaces match their edges', () => {
  const gap = (sim: SimSpec, s: Surface, a: number, b: number) => { const e = makeEmbedding(sim, s), p = [...e.at(a, 1.3, 0, 0, placement()).p], o = e.at(b, 1.3, 0, 0, placement()); return Math.hypot(p[0] - o.p[0], p[1] - o.p[1], p[2] - o.p[2]) / o.s; };
  it('cells joined by the rule are drawn side by side', () => {
    for (const t of ['home', 'traditions', 'dimensions'] as const) {
      const { sim, surface } = HERO_PRESETS[t]; if (sim.mode !== 'conway') throw new Error();
      for (const y of [0, 10, sim.h - 1]) expect(gap(sim, surface, y * sim.w, y * sim.w + sim.w - 1)).toBeLessThan(1.3);
      if (sim.boundary === 'torus') for (const x of [0, 17]) expect(gap(sim, surface, x, (sim.h - 1) * sim.w + x)).toBeLessThan(1.3);
      else expect(sim.boundary).toBe('cylinder');
    }
    for (const t of ['spectral', 'meteorology', 'time'] as const) expect((HERO_PRESETS[t].sim as { boundary: string }).boundary).toBe('dead');
  });
});

describe('camera', () => {
  const L = { az: 0.5, el: 0.3, dist: 15, min: 7, max: 24 };
  it('keeps to its limits and eases to its target', () => {
    const o = makeOrbit(L); zoom(o, 1e-6); turn(o, 9, 99);
    for (let i = 0; i < 400; i++) ease(o, 1 / 60, 0);
    expect(o.dist).toBeCloseTo(7, 2); expect(o.el).toBeCloseTo(EL_MAX, 2); expect(ease(o, 1 / 60, 0)).toBe(false);
    zoom(o, 1e6); expect(o.to.dist).toBe(24);
  });
  it('reset goes back by the shorter way', () => {
    const o = makeOrbit(L); turn(o, 13, 0.4); for (let i = 0; i < 400; i++) ease(o, 1 / 60, 0);
    reset(o); expect(Math.abs(o.to.az - o.az)).toBeLessThanOrEqual(Math.PI + 0.01); expect(Math.cos(o.to.az - L.az)).toBeCloseTo(1, 9); expect(o.to.dist).toBe(15);
  });
  it('drifts only after a pause, and touching it stops the drift', () => {
    const o = makeOrbit(L); turn(o, 0, 0); const az = o.to.az;
    for (let t = 0; t < IDLE_BEFORE_DRIFT - 0.2; t += 0.1) ease(o, 0.1, 0.1);
    expect(o.to.az).toBe(az); for (let i = 0; i < 40; i++) ease(o, 0.1, 0.1); expect(o.to.az).toBeGreaterThan(az);
  });
  it('steps back on a narrow screen until the model fits', () => {
    const o = makeOrbit(L); expect(fit(o, 5, 1600, 800)).toBe(1);
    expect(15 * fit(o, 5, 390, 500) * HALF * (390 / 500)).toBeCloseTo(5.3, 6);
  });
});

it('drawn sizes: live 1, fading smaller each step, dead 0; only changed or live sites are drawn', () => {
  expect([1, 2, 3, 4, 0].map((s) => siteScale(s, 5))).toEqual([1, expect.closeTo(0.576), expect.closeTo(0.432), expect.closeTo(0.288), 0]);
  const p = HERO_PRESETS.perception, c = createColony(p.sim, p.seed), d = new Drawn(c, p).collect();
  expect(d.count).toBe([...c.state.keys()].filter((i) => c.state[i] || c.prev[i]).length);
});
it('sites and routes', () => {
  expect(siteOf('cosmatomic.vercel.app')).toBe('cosmatomic'); expect(siteOf('voyager-ventures.vercel.app')).toBe('voyager'); expect(siteOf('localhost', 'cosmatomic')).toBe('cosmatomic');
  expect([[], ['atomic'], ['atomic', 'lab'], ['time'], ['index']].map(shellTab)).toEqual(['home', 'atomic', null, null, null]);
});
