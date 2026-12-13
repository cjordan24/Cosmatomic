/**
 * Cell drawings for the life zoom (Phase 29). Outer sizes are the quoted facts; inside, parts are drawn at quoted sizes where
 * one exists (glyphKit.tsx) and otherwise as the textbook form the sources describe — each entry's `note` says which.
 */
import type { ReactNode } from 'react';
import { LIFE_FACTS } from './lifeZoom';
import { Body, C, Golgi, Interior, Mito, Nucleus, RoughER, blob, rng, scatter, type Ctx, type Glyph } from './glyphKit';

const fm = (id: string) => LIFE_FACTS[id].m ?? 0;
const hexPath = (rx: number, ry: number, r: () => number) => `M${[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * 6.283 + 0.52, k = 1 + (r() - 0.5) * 0.12; return `${(Math.cos(a) * rx * 1.1 * k).toFixed(1)},${(Math.sin(a) * ry * 1.1 * k).toFixed(1)}`; }).join(' L')}Z`;

/** Generic eukaryotic cell, with options for the interior. */
export const cell = (o: Partial<Parameters<typeof Interior>[0]> = {}, shape: 'blob' | 'round' | 'hex' = 'blob', extra?: (c: Ctx, rx: number, ry: number) => ReactNode): Glyph => (c) => {
  const rx = c.w / 2, ry = c.h / 2, r = rng(c.id);
  const d = shape === 'round' ? undefined : shape === 'hex' ? hexPath(rx, ry, r) : blob(rx, ry, 0.04, r);
  return <g><Body rx={rx} ry={ry} d={d} />{extra?.(c, rx, ry)}<Interior c={c} rx={rx} ry={ry} seed={c.id} {...o} /></g>;
};

const hepatocyte: Glyph = cell({ mito: 0.14, lyso: 6 }, 'hex', (c, rx, ry) => {
  const r = rng(c.id + 'g'), n = Math.min(40, Math.round(rx / 2));
  return <>
    {scatter(r, 5, rx * 0.85, ry * 0.85, rx * 0.3).map((p, i) => <g key={i}>{Array.from({ length: 7 }, (_, k) => <circle key={k} cx={p.x + Math.cos(k) * 2.2} cy={p.y + Math.sin(k) * 2.2} r={0.9} fill={C.glyc} />)}</g>)}
    {scatter(r, 2, rx * 0.8, ry * 0.8, rx * 0.4).map((p, i) => <circle key={`f${i}`} cx={p.x} cy={p.y} r={Math.max(2, rx * 0.07)} fill={C.fat} stroke="rgba(255,236,150,0.7)" strokeWidth={0.6} />)}
    {/* bile canaliculus: a groove between neighbouring hepatocytes lined with microvilli */}
    <path d={`M${rx * 0.95},${-ry * 0.45} L${rx * 0.7},${-ry * 0.1} L${rx * 0.95},${ry * 0.3}`} stroke="rgba(160,230,160,0.8)" strokeWidth={Math.max(1.2, rx * 0.05)} fill="none" />
    {n > 6 && Array.from({ length: 8 }, (_, i) => <line key={i} x1={rx * (0.78 + i * 0.02)} y1={-ry * 0.45 + i * ry * 0.1} x2={rx * 0.7} y2={-ry * 0.45 + i * ry * 0.1} stroke="rgba(160,230,160,0.7)" strokeWidth={0.6} />)}
  </>;
});

/** Cell nucleus alone (the mouse "hepatocyte" value is the nucleus). */
const nucleusOnly: Glyph = (c) => <Nucleus rx={c.w / 2} ry={c.h / 2} seed={c.id} />;

