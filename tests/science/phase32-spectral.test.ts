/**
 * Phase 32 · Stage 8 · Spectral: the probe experiment (#/spectral/lab?do=probe) against the existing wave engine.
 */
import { describe, expect, it, vi } from 'vitest';
import { addPulse, createFdtd, stepFdtd } from '@/core/physics/waves/roomAcoustics';
import { getMedium } from '@/core/physics/waves/media';
import { orderAngle } from '@/core/physics/optics/wave';
import { twoSourceField } from '@/core/physics/waves/waves';
import {
  DEFAULTS, LIMITS, PLANE, SOUND_T, advance, buildObstacle, cellIndex, createProbeSim, intensity, measuredWavelength, physics, probeReadout,
  freqRange, sanitize, settledSim, slitMaximaAngles, spectrum, stepField, type ProbeConfig,
} from '@/modes/spectral/laboratory/probeModel';
import { decodeProbe, encodeProbe } from '@/modes/spectral/laboratory/probeAddress';

const sound = (patch: Partial<ProbeConfig> = {}): ProbeConfig => ({ ...DEFAULTS.sound, ...patch });
const light = (patch: Partial<ProbeConfig> = {}): ProbeConfig => ({ ...DEFAULTS.light, ...patch });

describe('the solver is the engine stencil', () => {
  it('with rigid edges, no obstacle and no drive it matches stepFdtd bit for bit', () => {
    const a = createFdtd(2, 1.2, 50, 343, 0.5), b = createFdtd(2, 1.2, 50, 343, 0.5);
    addPulse(a, 0.7, 0.5, 0.08); addPulse(b, 0.7, 0.5, 0.08);
    for (let k = 0; k < 120; k++) { stepFdtd(a); stepField(b, null, 'rigid'); }
    expect(Array.from(b.p)).toEqual(Array.from(a.p));
    expect(b.t).toBe(a.t);
  });
  it('open edges absorb most of an outgoing pulse (Mur first order)', () => {
    const s = createFdtd(2, 2, 80, 343, 0.5);
    addPulse(s, 1, 1, 0.06);
    const e0 = s.p.reduce((m, v) => m + v * v, 0);
    for (let k = 0; k < 900; k++) stepField(s, null, 'open');
    const e1 = s.p.reduce((m, v) => m + v * v, 0);
    expect(e1 / e0).toBeLessThan(0.02);
  });
  it('obstacle cells stay at zero and a closed wall stops the wave', () => {
    const sim = createProbeSim(sound({ obstacle: 'block', bh: 150, ox: 0.5, oy: 0.5, ey: 0.5, ex: 0.2, qx: 0.8, qy: 0.5 }))!;
    advance(sim, 400);
    for (let k = 0; k < sim.solid.length; k++) if (sim.solid[k]) expect(sim.s.p[k]).toBe(0);
  });
});

describe('speeds and wavelengths come from the existing media models', () => {
  it('sound in air: v from MEDIA at 293.15 K, λ = v/f', () => {
    const ph = physics(sound({ f: 1000 }));
    expect(ph.v).toBeCloseTo(getMedium('air').speed({ temperatureK: SOUND_T, tensionN: 0, linearDensity: 0 })!, 10);
    expect(ph.lambda).toBeCloseTo(ph.v! / 1000, 12);
  });
  it('light: f = c/λ₀, in glass v = c/n and λ = λ₀/n', () => {
    const v = physics(light({ wl: 500 })), g = physics(light({ wl: 500, medium: 'fused-silica' }));
    expect(v.f).toBeCloseTo(299_792_458 / 500e-9, -3);
    expect(g.n!).toBeGreaterThan(1.4); expect(g.n!).toBeLessThan(1.5);
    expect(g.f).toBe(v.f);
    expect(g.lambda!).toBeCloseTo(500e-9 / g.n!, 18);
    expect(g.v! * g.n!).toBeCloseTo(299_792_458, 0);
  });
  it('vacuum carries no sound: no sim is made', () => {
    expect(physics(sound({ medium: 'vacuum' })).v).toBeNull();
    expect(createProbeSim(sound({ medium: 'vacuum' }))).toBeNull();
  });
  it('the grid resolves every allowed wavelength with at least 8 cells', () => {
    for (const med of ['air', 'helium', 'water', 'carbon-dioxide', 'argon', 'nitrogen']) for (const f of LIMITS.f) {
      const sim = createProbeSim(sound({ medium: med, f }))!;
      expect(sim.cfg.f).toBeLessThanOrEqual(freqRange(sim.cfg)[1]);
      expect(sim.phys.lambda! / sim.s.dx).toBeGreaterThanOrEqual(8);
    }
    for (const med of ['vacuum', 'water', 'fused-silica']) for (const wl of LIMITS.wl) {
      const sim = createProbeSim(light({ medium: med, wl }))!;
      expect(sim.phys.lambda! / sim.s.dx).toBeGreaterThanOrEqual(8);
    }
  });
});

