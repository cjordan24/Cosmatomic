/**
 * Phase 32, Stage 9 (biologic): 3D views of movement, circulation, nerves, organ systems, senses and imaging.
 * Same rules as routesA.ts: existing model functions and bundled quoted data only; layouts are schematic unless the
 * honesty line says "to scale".
 */
import { cycleSeconds, hillOptimalLoad, hillPower, hillVelocity, poiseuilleRatio, strokeVolumeMl } from '@/core/biology/physiology';
import { conductionVelocity, phi, simulateMembrane, HH_TABLE3 } from '@/core/biology/hodgkinHuxley';
import { einthovenLeads, helmholtzBlurMm, intensityFromLevel, microWcm2ToWm2, reducedFocal, retinalImageMm, GULLSTRAND_REDUCED } from '@/core/biology/senses';
import { abbeLimit, echoTimeS, electronWavelengthM, fdaDeratingDb, gabriel, halfValueLayerCm, larmorMHz, photonWavelengthM, rayleighAmplitude, skinDepthM, transmission, type ColeCole } from '@/core/biology/imaging';
import physiology from '@datasets/biology/physiology.json';
import nerves from '@datasets/biology/nerves.json';
import systems from '@datasets/biology/systems.json';
import senses from '@datasets/biology/senses.json';
import imaging from '@datasets/biology/imaging.json';
import { formatLen } from '@/modes/biologic/atlas/lifeSizes';
import { gridXZ, lattice3, sig, type Prim, type RouteSpec, type V3, type Vals } from './scene';
import { nmColour, photonEV } from './routesA';

const n = (v: Vals, k: string) => Number(v[k]);
const s = (v: Vals, k: string) => String(v[k]);

// ---------- movement ----------
const PH = physiology as unknown as {
  bones: { divisions: { axial: number; appendicular: number; total: number }; types: { id: string; quote: string }[] };
  muscle: { hill: { aOverP0: number; bOverL: number } };
  heart: { output: { litresPerMinute: number }; path: string[] };
  blood: { distribution: { id: string; label: string; share: number; quote: string }[] };
  lungs: { alveoli: { count: number }; breathing: { low: number; high: number } };
};
export const movementBones: RouteSpec = {
  slug: 'movement-bones', route: 'movement', tab: 'bones', title: '206 bones by division, and the four bone types',
  action: 'Pick a division and a bone type; the highlighted count and the type’s shape and quote update',
  controls: [
    { kind: 'select', key: 'div', label: 'Division', options: [['all', 'all 206'], ['axial', 'axial'], ['appendicular', 'appendicular']], def: 'all' },
    { kind: 'select', key: 'bt', label: 'Bone type', options: PH.bones.types.map((t) => [t.id, t.id]), def: 'long' },
  ],
  build: (v) => {
    const div = s(v, 'div'), d = PH.bones.divisions, bt = PH.bones.types.find((t) => t.id === s(v, 'bt')) ?? PH.bones.types[0];
    const pts = lattice3(d.total, 0.3);
    const prims: Prim[] = pts.map((p, i) => {
      const ax = i < d.axial, lit = div === 'all' || (div === 'axial') === ax;
      return { k: 'box', p: [p[0] - 1.2, p[1], p[2]] as V3, s: [0.2, 0.2, 0.2] as V3, c: ax ? '#f5c76b' : '#e8e2d0', o: lit ? 0.9 : 0.12 };
    });
    const X = 1.9;
    if (bt.id === 'long') prims.push({ k: 'rod', a: [X, -1.2, 0], b: [X, 1.2, 0], r: 0.14, c: '#e8e2d0' }, { k: 'sphere', p: [X, 1.25, 0], r: 0.25, c: '#e8e2d0' }, { k: 'sphere', p: [X, -1.25, 0], r: 0.25, c: '#e8e2d0' });
    else if (bt.id === 'short') prims.push({ k: 'box', p: [X, 0, 0], s: [0.7, 0.7, 0.7], c: '#e8e2d0' });
    else if (bt.id === 'flat') prims.push({ k: 'box', p: [X, 0, 0], s: [1.4, 1.2, 0.1], c: '#e8e2d0' });
    else prims.push({ k: 'sphere', p: [X, 0, 0], r: 0.35, c: '#e8e2d0' }, { k: 'rod', a: [X, 0, 0], b: [X + 0.6, 0.4, 0], r: 0.1, c: '#e8e2d0' }, { k: 'rod', a: [X, 0, 0], b: [X - 0.6, 0.4, 0], r: 0.1, c: '#e8e2d0' }, { k: 'rod', a: [X, 0, 0], b: [X, -0.6, -0.3], r: 0.12, c: '#e8e2d0' });
    const count = div === 'axial' ? d.axial : div === 'appendicular' ? d.appendicular : d.total;
    return {
      prims,
      readout: [['Bones highlighted', `${count} of ${d.total}`], ['Bone type', bt.id], ['SEER says', bt.quote]],
      description: `One cube per named bone: ${d.axial} axial (amber) and ${d.appendicular} appendicular (white); ${count} highlighted. Beside them a schematic ${bt.id} bone.`,
    };
  },
  honesty: 'Counts quoted from NCI SEER (206 = 80 axial + 126 appendicular). Cubes stand for bones (a count, not anatomy); the bone-type shapes are schematic.',
  sources: ['seer-training'], life: 'biologic-movement-bones',
};
export const movementMuscle: RouteSpec = {
  slug: 'movement-muscle', route: 'movement', tab: 'muscle', title: 'Hill’s muscle lifting a load, in 3D',
  action: 'Change the load; the load block, the shortening-speed arrow and the power bar update',
  controls: [
    { kind: 'range', key: 'p', label: 'Load P/P₀', min: 0, max: 1, step: 0.01, def: 0.3 },
    { kind: 'range', key: 'k', label: 'a/P₀', min: 0.05, max: 1, step: 0.01, def: PH.muscle.hill.aOverP0 },
    { kind: 'range', key: 'b', label: 'b/l', min: 0.05, max: 5, step: 0.01, def: PH.muscle.hill.bOverL, unit: 's⁻¹' },
  ],
  build: (v) => {
    const p = n(v, 'p'), k = n(v, 'k'), b = n(v, 'b');
    const vel = hillVelocity(p, k, b), v0 = hillVelocity(0, k, b), pow = hillPower(p, k, b), pOpt = hillOptimalLoad(k), powMax = hillPower(pOpt, k, b);
    const side = 0.25 + 0.6 * Math.cbrt(p);
    const prims: Prim[] = [
      { k: 'box', p: [0, 2, 0], s: [2, 0.12, 0.6], c: '#9aa6c8' },
      { k: 'sphere', p: [0, 1.1, 0], r: 0.35, s: [1, 2.4, 1], c: '#ff7a90', o: 0.85 },
      { k: 'rod', a: [0, 0.25, 0], b: [0, -0.4, 0], r: 0.02, c: '#e8e2d0' },
      { k: 'box', p: [0, -0.4 - side / 2, 0], s: [side, side, side], c: '#7df9ff', o: 0.8 },
      { k: 'rod', a: [0.9, -0.6, 0], b: [0.9, -0.6 + 2 * (vel / v0 || 0), 0], r: 0.06, c: '#5cf2a6' },
      { k: 'box', p: [-1.2, -1.6 + (pow / powMax) * 0.75, 0], s: [0.3, Math.max(0.02, (pow / powMax) * 1.5), 0.3], c: '#f5c76b' },
      { k: 'text', p: [0.9, -0.85, 0], text: 'speed', c: '#5cf2a6', h: 0.18 },
      { k: 'text', p: [-1.2, -1.85, 0], text: 'power', c: '#f5c76b', h: 0.18 },
    ];
    return {
      prims,
      readout: [['Shortening speed', `${sig(vel, 3)} lengths/s`], ['Power ÷ P₀l', `${sig(pow, 3)} per s`], ['Load giving most power', `${sig(pOpt, 3)} P₀`], ['Unloaded speed', `${sig(v0, 3)} lengths/s`]],
      description: `Load ${p} P₀: the muscle shortens at ${sig(vel, 3)} lengths per second (arrow, scaled to the unloaded speed); power ${sig(pow / powMax * 100, 3)} % of its maximum at ${sig(pOpt, 3)} P₀.`,
    };
  },
  honesty: 'Hill’s (1938) force–velocity hyperbola for frog sartorius at 0 °C (defaults); the muscle, string and block are schematic, arrow and bar are scaled to the maximum.',
  sources: ['hill-1938'], life: 'biologic-movement-muscle',
};

