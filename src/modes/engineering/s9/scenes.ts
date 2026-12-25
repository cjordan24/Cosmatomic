/**
 * Phase 32, Stage 9: one 3D scene per engineering route and tab, built from the route's EXISTING model.
 *
 * Every builder is pure: inputs are the same address values (or view state) the route already uses, the arithmetic is
 * the route's own core function, and the output is a list of primitives plus a readout. Heights and sizes are scaled
 * for display (stated in each description); none of these scenes is to scale unless it says so.
 */
import { GATES, gateArity, rippleAdd, toBinary, fromTwosComplement, type Bit, type GateName } from '@/core/computing/logic';
import { codePoints, textEntropy, utf8, utf8OfCodePoint } from '@/core/computing/information';
import { shannonCapacity, dbToRatio } from '@/core/computing/network';
import { diodeCurrent, thermalVoltage } from '@/core/computing/semiconductor';
import { OP_CLASS, type Machine } from '@/core/computing/cpu';
import { facilityPowerMW, annualTWh, infrastructureShare } from '@/core/computing/datacentre';
import { chipsForWeights, spareForOneZone, tokenCeiling, weightsGB, zoneLoad, type Format } from '@/core/computing/scale';
import { attention } from '@/core/computing/neural';
import { amdahl, bayerAt, fsplDb, receivedDbm, thermalNoiseDbm, rotationalLatencyS, flashLevels } from '@/core/computing/production';
import { carnot, otto, coilEmf, coilEmfPeak, parallel } from '@/core/engineering/machines';
import { circularSpeed, period, deltaV, G0, sunlightAt } from '@/core/engineering/spaceflight';
import { bars, circlePts, floor, sig, ON, OFF, CY, GR, GO, VI, RD, GREY, DIM, type Prim, type S9Scene, type V3 } from './prims';

const lit = (b: number) => (b ? ON : OFF);
/** index of the value nearest x */
export const nearest = (xs: number[], x: number) => xs.reduce((bi, v, i) => (Math.abs(v - x) < Math.abs(xs[bi] - x) ? i : bi), 0);

// ------------------------------------------------------------------ logic

export function bitsScene(v: number): S9Scene {
  const bits = toBinary(v, 8);
  const prims: Prim[] = [floor(9.4, 2)];
  bits.split('').forEach((b, i) => {
    const w = 2 ** (7 - i), x = -3.85 + i * 1.1, h = b === '1' ? 0.3 + (Math.log2(w) + 1) * 0.3 : 0.12;
    prims.push({ k: 'box', p: [x, h / 2, 0], s: [0.8, h, 0.8], c: lit(b === '1' ? 1 : 0), glow: b === '1' ? 0.4 : 0 });
    prims.push({ k: 'text', p: [x, -0.3, 0.6], t: String(w), h: 0.24 });
  });
  const ones = [...bits].filter((b) => b === '1').length;
  return {
    prims,
    description: `Eight columns, one per bit of ${v} = ${bits}; ${ones} lit. A lit column's height grows with its place value (1 to 128), drawn on a log scale.`,
    readout: [['Decimal', String(v)], ['Binary', bits], ['Bits set', String(ones)], ['As a signed byte', String(fromTwosComplement(bits))]],
  };
}

export function gateScene(g: GateName, a: Bit, b: Bit): S9Scene {
  const n = gateArity(g), out = GATES[g](a, b);
  const prims: Prim[] = [floor(8, 3)];
  const ins: [number, number][] = n === 2 ? [[a, 0.7], [b, -0.7]] : [[a, 0]];
  ins.forEach(([v, z], i) => {
    prims.push({ k: 'cyl', p: [-2.2, 0.5, z], r: 0.12, h: 2.4, ax: 'x', c: lit(v), glow: v ? 0.5 : 0 });
    prims.push({ k: 'ball', p: [-3.6, 0.5, z], r: 0.3, c: lit(v), glow: v ? 0.5 : 0 });
    prims.push({ k: 'text', p: [-3.6, 1.1, z], t: `${i ? 'B' : 'A'} = ${v}`, h: 0.26 });
  });
  prims.push({ k: 'box', p: [0, 0.5, 0], s: [1.8, 1, 2.2], c: '#4a3a5a', glow: 0.1 });
  prims.push({ k: 'text', p: [0, 1.35, 0], t: g, h: 0.4, c: ON });
  prims.push({ k: 'cyl', p: [2.1, 0.5, 0], r: 0.14, h: 2.4, ax: 'x', c: lit(out), glow: out ? 0.6 : 0 });
  prims.push({ k: 'ball', p: [3.5, 0.5, 0], r: 0.38, c: lit(out), glow: out ? 0.7 : 0 });
  prims.push({ k: 'text', p: [3.5, 1.2, 0], t: `out = ${out}`, h: 0.26 });
  return {
    prims,
    description: `${g} gate: input${n === 2 ? `s A = ${a}, B = ${b}` : ` A = ${a}`}; output ${out}. Lit wires carry 1.`,
    readout: [[`${g}(${n === 2 ? `${a}, ${b}` : a})`, String(out)], ['Inputs', String(n)]],
  };
}

export function adderScene(x: number, y: number): S9Scene {
  const r = rippleAdd(x, y, 4);
  const prims: Prim[] = [floor(10, 4)];
  const X = (i: number) => 3.3 - i * 2.2;
  r.stages.forEach((s, i) => {
    const cx = X(i);
    prims.push({ k: 'box', p: [cx, 0.5, 0], s: [1.4, 1, 1.4], c: '#3a3550', glow: 0.1 });
    prims.push({ k: 'text', p: [cx, 1.25, 0], t: `FA ${i}`, h: 0.26 });
    prims.push({ k: 'ball', p: [cx - 0.35, 0.5, -1.5], r: 0.22, c: lit(s.a), glow: s.a ? 0.5 : 0 });
    prims.push({ k: 'ball', p: [cx + 0.35, 0.5, -1.5], r: 0.22, c: lit(s.b), glow: s.b ? 0.5 : 0 });
    prims.push({ k: 'ball', p: [cx, 0.5, 1.6], r: 0.3, c: lit(s.sum), glow: s.sum ? 0.7 : 0 });
    prims.push({ k: 'text', p: [cx, 1.1, 1.6], t: `S${i}=${s.sum}`, h: 0.22 });
    prims.push({ k: 'line', pts: [[cx - 0.7, 0.5, 0], [cx - 1.5, 0.5, 0]], c: s.cout ? ON : GREY, dash: !s.cout });
  });
  prims.push({ k: 'ball', p: [X(3) - 1.8, 0.5, 0], r: 0.3, c: lit(r.carry), glow: r.carry ? 0.7 : 0 });
  prims.push({ k: 'text', p: [X(3) - 1.8, 1.1, 0], t: `carry ${r.carry}`, h: 0.22 });
  const carries = r.stages.filter((s) => s.cout).length;
  return {
    prims,
    description: `Four full adders add ${x} (${toBinary(x, 4)}) and ${y} (${toBinary(y, 4)}). Input bits at the back, sum bits at the front, carries pass leftward; ${carries} of the four stages carry. Result ${r.total}.`,
    readout: [['Sum bits', toBinary(r.sum, 4)], ['Carry out', String(r.carry)], ['Total', String(r.total)], ['Stages that carry', String(carries)]],
  };
}

// ------------------------------------------------------------------ information

const LEN_COL = ['', CY, GR, GO, RD];
export function infoScene(text: string): S9Scene {
  const cps = codePoints(text).slice(0, 24), bytes = utf8(text), ent = textEntropy(text);
  const prims: Prim[] = [];
  const x0 = -((cps.length - 1) * 0.6) / 2;
  cps.forEach((cp, i) => {
    const n = utf8OfCodePoint(cp).length;
    for (let k = 0; k < n; k++) prims.push({ k: 'box', p: [x0 + i * 0.6, 0.25 + k * 0.5, 0], s: [0.5, 0.45, 0.5], c: LEN_COL[n], glow: 0.15 });
    prims.push({ k: 'text', p: [x0 + i * 0.6, -0.3, 0.4], t: cp === 32 ? '␠' : String.fromCodePoint(cp), h: 0.3 });
  });
  prims.push(floor(Math.max(2, cps.length * 0.6 + 0.6), 1.2));
  const all = codePoints(text).length;
  return {
    prims,
    description: `${all} characters; each column stacks one cube per UTF-8 byte (1 cyan, 2 green, 3 amber, 4 red)${all > 24 ? '; the first 24 are drawn' : ''}. ${bytes.length} bytes in all.`,
    readout: [['Characters', String(all)], ['UTF-8 bytes', String(bytes.length)], ['Bits per character spent', all ? sig((bytes.length * 8) / all) : '0'], ['Entropy of the letter mix', `${sig(ent.H)} bits per character`]],
  };
}

// ------------------------------------------------------------------ network