/** Red blood cell: mammal = biconcave, no nucleus; bird, fish, frog = flat oval with a nucleus. */
const rbc = (nucleated: boolean, nucleusM?: () => number): Glyph => (c) => {
  const rx = c.w / 2, ry = c.h / 2, gid = `g${c.id.replace(/\W/g, '')}`;
  if (!nucleated) return (
    <g><defs><radialGradient id={gid}><stop offset="0" stopColor="#a8222f" stopOpacity="0.55" /><stop offset="0.45" stopColor="#c93a4a" stopOpacity="0.8" /><stop offset="1" stopColor="#e0606e" stopOpacity="0.95" /></radialGradient></defs>
      <ellipse rx={rx} ry={ry} fill={`url(#${gid})`} stroke="#ff7a90" strokeWidth={1.3} /><ellipse rx={rx * 0.38} ry={ry * 0.38} fill="none" stroke="rgba(255,200,205,0.45)" strokeWidth={Math.max(0.8, rx * 0.03)} /></g>);
  const nd = nucleusM ? c.u * nucleusM() : Math.min(rx, ry) * 1.0, nrx = Math.min(nd / 2, rx * 0.6), nry = Math.min(nd / 2, ry * 0.7);
  return <g><ellipse rx={rx} ry={ry} fill="rgba(217,69,90,0.40)" stroke="#ff7a90" strokeWidth={1.3} /><Nucleus rx={nrx} ry={nry} seed={c.id} nucleolus={false} /></g>;
};
const xenopusRbcNucleus = () => 2 * Math.sqrt(LIFE_FACTS['xenopus-rbc-nucleus-area-adult'].value! / Math.PI) * 1e-6;   // equivalent-circle diameter of the quoted nuclear area (22.1 µm²)

const neutrophil: Glyph = (c) => { const rx = c.w / 2, r = rng(c.id); return <g><Body rx={rx} ry={rx} fill="rgba(235,246,255,0.10)" line={C.white} /><Nucleus rx={rx * 0.3} ry={rx * 0.3} seed={c.id} lobes={4} nucleolus={false} />{scatter(r, 26, rx * 0.9, rx * 0.9, Math.max(1.2, rx * 0.06)).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={Math.max(0.6, rx * 0.025)} fill="rgba(210,190,255,0.55)" />)}</g>; };
const lymphocyte: Glyph = (c) => { const rx = c.w / 2; return <g><Body rx={rx} ry={rx} fill="rgba(235,246,255,0.10)" line={C.white} /><Nucleus rx={rx * 0.82} ry={rx * 0.8} seed={c.id} /><Mito x={-rx * 0.8} y={rx * 0.05} len={Math.max(2, c.u * 1.5e-6)} wid={Math.max(1, c.u * 0.5e-6)} rot={70} /></g>; };
const monocyte: Glyph = (c) => {
  const rx = c.w / 2, r = rng(c.id);
  return <g><Body rx={rx} ry={rx} fill="rgba(235,246,255,0.10)" line={C.white} />
    <path d={`M${-rx * 0.15},${-rx * 0.6} A${rx * 0.62},${rx * 0.62} 0 1 0 ${-rx * 0.15},${rx * 0.6}`} fill="none" stroke={C.nuc} strokeWidth={rx * 0.42} strokeLinecap="round" />
    <path d={`M${-rx * 0.15},${-rx * 0.6} A${rx * 0.62},${rx * 0.62} 0 1 0 ${-rx * 0.15},${rx * 0.6}`} fill="none" stroke={C.nucLine} strokeWidth={rx * 0.44} strokeLinecap="round" strokeDasharray="0.1 3" opacity={0.5} />
    {scatter(r, 8, rx * 0.85, rx * 0.85, rx * 0.2, [{ x: rx * 0.1, y: 0, r: rx * 0.55 }]).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={Math.max(0.8, rx * 0.05)} fill="none" stroke="rgba(210,230,255,0.6)" strokeWidth={0.6} />)}</g>;
};
/** Granulocyte-type haemocyte (octopus) and fly plasmatocyte: round, nucleus, granules or vacuoles, short filopodia. */
const haemocyte = (granules = true, filopodia = 0): Glyph => (c) => {
  const rx = c.w / 2, r = rng(c.id);
  return <g>{Array.from({ length: filopodia }, (_, i) => { const a = (i / filopodia) * 6.283 + r(); return <line key={i} x1={Math.cos(a) * rx} y1={Math.sin(a) * rx} x2={Math.cos(a) * rx * 1.35} y2={Math.sin(a) * rx * 1.35} stroke={C.cytoLine} strokeWidth={1} />; })}
    <Body rx={rx} ry={rx} d={blob(rx, rx, 0.05, r)} />
    {scatter(r, granules ? 24 : 8, rx * 0.88, rx * 0.88, Math.max(1.4, rx * 0.1), [{ x: -rx * 0.1, y: 0, r: rx * 0.45 }]).map((p, i) => granules ? <circle key={i} cx={p.x} cy={p.y} r={Math.max(0.7, rx * 0.04)} fill="rgba(255,190,120,0.6)" /> : <circle key={i} cx={p.x} cy={p.y} r={Math.max(1, rx * 0.07)} fill="none" stroke="rgba(210,230,255,0.6)" strokeWidth={0.7} />)}
    <Nucleus x={-rx * 0.1} rx={rx * 0.45} ry={rx * 0.42} seed={c.id} /></g>;
};
const lamellocyte: Glyph = (c) => { const rx = c.w / 2, r = rng(c.id); return <g><path d={blob(rx, rx, 0.16, r, 22)} fill="rgba(125,249,255,0.07)" stroke={C.cytoLine} strokeWidth={1.2} strokeDasharray="1 0" /><path d={blob(rx * 0.7, rx * 0.7, 0.1, r, 16)} fill="none" stroke="rgba(125,249,255,0.3)" strokeWidth={0.8} /><Nucleus rx={rx * 0.28} ry={rx * 0.25} seed={c.id} /></g>; };
/** Coelomocyte (worm): a large scavenger cell crowded with vacuoles. */
const coelomocyte: Glyph = (c) => { const rx = c.w / 2, r = rng(c.id); const vs = scatter(r, 18, rx * 0.85, rx * 0.85, rx * 0.16, [{ x: rx * 0.1, y: 0, r: rx * 0.3 }]); return <g><Body rx={rx} ry={rx} d={blob(rx, rx, 0.07, r)} />{vs.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={rx * (0.08 + r() * 0.1)} fill="rgba(125,249,255,0.10)" stroke="rgba(180,240,255,0.55)" strokeWidth={0.7} />)}<Nucleus x={rx * 0.1} rx={rx * 0.3} ry={rx * 0.27} seed={c.id} /></g>; };
const spermatogonium: Glyph = (c) => { const rx = c.w / 2, r = rng(c.id); return <g><Body rx={rx} ry={c.h / 2} d={blob(rx, c.h / 2, 0.05, r)} /><Nucleus rx={rx * 0.68} ry={c.h * 0.34} seed={c.id} /><Golgi x={rx * 0.62} y={-c.h * 0.15} s={rx * 0.22} />{Array.from({ length: 5 }, (_, i) => <Mito key={i} x={-rx * 0.8 + i * rx * 0.35} y={c.h * (i % 2 ? 0.38 : -0.4)} len={Math.max(2, c.u * 1.5e-6)} wid={Math.max(1, c.u * 0.5e-6)} rot={i * 40} />)}</g>; };