// ---------- circulation ----------
export const circulationHeart: RouteSpec = {
  slug: 'circulation-heart', route: 'circulation', tab: 'heart', title: 'The path of blood and the volume of one beat',
  action: 'Change the heart rate; the beat volume drawn to scale and the cycle length update',
  controls: [{ kind: 'range', key: 'hr', label: 'Heart rate', min: 40, max: 180, step: 1, def: 75, unit: '/min' }],
  build: (v) => {
    const hr = n(v, 'hr'), sv = strokeVolumeMl(PH.heart.output.litresPerMinute, hr), path = PH.heart.path;
    const pts: V3[] = path.map((_, i) => { const a = (i / path.length) * Math.PI * 2; return [Math.cos(a) * 2.2, Math.sin(a) * 1.3, 0]; });
    const prims: Prim[] = [{ k: 'line', pts: [...pts, pts[0]], c: '#ff5a6e' }];
    pts.forEach((p, i) => { prims.push({ k: 'sphere', p, r: 0.12, c: /right|pulmonary artery|vena/.test(path[i]) ? '#5b8cff' : '#ff5a6e' }); prims.push({ k: 'text', p: [p[0] * 1.18, p[1] * 1.25, 0], text: `${i + 1}. ${path[i]}`, c: '#e6ecff', h: 0.14 }); });
    // a cylinder of the stroke volume: radius 2.5 cm, height from the volume (1 unit = 5 cm)
    const hCm = sv / (Math.PI * 2.5 * 2.5);
    prims.push({ k: 'rod', a: [0, -0.6, 0], b: [0, -0.6 + hCm / 5, 0], r: 0.5, c: '#ff7a90', o: 0.8 });
    prims.push({ k: 'rod', a: [0.8, -0.6, 0], b: [0.8, -0.6 + 100 / (Math.PI * 6.25) / 5, 0], r: 0.5, c: '#9aa6c8', o: 0.2 });
    prims.push({ k: 'text', p: [0.4, -0.85, 0], text: 'one beat · 100 mL', c: '#9aa6c8', h: 0.14 });
    return {
      prims,
      readout: [['Stroke volume (5 L/min ÷ rate)', `${sig(sv, 3)} mL`], ['Cycle length', `${sig(cycleSeconds(hr), 3)} s`], ['Beats per day', Math.round(hr * 1440).toLocaleString('en-GB')]],
      description: `At ${hr} beats a minute each beat moves ${sig(sv, 3)} mL (red cylinder, beside a 100 mL reference) around the path: ${path.join(' → ')}.`,
    };
  },
  honesty: 'Path order quoted from NHLBI; output 5 L/min from SEER; the stroke volume is derived (output ÷ rate). Cylinders are to scale with each other; the loop layout is schematic.',
  sources: ['nhlbi', 'seer-training'], life: 'biologic-circulation-heart',
};
export const circulationFlow: RouteSpec = {
  slug: 'circulation-flow', route: 'circulation', tab: 'flow', title: 'Poiseuille’s fourth power, in two tubes',
  action: 'Change the diameter ratio; the second tube and the number of flow markers (∝ D⁴) update',
  controls: [{ kind: 'range', key: 'd', label: 'Diameter ratio', min: 0.25, max: 4, step: 0.05, def: 2 }],
  build: (v) => {
    const r = n(v, 'd'), q = poiseuilleRatio(r, 1), base = 0.25;
    const prims: Prim[] = [
      { k: 'rod', a: [-2.5, 1, 0], b: [2.5, 1, 0], r: base, c: '#9aa6c8', o: 0.25 },
      { k: 'rod', a: [-2.5, -0.8, 0], b: [2.5, -0.8, 0], r: base * r, c: '#ff5a6e', o: 0.25 },
    ];
    const m1 = 4, m2 = Math.min(400, Math.round(m1 * q));
    for (let i = 0; i < m1; i++) prims.push({ k: 'sphere', p: [-2.2 + (i * 4.4) / m1, 1, 0], r: 0.06, c: '#e6ecff' });
    for (let i = 0; i < m2; i++) { const a = i * 2.39996; prims.push({ k: 'sphere', p: [-2.2 + ((i * 4.4) / m2), -0.8 + Math.sin(a) * base * r * 0.6, Math.cos(a) * base * r * 0.6], r: 0.05, c: '#f5c76b' }); }
    return {
      prims,
      readout: [['Flow ratio Q₂/Q₁ = (D₂/D₁)⁴', `${sig(q, 4)} ×`], ['Diameter ratio', `× ${r}`], ['Markers', `${m1} vs ${m2}${m1 * q > 400 ? ' (capped at 400)' : ''}`]],
      description: `Same pressure and length: the lower tube is ${r} times as wide and carries ${sig(q, 4)} times the flow (markers per tube ∝ flow).`,
    };
  },
  honesty: 'Poiseuille (1840): Q = k″PD⁴/L at equal P and L; markers count flow per unit time, not particles. Diameters to scale with each other.',
  sources: ['poiseuille-1840'], life: 'biologic-circulation-flow',
};
export const circulationBlood: RouteSpec = {
  slug: 'circulation-blood', route: 'circulation', tab: 'blood', title: 'Where five litres of blood are',
  action: 'Pick a part of the circulation; its share of 100 drops (50 mL each) lifts out and the volume updates',
  controls: [{ kind: 'select', key: 'loc', label: 'Where', options: PH.blood.distribution.map((d) => [d.id, d.label]), def: 'veins' }],
  build: (v) => {
    const dist = PH.blood.distribution, sel = dist.find((d) => d.id === s(v, 'loc')) ?? dist[0];
    const col: Record<string, string> = { arteries: '#ff5a6e', capillaries: '#c99a6b', lungs: '#7df9ff', veins: '#5b8cff' };
    const drops: { c: string; lit: boolean }[] = [];
    dist.forEach((d) => { for (let i = 0; i < Math.round(d.share * 100); i++) drops.push({ c: col[d.id] ?? '#ccc', lit: d.id === sel.id }); });
    while (drops.length < 100) drops.push({ c: '#3a4560', lit: false });
    const pts = gridXZ(100, 10, 0.42);
    const prims: Prim[] = drops.map((d, i) => ({ k: 'sphere', p: [pts[i][0], d.lit ? 0.6 : 0, pts[i][2]] as V3, r: 0.15, c: d.c, o: d.lit ? 1 : 0.45 }));
    return {
      prims,
      readout: [['Share', `${Math.round(sel.share * 100)} %`], ['Volume (of about 5 L)', `${sig(sel.share * 5, 2)} L`], ['SEER', sel.quote], ['Not assigned on that page', `${100 - dist.reduce((t, d) => t + Math.round(d.share * 100), 0)} drops (grey)`]],
      description: `100 drops of 50 mL: ${Math.round(sel.share * 100)} lifted for the ${sel.label}.`,
    };
  },
  honesty: 'Shares quoted from NCI SEER (together about 95 %); volumes derived from SEER’s “about five liters”. Drops are a count, not anatomy.',
  sources: ['seer-training'], life: 'biologic-circulation-blood',
};
export const circulationLungs: RouteSpec = {
  slug: 'circulation-lungs', route: 'circulation', tab: 'lungs', title: 'Breaths counted, alveoli as a cloud',
  action: 'Change the minutes and the breathing rate; one disc per breath is stacked and the counts update',
  controls: [
    { kind: 'select', key: 'br', label: 'Breaths a minute', options: [[String(PH.lungs.breathing.low), String(PH.lungs.breathing.low)], [String(PH.lungs.breathing.high), String(PH.lungs.breathing.high)]], def: String(PH.lungs.breathing.low) },
    { kind: 'range', key: 'min', label: 'Minutes', min: 1, max: 10, step: 1, def: 1 },
  ],
  build: (v) => {
    const br = n(v, 'br'), m = n(v, 'min'), breaths = br * m;
    const prims: Prim[] = [];
    for (let i = 0; i < breaths; i++) prims.push({ k: 'rod', a: [-1.8 + (Math.floor(i / 50)) * 0.7, -1.8 + (i % 50) * 0.07, 0], b: [-1.8 + Math.floor(i / 50) * 0.7, -1.8 + (i % 50) * 0.07 + 0.035, 0], r: 0.25, c: '#7df9ff', o: 0.7 });
    lattice3(150, 0.22).forEach((p) => prims.push({ k: 'sphere', p: [p[0] + 1.6, p[1], p[2]], r: 0.09, c: '#ff7a90', o: 0.6 }));
    return {
      prims,
      readout: [['Breaths', String(breaths)], ['Per day at this rate', (br * 1440).toLocaleString('en-GB')], ['Alveoli', `${(PH.lungs.alveoli.count / 1e6).toLocaleString('en-GB')} million (one sphere per million)`]],
      description: `${breaths} breaths in ${m} minute${m > 1 ? 's' : ''} at ${br} a minute, one disc each; beside them 150 spheres, one per million alveoli.`,
    };
  },
  honesty: 'Rates quoted from SEER (12 to 15 a minute) and the alveolus count from NHLBI; counts derived. Discs and spheres are tokens, not anatomy.',
  sources: ['seer-training', 'nhlbi'], life: 'biologic-circulation-lungs',
};

