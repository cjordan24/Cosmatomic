/**
 * Drawing kit for the life zoom (Phase 29): organelles and shapes in screen pixels, centred on (0, 0).
 *
 * Rule: a part is drawn at its true size when a source quotes one (nucleus 5 µm, mitochondrion 1–2 µm, ribosome 20–30 nm,
 * lysosome 50–3,000 nm, microtubule 25 nm, actin filament 5–9 nm — NIGMS *Inside the Cell*; datasets/biology/life-sizes.json).
 * Anything else — counts, positions, the shape of a membrane fold — is a schematic drawing of the structure as the sources
 * describe it, and the detail panel says so. Parts smaller than ~1 px are not drawn, so they appear as you zoom in.
 */
import type { ReactNode } from 'react';

/** Everything a drawing needs: the outer box (px), px per metre, a stable seed, and the outline colour. */
export interface Ctx { w: number; h: number; u: number; id: string; color: string }
export type Glyph = (c: Ctx) => ReactNode;

export const C = {
  cyto: 'rgba(125,249,255,0.09)', cytoLine: 'rgba(125,249,255,0.55)',
  nuc: 'rgba(157,140,255,0.30)', nucLine: '#9d8cff', chrom: 'rgba(98,84,200,0.65)', nucleolus: 'rgba(214,200,255,0.9)',
  mito: 'rgba(255,122,144,0.40)', mitoLine: '#ff7a90', cristae: 'rgba(255,190,200,0.9)',
  er: '#ffd166', golgi: '#ffa94d', lyso: '#7ee8a8', ribo: '#f4f0ff', mt: '#8fd3ff', actin: '#ff9ff3',
  fat: 'rgba(255,236,150,0.35)', glyc: 'rgba(255,255,255,0.55)', yolk: 'rgba(255,213,120,0.45)',
  pig: '#7a4b2a', blood: '#d9455a', white: '#eaf6ff', myo: '#ffb0c2', tissue: 'rgba(92,242,166,0.10)', tissueLine: '#5cf2a6', organ: 'rgba(177,140,255,0.12)', organLine: '#b18cff',
};

export function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** px for a true size in metres; 0 when it would be below `min` px (so it is not drawn). */
export const px = (c: Ctx, m: number, min = 0.8) => { const v = c.u * m; return v < min ? 0 : v; };
const f = (n: number) => +n.toFixed(2);

/** Smooth closed blob through `n` points at radius r·(1±wobble). */
export function blob(rx: number, ry: number, wobble: number, rand: () => number, n = 14, cx = 0, cy = 0): string {
  const p = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, k = 1 + (rand() - 0.5) * 2 * wobble; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k] as const; });
  const m = (a: readonly [number, number], b: readonly [number, number]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let d = `M${f(m(p[n - 1], p[0])[0])},${f(m(p[n - 1], p[0])[1])}`;
  for (let i = 0; i < n; i++) { const q = p[i], e = m(p[i], p[(i + 1) % n]); d += ` Q${f(q[0])},${f(q[1])} ${f(e[0])},${f(e[1])}`; }
  return d + 'Z';
}
/** Points inside an ellipse (rx, ry) that stay `gap` px from each other and from the `avoid` circles. */
export function scatter(rand: () => number, n: number, rx: number, ry: number, gap: number, avoid: { x: number; y: number; r: number }[] = [], cx = 0, cy = 0) {
  const pts: { x: number; y: number }[] = [];
  for (let tries = 0; pts.length < n && tries < n * 40; tries++) {
    const a = rand() * Math.PI * 2, k = Math.sqrt(rand()) * 0.94, x = cx + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k;
    if (pts.every((q) => Math.hypot(q.x - x, q.y - y) >= gap) && avoid.every((o) => Math.hypot(o.x - x, o.y - y) >= o.r + gap * 0.5)) pts.push({ x, y });
  }
  return pts;
}