/** ttl and router count as in the packet tab: the datagram is destroyed at the router where TTL reaches 0 */
export function packetScene(ttl: number, hops: number): S9Scene {
  const prims: Prim[] = [floor(hops * 1.2 + 2.4, 2)];
  const x = (i: number) => -((hops + 1) * 1.2) / 2 + i * 1.2;
  const reached = Math.min(hops, ttl);           // routers the datagram arrives at
  const delivered = ttl > hops;
  prims.push({ k: 'box', p: [x(0), 0.4, 0], s: [0.7, 0.8, 0.7], c: CY }); prims.push({ k: 'text', p: [x(0), 1.1, 0], t: 'source', h: 0.22 });
  for (let i = 1; i <= hops; i++) {
    const dead = i === ttl && !delivered, passed = i < ttl || (i === ttl && delivered);
    const left = Math.max(0, ttl - i);
    prims.push({ k: 'cyl', p: [x(i), 0.35, 0], r: 0.35, h: 0.7, c: dead ? RD : passed ? GR : DIM, glow: dead ? 0.6 : 0.1 });
    if (i <= reached) prims.push({ k: 'box', p: [x(i), 0.7 + (Math.min(left, 20) * 0.08) / 2 + 0.05, 0], s: [0.25, Math.max(0.04, Math.min(left, 20) * 0.08), 0.25], c: GO });
    prims.push({ k: 'text', p: [x(i), -0.3, 0.5], t: `R${i}`, h: 0.22 });
  }
  prims.push({ k: 'box', p: [x(hops + 1), 0.4, 0], s: [0.7, 0.8, 0.7], c: delivered ? GR : DIM }); prims.push({ k: 'text', p: [x(hops + 1), 1.1, 0], t: 'destination', h: 0.22 });
  prims.push({ k: 'line', pts: [[x(0), 0.2, 0], [x(delivered ? hops + 1 : reached), 0.2, 0]], c: ON });
  return {
    prims,
    description: `${hops} routers between source and destination; TTL starts at ${ttl}. Each router lowers it by one (gold bar = TTL left). ${delivered ? 'The datagram reaches the destination.' : `Router ${ttl} sets it to 0 and destroys the datagram (red).`}`,
    readout: [['Routers reached', String(reached)], ['Delivered', delivered ? 'yes' : 'no'], ['TTL at the last router reached', String(Math.max(0, ttl - reached))]],
  };
}

export function handshakeScene(line: number, lines: string[]): S9Scene {
  const prims: Prim[] = [floor(7, 2)];
  prims.push({ k: 'cyl', p: [-2.8, 1.5, 0], r: 0.12, h: 3.4, c: CY }); prims.push({ k: 'text', p: [-2.8, 3.5, 0], t: 'Peer A', h: 0.28 });
  prims.push({ k: 'cyl', p: [2.8, 1.5, 0], r: 0.12, h: 3.4, c: GR }); prims.push({ k: 'text', p: [2.8, 3.5, 0], t: 'Peer B', h: 0.28 });
  const arrows: [number, number, string][] = [[2, 1, 'SYN'], [3, -1, 'SYN,ACK'], [4, 1, 'ACK'], [5, 1, 'ACK + DATA']];
  arrows.forEach(([l, dir, label]) => {
    const y = 3 - (l - 1) * 0.65, on = l <= line;
    const from: V3 = [dir > 0 ? -2.7 : 2.7, y, 0], to: V3 = [dir > 0 ? 2.7 : -2.7, y - 0.45, 0];
    prims.push({ k: 'line', pts: [from, to], c: on ? (l === line ? ON : GO) : GREY, dash: !on });
    if (on) prims.push({ k: 'ball', p: to, r: 0.12, c: l === line ? ON : GO });
    prims.push({ k: 'text', p: [0, y - 0.05, 0.3], t: `${l}. ${label}`, h: 0.2, c: on ? '#ffffff' : '#7f8aa8' });
  });
  const text = (lines[line] ?? '').replace(/\s+/g, ' ').trim();
  const established = line >= 4 ? 'both' : line === 3 ? 'A only' : 'neither';
  return {
    prims,
    description: `TCP three-way handshake, line ${line} of 5 (time runs downward): ${text}`,
    readout: [['Line', `${line} of 5`], ['Segments sent', String(Math.max(0, line - 1))], ['ESTABLISHED', established]],
  };
}