// ---------- nerves ----------
const NV = nerves as unknown as { hh: { propagation: { K: number; aCm: number; R2: number; CM: number } }; hursh: { factor: number } };
export function spike(stim: number, tC: number, gNa = HH_TABLE3.gNa, gK = HH_TABLE3.gK) {
  const tMax = 20 / Math.max(0.5, phi(tC)) + 2;
  const tr = simulateMembrane({ tMax, dt: 0.01, tempC: tC, V0: -stim, params: { ...HH_TABLE3, gNa, gK } });
  const dep = tr.V.map((x) => -x), peak = Math.max(...dep);
  return { tr, dep, peak, tPeak: tr.t[dep.indexOf(peak)], fired: peak > 50, tMax };
}
export const nervesSpike: RouteSpec = {
  slug: 'nerves-spike', route: 'nerves', tab: 'spike', title: 'An action potential as ribbons in time',
  action: 'Change the stimulus or temperature; the voltage and gate ribbons and the peak readout update',
  controls: [
    { kind: 'range', key: 'stim', label: 'Stimulus', min: 0, max: 40, step: 0.5, def: 15, unit: 'mV' },
    { kind: 'range', key: 't', label: 'Temperature', min: 0, max: 30, step: 0.1, def: 6.3, unit: '°C' },
  ],
  extra: ['gna', 'gk'],
  build: (v) => {
    const sp = spike(n(v, 'stim'), n(v, 't'), v.gna !== undefined ? n(v, 'gna') : HH_TABLE3.gNa, v.gk !== undefined ? n(v, 'gk') : HH_TABLE3.gK);
    const X = (t: number) => -3 + (t / sp.tMax) * 6, every = (i: number) => i % 10 === 0;
    const line = (ys: number[], y0: number, k: number, z: number): V3[] => ys.map((y, i) => [X(sp.tr.t[i]), y0 + y * k, z] as V3).filter((_, i) => every(i));
    const prims: Prim[] = [
      { k: 'rod', a: [-3, -1.5, 0], b: [3, -1.5, 0], r: 0.02, c: '#9aa6c8' },
      { k: 'line', pts: line(sp.dep, -1.5, 0.028, 0), c: '#5cf2a6' },
      { k: 'line', pts: line(sp.tr.m, -1.5, 1.5, -0.8), c: '#ff7a90' },
      { k: 'line', pts: line(sp.tr.h, -1.5, 1.5, -1.6), c: '#7df9ff' },
      { k: 'line', pts: line(sp.tr.n, -1.5, 1.5, -2.4), c: '#f5c76b' },
      { k: 'sphere', p: [X(sp.tPeak), -1.5 + sp.peak * 0.028, 0], r: 0.08, c: '#ffffff' },
      { k: 'text', p: [3.3, -1.5 + sp.dep[sp.dep.length - 1] * 0.028 + 0.2, 0], text: '−V', c: '#5cf2a6', h: 0.18 },
      { k: 'text', p: [3.3, -1.3, -0.8], text: 'm', c: '#ff7a90', h: 0.18 },
      { k: 'text', p: [3.3, -1.3, -1.6], text: 'h', c: '#7df9ff', h: 0.18 },
      { k: 'text', p: [3.3, -1.3, -2.4], text: 'n', c: '#f5c76b', h: 0.18 },
    ];
    return {
      prims,
      readout: [['Fires?', sp.fired ? 'yes' : 'no'], ['Peak depolarisation', `${sig(sp.peak, 3)} mV`], ['Time of peak', `${sig(sp.tPeak, 3)} ms`], ['Duration shown', `${sig(sp.tMax, 3)} ms`]],
      description: `Hodgkin–Huxley membrane after a ${n(v, 'stim')} mV depolarisation at ${n(v, 't')} °C: ${sp.fired ? `fires, peak ${sig(sp.peak, 3)} mV at ${sig(sp.tPeak, 3)} ms` : `no spike (peak ${sig(sp.peak, 3)} mV)`}. Ribbons behind: gates m, h, n.`,
    };
  },
  honesty: 'Integrated live (RK4) from Hodgkin & Huxley’s (1952) equations and Table 3; the depth axis only separates the four traces.',
  sources: ['hodgkin-huxley-1952'], life: 'biologic-nerves-spike',
};
export const nervesConduction: RouteSpec = {
  slug: 'nerves-conduction', route: 'nerves', tab: 'conduction', title: 'How far a signal runs in 0.2 ms',
  action: 'Change the axon radius or axoplasm resistivity; the fibre thickness and the distance marker update',
  controls: [
    { kind: 'range', key: 'a', label: 'Axon radius a', min: 10, max: 500, step: 1, def: NV.hh.propagation.aCm * 1e4, unit: 'µm' },
    { kind: 'range', key: 'r2', label: 'Axoplasm R₂', min: 10, max: 100, step: 0.1, def: NV.hh.propagation.R2, unit: 'Ω cm' },
  ],
  build: (v) => {
    const a = n(v, 'a'), R2 = n(v, 'r2'), p = NV.hh.propagation, th = conductionVelocity(p.K, a * 1e-4, R2, p.CM);
    const dist = th * 0.2e-3, L = 6 / 10e-3; // 6 units = 10 mm
    const prims: Prim[] = [
      { k: 'rod', a: [-3, 0, 0], b: [3, 0, 0], r: (a / 500) * 0.5, c: '#f5c76b', o: 0.35 },
      { k: 'sphere', p: [-3 + Math.min(6, dist * L), 0, 0], r: 0.12 + (a / 500) * 0.5, c: '#5cf2a6', o: 0.8 },
      { k: 'rod', a: [-3, -0.9, 0], b: [-3 + 6 * (1 / 10), -0.9, 0], r: 0.02, c: '#9aa6c8' },
      { k: 'text', p: [-2.7, -1.2, 0], text: '1 mm', c: '#9aa6c8', h: 0.16 },
    ];
    return {
      prims,
      readout: [['θ = √(Ka / 2R₂C_M)', `${sig(th, 3)} m/s`], ['Distance in 0.2 ms', `${sig(dist * 1000, 3)} mm`], ['Axon diameter', `${sig(2 * a, 3)} µm`]],
      description: `A squid axon ${2 * a} µm across with R₂ = ${R2} Ω cm conducts at ${sig(th, 3)} m/s: in 0.2 ms the impulse (green) is ${sig(dist * 1000, 3)} mm along. The fibre is 10 mm long.`,
    };
  },
  honesty: 'Hodgkin & Huxley eq. (34) with their K and C_M (their fibre: 18·8 m/s calculated, 21·2 measured). Length to scale; thickness exaggerated (×1000 relative to length).',
  sources: ['hodgkin-huxley-1952'], life: 'biologic-nerves-conduction',
};