describe('probe readout', () => {
  it('the dominant frequency of the probe trace equals the source frequency (sound, three media)', () => {
    for (const [med, f] of [['air', 1500], ['water', 1800], ['helium', 800]] as const) {
      const sim = settledSim(sound({ medium: med, f, obstacle: 'none' }))!;
      const r = probeReadout(sim);
      expect(Math.abs(r.dominant - f) / f).toBeLessThan(0.02);
    }
  });
  it('the dominant frequency equals c/λ₀ for light behind two slits', () => {
    const sim = settledSim(light({ wl: 600 }))!;
    const r = probeReadout(sim);
    expect(Math.abs(r.dominant - sim.phys.f) / sim.phys.f).toBeLessThan(0.02);
  });
  it('the DFT finds a pure tone at its frequency', () => {
    const dt = 1e-4, f = 437, xs = Array.from({ length: 600 }, (_, i) => Math.sin(2 * Math.PI * f * i * dt));
    expect(spectrum(xs, dt, 1500).peak).toBeCloseTo(f, 0);
  });
  it('the wavelength measured in the computed field is c/f within 4 %', () => {
    for (const c of [sound({ f: 1200, obstacle: 'none', ex: 0.15 }), sound({ medium: 'water', f: 2000, obstacle: 'none', ex: 0.1 }), light({ wl: 450, medium: 'water', obstacle: 'none', ex: 0.1 })]) {
      const sim = settledSim(c)!;
      const lam = measuredWavelength(sim)!;
      expect(lam).not.toBeNull();
      expect(Math.abs(lam - sim.phys.lambda!) / sim.phys.lambda!).toBeLessThan(0.04);
    }
  });
  it('changing the medium changes λ in the field but not the probe frequency', () => {
    const a = settledSim(sound({ f: 1000, obstacle: 'none' }))!, b = settledSim(sound({ f: 1000, obstacle: 'none', medium: 'helium' }))!;
    expect(measuredWavelength(b)! / measuredWavelength(a)!).toBeGreaterThan(2.5);
    expect(Math.abs(probeReadout(a).dominant - probeReadout(b).dominant)).toBeLessThan(20);
  });
  it('a probe in the geometric shadow of a block reads less than the same spot without it', () => {
    const base = sound({ f: 2000, ex: 0.1, ey: 0.5, ox: 0.4, oy: 0.5, bh: 120, qx: 0.55, qy: 0.5 });
    const open = probeReadout(settledSim({ ...base, obstacle: 'none' })!), shadow = probeReadout(settledSim({ ...base, obstacle: 'block' })!);
    expect(shadow.meanSquare).toBeLessThan(0.3 * open.meanSquare);
  });
});