/** Phase 33: the capacity columns brighten with height (dark slate low, pale blue high) so they read on the dark floor */
export function capacityShade(t: number): string {
  const u = Math.min(1, Math.max(0, t)), a = [0x4a, 0x63, 0x8c], b = [0xa8, 0xd0, 0xff];
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * u).toString(16).padStart(2, '0')).join('')}`;
}

export function capacityScene(lW: number, db: number): S9Scene {
  const W = 10 ** lW, C = shannonCapacity(W, dbToRatio(db));
  const prims: Prim[] = [floor(9, 6)];
  const dbs = [-10, 0, 10, 20, 30, 40, 50, 60], ws = [3, 4, 5, 6, 7, 8, 9, 10];
  const top = Math.log10(shannonCapacity(1e10, dbToRatio(60)));
  const ni = nearest(ws, lW), nj = nearest(dbs, db);
  ws.forEach((lw, i) => dbs.forEach((d, j) => {
    const c = shannonCapacity(10 ** lw, dbToRatio(d)), h = Math.max(0.03, ((Math.log10(c) - 2) / (top - 2)) * 3);
    const near = i === ni && j === nj;
    prims.push({ k: 'box', p: [-3.5 + i, h / 2, -2.6 + j * 0.75], s: [0.8, h, 0.6], c: near ? ON : capacityShade(h / 3), glow: near ? 0.6 : 0.12 });
  }));
  prims.push({ k: 'text', p: [0, -0.4, 3.4], t: 'bandwidth 1 kHz → 10 GHz', h: 0.26 });
  prims.push({ k: 'text', p: [-5, 0, 0], t: 'S/N −10 → 60 dB', h: 0.26 });
  return {
    prims,
    description: `Shannon capacity C = W log₂(1 + S/N) over bandwidth (left to right, 1 kHz to 10 GHz) and signal-to-noise (back to front, −10 to 60 dB); height is log₁₀ C. The orange column is nearest the chosen ${sig(W)} Hz at ${db} dB.`,
    readout: [['Capacity', `${sig(C)} bit/s`], ['Bits per hertz', sig(C / W)], ['S/N', `${db} dB = ${sig(dbToRatio(db))}`]],
  };
}

// ------------------------------------------------------------------ AI

export interface TimelineEv { year: number; kind: 'documented' | 'prediction' | 'conjecture'; title: string }
const KIND_COL = { documented: GR, prediction: GO, conjecture: VI } as const;
export function historyScene(events: TimelineEv[], year: number): S9Scene {
  const prims: Prim[] = [];
  const x = (i: number) => -((events.length - 1) * 0.55) / 2 + i * 0.55;
  events.forEach((e, i) => {
    const shown = e.year <= year, h = 0.4 + (e.kind === 'documented' ? 1.2 : 0.6);
    prims.push({ k: 'box', p: [x(i), h / 2, 0], s: [0.4, h, 0.4], c: KIND_COL[e.kind], o: shown ? 1 : 0.15, glow: shown ? 0.2 : 0 });
    if (i === 0 || e.year !== events[i - 1].year) prims.push({ k: 'text', p: [x(i), -0.3, 0.4], t: String(e.year), h: 0.2, c: shown ? '#ffffff' : '#56607a' });
  });
  prims.push(floor(events.length * 0.55 + 0.6, 1.2));
  const shown = events.filter((e) => e.year <= year);
  return {
    prims,
    description: `${events.length} timeline entries in order; up to ${year} ${shown.length} are shown solid. Tall green = documented result, shorter amber = prediction, violet = conjecture.`,
    readout: [['Entries up to the year', String(shown.length)], ['Documented', String(shown.filter((e) => e.kind === 'documented').length)], ['Predictions or conjectures', String(shown.filter((e) => e.kind !== 'documented').length)]],
  };
}

export const MAX_EDGES = 120;
/** network weights as lines between layers; the trained output over the input square as a surface of columns */
export function learningScene(W: number[][][], sizes: number[], predictAt: (x: number, y: number) => number, epoch: number, lossV: number, acc: number): S9Scene {
  const prims: Prim[] = [];
  const L = sizes.length, nodeX = (l: number) => -4.2 + (l / Math.max(1, L - 1)) * 2.8;
  const nodeY = (l: number, j: number) => 1.6 + (j - (sizes[l] - 1) / 2) * Math.min(0.35, 3 / sizes[l]);
  sizes.forEach((n, l) => { for (let j = 0; j < n; j++) prims.push({ k: 'ball', p: [nodeX(l), nodeY(l, j), 0], r: 0.09, c: '#e6ecff' }); });
  const edges: { l: number; i: number; j: number; w: number }[] = [];
  W.forEach((Wl, l) => Wl.forEach((row, j) => row.forEach((w, i) => { if (Math.abs(w) >= 0.25) edges.push({ l, i, j, w }); })));
  edges.sort((a, b) => Math.abs(b.w) - Math.abs(a.w)).slice(0, MAX_EDGES).forEach(({ l, i, j, w }) => {
    prims.push({ k: 'line', pts: [[nodeX(l), nodeY(l, i), 0], [nodeX(l + 1), nodeY(l + 1, j), 0]], c: w > 0 ? ON : CY, dash: Math.abs(w) < 1 });
  });
  const G = 10;
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const x = -1 + (2 * (i + 0.5)) / G, y = -1 + (2 * (j + 0.5)) / G, p = predictAt(x, y), h = 0.05 + p * 1.6;
    prims.push({ k: 'box', p: [1.2 + x * 1.8, h / 2, y * 1.8], s: [0.33, h, 0.33], c: p > 0.5 ? ON : CY, o: 0.9 });
  }
  return {
    prims,
    description: `Left: the network (${sizes.join('–')}); lines are the strongest weights (up to ${MAX_EDGES}, |w| ≥ 0.25; orange positive, cyan negative, dashed under 1). Right: its output over the input square, as columns (tall orange = class 1). Epoch ${epoch}.`,
    readout: [['Epoch', String(epoch)], ['Loss', sig(lossV)], ['Accuracy', `${Math.round(acc * 100)} %`]],
  };
}

export function attentionScene(X: number[][], words: string[], qi: number, sharp: number): S9Scene {
  const Q = X.map((r) => r.map((v) => v * sharp)), res = attention(Q, X, X);
  const n = words.length, prims: Prim[] = [floor(n * 0.8 + 0.6, n * 0.8 + 0.6)];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const a = res.weights[i][j], h = 0.03 + a * 2.5, row = i === qi;
    prims.push({ k: 'box', p: [(j - (n - 1) / 2) * 0.8, h / 2, (i - (n - 1) / 2) * 0.8], s: [0.6, h, 0.6], c: row ? ON : '#465a7a', o: row ? 1 : 0.55, glow: row ? 0.4 : 0 });
  }
  words.forEach((w, j) => prims.push({ k: 'text', p: [(j - (n - 1) / 2) * 0.8, -0.3, (n / 2) * 0.8 + 0.3], t: w, h: 0.24 }));
  const row = res.weights[qi], best = row.indexOf(Math.max(...row));
  return {
    prims,
    description: `Attention weights for all ${n} words (rows = query word, columns = key word); height = weight. The orange row is “${words[qi]}”; each row sums to 1. Sharpness ${sharp}.`,
    readout: [['Query', words[qi]], ['Strongest key', `${words[best]} (${sig(row[best])})`], ['Row sum', sig(row.reduce((s, v) => s + v, 0))]],
  };
}

export function modelsScene(models: { family: string; disclosed: string[]; undisclosed: string[] }[], sel: number): S9Scene {
  const prims: Prim[] = [floor(models.length * 1.6 + 0.6, 2.4)];
  models.forEach((m, i) => {
    const x = (i - (models.length - 1) / 2) * 1.6, on = i === sel;
    m.disclosed.forEach((_, k) => prims.push({ k: 'box', p: [x - 0.3, 0.2 + k * 0.42, 0], s: [0.5, 0.36, 0.5], c: GR, o: on ? 1 : 0.4, glow: on ? 0.3 : 0 }));
    m.undisclosed.forEach((_, k) => prims.push({ k: 'box', p: [x + 0.3, 0.2 + k * 0.42, 0], s: [0.5, 0.36, 0.5], c: RD, o: on ? 1 : 0.4, glow: on ? 0.3 : 0 }));
    prims.push({ k: 'text', p: [x, -0.3, 0.5], t: m.family.split(' ')[0], h: 0.26, c: on ? '#ffffff' : '#9aa6c8' });
  });
  const m = models[sel];
  return {
    prims,
    description: `${models.length} model families; for each, a green stack counts what the developer discloses and a red stack what it does not (as listed on the tab). ${m.family} is highlighted. Counts of listed items, not a ranking.`,
    readout: [['Family', m.family], ['Disclosed items listed', String(m.disclosed.length)], ['Not disclosed items listed', String(m.undisclosed.length)]],
  };
}

export function agentsScene(steps: { t: string; who: string; ctx: number }[], s: number): S9Scene {
  const n = steps.length, prims: Prim[] = [];
  steps.forEach((st, i) => {
    const a = (i / n) * Math.PI * 2, x = 2.4 * Math.cos(a), z = 2.4 * Math.sin(a), on = i === s, done = i < s;
    prims.push({ k: 'cyl', p: [x, 0.3, z], r: 0.4, h: 0.6, c: on ? ON : done ? GO : '#3a4260', glow: on ? 0.6 : 0.05 });
    prims.push({ k: 'text', p: [x, 0.95, z], t: `${i + 1}. ${st.t}`, h: 0.22, c: on ? '#ffffff' : '#9aa6c8' });
  });
  prims.push({ k: 'line', pts: circlePts([0, 0.05, 0], 2.4, 'y'), c: GREY, dash: true });
  const ctx = steps[s].ctx;
  prims.push({ k: 'box', p: [0, (ctx * 0.3) / 2, 0], s: [0.8, ctx * 0.3, 0.8], c: CY, glow: 0.2 });
  prims.push({ k: 'text', p: [0, ctx * 0.3 + 0.3, 0], t: 'context', h: 0.22 });
  return {
    prims,
    description: `The agent loop as a ring of ${n} stations; step ${s + 1}, “${steps[s].t}” (${steps[s].who}), is lit. The centre column is the illustrative context size used on the tab (${ctx} units), not a measured token count.`,
    readout: [['Step', `${s + 1} of ${n}: ${steps[s].t}`], ['Who acts', steps[s].who], ['Context (illustrative units)', String(ctx)]],
  };
}

export function energyScene(whPerPrompt: number, lq: number, ci: number): S9Scene {
  const n = 10 ** lq, kWh = (whPerPrompt * n) / 1000, kg = (kWh * ci) / 1000;
  const es = [0, 2, 4, 6, 8, 10], ne = nearest(es, lq);
  const items = es.map((e, i) => ({ label: `10^${e}`, value: (whPerPrompt * 10 ** e) / 1000, hi: i === ne, c: i === ne ? ON : '#465a7a' }));
  const b = bars(items, { log: true, logMin: 1e-4, scaleMax: (30 * 1e10) / 1000, maxH: 3.2 });
  return {
    prims: [floor(7.4, 1.6), ...b.prims],
    description: `Energy for 1 to 10¹⁰ prompts at ${whPerPrompt} Wh each, log height; the orange bar is nearest the chosen ${sig(n)} prompts. Multiplying assumes every prompt is alike.`,
    readout: [['Prompts', sig(n)], ['Energy', `${sig(kWh)} kWh`], ['CO₂ at the chosen grid', `${sig(kg)} kg`]],
  };
}

// ------------------------------------------------------------------ hardware

/** I–V surface over bias (x) and temperature (z); the marker sits at the chosen point */
export function junctionScene(V: number, lIs: number, T: number): S9Scene {
  const Is = 10 ** lIs, I = diodeCurrent(V, Is, T);
  const prims: Prim[] = [floor(8, 5)];
  const Ts = [200, 250, 300, 350, 400, 450], Vs = Array.from({ length: 20 }, (_, i) => -1 + i * 0.1);
  const H = (i: number) => Math.max(-0.4, Math.min(3, (i * 1000) / 20)); // mA, 20 mA per unit, clipped to 60 mA
  const nt = nearest(Ts, T);
  Ts.forEach((t, j) => {
    const z = -2 + j * 0.8, on = j === nt;
    prims.push({ k: 'line', pts: Vs.map((v) => [v * 3.6, H(diodeCurrent(v, Is, t)), z] as V3), c: on ? ON : '#466080' });
    prims.push({ k: 'text', p: [4.2, 0, z], t: `${t} K`, h: 0.2 });
  });
  const zT = -2 + ((T - 200) / 50) * 0.8;
  prims.push({ k: 'ball', p: [V * 3.6, H(I), zT], r: 0.14, c: GO, glow: 0.7 });
  prims.push({ k: 'line', pts: [[0, -0.4, -2.4], [0, 3, -2.4]], c: GREY, dash: true });
  prims.push({ k: 'text', p: [0, 3.3, -2.4], t: '0 V', h: 0.22 });
  return {
    prims,
    description: `Shockley's I = I_s(e^{qV/kT} − 1) as one curve per temperature (200–450 K, back to front) over bias −1 to 0.9 V; height = current in mA, clipped at 60 mA. The gold marker is the chosen ${V.toFixed(3)} V at ${T} K.`,
    readout: [['Current', `${sig(I * 1000)} mA`], ['kT/q', `${sig(thermalVoltage(T) * 1000, 4)} mV`], ['Bias', `${V.toFixed(3)} V`]],
  };
}