/** Nucleus: double envelope with pores, peripheral heterochromatin, nucleolus. Radii in px. */
export function Nucleus({ x = 0, y = 0, rx, ry = rx, seed, nucleolus = true, lobes = 0, rot = 0 }: { x?: number; y?: number; rx: number; ry?: number; seed: string; nucleolus?: boolean; lobes?: number; rot?: number }) {
  const r = rng(seed), big = Math.min(rx, ry) > 14;
  const chrom = Array.from({ length: Math.min(80, Math.round(rx * ry / 6)) }, () => { const a = r() * 6.283, k = 0.55 + r() * 0.4; return { x: Math.cos(a) * rx * k, y: Math.sin(a) * ry * k, s: 0.6 + r() * 1.6 }; });
  const pores = big ? Array.from({ length: Math.round(Math.PI * (rx + ry) / 7) }, (_, i) => { const a = (i / Math.round(Math.PI * (rx + ry) / 7)) * 6.283; return { x: Math.cos(a) * rx, y: Math.sin(a) * ry }; }) : [];
  const lobePts = lobes > 1 ? Array.from({ length: lobes }, (_, i) => ({ x: (i - (lobes - 1) / 2) * rx * 1.25, y: Math.sin(i * 1.7) * ry * 0.35 })) : null;
  return (
    <g transform={`translate(${f(x)},${f(y)}) rotate(${rot})`}>
      {lobePts ? <>
        {lobePts.slice(1).map((p, i) => <line key={i} x1={lobePts[i].x} y1={lobePts[i].y} x2={p.x} y2={p.y} stroke={C.nucLine} strokeWidth={Math.max(0.8, rx * 0.12)} opacity={0.7} />)}
        {lobePts.map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx={rx * 0.62} ry={ry * 0.85} fill={C.nuc} stroke={C.nucLine} strokeWidth={1} />)}
      </> : <>
        <ellipse rx={rx} ry={ry} fill={C.nuc} stroke={C.nucLine} strokeWidth={1.2} />
        {big && <ellipse rx={rx * 0.93} ry={ry * 0.93} fill="none" stroke={C.nucLine} strokeWidth={0.6} opacity={0.7} />}
        {chrom.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={c.s} fill={C.chrom} />)}
        {pores.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={0.9} fill={C.white} opacity={0.8} />)}
        {nucleolus && rx > 4 && <circle cx={rx * 0.12} cy={-ry * 0.1} r={Math.min(rx, ry) * 0.22} fill={C.nucleolus} stroke={C.nucLine} strokeWidth={0.6} />}
      </>}
    </g>
  );
}