describe('two slits: maxima where the path difference is a whole number of wavelengths', () => {
  // f = 2000 Hz in air: λ ≈ 17 cm; slits 8 cm wide, 70 cm apart (d ≈ 4λ); wall at 0.3 of the plane
  const cfg = sound({ f: 2000, sw: 8, sd: 70, ex: 0.06, ey: 0.5, ox: 0.3, oy: 0.5 });
  const sim = settledSim(cfg)!;
  const I = intensity(sim);
  const lam = sim.phys.lambda!, Lx = sim.s.nx * sim.s.dx, Ly = sim.s.ny * sim.s.dy;
  const [s1, s2] = sim.slits;
  const mid: [number, number] = [s1[0], (s1[1] + s2[1]) / 2];
  const R = 0.62 * Lx - 0.06 * Lx; // arc radius behind the wall
  const thetaMax = Math.asin(Math.min(0.95, (Ly / 2 - 2 * sim.s.dy) / R));
  const N = 400;
  const arc = Array.from({ length: N + 1 }, (_, i) => {
    const th = -thetaMax + (2 * thetaMax * i) / N, x = mid[0] + R * Math.cos(th), y = mid[1] + R * Math.sin(th);
    return { th, x, y, I: I[cellIndex(sim.s, x, y)] };
  });
  // smooth over ±2 samples and take interior local maxima above 60 % of the largest value (the orders; weaker ripples come
  // from the slit edges and the imperfect open boundary)
  const sm = arc.map((_, i) => { let s = 0, n = 0; for (let k = -2; k <= 2; k++) if (arc[i + k]) { s += arc[i + k].I; n++; } return s / n; });
  const top = Math.max(...sm);
  const peaks = arc.filter((_, i) => i > 2 && i < N - 2 && sm[i] >= sm[i - 1] && sm[i] > sm[i + 1] && sm[i] > 0.6 * top);

  it('finds the central maximum and at least the first order on each side', () => {
    expect(peaks.length).toBeGreaterThanOrEqual(3);
    expect(peaks.some((p) => Math.abs(p.th) < 3 * Math.PI / 180)).toBe(true);
  });
  it('each maximum lies where |r₁ − r₂| = mλ (within 0.15 λ, a grid tolerance)', () => {
    for (const p of peaks) {
      const dr = Math.abs(Math.hypot(p.x - s1[0], p.y - s1[1]) - Math.hypot(p.x - s2[0], p.y - s2[1])) / lam;
      expect(Math.abs(dr - Math.round(dr))).toBeLessThan(0.15);
    }
  });
  it('the arc is dark where |r₁ − r₂| = λ/2 (first minimum) compared with the central maximum', () => {
    const dr = (p: { x: number; y: number }) => Math.abs(Math.hypot(p.x - s1[0], p.y - s1[1]) - Math.hypot(p.x - s2[0], p.y - s2[1])) / lam;
    const iMin = arc.reduce((b, p, i) => (Math.abs(dr(p) - 0.5) < Math.abs(dr(arc[b]) - 0.5) && p.th > 0 ? i : b), N);
    const iMax = arc.reduce((b, p, i) => (Math.abs(p.th) < Math.abs(arc[b].th) ? i : b), 0);
    expect(sm[iMin]).toBeLessThan(0.3 * sm[iMax]);
  });
  it('the maxima angles agree with d sin θ = mλ (optics engine orderAngle) within 4°', () => {
    const d = Math.abs(s2[1] - s1[1]);
    for (const p of peaks) {
      const nearest = slitMaximaAngles(d, lam).reduce((best, m) => (Math.abs(m.theta - p.th) < Math.abs(best.theta - p.th) ? m : best));
      expect(orderAngle(nearest.m, lam, d)).toBeCloseTo(nearest.theta, 12);
      expect(Math.abs(nearest.theta - p.th) * 180 / Math.PI).toBeLessThan(4);
    }
  });
  it('the minima of the ideal two-point-source field (engine twoSourceField) fall at half-integer path differences', () => {
    const k = (2 * Math.PI) / lam, w = 2 * Math.PI * sim.phys.f;
    // a point on the hyperbola Δr = λ/2: the time-averaged sum vanishes
    const y = mid[1] + 0.1, target = lam / 2;
    let lo = 0, hi = R;
    for (let it = 0; it < 80; it++) { const x = (lo + hi) / 2; const dr = Math.abs(Math.hypot(x, y - s1[1]) - Math.hypot(x, y - s2[1])); if (dr > target) lo = x; else hi = x; }
    const x = mid[0] + lo;
    let ms = 0; for (let i = 0; i < 200; i++) ms += twoSourceField(x, y, i / 200 / sim.phys.f, s1, s2, k, w) ** 2;
    expect(ms / 200).toBeLessThan(1e-6);
  });
  it('the probe readout gives the path difference in wavelengths', () => {
    const r = probeReadout(sim);
    const Lq: [number, number] = [cfg.qx * Lx, cfg.qy * Ly];
    expect(r.pathDiff!).toBeCloseTo(Math.abs(Math.hypot(Lq[0] - s1[0], Lq[1] - s1[1]) - Math.hypot(Lq[0] - s2[0], Lq[1] - s2[1])), 12);
    expect(r.pathDiffLambda!).toBeCloseTo(r.pathDiff! / lam, 12);
  });
});