/** Noyce's planar process, schematic after his Fig. 2: layers added step by step (not to scale) */
export function chipsScene(s: number, which: 'noyce' | 'kilby'): S9Scene {
  const prims: Prim[] = [{ k: 'box', p: [0, -0.6, 0], s: [6, 1.2, 3], c: '#55607a' }];
  // diffused regions as nested slabs sunk into the body
  prims.push({ k: 'box', p: [0, -0.35, 0], s: [3, 0.7, 2], c: '#4a6fa5' });
  prims.push({ k: 'box', p: [0, -0.2, 0], s: [1.8, 0.42, 1.4], c: '#a5624a' });
  prims.push({ k: 'box', p: [0, -0.1, 0], s: [0.7, 0.22, 0.8], c: '#4a6fa5' });
  const oxide = s >= 0, windows = s >= 2, metal = s >= 3;
  if (oxide) {
    if (windows) {
      // oxide with two windows: four slabs leaving gaps over the emitter and base
      prims.push({ k: 'box', p: [-1.9, 0.08, 0], s: [2.2, 0.16, 3], c: CY, o: 0.6 });
      prims.push({ k: 'box', p: [1.9, 0.08, 0], s: [2.2, 0.16, 3], c: CY, o: 0.6 });
      prims.push({ k: 'box', p: [-0.4, 0.08, 0], s: [0.3, 0.16, 3], c: CY, o: 0.6 });
      prims.push({ k: 'box', p: [0.5, 0.08, 0], s: [0.2, 0.16, 3], c: CY, o: 0.6 });
    } else prims.push({ k: 'box', p: [0, 0.08, 0], s: [6, 0.16, 3], c: CY, o: 0.6 });
  }
  if (metal) {
    prims.push({ k: 'box', p: [0, 0.3, 0], s: [0.3, 0.5, 0.5], c: GO, glow: 0.3 });
    prims.push({ k: 'box', p: [1.7, 0.25, 0], s: [3, 0.12, 0.4], c: GO, glow: 0.3 });
    prims.push({ k: 'box', p: [-0.65, 0.3, 0], s: [0.2, 0.5, 0.5], c: GO, glow: 0.3 });
    prims.push({ k: 'box', p: [-1.9, 0.25, 0], s: [2.5, 0.12, 0.4], c: GO, glow: 0.3 });
  }
  prims.push({ k: 'text', p: [-2.6, -1.4, 1.6], t: 'silicon body', h: 0.22 });
  prims.push({ k: 'text', p: [0, 1.0, 0], t: which === 'kilby' ? 'Noyce planar steps (shown for comparison)' : `step ${s + 1} of 4`, h: 0.24 });
  const layers = 4 + (oxide ? (windows ? 4 : 1) : 0) + (metal ? 4 : 0);
  return {
    prims,
    description: `Schematic block after Noyce's Fig. 2 (emitter N, base P, collector N in a silicon body), step ${s + 1} of 4: ${metal ? 'metal leads lie on the oxide and reach the regions through windows' : windows ? 'windows are opened through the oxide' : 'an oxide layer covers the surface'}. Thicknesses exaggerated, not to scale.`,
    readout: [['Step', `${s + 1} of 4`], ['Oxide', oxide ? (windows ? 'with two windows' : 'whole surface') : 'none'], ['Metal leads', metal ? 'yes' : 'no'], ['Pieces drawn', String(layers)]],
  };
}

export function cpuScene(m: Machine): S9Scene {
  const prims: Prim[] = [floor(8, 5)];
  const n = m.mem.length, cols = 8;
  m.mem.forEach((w, i) => {
    const x = -2.8 + (i % cols) * 0.8, z = -1.6 + Math.floor(i / cols) * 0.8, isPc = i === m.pc && !m.halted;
    const h = w.kind === 'order' ? 0.35 : 0.2 + Math.min(2, Math.abs(w.value) / 25);
    const c = w.kind === 'order' ? (OP_CLASS[w.op] === 'a' ? ON : OP_CLASS[w.op] === 'b' ? CY : OP_CLASS[w.op] === 'c' ? VI : GO) : GR;
    prims.push({ k: 'box', p: [x, h / 2, z], s: [0.6, h, 0.6], c, glow: isPc ? 0.8 : 0.05, o: isPc ? 1 : 0.8 });
    if (isPc) prims.push({ k: 'ball', p: [x, h + 0.3, z], r: 0.15, c: '#ffffff', glow: 1 });
  });
  const accH = 0.1 + Math.min(3, Math.abs(m.acc) / 15);
  prims.push({ k: 'box', p: [3.4, accH / 2, 0], s: [0.8, accH, 0.8], c: ON, glow: 0.3 });
  prims.push({ k: 'text', p: [3.4, accH + 0.3, 0], t: `ACC ${m.acc}`, h: 0.24 });
  prims.push({ k: 'text', p: [-0.4, -0.3, 2.2], t: `memory M: ${n} words (orders and numbers)`, h: 0.22 });
  return {
    prims,
    description: `Memory as a grid of ${n} words: numbers are green columns (height = value), orders are short blocks coloured by class. The white marker is the program counter (word ${m.pc}); the tall orange column is the accumulator (${m.acc}). ${m.halted ? 'Halted.' : `${m.steps} steps so far.`}`,
    readout: [['Steps', String(m.steps)], ['PC', String(m.pc)], ['Accumulator', String(m.acc)], ['Output', m.out.length ? m.out.join(', ') : '—'], ['Last', m.last]],
  };
}

export function dcScene(it: number, pue: number): S9Scene {
  const fac = facilityPowerMW(it, pue), share = infrastructureShare(pue);
  const k = 2.5 / Math.max(1, Math.cbrt(fac)), itH = Math.cbrt(it) * k, infH = Math.cbrt(fac) * k - itH;
  const prims: Prim[] = [floor(6, 4)];
  // IT racks: a row of cabinets whose total height stands for IT power; infrastructure stacked on top
  for (let i = 0; i < 6; i++) prims.push({ k: 'box', p: [-1.75 + i * 0.7, itH / 2, 0], s: [0.55, itH, 1.2], c: CY, glow: 0.1 });
  prims.push({ k: 'box', p: [0, itH + infH / 2, 0], s: [4.2, Math.max(0.02, infH), 1.2], c: GO, o: 0.8 });
  prims.push({ k: 'text', p: [2.8, itH / 2, 0.8], t: 'IT', h: 0.24 });
  prims.push({ k: 'text', p: [2.8, itH + infH / 2, 0.8], t: 'cooling, power losses', h: 0.22 });
  return {
    prims,
    description: `One facility: cyan cabinets for IT load ${sig(it)} MW, a gold slab on top for everything else; the stack's height follows the cube root of power so a 1000× range stays visible. PUE ${pue.toFixed(3)}: ${Math.round(share * 100)} % of the power is not IT.`,
    readout: [['Facility power', `${sig(fac)} MW`], ['Not IT', `${Math.round(share * 100)} %`], ['Energy in a year', `${sig(annualTWh(fac))} TWh`]],
  };
}

// ------------------------------------------------------------------ production

/** a 4 × 4 Bayer patch; each pixel's well fills to electrons / full well (same exposure on every pixel) */
export function lightScene(el: number, fw: number, code: number, bits: number): S9Scene {
  const fill = Math.max(0, Math.min(1, el / fw)), prims: Prim[] = [floor(4.6, 4.6)];
  const col = { R: RD, G: GR, B: '#5a8cff' };
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const x = -1.65 + c * 1.1, z = -1.65 + r * 1.1;
    prims.push({ k: 'box', p: [x, 1, z], s: [0.9, 2, 0.9], c: '#2b3148', o: 0.25 });
    if (fill > 0) prims.push({ k: 'box', p: [x, fill, z], s: [0.8, Math.max(0.02, fill * 2), 0.8], c: col[bayerAt(r, c)], glow: 0.25 });
  }
  return {
    prims,
    description: `A 4 × 4 patch of the Bayer mosaic (RGGB). Each glass well is a pixel's full-well capacity (${sig(fw)} e⁻); it fills to ${sig(el)} e⁻ (${Math.round(fill * 100)} %) at the chosen light and exposure. Same signal assumed for every colour, for illustration.`,
    readout: [['Electrons', sig(el)], ['Well filled', `${Math.round(fill * 100)} %`], [`ADC code (${bits} bits)`, String(code)]],
  };
}