/** Neuron cell body (soma): large pale nucleus with a prominent nucleolus, Nissl bodies (rough ER), Golgi, mitochondria, and the stumps of dendrites and the axon (schematic, beyond the quoted soma). */
const soma = (stumps = 4): Glyph => (c) => {
  const rx = c.w / 2, ry = c.h / 2, r = rng(c.id), nr = Math.min(rx, ry) * 0.56;
  return <g stroke={C.cytoLine} fill="none" strokeLinecap="round">
    {Array.from({ length: stumps }, (_, i) => { const a = 0.4 + (i / stumps) * 5.2, x0 = Math.cos(a) * rx * 0.95, y0 = Math.sin(a) * ry * 0.95; return <path key={i} d={`M${x0},${y0} q${Math.cos(a + 0.4) * rx * 0.3},${Math.sin(a + 0.4) * ry * 0.3} ${Math.cos(a) * rx * 0.55},${Math.sin(a) * ry * 0.55}`} strokeWidth={Math.max(1.4, rx * 0.12)} opacity={0.55} />; })}
    <path d={`M${-rx * 0.9},${ry * 0.4} L${-rx * 1.4},${ry * 0.7}`} strokeWidth={Math.max(1.2, rx * 0.08)} opacity={0.7} />
    <Body rx={rx} ry={ry} d={blob(rx, ry, 0.06, r)} />
    <RoughER c={c} x={0} y={0} rx={rx * 0.8} ry={ry * 0.8} seed={c.id + 'n'} sheets={6} />
    <Interior c={c} rx={rx} ry={ry} seed={c.id} nucM={nr * 2 / c.u} mito={0.05} er={false} golgi lyso={2} />
  </g>;
};