// ---------- organ systems ----------
const SY = systems as unknown as {
  units: { quartL: number; poundKg: number };
  urinary: { filteredPerDay: { quarts: number }; urinePerDay: { low: number; high: number } };
  digestive: { breakdown: { items: { from: string; to: string }[] } };
  skin: { organ: { pounds: number; quote: string }; epidermis: { lowMm: number; highMm: number; quote: string }; dermis: { quote: string } };
  reproductive: { oocytesBirth: { count: number; quote: string }; oocytesPuberty: { count: number; quote: string } };
};
export const kidneyLitres = (hours: number) => ({ filtered: SY.urinary.filteredPerDay.quarts * SY.units.quartL * (hours / 24), urine: [SY.urinary.urinePerDay.low, SY.urinary.urinePerDay.high].map((q) => q * SY.units.quartL * (hours / 24)) as [number, number] });
export const systemsUrinary: RouteSpec = {
  slug: 'systems-urinary', route: 'systems', tab: 'urinary', title: 'What the kidneys filter, and what leaves',
  action: 'Change the hours; the filtered and urine volumes fill two tanks to scale',
  controls: [{ kind: 'range', key: 'hrs', label: 'Hours', min: 1, max: 24, step: 1, def: 24, unit: 'h' }],
  build: (v) => {
    const h = n(v, 'hrs'), L = kidneyLitres(h), full = kidneyLitres(24).filtered, H = (x: number) => (x / full) * 4;
    const prims: Prim[] = [
      { k: 'box', p: [-1, -2 + H(L.filtered) / 2, 0], s: [1.2, Math.max(0.01, H(L.filtered)), 1.2], c: '#7df9ff', o: 0.5 },
      { k: 'box', p: [1, -2 + H(L.urine[1]) / 2, 0], s: [1.2, Math.max(0.01, H(L.urine[1])), 1.2], c: '#f5c76b', o: 0.7 },
      { k: 'box', p: [-1, 0, 0], s: [1.22, 4, 1.22], c: '#9aa6c8', o: 0.06 },
      { k: 'text', p: [-1, -2 + H(L.filtered) + 0.25, 0], text: `${sig(L.filtered, 3)} L filtered`, c: '#7df9ff' },
      { k: 'text', p: [1, -2 + H(L.urine[1]) + 0.25, 0], text: `${sig(L.urine[0], 2)}–${sig(L.urine[1], 2)} L urine`, c: '#f5c76b' },
    ];
    return {
      prims,
      readout: [['Filtered', `${sig(L.filtered, 3)} L`], ['Urine', `${sig(L.urine[0], 2)}–${sig(L.urine[1], 2)} L`], ['Share that becomes urine', `${((L.urine[0] / L.filtered) * 100).toFixed(1)}–${((L.urine[1] / L.filtered) * 100).toFixed(1)} %`]],
      description: `In ${h} hours the kidneys filter ${sig(L.filtered, 3)} L of blood fluid; ${sig(L.urine[0], 2)}–${sig(L.urine[1], 2)} L leaves as urine (tanks to scale).`,
    };
  },
  honesty: 'NIDDK’s “about 150 quarts” and “1 to 2 quarts” a day, converted with NIST SP 811 and spread evenly over the day (an average, not a real hourly rate).',
  sources: ['niddk', 'nist-sp811'], life: 'biologic-systems-urinary',
};
export const systemsDigestive: RouteSpec = {
  slug: 'systems-digestive', route: 'systems', tab: 'digestive', title: 'What digestion breaks food into',
  action: 'Pick a food class; a schematic chain is shown whole and broken into the units NIDDK names',
  controls: [{ kind: 'select', key: 'food', label: 'Food', options: SY.digestive.breakdown.items.map((i) => [i.from, i.from]), def: SY.digestive.breakdown.items[0].from }],
  build: (v) => {
    const it = SY.digestive.breakdown.items.find((i) => i.from === s(v, 'food')) ?? SY.digestive.breakdown.items[0];
    const fat = /fat/i.test(it.from), carb = /carbo/i.test(it.from);
    const prims: Prim[] = [];
    const units = fat ? 4 : 8, colours = ['#5cf2a6', '#7df9ff', '#f5c76b', '#ff7a90', '#c9b4ff'];
    for (let i = 0; i < units; i++) {
      const whole: V3 = [-2.4 + i * 0.6, 1, 0], apart: V3 = [-2.6 + i * 0.75, -1, (i % 2) * 0.4];
      const c = fat ? (i === 0 ? '#e8e2d0' : '#f5c76b') : carb ? '#7df9ff' : colours[i % colours.length];
      if (fat && i > 0) { prims.push({ k: 'rod', a: whole, b: [whole[0] + 0.5, whole[1] - 0.3 * i, 0], r: 0.07, c }); prims.push({ k: 'rod', a: apart, b: [apart[0] + 0.5, apart[1] - 0.4, apart[2]], r: 0.07, c }); }
      else if (carb) { prims.push({ k: 'sphere', p: whole, r: 0.22, s: [1, 0.35, 1], c }); prims.push({ k: 'sphere', p: apart, r: 0.22, s: [1, 0.35, 1], c }); }
      else { prims.push({ k: 'sphere', p: whole, r: 0.2, c }); prims.push({ k: 'sphere', p: apart, r: 0.2, c }); }
      if (i > 0 && !fat) prims.push({ k: 'rod', a: [whole[0] - 0.6, 1, 0], b: whole, r: 0.04, c: '#9aa6c8' });
    }
    prims.push({ k: 'text', p: [-0.3, 1.6, 0], text: it.from, c: '#e6ecff' }, { k: 'text', p: [-0.3, -1.7, 0], text: it.to, c: '#e6ecff' });
    return {
      prims,
      readout: [['Breaks into', it.to], ['Units drawn', `${units} (schematic)`], ['NIDDK', `“${it.from} break into ${it.to}”`]],
      description: `${it.from} drawn as a schematic chain (top) and broken into ${it.to} (bottom).`,
    };
  },
  honesty: 'The statement is NIDDK’s; the chains, unit counts and shapes are schematic, not molecular structures (the molecules themselves are on the biomolecules page).',
  sources: ['niddk'], life: 'biologic-systems-digestive',
};
export const systemsSkin: RouteSpec = {
  slug: 'systems-skin', route: 'systems', tab: 'skin', title: 'Skin layers to scale',
  action: 'Pick where the skin is and a dermis thickness; the layered block and the thicknesses update',
  controls: [
    { kind: 'select', key: 'site', label: 'Epidermis', options: [['eyelid', `eyelid (${SY.skin.epidermis.lowMm} mm)`], ['palm', `palm or sole (${SY.skin.epidermis.highMm} mm)`]], def: 'palm' },
    { kind: 'select', key: 'der', label: 'Dermis', options: [['1.5', '1.5 mm'], ['4', '4 mm']], def: '1.5' },
  ],
  build: (v) => {
    const epi = s(v, 'site') === 'eyelid' ? SY.skin.epidermis.lowMm : SY.skin.epidermis.highMm, der = n(v, 'der'), k = 0.6; // 1 unit = 1/0.6 mm
    const prims: Prim[] = [
      { k: 'box', p: [0, -der * k / 2, 0], s: [3, der * k, 2], c: '#ff9aa8', o: 0.7 },
      { k: 'box', p: [0, epi * k / 2, 0], s: [3, Math.max(0.01, epi * k), 2], c: '#f5d9b0', o: 0.9 },
      { k: 'text', p: [1.9, epi * k / 2 + 0.15, 1], text: `epidermis ${epi} mm`, c: '#f5d9b0', h: 0.16 },
      { k: 'text', p: [1.9, -der * k / 2, 1], text: `dermis ${der} mm`, c: '#ff9aa8', h: 0.16 },
    ];
    return {
      prims,
      readout: [['Epidermis + dermis', `${sig(epi + der, 3)} mm`], ['Epidermis share', `${sig((epi / (epi + der)) * 100, 3)} %`], ['Whole skin weighs', `${sig(SY.skin.organ.pounds * SY.units.poundKg, 3)} kg`]],
      description: `A block of skin: epidermis ${epi} mm on dermis ${der} mm, drawn to scale.`,
    };
  },
  honesty: 'Thicknesses quoted from SEER (epidermis 0.05–1.5 mm, dermis 1.5–4 mm), drawn to scale; any pairing of the two is the reader’s choice, not a measured site. Subcutaneous tissue not drawn.',
  sources: ['seer-training', 'nist-sp811'], life: 'biologic-systems-skin',
};
export const systemsReproductive: RouteSpec = {
  slug: 'systems-reproductive', route: 'systems', tab: 'reproductive', title: 'Oocytes at birth and at puberty',
  action: 'Switch between birth and puberty; one sphere per 10 000 oocytes is drawn and the decline is shown',
  controls: [{ kind: 'select', key: 'age', label: 'Age', options: [['birth', 'at birth'], ['puberty', 'at puberty']], def: 'birth' }],
  build: (v) => {
    const r = SY.reproductive, c = s(v, 'age') === 'puberty' ? r.oocytesPuberty.count : r.oocytesBirth.count, N = c / 10000;
    const prims: Prim[] = lattice3(r.oocytesBirth.count / 10000, 0.45).map((p, i) => ({ k: 'sphere' as const, p, r: 0.13, c: i < N ? '#f5c76b' : '#3a4560', o: i < N ? 0.95 : 0.25 }));
    return {
      prims,
      readout: [['Oocytes', c.toLocaleString('en-GB')], ['Spheres lit (1 per 10 000)', String(N)], ['Decline birth → puberty', `${Math.round((1 - r.oocytesPuberty.count / r.oocytesBirth.count) * 100)} %`]],
      description: `${c.toLocaleString('en-GB')} oocytes ${s(v, 'age') === 'puberty' ? 'at puberty' : 'at birth'}: ${N} of ${r.oocytesBirth.count / 10000} spheres lit.`,
    };
  },
  honesty: 'Counts quoted from SEER; spheres are tokens (one per 10 000), not ovary anatomy.',
  sources: ['seer-training'], life: 'biologic-systems-reproductive',
};