export function wirelessScene(fM: number, p: number, d: number, bw: number): S9Scene {
  const loss = fsplDb(d, fM * 1e6), rx = receivedDbm(p, 0, loss), noise = thermalNoiseDbm(bw * 1e6), snr = rx - noise;
  const prims: Prim[] = [floor(8, 3)];
  const Y = (dbm: number) => (dbm + 140) / 40; // −140 dBm at the floor, +40 dBm at 4.5 units
  prims.push({ k: 'cyl', p: [-3, Y(p) / 2, 0], r: 0.25, h: Math.max(0.02, Y(p)), c: ON, glow: 0.3 }); prims.push({ k: 'text', p: [-3, Y(p) + 0.3, 0], t: `TX ${sig(p)} dBm`, h: 0.22 });
  prims.push({ k: 'cyl', p: [3, Math.max(0.01, Y(rx)) / 2, 0], r: 0.25, h: Math.max(0.02, Y(rx)), c: GR, glow: 0.3 }); prims.push({ k: 'text', p: [3, Y(rx) + 0.3, 0], t: `RX ${sig(rx)} dBm`, h: 0.22 });
  prims.push({ k: 'line', pts: [[-3, Y(p), 0], [3, Y(rx), 0]], c: GO });
  prims.push({ k: 'box', p: [0, Math.max(0.01, Y(noise)), 0], s: [7.5, 0.03, 2.4], c: GREY, o: 0.5 }); prims.push({ k: 'text', p: [0, Y(noise) + 0.2, 1.3], t: `noise floor ${sig(noise)} dBm`, h: 0.2 });
  return {
    prims,
    description: `Free-space link budget at ${sig(fM)} MHz over ${sig(d)} m, no antenna gain: the gold line falls by the path loss (${sig(loss)} dB) from the transmitter column to the receiver column; the grey sheet is thermal noise in ${sig(bw)} MHz. Height = power in dBm.`,
    readout: [['Path loss', `${sig(loss)} dB`], ['Received', `${sig(rx)} dBm`], ['S/N', `${sig(snr)} dB`]],
  };
}

export function internetScene(rawBps: number, codedBps: number, upBps: number, downBps: number): S9Scene {
  const b = bars([
    { label: 'uncompressed', value: rawBps, c: GO }, { label: 'coded', value: codedBps, c: ON, hi: true }, { label: 'upload', value: upBps, c: CY }, { label: 'download', value: downBps, c: GR },
  ], { log: true, logMin: 1e5, scaleMax: 1e11, maxH: 3.2, gap: 1.5, width: 1 });
  return {
    prims: [floor(7, 2), ...b.prims],
    description: `Bit rates on a log scale (100 kbit/s at the floor to 100 Gbit/s): the uncompressed video, the coded file, and the chosen upload and download speeds.`,
    readout: [['Uncompressed', `${sig(rawBps / 1e6)} Mbit/s`], ['Compression ratio', `${sig(rawBps / codedBps)} : 1`], ['Upload ÷ coded rate', sig(upBps / codedBps)]],
  };
}

export function storageScene(rpm: number, track: number, bits: number, level: number): S9Scene {
  const lv = flashLevels(bits), lat = rotationalLatencyS(rpm), prims: Prim[] = [];
  prims.push({ k: 'cyl', p: [-1.8, 0.1, 0], r: 1.6, h: 0.08, c: '#8c93a8' });
  const rT = 0.4 + track * 1.1;
  prims.push({ k: 'line', pts: circlePts([-1.8, 0.16, 0], rT, 'y'), c: ON });
  prims.push({ k: 'box', p: [-1.8 + rT / 2 + 0.6, 0.3, 0], s: [rT + 1.2, 0.06, 0.15], c: GO });
  for (let i = 0; i < lv; i++) {
    const on = i === level;
    prims.push({ k: 'box', p: [2, 0.1 + i * (2.6 / lv), 0], s: [0.9, Math.max(0.04, 2.6 / lv - 0.04), 0.9], c: on ? ON : '#3a4260', o: on ? 1 : 0.5, glow: on ? 0.6 : 0 });
  }
  prims.push({ k: 'text', p: [2, 3.0, 0], t: `${bits} bit${bits > 1 ? 's' : ''} per cell: ${lv} levels`, h: 0.22 });
  prims.push({ k: 'text', p: [-1.8, -0.4, 1.8], t: `${rpm} rpm`, h: 0.22 });
  return {
    prims,
    description: `Left: a disk platter with the head on the ${track < 0.34 ? 'inner' : track > 0.66 ? 'outer' : 'middle'} track (orange ring). Right: one flash cell's charge levels, ${lv} for ${bits} bit${bits > 1 ? 's' : ''}; level ${level} lit. Not to scale.`,
    readout: [['Average rotational wait', `${sig(lat * 1000)} ms`], ['Levels per cell', String(lv)], ['Stored level', `${level} = ${toBinary(level, bits)}`]],
  };
}

export function computeScene(p: number, cores: number): S9Scene {
  const ns = [1, 2, 4, 8, 16, 32, 64, 128, 256];
  const near = ns.reduce((a, b) => (Math.abs(Math.log2(b) - Math.log2(cores)) < Math.abs(Math.log2(a) - Math.log2(cores)) ? b : a));
  const b = bars(ns.map((n) => ({ label: String(n), value: amdahl(p, n), hi: n === near, c: n === near ? ON : '#465a7a' })), { scaleMax: 256, maxH: 3.4, gap: 0.9, width: 0.6 });
  const s = amdahl(p, cores), limit = p < 1 ? 1 / (1 - p) : Infinity;
  const prims: Prim[] = [floor(8.6, 1.6), ...b.prims];
  if (Number.isFinite(limit)) { const y = Math.min(4, (limit / 256) * 3.4); prims.push({ k: 'box', p: [0, y, 0], s: [8.4, 0.02, 1.2], c: RD, o: 0.5 }); prims.push({ k: 'text', p: [4.6, y, 0], t: `limit ${sig(limit)}×`, h: 0.22 }); }
  return {
    prims,
    description: `Amdahl's law with ${Math.round(p * 100)} % of the work parallel: speed-up for 1 to 256 cores on a linear scale up to 256×; the orange bar is nearest the chosen ${cores} cores; the red sheet is the limit 1 / (1 − p).`,
    readout: [['Speed-up', `${sig(s)}×`], ['Limit with infinite cores', Number.isFinite(limit) ? `${sig(limit)}×` : 'none (all parallel)'], ['Cores', String(cores)]],
  };
}

// ------------------------------------------------------------------ machines

export function circuitsScene(V: number, R: [number, number, number]): S9Scene {
  const I = R.map((r) => V / r), Rp = parallel(...R), It = V / Rp;
  const prims: Prim[] = [floor(7, 4)];
  prims.push({ k: 'box', p: [-2.8, 0.6, 0], s: [0.7, 1.2, 1.6], c: GO }); prims.push({ k: 'text', p: [-2.8, 1.5, 0], t: `${V} V`, h: 0.26 });
  R.forEach((r, i) => {
    const z = -1.2 + i * 1.2, h = 0.15 + (I[i] / 2.4) * 3; // up to 2.4 A
    prims.push({ k: 'cyl', p: [0, 0.3, z], r: 0.18, h: 1.4, ax: 'x', c: '#c9a26b' });
    prims.push({ k: 'box', p: [1.6, h / 2, z], s: [0.4, h, 0.4], c: CY, glow: 0.3 });
    prims.push({ k: 'text', p: [0, 0.8, z], t: `R${i + 1} ${r} Ω`, h: 0.2 });
    prims.push({ k: 'line', pts: [[-2.45, 0.3, z], [-0.7, 0.3, z]], c: GREY });
    prims.push({ k: 'line', pts: [[0.7, 0.3, z], [2.6, 0.3, z]], c: GREY });
  });
  return {
    prims,
    description: `A ${V} V source feeding three resistors in parallel; each cyan column's height is its current (Ohm: V / R), up to 2.4 A. Total ${sig(It * 1000)} mA through an equivalent ${sig(Rp)} Ω.`,
    readout: [['I₁, I₂, I₃', I.map((x) => `${sig(x * 1000)} mA`).join(', ')], ['Total current', `${sig(It * 1000)} mA`], ['Equivalent resistance', `${sig(Rp)} Ω`]],
  };
}

/** an idealised cylinder at the top of compression (piston at 1/r of the stroke) beside the two efficiency bars */
export function enginesScene(Th: number, Tc: number, r: number, gamma: number): S9Scene {
  const eC = carnot(Th, Math.min(Tc, Th - 1)), eO = otto(r, gamma);
  const prims: Prim[] = [floor(7, 3)];
  const H = 3, gas = H / r;
  prims.push({ k: 'cyl', p: [-2, H / 2, 0], r: 0.8, h: H, c: '#2b3148', o: 0.3 });
  prims.push({ k: 'cyl', p: [-2, gas / 2, 0], r: 0.75, h: gas, c: ON, o: 0.7, glow: 0.3 });
  prims.push({ k: 'cyl', p: [-2, gas + 0.15, 0], r: 0.78, h: 0.3, c: '#c0c6d6' });
  prims.push({ k: 'text', p: [-2, H + 0.3, 0], t: `compressed to 1/${sig(r)}`, h: 0.22 });
  const b = bars([{ label: 'Carnot limit', value: eC, c: CY }, { label: 'ideal Otto', value: eO, c: ON, hi: true }], { scaleMax: 1, maxH: 3, gap: 1.4, width: 0.8 });
  b.prims.forEach((p) => { if (p.k === 'box' || p.k === 'text') p.p = [p.p[0] + 1.6, p.p[1], p.p[2]]; });
  prims.push(...b.prims);
  return {
    prims,
    description: `Left: an ideal cylinder at the top of its compression, gas squeezed to 1/${sig(r)} of the stroke. Right: efficiency bars on a 0–100 % scale, Carnot ${Math.round(eC * 100)} % between ${Th} K and ${Tc} K, ideal Otto ${Math.round(eO * 100)} % at r = ${sig(r)}, γ = ${gamma}.`,
    readout: [['Ideal Otto efficiency', `${sig(eO * 100)} %`], ['Carnot limit', `${sig(eC * 100)} %`], ['Compression ratio', sig(r)]],
  };
}