/** Long cell as a bar: soma bulb at one end, axon, (myelin), branching terminal. */
const axonBar = (myelin: boolean): Glyph => (c) => {
  const w = c.w, t = Math.max(c.h, 1.6), s = Math.min(w * 0.04, t * 2.4), r = rng(c.id);
  const n = myelin ? 14 : 0;
  return <g fill="none" strokeLinecap="round">
    <line x1={-w / 2 + s * 1.6} y1={0} x2={w / 2 - t * 3} y2={0} stroke={C.cytoLine} strokeWidth={Math.max(1, t * 0.14)} />
    {Array.from({ length: n }, (_, i) => { const x0 = -w / 2 + s * 2.4 + ((w - s * 5.5) * i) / n; return <rect key={i} x={x0} y={-t * 0.3} width={((w - s * 5.5) / n) * 0.92} height={t * 0.6} rx={t * 0.2} fill="rgba(255,255,255,0.18)" stroke="rgba(255,255,255,0.5)" strokeWidth={0.7} />; })}
    <ellipse cx={-w / 2 + s} cy={0} rx={s} ry={Math.min(t * 0.55, s)} fill={C.cyto} stroke={C.cytoLine} strokeWidth={1.2} />
    <ellipse cx={-w / 2 + s} cy={0} rx={s * 0.55} ry={Math.min(t * 0.55, s) * 0.55} fill={C.nuc} stroke={C.nucLine} strokeWidth={0.8} />
    {[-1, 0, 1].map((k) => <path key={k} d={`M${w / 2 - t * 3},0 q${t * 1.2},${k * t * 0.8} ${t * 3},${k * t * 1.4 + (r() - 0.5) * t * 0.3}`} stroke={C.cytoLine} strokeWidth={Math.max(0.9, t * 0.08)} />)}
  </g>;
};

/** Striated muscle cell: longitudinal (bar) or cross-section (round). Sarcomere length, if quoted, sets the banding. */
const striated = (sarcM: number, o: { cardiac?: boolean; mitoFrac?: number; nuclei?: number } = {}): Glyph => (c) => {
  const { cardiac = false, mitoFrac = 0.1, nuclei = 1 } = o, r = rng(c.id), rx = c.w / 2, ry = c.h / 2;
  if (c.w / c.h < 1.8) {   // cross-section: myofibril dots in a lattice, mitochondria between, nucleus
    const k = Math.max(3, Math.round(rx / 2.2)), pts = scatter(r, k * 3, rx * 0.9, ry * 0.9, Math.max(2.2, rx * 0.16), []);
    return <g><Body rx={rx} ry={ry} fill="rgba(255,176,194,0.10)" line="#ff9fb0" />{pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={Math.max(0.9, rx * 0.075)} fill="rgba(255,176,194,0.35)" stroke="#ff9fb0" strokeWidth={0.6} />)}<Nucleus x={rx * 0.1} rx={rx * 0.28} ry={ry * 0.26} seed={c.id} nucleolus={false} /></g>;
  }
  const S = c.u * sarcM, lanes = Math.max(2, Math.min(8, Math.round(c.h / Math.max(6, c.u * 1.2e-6)))), laneH = c.h / lanes, nS = Math.min(400, Math.floor(c.w / Math.max(S, 2.5)));
  const L = c.u * 1.5e-6, mW = L / 3;
  const nuc: ReactNode[] = Array.from({ length: nuclei }, (_, i) => { const x = cardiac ? 0 : (-0.3 + i * 0.6 / Math.max(1, nuclei - 1)) * c.w; return <Nucleus key={i} x={x} y={cardiac ? 0 : -ry * 0.55} rx={Math.min(c.w * 0.06, c.h * 0.9)} ry={Math.max(c.h * (cardiac ? 0.22 : 0.18), 2)} seed={c.id + i} nucleolus={false} />; });
  return (
    <g>
      <path d={cardiac ? `M${-rx},${-ry * 0.7} L${-rx * 0.97},${-ry} L${rx * 0.97},${-ry} L${rx},${-ry * 0.7} L${rx},${ry * 0.7} L${rx * 0.97},${ry} L${-rx * 0.97},${ry} L${-rx},${ry * 0.7}Z` : `M${-rx},${-ry} H${rx} V${ry} H${-rx}Z`} fill="rgba(255,176,194,0.10)" stroke="#ff9fb0" strokeWidth={1.3} />
      {S >= 2.5 && Array.from({ length: lanes }, (_, l) => {
        const y0 = -ry + l * laneH + laneH * 0.14, hh = laneH * 0.72;
        return <g key={l}><rect x={-rx + 1} y={y0} width={c.w - 2} height={hh} fill="rgba(255,150,170,0.12)" />
          {Array.from({ length: nS }, (_, i) => { const x = -rx + (i + 0.5) * (c.w / nS); const sw = c.w / nS; return <g key={i}><rect x={x - sw * 0.3} y={y0} width={sw * 0.6} height={hh} fill="rgba(255,120,150,0.30)" />{sw > 12 && <line x1={x} y1={y0} x2={x} y2={y0 + hh} stroke="rgba(255,255,255,0.35)" strokeWidth={0.6} />}<line x1={x - sw / 2} y1={y0} x2={x - sw / 2} y2={y0 + hh} stroke="rgba(255,255,255,0.7)" strokeWidth={0.9} /></g>; })}
        </g>;
      })}
      {Array.from({ length: Math.min(30, Math.round(mitoFrac * c.w * c.h / (L * mW + 1))) }, (_, i) => L > 2 ? <Mito key={i} x={(r() - 0.5) * c.w * 0.9} y={((i % lanes) + 0.5) * laneH - ry + (laneH * 0.45) * (i % 2 ? 1 : -1)} len={L} wid={mW} rot={0} /> : null)}
      {nuc}
      {cardiac && <><path d={`M${rx},${-ry} l-${Math.max(2, c.h * 0.08)},${ry * 0.3} l${Math.max(2, c.h * 0.08)},${ry * 0.3} l-${Math.max(2, c.h * 0.08)},${ry * 0.4} l${Math.max(2, c.h * 0.08)},${ry * 0.5}`} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={1.4} /></>}
    </g>
  );
};