describe('geometry and address', () => {
  it('slit openings have the requested width (to a cell) and the wall is solid elsewhere', () => {
    const sim = createProbeSim(sound({ obstacle: 'slit1', sw: 20, ox: 0.5, oy: 0.5 }))!;
    const { s } = sim, i = Math.floor((0.5 * s.nx * s.dx) / s.dx);
    let open = 0; for (let j = 0; j < s.ny; j++) if (!sim.solid[j * s.nx + i]) open++;
    expect(Math.abs(open * s.dy - 0.2)).toBeLessThanOrEqual(s.dy + 1e-12);
    expect(buildObstacle(sound({ obstacle: 'none' }), s).solid.every((v) => v === 0)).toBe(true);
  });
  it('the same configuration settles to the same numbers', () => {
    const a = probeReadout(settledSim(sound())!), b = probeReadout(settledSim(sound())!);
    expect(a.amplitude).toBe(b.amplitude); expect(a.dominant).toBe(b.dominant);
  });
  it('sanitize clamps out-of-range values and unknown media', () => {
    const c = sanitize(sound({ f: 1e6, medium: 'nope', ex: -3, sw: 0 }));
    expect(c.f).toBe(LIMITS.f[1]); expect(c.medium).toBe('air'); expect(c.ex).toBeGreaterThan(0); expect(c.sw).toBe(LIMITS.sw.sound[0]);
    expect(sanitize(light({ medium: 'diamond' })).medium).toBe('vacuum');
  });
  it('address round trip keeps geometry and source; defaults give a clean address', () => {
    const c = sound({ f: 900, medium: 'helium', obstacle: 'block', ex: 0.22, qx: 0.71, qy: 0.33, bh: 80 });
    const patch = encodeProbe(c);
    const q = new URLSearchParams(Object.entries(patch).filter(([, v]) => v !== null).map(([k, v]) => [k, String(v)]));
    expect(decodeProbe(q)).toEqual(c);
    const clean = encodeProbe(DEFAULTS.sound);
    expect(Object.values(clean).every((v) => v === null)).toBe(true);
    const lq = new URLSearchParams({ src: 'light', wl: '633', pm: 'water' });
    const l = decodeProbe(lq);
    expect(l.preset).toBe('light'); expect(l.wl).toBe(633); expect(l.medium).toBe('water'); expect(l.sd).toBe(DEFAULTS.light.sd);
  });
  it('plane sizes are stated in metres', () => {
    expect(PLANE.sound.Lx).toBe(4); expect(PLANE.light.Lx).toBe(6e-6);
  });
});

// The page itself, rendered to a string with the address fixed (no browser): the 2-D fallback, the readouts and links.
vi.mock('@/shared/router', () => ({ useRoute: () => ({ mode: 'spectral', path: ['spectral', 'lab'], query: new URLSearchParams('do=probe&gl=off&qy=0.62') }), setQuery: () => {} }));
describe('the probe page (server render, gl=off)', () => {
  it('shows the flat field, linked readouts that match the model, the Life link and no storage use', async () => {
    const g = globalThis as unknown as Record<string, unknown>;
    g.window = { navigator: { userAgent: 'node', platform: 'node' }, location: { hash: '#/spectral/lab?do=probe&gl=off&qy=0.62' }, addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
    g.document = { createElement: () => ({ getContext: () => null }) };
    const { renderToString } = await import('react-dom/server');
    const React = await import('react');
    const { default: ProbeLab } = await import('@/modes/spectral/laboratory/ProbeLab');
    const html = renderToString(React.createElement(ProbeLab));
    expect(html).toMatch(/data-testid="spectral-p32-scene" data-renderer="2d"/);
    for (const id of ['item-picker', 'preset', 'medium', 'freq', 'obstacle', 'x', 'y', 'run', 'reset', 'trace', 'spectrum', 'steps', 'maxima', 'lambda-measured']) expect(html).toContain(`data-testid="spectral-p32-${id}"`);
    expect(html).toContain('href="#/sim/game-of-life?p=spectral"');
    expect(html).toContain('Game of Life experiment');
    const sim = settledSim({ ...DEFAULTS.sound, qy: 0.62 })!;
    const r = probeReadout(sim);
    expect(html).toContain(`data-testid="spectral-p32-dominant" data-value="${r.dominant}"`);
    expect(html).toContain(`data-testid="spectral-p32-pathdiff" data-value="${r.pathDiffLambda}"`);
  });
  it('new files use no storage or network APIs', async () => {
    const fs = await import('node:fs');
    for (const f of ['ProbeLab.tsx', 'ProbeField3D.tsx', 'probeModel.ts', 'probeAddress.ts', 'probeColour.ts']) {
      const src = fs.readFileSync(`src/modes/spectral/laboratory/${f}`, 'utf8');
      expect(src).not.toMatch(/localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|sendBeacon|WebSocket/);
    }
  });
});