/** a rectangular coil turned to `deg` in a field along x: emf = peak · sin(angle) as in coilEmf with ωt = angle */
export function gridScene(N: number, B: number, A: number, f: number, deg: number): S9Scene {
  const w = 2 * Math.PI * f, pk = coilEmfPeak(N, B, A, w), th = (deg * Math.PI) / 180;
  const emf = coilEmf(N, B, A, w, th / w);
  const prims: Prim[] = [floor(7, 3.6)];
  prims.push({ k: 'box', p: [-2.6, 1, 0], s: [0.8, 2, 2], c: RD }); prims.push({ k: 'text', p: [-2.6, 2.3, 0], t: 'N', h: 0.3 });
  prims.push({ k: 'box', p: [2.6, 1, 0], s: [0.8, 2, 2], c: '#5a8cff' }); prims.push({ k: 'text', p: [2.6, 2.3, 0], t: 'S', h: 0.3 });
  for (let i = -2; i <= 2; i++) prims.push({ k: 'line', pts: [[-2.2, 1 + i * 0.3, -0.8], [2.2, 1 + i * 0.3, -0.8]], c: GREY, dash: true });
  // coil: a 1.6 × 1.6 square loop about the vertical axis, normal at angle th from the field
  const c = Math.cos(th), s = Math.sin(th), hw = 0.8;
  const pt = (u: number, y: number): V3 => [u * s, 1 + y, -u * c];
  prims.push({ k: 'line', pts: [pt(-hw, -hw), pt(hw, -hw), pt(hw, hw), pt(-hw, hw), pt(-hw, -hw)], c: GO });
  prims.push({ k: 'cyl', p: [0, 1, 0], r: 0.04, h: 2.6, c: '#c0c6d6' });
  const h = (emf / Math.max(1e-12, pk)) * 1.2;
  prims.push({ k: 'box', p: [0, 2.6 + h / 2, 1.4], s: [0.3, Math.max(0.02, Math.abs(h)), 0.3], c: h >= 0 ? ON : CY, glow: 0.4 });
  prims.push({ k: 'text', p: [0.9, 2.6, 1.4], t: `emf ${sig(emf)} V`, h: 0.22 });
  return {
    prims,
    description: `A coil of ${N} turns (area ${A} m²) turned ${deg}° in a ${B} T field running between the poles. Its emf is the peak ${sig(pk)} V times sin(angle): the bar above shows ${sig(emf)} V (orange positive, cyan negative). At ${f} Hz.`,
    readout: [['Angle', `${deg}°`], ['emf now', `${sig(emf)} V`], ['Peak emf', `${sig(pk)} V`]],
  };
}

export function batteryScene(kWh: number, d2008: number, d2020: number): S9Scene {
  const L08 = (kWh * 1000) / d2008, L20 = (kWh * 1000) / d2020;
  const side = (L: number) => Math.cbrt(L) * 0.25;
  const a = side(L08), b = side(L20);
  const prims: Prim[] = [floor(6, 3)];
  prims.push({ k: 'box', p: [-1.4, a / 2, 0], s: [a, a, a], c: GREY, o: 0.85 }); prims.push({ k: 'text', p: [-1.4, a + 0.3, 0], t: `2008: ${sig(L08)} L`, h: 0.24 });
  prims.push({ k: 'box', p: [1.4, b / 2, 0], s: [b, b, b], c: GR, glow: 0.2 }); prims.push({ k: 'text', p: [1.4, b + 0.3, 0], t: `2020: ${sig(L20)} L`, h: 0.24 });
  return {
    prims,
    description: `Cubes of lithium-ion cells holding ${kWh} kWh at DOE's 2008 (${d2008} Wh/L) and 2020 (${d2020} Wh/L) energy densities; each cube's volume is to scale with the other (cells only, no pack, cooling or casing).`,
    readout: [['Energy', `${kWh} kWh`], ['Volume, 2008 cells', `${sig(L08)} L`], ['Volume, 2020 cells', `${sig(L20)} L`], ['Ratio', `${sig(L08 / L20)}×`]],
  };
}

/** x'' + c x' + k x = 0 from x = 1 (the control tab's governed disturbance): the trace as a ribbon in time */
export function controlScene(c: number, k: number): S9Scene {
  let x = 1, v = 0; const dt = 0.01, pts: V3[] = [];
  for (let i = 0; i <= 1000; i++) { if (i % 10 === 0) pts.push([-4 + (i / 1000) * 8, 1.5 + Math.max(-1.5, Math.min(1.5, x)) * 1, 0]); const a = -c * v - k * x; v += a * dt; x += v * dt; }
  const disc = c * c - 4 * k, re = -c / 2, maxRe = disc >= 0 ? (-c + Math.sqrt(disc)) / 2 : re;
  const kind = disc >= 0 ? (maxRe > 0 ? 'grows' : 'dies away without swinging') : re > 0 ? 'swings and grows' : re < 0 ? 'swings and dies away' : 'swings forever';
  const prims: Prim[] = [floor(8.6, 2.4), { k: 'line', pts, c: ON }, { k: 'line', pts: [[-4, 1.5, 0], [4, 1.5, 0]], c: GREY, dash: true }];
  // roots in the complex plane, drawn on the floor (x = real part, z = imaginary part)
  const roots: [number, number][] = disc >= 0 ? [[(-c + Math.sqrt(disc)) / 2, 0], [(-c - Math.sqrt(disc)) / 2, 0]] : [[re, Math.sqrt(-disc) / 2], [re, -Math.sqrt(-disc) / 2]];
  roots.forEach(([a, b]) => prims.push({ k: 'ball', p: [Math.max(-4, Math.min(4, a)), 0.1, Math.max(-1.1, Math.min(1.1, b / 3))], r: 0.12, c: a > 0 ? RD : GR, glow: 0.5 }));
  prims.push({ k: 'line', pts: [[0, 0.02, -1.2], [0, 0.02, 1.2]], c: GREY });
  return {
    prims,
    description: `Illustrative governed disturbance x'' + ${c}x' + ${k}x = 0 from x = 1 over 10 s (orange trace, clipped at ±1.5). On the floor, the two roots (red if a real part is positive); the grey line is the imaginary axis. It ${kind}.`,
    readout: [['Behaviour', kind], ['Largest real part', sig(maxRe)], ['Damping c, stiffness k', `${c}, ${k}`]],
  };
}

// ------------------------------------------------------------------ space

export function fleetScene(fleet: { id: string; name: string; massKg: number | null; powerKind: string }[], selId: string): S9Scene {
  const known = fleet.filter((c) => c.massKg !== null);
  const b = bars(known.map((c) => ({ label: c.name.split(' ')[0], value: c.massKg!, c: c.powerKind === 'RTG' ? VI : GO, hi: c.id === selId })), { log: true, logMin: 100, scaleMax: 1e6, maxH: 3.2, gap: 0.75, width: 0.5 });
  const sel = fleet.find((c) => c.id === selId)!;
  return {
    prims: [floor(known.length * 0.75 + 0.6, 1.4), ...b.prims],
    description: `Launch masses of the ${known.length} craft with a quoted mass, log height from 100 kg to 1,000 t; violet = RTG power, gold = solar. ${sel.name} ${sel.massKg === null ? 'has no quoted mass, so it has no bar' : 'is highlighted'}. Sizes of the 3D models above are not comparable; these bars are.`,
    readout: [['Craft', sel.name], ['Mass', sel.massKg === null ? 'not quoted' : `${sel.massKg.toLocaleString('en-US')} kg`], ['Power', sel.powerKind === 'RTG' ? 'radioisotope (RTG)' : 'solar arrays']],
  };
}

export function rocketScene(isp: number, mr: number): S9Scene {
  const ve = isp * G0, dv = deltaV(ve, mr, 1);
  const H = 4, dry = H / mr;
  const prims: Prim[] = [floor(5, 3)];
  prims.push({ k: 'cyl', p: [-1, (H - dry) / 2, 0], r: 0.5, h: Math.max(0.02, H - dry), c: CY, o: 0.75 });
  prims.push({ k: 'cyl', p: [-1, H - dry + dry / 2, 0], r: 0.5, h: dry, c: GREY, glow: 0.1 });
  prims.push({ k: 'text', p: [-2.2, (H - dry) / 2, 0], t: 'propellant', h: 0.22 });
  prims.push({ k: 'text', p: [-2.2, H - dry / 2, 0], t: 'dry mass', h: 0.22 });
  const h = Math.min(4, dv / 4000);
  prims.push({ k: 'box', p: [1.2, h / 2, 0], s: [0.5, h, 0.5], c: ON, glow: 0.3 });
  prims.push({ k: 'text', p: [1.2, h + 0.3, 0], t: `Δv ${sig(dv / 1000)} km/s`, h: 0.24 });
  return {
    prims,
    description: `A stack of mass ratio ${sig(mr)}: the grey top is the dry mass (1/${sig(mr)} of the height), the cyan the propellant. The orange column is the ideal Δv = v_e ln(m₀/m_f) at Isp ${isp} s (1 unit per 4 km/s).`,
    readout: [['Δv', `${sig(dv / 1000)} km/s`], ['Exhaust speed', `${sig(ve / 1000)} km/s`], ['Propellant share', `${sig((1 - 1 / mr) * 100)} %`]],
  };
}