/** Sperm: head with acrosome and nucleus, midpiece with a helix of mitochondria, a long tail with the 9+2 axoneme. */
const sperm = (headFrac: number, midFrac: number): Glyph => (c) => {
  const w = c.w, t = Math.max(c.h, 2), x0 = -w / 2, hl = w * headFrac, ml = w * midFrac, thick = Math.max(t * 0.8, 1.6);
  return <g fill="none" strokeLinecap="round">
    <path d={`M${x0 + hl + ml},0 L${w / 2},0`} stroke="rgba(255,255,255,0.8)" strokeWidth={Math.max(1, thick * 0.3)} />
    <rect x={x0 + hl} y={-thick * 0.45} width={ml} height={thick * 0.9} rx={thick * 0.3} fill="rgba(255,122,144,0.35)" stroke={C.mitoLine} strokeWidth={0.8} />
    {Array.from({ length: Math.max(3, Math.min(14, Math.round(ml / (thick * 0.6)))) }, (_, i) => { const nm = Math.max(3, Math.min(14, Math.round(ml / (thick * 0.6)))); return <line key={i} x1={x0 + hl + (ml * (i + 0.5)) / nm} y1={-thick * 0.45} x2={x0 + hl + (ml * (i + 0.5)) / nm + thick * 0.2} y2={thick * 0.45} stroke={C.cristae} strokeWidth={0.8} />; })}
    <path d={`M${x0},0 q${hl * 0.1},${-thick * 1.3} ${hl},${-thick * 0.5} L${x0 + hl},${thick * 0.5} q${-hl * 0.9},${thick * 0.8} ${-hl},${-thick * 0.5}Z`} transform="translate(0,0)" fill="rgba(157,140,255,0.35)" stroke={C.nucLine} strokeWidth={1} />
    <path d={`M${x0 + 1},0 q${hl * 0.25},${-thick * 0.9} ${hl * 0.45},${-thick * 0.35}`} stroke="rgba(214,200,255,0.8)" strokeWidth={Math.max(1, thick * 0.35)} />
  </g>;
};

/** Osteocyte inside its lacuna, with canaliculi radiating through the bone. */
const osteocyte: Glyph = (c) => { const rx = c.w / 2, ry = c.h / 2; return <g><ellipse rx={rx} ry={ry} fill="rgba(232,226,208,0.12)" stroke="#e8e2d0" strokeWidth={1.3} />{Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283; return <path key={i} d={`M${Math.cos(a) * rx},${Math.sin(a) * ry} l${Math.cos(a + 0.2) * rx * 0.7},${Math.sin(a + 0.2) * ry * 0.7 * 1.6}`} stroke="rgba(232,226,208,0.55)" strokeWidth={Math.max(0.6, rx * 0.025)} fill="none" />; })}<ellipse rx={rx * 0.78} ry={ry * 0.78} fill="rgba(125,249,255,0.10)" stroke={C.cytoLine} strokeWidth={0.8} /><Nucleus rx={rx * 0.34} ry={ry * 0.5} seed={c.id} nucleolus={false} /></g>; };