// ---------- senses ----------
const SE = senses as unknown as { eye: { helmholtz: { blur: { lMm: number; rMm: number } } }; colour: { cones: { L: number; M: number; S: number }; photopic: { peak: number }; scotopic: { peak: number } }; hearing: { noise: { safe: number; risk: number } } };
export const sensesEye: RouteSpec = {
  slug: 'senses-eye', route: 'senses', tab: 'eye', title: 'The reduced eye forming an image',
  action: 'Change the object size, its distance or the pupil; the rays, the retinal image and the blur update',
  controls: [
    { kind: 'range', key: 'h', label: 'Object size', min: 0.001, max: 100, step: 0.01, def: 1.7, unit: 'm', log: true },
    { kind: 'range', key: 'd', label: 'Distance', min: 0.1, max: 10000, step: 0.01, def: 10, unit: 'm', log: true },
    { kind: 'range', key: 'p', label: 'Pupil', min: 1, max: 9, step: 0.1, def: 4, unit: 'mm' },
  ],
  build: (v) => {
    const h = n(v, 'h'), d = n(v, 'd'), pupil = n(v, 'p'), f = reducedFocal(GULLSTRAND_REDUCED.n, GULLSTRAND_REDUCED.rMm);
    const img = retinalImageMm(h, d), blur = helmholtzBlurMm(SE.eye.helmholtz.blur.lMm, SE.eye.helmholtz.blur.rMm, pupil);
    const k = 0.1; // 1 unit = 10 mm for the eye
    const R = GULLSTRAND_REDUCED.rMm * k, axial = f.f2 * k, nodal = R; // nodal point at the centre of curvature
    const half = Math.atan(h / (2 * d)), objX = -3, objH = Math.min(1.6, Math.tan(half) * (nodal - objX) * 1) ;
    const imgH = (img / 2) * k;
    const prims: Prim[] = [
      { k: 'sphere', p: [axial / 2, 0, 0], r: axial / 2, c: '#c9b4ff', o: 0.12 },
      { k: 'box', p: [0, 0, 0], s: [0.02, (pupil * k) , (pupil * k)], c: '#5cf2a6', o: 0.6 },
      { k: 'rod', a: [objX, -objH, 0], b: [objX, objH, 0], r: 0.03, c: '#f5c76b' },
      { k: 'line', pts: [[objX, objH, 0], [nodal, 0, 0], [axial, -imgH, 0]], c: '#ffe08a' },
      { k: 'line', pts: [[objX, -objH, 0], [nodal, 0, 0], [axial, imgH, 0]], c: '#ffe08a' },
      { k: 'rod', a: [axial, -imgH, 0], b: [axial, imgH, 0], r: 0.025, c: '#ff7a90' },
      { k: 'text', p: [objX, objH + 0.25, 0], text: `object ${sig(h, 3)} m at ${sig(d, 3)} m`, c: '#f5c76b', h: 0.15 },
      { k: 'text', p: [axial + 0.2, 0.5, 0], text: `image ${sig(img, 3)} mm`, c: '#ff7a90', h: 0.15 },
    ];
    return {
      prims,
      readout: [['Retinal image', `${sig(img, 3)} mm`], ['Visual angle', `${sig((2 * half * 180) / Math.PI, 3)}°`], ['Diffraction blur δ (Helmholtz)', `${sig(blur * 1000, 3)} µm`], ['Eye length (f₂)', `${sig(f.f2, 3)} mm`]],
      description: `An object ${sig(h, 3)} m tall at ${sig(d, 3)} m makes a ${sig(img, 3)} mm image on the retina of Gullstrand’s reduced eye; with a ${pupil} mm pupil the blur circle is ${sig(blur * 1000, 3)} µm.`,
    };
  },
  honesty: 'Gullstrand’s reduced eye (n = 4/3, r = 5.7 mm) and Helmholtz’s δ = 2.440 lr/d. The eye is to scale; the object’s distance is compressed (its angle is kept, up to the edge of the view).',
  sources: ['helmholtz-1924'], life: 'biologic-senses-eye', camera: [0, 0.5, 6],
};
const PEAKS = () => [{ id: 'S', nm: SE.colour.cones.S, l: 'S cones', c: '#7f8cff' }, { id: 'rod', nm: SE.colour.scotopic.peak, l: 'night vision V′(λ)', c: '#9aa6c8' }, { id: 'M', nm: SE.colour.cones.M, l: 'M cones', c: '#5cf2a6' }, { id: 'day', nm: SE.colour.photopic.peak, l: 'day vision V(λ)', c: '#f5c76b' }, { id: 'L', nm: SE.colour.cones.L, l: 'L cones', c: '#ff7a90' }];
export const sensesColour: RouteSpec = {
  slug: 'senses-colour', route: 'senses', tab: 'colour', title: 'Sensitivity peaks over the visible band',
  action: 'Pick a cone type or vision; its peak rises over the spectrum and the wavelength and photon energy update',
  controls: [{ kind: 'select', key: 'cone', label: 'Peak', options: PEAKS().map((p) => [p.id, p.l]), def: 'M' }],
  build: (v) => {
    const pk = PEAKS(), sel = pk.find((p) => p.id === s(v, 'cone')) ?? pk[2], X = (nm: number) => ((nm - 550) / 170) * 3;
    const prims: Prim[] = [];
    for (let w = 380; w < 720; w += 10) prims.push({ k: 'box', p: [X(w + 5), -1.2, 0], s: [0.18, 0.12, 0.8], c: nmColour(w + 5) });
    pk.forEach((p, i) => prims.push({ k: 'rod', a: [X(p.nm), -1.14, -0.3 + i * 0.15], b: [X(p.nm), -1.14 + (p.id === sel.id ? 2.4 : 0.8), -0.3 + i * 0.15], r: p.id === sel.id ? 0.06 : 0.03, c: p.c }));
    prims.push({ k: 'text', p: [X(sel.nm), 1.5, 0], text: `${sel.l}: ${sel.nm} nm`, c: sel.c });
    return {
      prims,
      readout: [['Peak', `${sel.nm} nm`], ['Photon energy there', `${sig(photonEV(sel.nm), 3)} eV`], ['Next peak', (() => { const o = [...pk].sort((a, b) => a.nm - b.nm), i = o.findIndex((p) => p.id === sel.id); return o[i + 1] ? `${o[i + 1].l}, ${o[i + 1].nm - sel.nm} nm longer` : 'none longer'; })()]],
      description: `${sel.l} peaks at ${sel.nm} nm; the five pins are the S, M and L cone maxima and the day- and night-vision peaks.`,
    };
  },
  honesty: 'Peak wavelengths of CVRL’s tables (Stockman & Sharpe 2000 cones; CIE V(λ) and V′(λ)); pins mark peaks only, not curve shapes. Band colours approximate.',
  sources: ['cvrl', 'stockman-sharpe-2000'], life: 'biologic-senses-colour', camera: [0, 1, 6],
};
export const sensesHearing: RouteSpec = {
  slug: 'senses-hearing', route: 'senses', tab: 'hearing', title: 'Decibels as a stack of tenfold steps',
  action: 'Change the level; one disc per 10 dB is stacked (each is ten times the intensity) and the intensity updates',
  controls: [{ kind: 'range', key: 'b', label: 'Level β', min: -10, max: 140, step: 1, def: 60, unit: 'dB' }],
  build: (v) => {
    const b = n(v, 'b'), J = intensityFromLevel(b), steps = Math.floor((b + 10) / 10);
    const prims: Prim[] = [];
    for (let i = 0; i < steps; i++) { const lvl = -10 + (i + 1) * 10; prims.push({ k: 'rod', a: [0, -2 + i * 0.27, 0], b: [0, -2 + i * 0.27 + 0.2, 0], r: 0.8, c: lvl > SE.hearing.noise.risk ? '#ff5a6e' : lvl > SE.hearing.noise.safe ? '#f5c76b' : '#5cf2a6', o: 0.75 }); }
    for (const [lvl, lab] of [[SE.hearing.noise.safe, `${SE.hearing.noise.safe} dBA`], [SE.hearing.noise.risk, `${SE.hearing.noise.risk} dBA`]] as [number, string][]) {
      const y = -2 + ((lvl + 10) / 10) * 0.27 - 0.035;
      prims.push({ k: 'box', p: [0, y, 0], s: [2.2, 0.01, 2.2], c: '#9aa6c8', o: 0.4 }, { k: 'text', p: [1.6, y + 0.1, 0], text: lab, c: '#9aa6c8', h: 0.16 });
    }
    return {
      prims,
      readout: [['Intensity J', `${sig(J, 3)} µW/cm²`], ['In W/m²', sig(microWcm2ToWm2(J), 3)], ['Tenfold steps above −10 dB', String(steps)], ['Against NIDCD’s 70 and 85 dBA', b < SE.hearing.noise.safe ? 'below 70' : b < SE.hearing.noise.risk ? 'between 70 and 85' : 'at or above 85']],
      description: `${b} dB: ${steps} discs, each ten times the intensity of the one below; J = ${sig(J, 3)} µW/cm².`,
    };
  },
  honesty: 'Fletcher & Munson’s β = 10 log J + 100 (J in µW/cm²); the 70 and 85 dBA lines are NIDCD’s statements (A-weighted, which this unweighted level is not). Discs are a counting device.',
  sources: ['fletcher-munson-1933', 'nidcd-noise'], life: 'biologic-senses-hearing',
};
export const sensesEcg: RouteSpec = {
  slug: 'senses-ecg', route: 'senses', tab: 'ecg', title: 'Einthoven’s triangle with a turning dipole',
  action: 'Turn the heart’s electrical axis; its projections on leads I, II and III and the readouts update',
  controls: [{ kind: 'range', key: 'a', label: 'Axis α', min: -90, max: 180, step: 1, def: 60, unit: '°' }],
  build: (v) => {
    const a = n(v, 'a'), L = einthovenLeads(1, a), R = 2;
    const RA: V3 = [-R, R * 0.58, 0], LA: V3 = [R, R * 0.58, 0], LL: V3 = [0, -R * 1.15, 0];
    const dir = (deg: number): V3 => [Math.cos((deg * Math.PI) / 180), -Math.sin((deg * Math.PI) / 180), 0]; // α measured clockwise from lead I, as Einthoven
    const d = dir(a);
    const prims: Prim[] = [
      { k: 'line', pts: [RA, LA, LL, RA], c: '#9aa6c8' },
      { k: 'rod', a: [0, 0, 0], b: [d[0] * 1.2, d[1] * 1.2, 0.1], r: 0.06, c: '#5cf2a6' },
      ...(([['I', 0, L.I, [0, R * 0.58 + 0.25, 0]], ['II', 60, L.II, [-R / 2 - 0.3, -0.2, 0]], ['III', 120, L.III, [R / 2 + 0.3, -0.2, 0]]] as [string, number, number, V3][]).flatMap(([name, ang, val, at]) => {
        const u = dir(ang);
        return [{ k: 'rod' as const, a: at, b: [at[0] + u[0] * val, at[1] + u[1] * val, 0.15] as V3, r: 0.05, c: val >= 0 ? '#f5c76b' : '#ff7a90' }, { k: 'text' as const, p: [at[0], at[1] + 0.3, 0] as V3, text: `${name} ${val.toFixed(2)}`, c: '#e6ecff', h: 0.16 }] as Prim[];
      })),
    ];
    return {
      prims,
      readout: [['Lead I · II · III', `${L.I.toFixed(3)} · ${L.II.toFixed(3)} · ${L.III.toFixed(3)}`], ['II − I − III (Einthoven: 0)', (L.II - L.I - L.III).toExponential(1)], ['Axis α', `${a}°`]],
      description: `A unit dipole at ${a}° in Einthoven’s equilateral triangle: lead I ${L.I.toFixed(2)}, II ${L.II.toFixed(2)}, III ${L.III.toFixed(2)}.`,
    };
  },
  honesty: 'Einthoven (1912): an equilateral triangle and one dipole projected on its sides (II = I + III). A model of the leads, not a recording.',
  sources: ['einthoven-1912'], life: 'biologic-senses-ecg', camera: [0, 0, 6.5],
};