/** Phase 33: starting camera for the orbit scene, along the old [0, 8, 13] direction, backed off just enough to show
 *  the orbit drawn for that altitude (Earth fills the view for a low orbit; a geostationary ring still fits). */
export function orbitCamera(hKm: number, ReM: number): [number, number, number] {
  const R = ((ReM + hKm * 1000) / 1e6) * (1.2 / (ReM / 1e6));
  const d = Math.min(29, Math.max(5, R * 2.2)), n = Math.hypot(8, 13);
  return [0, (8 / n) * d, (13 / n) * d];
}

export function orbitScene(hKm: number, muE: number, ReM: number): S9Scene {
  const r = ReM + hKm * 1000, v = circularSpeed(muE, r), T = period(muE, r);
  const S = 1.2 / (ReM / 1e6), R = (r / 1e6) * S; // Earth radius 1.2 units; to scale
  const prims: Prim[] = [{ k: 'ball', p: [0, 0, 0], r: 1.2, c: '#3d6fd6' }, { k: 'line', pts: circlePts([0, 0, 0], R, 'y', 96), c: ON }, { k: 'ball', p: [R, 0, 0], r: 0.08, c: GO, glow: 0.8 }];
  prims.push({ k: 'text', p: [R, 0.35, 0], t: `${hKm} km`, h: 0.22 });
  return {
    prims,
    description: `Earth (radius to scale) with a circular orbit at ${hKm} km altitude, also to scale (radius ${sig(r / 1000)} km). Speed √(μ/r), period 2π√(r³/μ).`,
    readout: [['Circular speed', `${sig(v / 1000, 4)} km/s`], ['Period', `${sig(T / 60, 4)} min`], ['Orbit radius', `${sig(r / 1000)} km`]],
  };
}

export function powerScene(dAu: number, tsi: number): S9Scene {
  const S = sunlightAt(tsi, dAu);
  const x = (d: number) => -3.5 + Math.log10(d / 0.3) / Math.log10(40 / 0.3) * 7.5;
  const prims: Prim[] = [floor(8.6, 2), { k: 'ball', p: [x(0.3) - 0.5, 0.6, 0], r: 0.5, c: GO, glow: 0.9 }];
  [0.387, 0.723, 1, 1.524, 5.203, 9.537].forEach((d) => { prims.push({ k: 'line', pts: [[x(d), 0, -0.6], [x(d), 0, 0.6]], c: GREY }); prims.push({ k: 'text', p: [x(d), -0.3, 0.7], t: `${d}`, h: 0.18 }); });
  const side = Math.max(0.05, Math.min(1.6, Math.sqrt(S / tsi) * 0.6));
  prims.push({ k: 'box', p: [x(dAu), 0.3 + side / 2, 0], s: [0.05, side, side], c: CY, glow: 0.4 });
  const h = Math.max(0.02, (Math.log10(S) + 1) / 5 * 3);
  prims.push({ k: 'box', p: [x(dAu), 2 + h / 2, 0], s: [0.3, h, 0.3], c: ON });
  prims.push({ k: 'text', p: [x(dAu), 2.3 + h, 0], t: `${sig(S)} W/m²`, h: 0.22 });
  return {
    prims,
    description: `The Sun on the left; distance along a log axis (ticks at Mercury to Saturn, the distances in AU used on the Orbits tab). At ${dAu} AU the cyan square's side is √(S/S₁) of its 1 AU size, so its area falls as sunlight does (1/d²); the orange column is sunlight on a log scale.`,
    readout: [['Sunlight', `${sig(S)} W/m²`], ['Fraction of 1 AU', sig(S / tsi)], ['Distance', `${dAu} AU`]],
  };
}

export function linkScene(dAu: number, dish: number, pr: number, lightMin: number): S9Scene {
  const prims: Prim[] = [floor(9, 3)];
  prims.push({ k: 'box', p: [-3.8, 0.5, 0], s: [0.4, 0.4, 0.4], c: GO }); prims.push({ k: 'text', p: [-3.8, 1.0, 0], t: 'Voyager', h: 0.22 });
  const r = (dish / 70) * 0.9;
  prims.push({ k: 'cyl', p: [3.8, 0.9, 0], r, h: 0.1, ax: 'x', c: '#c0c6d6' }); prims.push({ k: 'text', p: [3.8, 2.1, 0], t: `${dish} m dish`, h: 0.22 });
  prims.push({ k: 'line', pts: [[-3.6, 0.5, 0], [3.7, 0.9 + r, 0]], c: CY, dash: true });
  prims.push({ k: 'line', pts: [[-3.6, 0.5, 0], [3.7, 0.9 - r, 0]], c: CY, dash: true });
  const h = Math.max(0.02, (Math.log10(pr) + 24) / 6 * 2);
  prims.push({ k: 'box', p: [3.8, -0.1 + 0, 1.2], s: [0.3, 0.02, 0.3], c: GREY });
  prims.push({ k: 'box', p: [3.8, h / 2, 1.2], s: [0.3, h, 0.3], c: ON, glow: 0.3 });
  return {
    prims,
    description: `Voyager's downlink to a ${dish} m dish at ${dAu} AU (not to scale). The dish's disc grows with its diameter; the orange column is the received power on a log scale (10⁻²⁴ W at the floor).`,
    readout: [['Received power', `${sig(pr)} W`], ['One-way light time', `${sig(lightMin)} min`], ['Dish', `${dish} m`]],
  };
}

export function attitudeScene(a: number, e: number, dAu: number, Tplate: number): S9Scene {
  const prims: Prim[] = [floor(6, 3)];
  const t = Math.max(0, Math.min(1, (Tplate - 150) / 450));
  const col = `rgb(${Math.round(80 + 175 * t)}, ${Math.round(110 + 40 * (1 - Math.abs(t - 0.5) * 2))}, ${Math.round(255 - 200 * t)})`;
  prims.push({ k: 'box', p: [0, 1, 0], s: [2, 2, 0.08], c: col, glow: 0.4 });
  prims.push({ k: 'ball', p: [-3, 2.5, 2], r: 0.4, c: GO, glow: 0.9 });
  for (let i = 0; i < 4; i++) prims.push({ k: 'line', pts: [[-2.7, 2.4 - i * 0.15, 1.8], [-0.4 + i * 0.25, 1.6 - i * 0.2, 0.05]], c: GO, dash: true });
  const h = Math.max(0.02, (Tplate / 600) * 2.5);
  prims.push({ k: 'box', p: [2, h / 2, 0], s: [0.35, h, 0.35], c: col });
  prims.push({ k: 'text', p: [2, h + 0.3, 0], t: `${sig(Tplate)} K`, h: 0.24 });
  return {
    prims,
    description: `An illustrative flat plate facing the Sun at ${dAu} AU, absorbing a fraction ${a} and emitting with ε = ${e}: balance gives T = (αS / εσ)^¼ = ${sig(Tplate)} K. Plate colour runs blue (cold) to red (hot); the column is T on a 0–600 K scale.`,
    readout: [['Plate temperature', `${sig(Tplate)} K (${sig(Tplate - 273.15)} °C)`], ['α / ε', sig(a / e)], ['Distance', `${dAu} AU`]],
  };
}

export function chainScene(labels: string[], step: number): S9Scene {
  const n = labels.length, prims: Prim[] = [];
  const P = (i: number): V3 => [-3.5 + (i / (n - 1)) * 7, 0.3 + Math.sin(i * 0.9) * 0.4, Math.cos(i * 0.9) * 1.2];
  for (let i = 0; i < n; i++) {
    const on = i === step, done = i < step;
    prims.push({ k: 'cyl', p: P(i), r: 0.3, h: 0.5, c: on ? ON : done ? GO : '#3a4260', glow: on ? 0.6 : 0.05 });
    prims.push({ k: 'text', p: [P(i)[0], P(i)[1] + 0.6, P(i)[2]], t: `${i + 1}`, h: 0.24, c: on ? '#ffffff' : '#9aa6c8' });
  }
  prims.push({ k: 'line', pts: labels.map((_, i) => P(i)), c: GREY, dash: true });
  prims.push({ k: 'line', pts: labels.slice(0, step + 1).map((_, i) => P(i)), c: ON });
  return {
    prims,
    description: `The chain from a photon on a detector to the archive as ${n} stations; step ${step + 1}, “${labels[step]}”, is lit and the path so far is orange.`,
    readout: [['Step', `${step + 1} of ${n}`], ['Station', labels[step]]],
  };
}