/** Oocyte / egg: large cell with a germinal vesicle, yolk platelets, cortical granules; variants for the envelope and pigment. */
const oocyte = (o: { zona?: boolean; pigment?: boolean; nucleusM?: () => number; chorion?: boolean; follicle?: boolean; elongated?: boolean; appendages?: boolean } = {}): Glyph => (c) => {
  const rx = c.w / 2, ry = c.h / 2, r = rng(c.id), gid = `p${c.id.replace(/\W/g, '')}`;
  const nR = o.nucleusM ? Math.min(c.u * o.nucleusM() / 2, rx * 0.5) : Math.min(rx, ry) * 0.3;
  const ny = o.pigment ? -ry * 0.45 : -ry * 0.12, nx = o.elongated ? -rx * 0.55 : 0;
  return <g>
    {o.pigment && <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a2f1f" stopOpacity="0.9" /><stop offset="0.5" stopColor="#6b4a2c" stopOpacity="0.6" /><stop offset="0.52" stopColor="#e8dcb0" stopOpacity="0.45" /><stop offset="1" stopColor="#f2e8c0" stopOpacity="0.5" /></linearGradient></defs>}
    {o.follicle && <><ellipse rx={rx * 1.04} ry={ry * 1.04} fill="none" stroke="rgba(255,170,120,0.45)" strokeWidth={Math.max(2, rx * 0.012)} /><ellipse rx={rx * 1.0} ry={ry * 1.0} fill="none" stroke="rgba(255,225,160,0.7)" strokeWidth={Math.max(1, rx * 0.01)} /></>}
    {o.zona && <ellipse rx={rx * 1.0} ry={ry * 1.0} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={Math.max(3, rx * 0.12)} />}
    {o.chorion && <ellipse rx={rx} ry={ry} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={Math.max(2, Math.min(rx, ry) * 0.07)} />}
    <ellipse rx={rx * (o.zona ? 0.84 : o.chorion ? 0.93 : 0.97)} ry={ry * (o.zona ? 0.84 : o.chorion ? 0.9 : 0.97)} fill={o.pigment ? `url(#${gid})` : C.yolk} stroke={C.cytoLine} strokeWidth={1.2} />
    {o.appendages && <g stroke="rgba(255,255,255,0.65)" strokeWidth={Math.max(1, ry * 0.07)} fill="none"><path d={`M${-rx * 0.8},${-ry * 0.8} q${-rx * 0.2},${-ry * 0.8} ${-rx * 0.05},${-ry * 1.2}`} /><path d={`M${-rx * 0.8},${-ry * 0.55} q${-rx * 0.28},${-ry * 0.9} ${-rx * 0.15},${-ry * 1.3}`} /></g>}
    {scatter(r, Math.min(120, Math.round(rx * ry / 40)), rx * 0.85, ry * 0.85, Math.max(2.4, Math.min(rx, ry) * 0.05), [{ x: nx, y: ny, r: nR }]).map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx={Math.max(1, Math.min(rx, ry) * 0.025)} ry={Math.max(0.8, Math.min(rx, ry) * 0.02)} fill="rgba(255,213,120,0.55)" />)}
    {Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 6.283; return <circle key={i} cx={Math.cos(a) * rx * 0.9} cy={Math.sin(a) * ry * 0.9} r={Math.max(0.8, Math.min(rx, ry) * 0.012)} fill="rgba(180,230,255,0.6)" />; })}
    <Nucleus x={nx} y={ny} rx={nR} ry={nR} seed={c.id} />
  </g>;
};