// ---------- imaging ----------
interface US { id: string; label: string; v: [number, number]; rho: number | null }
interface Mat { id: string; label: string; rho: number; muRho: number[] }
const IM = imaging as unknown as { xray: { energiesKeV: number[]; materials: Mat[] }; ultrasound: { tissues: US[] }; tissue: { params: Record<string, ColeCole> }; mri: { fdaLimits: { staticAdultT: number } } };
export const imagingTissue: RouteSpec = {
  slug: 'imaging-tissue', route: 'imaging', tab: 'tissue', title: 'Radio waves fading into tissue',
  action: 'Pick a tissue and a frequency; the wave’s fading inside the slab and the skin depth update',
  controls: [
    { kind: 'select', key: 't', label: 'Tissue', options: Object.keys(IM.tissue.params).map((x) => [x, x]), def: 'Muscle' },
    { kind: 'range', key: 'f', label: 'log₁₀ frequency (Hz)', min: 6, max: 11, step: 0.01, def: Math.log10(9e8) },
  ],
  build: (v) => {
    const f = 10 ** n(v, 'f'), g = gabriel(IM.tissue.params[s(v, 't')], f), dM = skinDepthM(g.epsR, g.epsI, f / 1e6);
    const lam = 299792458 / f / Math.sqrt(g.epsR), depth = 3 * dM, k = 5 / depth; // 5 units = three skin depths
    const pts: V3[] = Array.from({ length: 160 }, (_, i) => { const z = (i / 159) * depth; return [-2.5 + z * k, Math.exp(-z / dM) * Math.cos((2 * Math.PI * z) / lam), 0] as V3; });
    const prims: Prim[] = [
      { k: 'box', p: [0, 0, 0], s: [5, 2.6, 1.6], c: '#ff9aa8', o: 0.12 },
      { k: 'line', pts, c: '#7df9ff' },
      { k: 'line', pts: pts.map((p, i) => [p[0], Math.exp(-((i / 159) * depth) / dM), 0.05] as V3), c: '#f5c76b' },
      { k: 'rod', a: [-2.5 + dM * k, -1.3, 0.8], b: [-2.5 + dM * k, 1.3, 0.8], r: 0.02, c: '#f5c76b' },
      { k: 'text', p: [-2.5 + dM * k, 1.55, 0.8], text: `skin depth ${formatLen(dM)}`, c: '#f5c76b', h: 0.16 },
    ];
    return {
      prims,
      readout: [['Skin depth (field to 1/e)', dM >= 0.01 ? `${sig(dM * 100, 3)} cm` : formatLen(dM)], ['ε′', sig(g.epsR, 3)], ['σ', `${sig(g.sigma, 3)} S/m`], ['Wavelength in the tissue', lam >= 0.01 ? `${sig(lam * 100, 3)} cm` : formatLen(lam)]],
      description: `${s(v, 't')} at ${sig(f / 1e6, 3)} MHz: the field (blue) falls to 1/e at ${sig(dM * 100, 3)} cm (amber line); the slab is three skin depths deep.`,
    };
  },
  honesty: 'Gabriel’s Cole–Cole parameters (IFAC-CNR) and the USAF handbook’s skin depth; the slab shows three skin depths whatever their size (see the readout for units).',
  sources: ['gabriel-1996', 'ifac-gabriel'], life: 'biologic-imaging-tissue',
};
const SEPS = [100, 150, 200, 250, 300, 400, 600];
export const imagingMicroscope: RouteSpec = {
  slug: 'imaging-microscope', route: 'imaging', tab: 'microscope', title: 'Which point pairs a light microscope can separate',
  action: 'Change the wavelength, aperture angle or illumination; pairs closer than Abbe’s limit merge and the count updates',
  controls: [
    { kind: 'range', key: 'l', label: 'Wavelength', min: 380, max: 700, step: 1, def: 550, unit: 'nm' },
    { kind: 'range', key: 'u', label: 'Half-angle u', min: 5, max: 90, step: 1, def: 70, unit: '°' },
    { kind: 'select', key: 'ob', label: 'Illumination', options: [['0', 'straight'], ['1', 'most oblique']], def: '0' },
  ],
  build: (v) => {
    const d = abbeLimit(n(v, 'l'), n(v, 'u'), s(v, 'ob') === '1'), k = 1 / 300;
    const prims: Prim[] = [];
    SEPS.forEach((sep, i) => {
      const x = -2.6 + i * 0.85, ok = sep >= d;
      if (ok) { prims.push({ k: 'sphere', p: [x, sep * k / 2, 0], r: 0.09, c: '#5cf2a6' }, { k: 'sphere', p: [x, -sep * k / 2, 0], r: 0.09, c: '#5cf2a6' }); }
      else prims.push({ k: 'sphere', p: [x, 0, 0], r: 0.09 + (sep * k) / 2, s: [1, 1.2, 1], c: '#ff7a90', o: 0.6 });
      prims.push({ k: 'text', p: [x, -1.4, 0], text: `${sep} nm`, c: ok ? '#5cf2a6' : '#ff7a90', h: 0.15 });
    });
    const resolved = SEPS.filter((x) => x >= d).length;
    return {
      prims,
      readout: [['Smallest distance (Abbe)', `${sig(d, 3)} nm`], ['Pairs separated', `${resolved} of ${SEPS.length}`], ['Electron λ at 300 kV (for comparison)', `${sig(electronWavelengthM(3e5) * 1e12, 4)} pm`]],
      description: `Abbe’s limit is ${sig(d, 3)} nm: ${resolved} of ${SEPS.length} point pairs (100–600 nm apart) are seen as two; closer pairs merge into one blob.`,
    };
  },
  honesty: 'Abbe’s (1873) d = λ / (sin u) (halved for the most oblique light), applied as a sharp cut; real images blur gradually. Pair spacings to scale; point size not.',
  sources: ['abbe-1873', 'debroglie-1930'], life: 'biologic-imaging-microscope',
};
export const imagingXray: RouteSpec = {
  slug: 'imaging-xray', route: 'imaging', tab: 'xray', title: 'An X-ray beam through five materials',
  action: 'Change the photon energy or the thickness; the beam leaving each slab and the transmissions update',
  controls: [
    { kind: 'range', key: 'e', label: 'Energy step', min: 0, max: IM.xray.energiesKeV.length - 1, step: 1, def: 4 },
    { kind: 'range', key: 'x', label: 'Thickness', min: 0.01, max: 30, step: 0.01, def: 2, unit: 'cm', log: true },
  ],
  build: (v) => {
    const ei = Math.round(n(v, 'e')), keV = IM.xray.energiesKeV[ei], x = n(v, 'x');
    const prims: Prim[] = [];
    const rows = IM.xray.materials.map((m, i) => {
      const T = transmission(m.muRho[ei], m.rho, x), z = -2 + i;
      prims.push({ k: 'box', p: [0, 0, z], s: [0.5, 1.2, 0.6], c: '#9aa6c8', o: 0.35 });
      prims.push({ k: 'rod', a: [-2.5, 0, z], b: [-0.25, 0, z], r: 0.12, c: '#7df9ff', o: 0.9 });
      if (T > 1e-4) prims.push({ k: 'rod', a: [0.25, 0, z], b: [2.5, 0, z], r: 0.12, c: '#7df9ff', o: Math.max(0.05, T) });
      prims.push({ k: 'text', p: [0, 0.85, z], text: m.label.split(' (')[0], c: '#e6ecff', h: 0.14 });
      return [m.label, `${sig(T * 100, 3)} % passes · half-value ${sig(halfValueLayerCm(m.muRho[ei], m.rho), 3)} cm`] as [string, string];
    });
    return {
      prims,
      readout: [['Energy', `${keV} keV (λ ${sig(photonWavelengthM(keV) * 1e12, 3)} pm)`], ['Thickness', `${sig(x, 3)} cm`], ...rows],
      description: `${keV} keV photons through ${sig(x, 3)} cm of each material; the outgoing beam’s brightness is the fraction that passes.`,
    };
  },
  honesty: 'NIST SRD 126 mass attenuation coefficients, narrow-beam law T = e^(−μ/ρ·ρ·t); slabs drawn the same size whatever the thickness.',
  sources: ['nist-srd126'], life: 'biologic-imaging-xray',
};
const USW = () => IM.ultrasound.tissues.filter((t) => t.rho);
export const imagingUltrasound: RouteSpec = {
  slug: 'imaging-ultrasound', route: 'imaging', tab: 'ultrasound', title: 'An echo from a tissue boundary',
  action: 'Pick the two tissues and the depth; the reflected beam, echo time and loss update',
  controls: [
    { kind: 'select', key: 'a', label: 'From', options: USW().map((t) => [t.id, t.label]), def: 'fat' },
    { kind: 'select', key: 'b', label: 'Into', options: USW().map((t) => [t.id, t.label]), def: 'muscle' },
    { kind: 'range', key: 'd', label: 'Depth', min: 0.5, max: 20, step: 0.5, def: 5, unit: 'cm' },
    { kind: 'range', key: 'f', label: 'Frequency', min: 1, max: 15, step: 0.5, def: 5, unit: 'MHz' },
  ],
  build: (v) => {
    const T = USW(), a = T.find((x) => x.id === s(v, 'a')) ?? T[0], b = T.find((x) => x.id === s(v, 'b')) ?? T[1], d = n(v, 'd'), f = n(v, 'f');
    const mid = (x: US) => (x.v[0] + x.v[1]) / 2, amp = rayleighAmplitude(a.rho!, mid(a), b.rho!, mid(b)), k = 3 / 20;
    const yB = 1.5 - d * k;
    const prims: Prim[] = [
      { k: 'box', p: [0, (1.5 + yB) / 2, 0], s: [3, 1.5 - yB, 1.5], c: '#f5d9b0', o: 0.18 },
      { k: 'box', p: [0, (yB - 1.6) / 2, 0], s: [3, yB + 1.6, 1.5], c: '#ff9aa8', o: 0.18 },
      { k: 'box', p: [-0.6, 1.65, 0], s: [0.6, 0.3, 0.4], c: '#9aa6c8' },
      { k: 'rod', a: [-0.6, 1.5, 0], b: [0, yB, 0], r: 0.05, c: '#7df9ff' },
      { k: 'rod', a: [0, yB, 0], b: [0.6, 1.5, 0], r: Math.max(0.005, 0.05 * Math.abs(amp) * 10), c: '#f5c76b' },
      { k: 'text', p: [1.9, yB, 0], text: `${b.label} below ${d} cm`, c: '#e6ecff', h: 0.15 },
    ];
    return {
      prims,
      readout: [['Reflected intensity', `${sig(amp * amp * 100, 3)} %`], ['Echo time 2d/v', `${sig(echoTimeS(d / 100, mid(a)) * 1e6, 4)} µs`], ['FDA derating, one way', `${sig(fdaDeratingDb(f, d), 3)} dB`], ['Reflected amplitude', sig(amp, 3)]],
      description: `A pulse from the probe crosses ${d} cm of ${a.label} and meets ${b.label}: ${sig(amp * amp * 100, 3)} % of the intensity returns after ${sig(echoTimeS(d / 100, mid(a)) * 1e6, 4)} µs (returning beam thickness ×10).`,
    };
  },
  honesty: 'Rayleigh’s reflection at normal incidence with NBS SP 525 speeds (midpoints) and densities; FDA’s 0.3 dB/cm/MHz derating. Depth to scale; the slanted beams are drawn apart only to be seen.',
  sources: ['rayleigh-1896', 'nbs-sp525', 'fda-ultrasound-guidance-2023'], life: 'biologic-imaging-ultrasound',
};
export const imagingMri: RouteSpec = {
  slug: 'imaging-mri', route: 'imaging', tab: 'mri', title: 'Protons precessing in a magnetic field',
  action: 'Change the field; the spins’ phase after 10 ns, the field arrow and the Larmor frequency update',
  controls: [{ kind: 'range', key: 'B', label: 'Field', min: 0.1, max: 11.7, step: 0.1, def: 1.5, unit: 'T' }],
  build: (v) => {
    const B = n(v, 'B'), fMHz = larmorMHz(B), turns = fMHz * 1e6 * 10e-9, ang = turns * 2 * Math.PI;
    const prims: Prim[] = [{ k: 'rod', a: [-2.6, -1.5, 0], b: [-2.6, -1.5 + (B / 11.7) * 3, 0], r: 0.06, c: '#7df9ff' }, { k: 'text', p: [-2.6, -1.8, 0], text: `B ${B} T`, c: '#7df9ff', h: 0.16 }];
    gridXZ(9, 3, 1.2).forEach((p) => {
      const tip: V3 = [p[0] + 0.45 * Math.cos(ang), p[1] + 0.8, p[2] + 0.45 * Math.sin(ang)];
      prims.push({ k: 'rod', a: p, b: tip, r: 0.04, c: '#f5c76b' }, { k: 'sphere', p: tip, r: 0.07, c: '#f5c76b' });
      prims.push({ k: 'line', pts: Array.from({ length: 25 }, (_, i) => [p[0] + 0.45 * Math.cos((i / 24) * 2 * Math.PI), p[1] + 0.8, p[2] + 0.45 * Math.sin((i / 24) * 2 * Math.PI)] as V3), c: '#5b6b8c' });
    });
    return {
      prims,
      readout: [['Larmor frequency', `${sig(fMHz, 4)} MHz`], ['Turns in 10 ns', sig(turns, 3)], ['Wavelength in vacuum', `${sig(299.792458 / fMHz, 3)} m`], ['FDA static-field criterion (adults)', B > IM.mri.fdaLimits.staticAdultT ? `above ${IM.mri.fdaLimits.staticAdultT} T` : `within ${IM.mri.fdaLimits.staticAdultT} T`]],
      description: `At ${B} T protons precess at ${sig(fMHz, 4)} MHz; after 10 ns, starting together, every spin has turned ${sig(turns * 360, 3)}° round the field.`,
    };
  },
  honesty: 'CODATA shielded-proton γ′/2π; precession drawn as a classical cone (a picture of the average magnetisation, not of single quantum spins).',
  sources: ['codata-2022', 'fda-mri-significant-risk-2014'], life: 'biologic-imaging-mri',
};
export const COMPARE_METHODS = () => {
  const muscle = IM.ultrasound.tissues.find((t) => t.id === 'muscle')!, mv = (muscle.v[0] + muscle.v[1]) / 2;
  return [
    { id: 'electron', l: 'Electrons, 300 kV', m: electronWavelengthM(3e5) },
    { id: 'xray', l: 'X-rays, 60 keV', m: photonWavelengthM(60) },
    { id: 'light', l: 'Light, 555 nm peak', m: 555e-9 },
    { id: 'ultrasound', l: 'Ultrasound, 5 MHz in muscle', m: mv / 5e6 },
    { id: 'mri', l: 'MRI, 1.5 T (vacuum)', m: 299.792458 / larmorMHz(1.5) },
  ];
};
export const imagingCompare: RouteSpec = {
  slug: 'imaging-compare', route: 'imaging', tab: 'compare', title: 'Imaging wavelengths on one log axis',
  action: 'Pick a method; its wavelength pin rises and its ratio to the others updates',
  controls: [{ kind: 'select', key: 'm', label: 'Method', options: COMPARE_METHODS().map((x) => [x.id, x.l]), def: 'light' }],
  build: (v) => {
    const M = COMPARE_METHODS(), sel = M.find((x) => x.id === s(v, 'm')) ?? M[2], X = (m: number) => ((Math.log10(m) + 5.5) / 6.5) * 3;
    const prims: Prim[] = [{ k: 'rod', a: [X(1e-12), -1.2, 0], b: [X(1e1), -1.2, 0], r: 0.02, c: '#9aa6c8' }];
    for (let e = -12; e <= 1; e += 3) prims.push({ k: 'text', p: [X(10 ** e), -1.5, 0], text: `10^${e} m`, c: '#9aa6c8', h: 0.14 });
    M.forEach((x, i) => prims.push({ k: 'rod', a: [X(x.m), -1.2, -0.3 + i * 0.15], b: [X(x.m), -1.2 + (x.id === sel.id ? 2.4 : 0.7), -0.3 + i * 0.15], r: x.id === sel.id ? 0.06 : 0.03, c: x.id === sel.id ? '#5cf2a6' : '#c9b4ff' }));
    prims.push({ k: 'text', p: [X(sel.m), 1.5, 0], text: `${sel.l}: ${formatLen(sel.m)}`, c: '#5cf2a6', h: 0.17 });
    const light = M.find((x) => x.id === 'light')!.m;
    return {
      prims,
      readout: [['Wavelength', sel.m >= 1e-3 ? `${sig(sel.m, 3)} m` : formatLen(sel.m)], ['× the 555 nm light wavelength', sig(sel.m / light, 3)], ['Shortest · longest here', `${formatLen(Math.min(...M.map((x) => x.m)))} · ${sig(Math.max(...M.map((x) => x.m)), 3)} m`]],
      description: `${sel.l}: wavelength ${sel.m >= 1e-3 ? `${sig(sel.m, 3)} m` : formatLen(sel.m)}, ${sig(sel.m / light, 3)} times that of 555 nm light. Five methods span ${sig(Math.log10(Math.max(...M.map((x) => x.m)) / Math.min(...M.map((x) => x.m))), 2)} powers of ten.`,
    };
  },
  honesty: 'Wavelengths computed as on the 2D page (de Broglie, hc/E, the CIE peak, v/f in muscle, c/f at 1.5 T); a log axis, so equal steps are tenfold.',
  sources: ['debroglie-1930', 'nist-srd126', 'cvrl', 'nbs-sp525', 'codata-2022'], life: 'biologic-imaging-compare', camera: [0, 0.5, 6.5],
};