// ------------------------------------------------------------------ systems

/** a left-to-right energy (or power) flow: each stage a column; log heights so small stages stay visible */
export function flowScene(stages: { label: string; value: number }[], unit: string, title: string): S9Scene {
  const vals = stages.map((s) => s.value).filter((v) => v > 0);
  const lo = Math.min(...vals), hi = Math.max(...vals);
  const b = bars(stages.map((s, i) => ({ label: s.label, value: s.value, c: [GO, ON, CY, GR, VI, RD][i % 6], hi: true })), { log: true, logMin: lo / 10, scaleMax: hi, maxH: 3.2, gap: 1.5, width: 0.9 });
  const prims: Prim[] = [floor(stages.length * 1.5 + 0.6, 1.8), ...b.prims];
  const x0 = -((stages.length - 1) * 1.5) / 2;
  for (let i = 0; i + 1 < stages.length; i++) prims.push({ k: 'line', pts: [[x0 + i * 1.5 + 0.45, b.heights[i], 0], [x0 + (i + 1) * 1.5 - 0.45, b.heights[i + 1], 0]], c: GREY, dash: true });
  return {
    prims,
    description: `${title}: ${stages.map((s) => `${s.label} ${sig(s.value)} ${unit}`).join(', ')}. Column heights are logarithmic (from a tenth of the smallest stage), so equal steps mean equal ratios.`,
    readout: stages.map((s) => [s.label, `${sig(s.value)} ${unit}`] as [string, string]),
  };
}

export function mapScene(systems: { name: string; flows: string[] }[], flows: readonly string[], sel: number): S9Scene {
  const prims: Prim[] = [floor(flows.length * 0.9 + 0.6, systems.length * 0.6 + 0.6)];
  systems.forEach((s, i) => flows.forEach((f, j) => {
    if (!s.flows.includes(f)) return;
    const on = j === sel;
    prims.push({ k: 'box', p: [(j - (flows.length - 1) / 2) * 0.9, on ? 0.35 : 0.12, (i - (systems.length - 1) / 2) * 0.6], s: [0.6, on ? 0.7 : 0.24, 0.45], c: on ? ON : '#465a7a', glow: on ? 0.4 : 0 });
  }));
  flows.forEach((f, j) => prims.push({ k: 'text', p: [(j - (flows.length - 1) / 2) * 0.9, -0.3, (systems.length / 2) * 0.6 + 0.3], t: f, h: 0.2, c: j === sel ? '#ffffff' : '#9aa6c8' }));
  const carriers = systems.filter((s) => s.flows.includes(flows[sel]));
  return {
    prims,
    description: `${systems.length} systems (rows, back to front) × ${flows.length} flows (columns); a block marks a flow through a system (our classification, as in the table). “${flows[sel]}” is raised: ${carriers.length} systems carry it.`,
    readout: [['Flow', flows[sel]], ['Systems carrying it', String(carriers.length)], ['Which', carriers.map((s) => s.name).join('; ') || '—']],
  };
}

// ------------------------------------------------------------------ computing now (needs, cloud, language-model chips, race)

export function mineralsScene(items: { name: string; part: string; pct: number }[], sel: number): S9Scene {
  // two rows, the first half in front, so the whole set fits a phone; names sit on top of the columns
  const half = Math.ceil(items.length / 2), prims: Prim[] = [floor(half * 1.3 + 0.4, 3.6)];
  [items.slice(0, half), items.slice(half)].forEach((row, r) => {
    const z = r ? -1 : 1, b = bars(row.map((m, i) => ({ label: m.name, value: m.pct, c: r * half + i === sel ? GO : CY, hi: r * half + i === sel })), { scaleMax: 100, gap: 1.3, z, labels: false });
    prims.push(...b.prims);
    row.forEach((m, i) => prims.push({ k: 'text', p: [(i - (row.length - 1) / 2) * 1.3, b.heights[i] + 0.22, z], t: m.name, h: 0.22, c: r * half + i === sel ? '#ffffff' : '#c9d2ea' }));
  });
  const m = items[sel];
  return {
    prims,
    description: `One column per mineral; height is the share of U.S. use that is imported, from 0 to 100 %. ${m.name} (${m.part}) is highlighted at ${m.pct} %.`,
    readout: [['Mineral', m.name], ['Used in', m.part], ['U.S. use met by imports', `${m.pct} %`]],
  };
}

export function zonesScene(zones: number, down: number): S9Scene {
  const load = zoneLoad(zones, down), over = load > 1 + 1e-9, u = Math.min(1.7, 5.4 / zones), w = u * 0.6, e = u * 0.4, prims: Prim[] = [floor(zones * u + 0.3, 2)];
  for (let i = 0; i < zones; i++) {
    const x = (i - (zones - 1) / 2) * u, off = i < down, h = off ? 0.06 : Math.min(2.6, load * 2);
    prims.push({ k: 'box', p: [x, h / 2, 0], s: [w, h, w], c: off ? OFF : over ? RD : GR, glow: off ? 0 : 0.2 });
    // the frame shows what one zone can carry
    prims.push({ k: 'line', pts: [[x - e, 2, e], [x + e, 2, e], [x + e, 2, -e], [x - e, 2, -e], [x - e, 2, e]], c: GREY });
    prims.push({ k: 'text', p: [x, -0.3, 0.8], t: off ? 'down' : `zone ${i + 1}`, h: 0.22, c: off ? RD : '#c9d2ea' });
  }
  const state = down >= zones ? 'nothing left running' : over ? 'too much for the zones left' : 'all work carried';
  return {
    prims,
    description: `${zones} equal zones, ${down} down. Each column is the load on a working zone; the square outline marks the most it can carry. Built to survive the loss of one zone: ${state}.`,
    readout: [['Zones working', `${zones - Math.min(down, zones)} of ${zones}`], ['Load on each', down >= zones ? '—' : `${Math.round(load * 100)} %`], ['Spare capacity bought', `${Math.round(spareForOneZone(zones) * 100)} %`], ['Result', state]],
  };
}

export const FORMAT_LABEL: Record<Format, string> = { fp16: '16-bit (FP16)', fp8: '8-bit (FP8)', nvfp4: '4-bit (NVFP4)' };
export const DRAWN_CHIPS = 72;
export function llmChipsScene(billions: number, f: Format, chip: { name: string; gb: number; tbs: number }): S9Scene {
  const gb = weightsGB(billions, f), n = chipsForWeights(gb, chip.gb), shown = Math.min(n, DRAWN_CHIPS), cols = Math.min(12, Math.ceil(Math.sqrt(shown * 1.5))), rows = Math.ceil(shown / cols);
  // u scales the grid so that 1 chip or 72 fill about the same width
  const u = Math.min(1.8, 5.2 / cols), prims: Prim[] = [floor((cols + 0.4) * u, (rows + 0.4) * u)];
  for (let i = 0; i < shown; i++) {
    const x = ((i % cols) - (cols - 1) / 2) * u, z = (Math.floor(i / cols) - (rows - 1) / 2) * u, fill = i < n - 1 ? 1 : gb / chip.gb - (n - 1);
    prims.push({ k: 'box', p: [x, 0.05 * u, z], s: [0.8 * u, 0.1 * u, 0.8 * u], c: GREY });
    prims.push({ k: 'box', p: [x, 0.6 * u, z], s: [0.62 * u, u, 0.62 * u], c: DIM, o: 0.3 });
    prims.push({ k: 'box', p: [x, (0.1 + Math.max(0.02, fill) / 2) * u, z], s: [0.6 * u, Math.max(0.02, fill) * u, 0.6 * u], c: CY, glow: 0.25 });
  }
  return {
    prims,
    description: `${n} × ${chip.name}: each column is one chip's memory and the cyan part is filled by the model's weights (${sig(gb)} GB for ${sig(billions)} billion parameters, ${FORMAT_LABEL[f]}).${n > shown ? ` Only the first ${shown} are drawn.` : ''}`,
    readout: [['Weights', `${sig(gb)} GB`], ['Chips to hold them', String(n)], ['Upper limit, one answer', `${sig(tokenCeiling(n, chip.tbs, gb))} tokens/s`]],
  };
}

export function ratesScene(rates: { name: string; short: string; x: number }[], years: number): S9Scene {
  const b = bars(rates.map((r, i) => ({ label: r.short, value: r.x ** years, c: [ON, GO, GR, CY][i % 4], hi: true })), { log: true, logMin: 1, scaleMax: Math.max(...rates.map((r) => r.x)) ** 5, gap: 1.4 });
  return {
    prims: [floor(rates.length * 1.4 + 0.4, 2), ...b.prims],
    description: `What each yearly rate gives after ${years} year${years === 1 ? '' : 's'} if it stayed the same. Heights are on a log scale: equal steps up are equal multiplications. An illustration of the rates, not a forecast.`,
    readout: rates.map((r) => [r.name, `× ${sig(r.x ** years)}`]),
  };
}