/** Photoreceptor cell body (soma) with its nucleus; the inner and outer segments lie beyond the quoted soma (schematic stub). */
const photoreceptorSoma = (cone: boolean): Glyph => (c) => {
  const rx = c.w / 2, ry = c.h / 2;
  return <g>
    <g stroke="rgba(255,236,150,0.6)" fill="none"><path d={`M0,${-ry} V${-ry * 1.7}`} strokeWidth={Math.max(1.2, rx * 0.35)} />{Array.from({ length: 6 }, (_, i) => <line key={i} x1={-rx * (cone ? 0.45 : 0.3)} y1={-ry * (1.8 + i * 0.12)} x2={rx * (cone ? 0.45 : 0.3)} y2={-ry * (1.8 + i * 0.12)} strokeWidth={1} />)}</g>
    <Body rx={rx} ry={ry} fill="rgba(125,249,255,0.08)" /><Nucleus rx={rx * 0.82} ry={ry * 0.8} seed={c.id} nucleolus={false} />
    <path d={`M0,${ry} V${ry * 1.5}`} stroke={C.cytoLine} strokeWidth={Math.max(1, rx * 0.12)} /><circle cx={0} cy={ry * 1.6} r={rx * 0.3} fill="rgba(125,249,255,0.15)" stroke={C.cytoLine} />
  </g>;
};