/** Mitochondrion of length `len` px: outer membrane and a folded inner membrane (cristae). */
export function Mito({ x, y, len, wid, rot = 0 }: { x: number; y: number; len: number; wid: number; rot?: number }) {
  const n = Math.max(2, Math.floor(len / Math.max(2.2, wid * 0.42)));
  return (
    <g transform={`translate(${f(x)},${f(y)}) rotate(${f(rot)})`}>
      <rect x={-len / 2} y={-wid / 2} width={len} height={wid} rx={wid / 2} fill={C.mito} stroke={C.mitoLine} strokeWidth={Math.min(1.2, 0.5 + wid / 30)} />
      {wid > 6 && Array.from({ length: n }, (_, i) => { const cx = -len / 2 + wid * 0.55 + ((len - wid * 1.1) * (i + 0.5)) / n, s = i % 2 ? 1 : -1; return <path key={i} d={`M${f(cx)},${f(s * wid * 0.45)} q${f(wid * 0.12)},${f(-s * wid * 0.5)} 0,${f(-s * wid * 0.62)}`} stroke={C.cristae} strokeWidth={0.8} fill="none" />; })}
    </g>
  );
}
/** Golgi: a stack of curved cisternae with budding vesicles. */
export function Golgi({ x, y, s, rot = 0 }: { x: number; y: number; s: number; rot?: number }) {
  return (
    <g transform={`translate(${f(x)},${f(y)}) rotate(${rot})`} fill="none" stroke={C.golgi} strokeLinecap="round">
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${f(-s * (0.5 - i * 0.04))},${f((i - 1.5) * s * 0.2)} q${f(s * 0.5)},${f(-s * 0.16)} ${f(s * (1 - i * 0.08))},0`} strokeWidth={Math.max(0.9, s * 0.07)} />)}
      {s > 8 && [[-0.55, -0.4], [0.6, 0.45], [0.7, -0.35]].map(([a, b], i) => <circle key={i} cx={a * s} cy={b * s} r={Math.max(0.8, s * 0.07)} fill="rgba(255,169,77,0.4)" strokeWidth={0.6} />)}
    </g>
  );
}
/** Rough ER: flattened sheets dotted with ribosomes drawn at the quoted 25 nm (only when that is ≥ 1.2 px). */
export function RoughER({ c, x, y, rx, ry, seed, sheets = 4 }: { c: Ctx; x: number; y: number; rx: number; ry: number; seed: string; sheets?: number }) {
  const r = rng(seed), rib = px(c, 25e-9, 1.2), paths: ReactNode[] = [];
  for (let i = 0; i < sheets; i++) {
    const a = r() * 6.283, k = 0.3 + r() * 0.6, ox = x + Math.cos(a) * rx * k, oy = y + Math.sin(a) * ry * k, len = (0.25 + r() * 0.3) * Math.min(rx, ry) * 2, ang = r() * 3.14;
    const dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2, bend = (r() - 0.5) * len * 0.5;
    paths.push(<path key={i} d={`M${f(ox - dx)},${f(oy - dy)} Q${f(ox + bend)},${f(oy - bend)} ${f(ox + dx)},${f(oy + dy)}`} stroke={C.er} strokeWidth={Math.max(0.8, Math.min(rx, ry) * 0.03)} fill="none" opacity={0.85} />);
    if (rib) for (let j = 0; j < 14; j++) { const t = j / 13; const ax = (1 - t) * (1 - t) * (ox - dx) + 2 * (1 - t) * t * (ox + bend) + t * t * (ox + dx), ay = (1 - t) * (1 - t) * (oy - dy) + 2 * (1 - t) * t * (oy - bend) + t * t * (oy + dy); paths.push(<circle key={`${i}-${j}`} cx={f(ax)} cy={f(ay - rib * 0.9)} r={Math.max(0.5, rib / 2)} fill={C.ribo} />); }
  }
  return <>{paths}</>;
}
/** Microtubules (25 nm) radiating from a centrosome; drawn only when 25 nm ≥ 0.8 px or the cell is large. */
export function Microtubules({ c, x, y, rx, ry, n = 10, seed }: { c: Ctx; x: number; y: number; rx: number; ry: number; n?: number; seed: string }) {
  const r = rng(seed), wd = Math.max(0.5, px(c, 25e-9, 0));
  if (Math.min(rx, ry) < 40) return null;
  return <g stroke={C.mt} strokeWidth={Math.min(wd, 2)} opacity={0.5}>{Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283 + r() * 0.3; return <line key={i} x1={x} y1={y} x2={x + Math.cos(a) * rx * 0.92} y2={y + Math.sin(a) * ry * 0.92} />; })}<circle cx={x} cy={y} r={Math.max(1.5, Math.min(rx, ry) * 0.02)} fill={C.mt} stroke="none" /></g>;
}

/** The common eukaryotic interior: nucleus, mitochondria at 1.5 µm × 0.5 µm, ER, Golgi, lysosomes, microtubules. Returns pieces. */
export function Interior({ c, rx, ry, seed, nucM = 5e-6, nucAt = [0, 0], mito = 0.06, er = true, golgi = true, lyso = 4, lobes = 0, noNucleus = false, nucleolus = true }: { c: Ctx; rx: number; ry: number; seed: string; nucM?: number; nucAt?: [number, number]; mito?: number; er?: boolean; golgi?: boolean; lyso?: number; lobes?: number; noNucleus?: boolean; nucleolus?: boolean }) {
  const r = rng(seed), nr = noNucleus ? 0 : Math.min(c.u * nucM / 2, Math.min(rx, ry) * 0.62), nx = nucAt[0] * rx, ny = nucAt[1] * ry;
  const avoid = noNucleus ? [] : [{ x: nx, y: ny, r: Math.max(nr * Math.max(1, rx / ry), nr) }];
  const L = c.u * 1.5e-6, W = L / 3, area = Math.PI * rx * ry;
  const nM = L < 2.5 ? 0 : Math.min(40, Math.max(2, Math.round((mito * area) / (L * W))));
  const mp = scatter(r, nM, rx * 0.95, ry * 0.95, Math.max(W, 2), avoid);
  const lp = L < 2.5 ? [] : scatter(r, lyso, rx * 0.9, ry * 0.9, 3, [...avoid, ...mp.map((p) => ({ ...p, r: L / 2 }))]);
  return (
    <>
      {nr > 1.5 && <Microtubules c={c} x={nx + nr * 1.1} y={ny - nr * 0.4} rx={rx} ry={ry} seed={seed + 'mt'} />}
      {er && nr > 4 && <RoughER c={c} x={nx} y={ny} rx={nr * 1.9} ry={nr * 1.7} seed={seed + 'er'} sheets={5} />}
      {golgi && nr > 5 && <Golgi x={nx + nr * 1.35} y={ny + nr * 0.5} s={nr * 0.6} rot={20} />}
      {mp.map((p, i) => <Mito key={i} x={p.x} y={p.y} len={L} wid={W} rot={r() * 180} />)}
      {lp.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={Math.max(1, c.u * (0.2e-6 + r() * 0.3e-6) / 2)} fill="rgba(126,232,168,0.4)" stroke={C.lyso} strokeWidth={0.7} />)}
      {nr > 1.5 && <Nucleus x={nx} y={ny} rx={nr * (rx > ry ? 1.15 : 1)} ry={nr * (ry > rx ? 1.15 : 1)} seed={seed + 'n'} lobes={lobes} nucleolus={nucleolus} />}
    </>
  );
}
/** A plain cell body: outline with a translucent cytoplasm. */
export const Body = ({ rx, ry, d, line = C.cytoLine, fill = C.cyto }: { rx: number; ry: number; d?: string; line?: string; fill?: string }) =>
  d ? <path d={d} fill={fill} stroke={line} strokeWidth={1.3} /> : <ellipse rx={rx} ry={ry} fill={fill} stroke={line} strokeWidth={1.3} />;