export const CELL_GLYPHS: Record<string, { draw: Glyph; note: string }> = {
  'hepatocyte': { draw: hepatocyte, note: 'Drawn: nucleus (5 µm, quoted for the cell example), mitochondria (1.5 µm long, middle of the quoted 1–2 µm), rough ER with 25 nm ribosomes when zoomed in, Golgi, lysosomes, glycogen granules, lipid droplets, a bile canaliculus. Counts, positions and the polyhedral outline are schematic.' },
  'mouse:hepatocyte': { draw: nucleusOnly, note: 'The quoted 9.8 µm is the hepatocyte nucleus: drawn with its double envelope, pores, chromatin and nucleolus (schematic).' },
  'mouse:red-blood-cell': { draw: rbc(false), note: 'Mammalian red cell: biconcave disc without a nucleus (quoted: “Erythrocytes in mammals … enucleated”); the central pallor is schematic.' },
  'chicken:red-blood-cell': { draw: rbc(true), note: 'Nucleated oval cell (BioNumbers: “Nucleated, elliptical erythrocyte”); the nucleus size is not quoted, drawn at about the cell’s short axis.' },
  'zebrafish:red-blood-cell': { draw: rbc(true), note: 'Nucleated cell (quoted: “zebrafish RBCs are nucleated”); nucleus size not quoted, schematic.' },
  'xenopus:red-blood-cell': { draw: rbc(true, xenopusRbcNucleus), note: 'Nucleated oval cell. Nucleus drawn at 5.3 µm, the diameter of a circle with the quoted nuclear area of 22.1 µm² (derived).' },
  'neutrophil': { draw: neutrophil, note: 'Multi-lobed nucleus and granules (schematic form); only the 8.4 µm diameter is quoted.' },
  'lymphocyte': { draw: lymphocyte, note: 'A round nucleus filling most of the cell, with a thin rim of cytoplasm (schematic form); only the 7.3 µm diameter is quoted.' },
  'monocyte': { draw: monocyte, note: 'Horseshoe-shaped nucleus and vacuolated cytoplasm (schematic form); only the 8.79 µm diameter is quoted.' },
  'octopus:haemocyte': { draw: haemocyte(true), note: 'Large granulocyte (quoted 11.6 µm): nucleus and granules, schematic.' },
  'drosophila:plasmatocyte': { draw: haemocyte(false, 7), note: 'Phagocytic blood cell: nucleus, vacuoles and filopodia, schematic.' },
  'drosophila:lamellocyte': { draw: lamellocyte, note: 'Large flat encapsulating cell with a ruffled edge (schematic form).' },
  'celegans:coelomocyte': { draw: coelomocyte, note: 'Scavenger cell crowded with endocytic vacuoles (schematic form); only the 10–15 µm diameter is quoted.' },
  'octopus:spermatogonium': { draw: spermatogonium, note: 'Oval cell with a large nucleus and thin cytoplasm (schematic form).' },
  'neuron': { draw: soma(4), note: 'Cell body: nucleus with nucleolus, Nissl bodies (rough ER), Golgi, mitochondria; stumps of dendrites and the axon are schematic and lie outside the quoted soma size.' },
  'human:neuron': { draw: axonBar(true), note: 'The longest human neuron (≈1 m, spine to big toe): a cell body at one end, a myelinated axon (internodes schematic) and a branching terminal. The soma is far too small to see at this scale.' },
  'drosophila:neuron': { draw: axonBar(false), note: 'Average total neurite length of a central-brain neuron (2.13 mm); drawn as a straight line with a soma bulb and branches (the real arbor branches throughout).' },
  'celegans:touch-receptor-neuron': { draw: axonBar(false), note: 'Touch-receptor neuron process, 400–500 µm: a soma bulb at one end and a long unbranched process (schematic).' },
  'cardiomyocyte': { draw: striated(fm('human-sarcomere-length'), { cardiac: true, mitoFrac: 0.25 }), note: 'Cardiac muscle cell: myofibrils with sarcomeres at the quoted 2.84 µm (human value, used as a typical), a central nucleus, mitochondria filling ~25 % (quoted for a human heart cell), an intercalated disc. Banding of other species is schematic.' },
  'drosophila:indirect-flight-muscle-fibre': { draw: striated(3.3e-6, { mitoFrac: 0.2, nuclei: 6 }), note: 'Flight-muscle fibre: sarcomeres 2.9–3.77 µm (quoted; middle drawn), many peripheral nuclei, large mitochondria (schematic count).' },
  'celegans:body-wall-muscle-cell': { draw: striated(1e-6, { nuclei: 1 }), note: 'Body-wall muscle cell: striated; the quoted sarcomere is about 1 µm wide (its length is not quoted); one nucleus (schematic).' },
  'sperm': { draw: sperm(0.11, 0.12), note: 'Quoted length only. Head with acrosome and nucleus, midpiece with mitochondria, tail with the axoneme; the head and midpiece fractions are schematic.' },
  'octopus:sperm': { draw: sperm(0.076, 0.1), note: 'Total length 215.3 µm and a head 16.3 µm long (both quoted): a long needle-like head, a mitochondrial midpiece (schematic) and a long tail.' },
  'octopus:sperm-head': { draw: sperm(0.9, 0.0), note: 'Head 16.3 µm long and 0.9 µm wide (quoted): a long rod; its internal pattern is schematic.' },
  'xenopus:spermatozoon': { draw: sperm(0.3, 0.1), note: 'Quoted flagellum length only; Xenopus sperm have a long needle-like head, drawn schematically.' },
  'osteocyte': { draw: osteocyte, note: 'The lacuna (18.9 × 9.2 µm, quoted) with its cell and the canaliculi that radiate through the bone (schematic).' },
  'oocyte': { draw: oocyte({}), note: 'Oocyte: germinal vesicle, yolk platelets and cortical granules (schematic positions).' },
  'mouse:oocyte': { draw: oocyte({ zona: true }), note: 'Mouse oocyte: germinal vesicle, a thick zona pellucida (thickness schematic), yolk-free cytoplasm with cortical granules.' },
  'xenopus:oocyte': { draw: oocyte({ pigment: true, nucleusM: () => Math.cbrt((6 * 40e-12) / Math.PI) }), note: 'Pigmented animal hemisphere above, pale vegetal hemisphere below. The germinal vesicle is drawn at the diameter of a sphere with the quoted nuclear volume of 40 nL (derived: 0.42 mm).' },
  'xenopus:egg': { draw: oocyte({ pigment: true }), note: 'Egg: dark animal hemisphere and pale vegetal hemisphere (schematic split), vitelline envelope.' },
  'zebrafish:oocyte': { draw: oocyte({ chorion: true }), note: 'Yolk-filled oocyte inside its envelope (schematic positions).' },
  'zebrafish:egg': { draw: oocyte({ chorion: true }), note: 'Egg inside its chorion, with yolk granules; the blastodisc is not drawn.' },
  'drosophila:egg': { draw: oocyte({ chorion: true, elongated: true, appendages: true }), note: 'Fruit-fly egg: chorion, two dorsal appendages near the anterior end, yolk; the oocyte nucleus near the anterior is schematic.' },
  'chicken:oocyte': { draw: oocyte({}), note: 'Oocyte: germinal vesicle, yolk and cortical granules; positions and counts are schematic.' },
  'chicken:preovulatory-follicle': { draw: oocyte({ follicle: true }), note: 'A yolk-filled follicle with its granulosa and theca layers (layer thicknesses schematic).' },
  'human:cone-photoreceptor': { draw: photoreceptorSoma(true), note: 'The quoted 16 µm is the width of the cell body (soma): drawn with its nucleus; the inner and outer segments and the synaptic ending are schematic stubs.' },
  'human:rod-photoreceptor': { draw: photoreceptorSoma(false), note: 'The quoted 12 µm is the width of the cell body (soma): drawn with its nucleus; the segments with membrane discs are schematic stubs.' },
};

