/**
 * Tissue and organ drawings for the life zoom (Phase 29). The outer size is the quoted fact; the inside is the textbook form
 * of that structure (layers, cells, tubules), drawn at quoted sizes where a fact exists (e.g. 46 gill lamellae per filament,
 * 1.7 µm rhabdomeres, sarcomeres of 2.84 µm) and otherwise schematic. Each entry's `note` lists which is which.
 */
import { LIFE_FACTS } from './lifeZoom';
import { C, Mito, Nucleus, blob, rng, scatter, type Glyph } from './glyphKit';

const fv = (id: string) => LIFE_FACTS[id].value ?? 0;
const O = C.organLine, T = C.tissueLine;

/** Layered slab across its thickness (top → bottom): fractions of the height, colours, optional cell dots. */
export const layers = (spec: { f: number; fill: string; dots?: number; r?: number }[], line = T): Glyph => (c) => {
  const rng_ = rng(c.id); let y = -c.h / 2;
  return <g><rect x={-c.w / 2} y={-c.h / 2} width={c.w} height={c.h} fill="none" stroke={line} strokeWidth={1.3} />
    {spec.map((s, i) => { const h = c.h * s.f, y0 = y; y += h;
      return <g key={i}><rect x={-c.w / 2} y={y0} width={c.w} height={h} fill={s.fill} stroke="rgba(255,255,255,0.18)" strokeWidth={0.6} />
        {s.dots ? scatter(rng_, Math.min(300, Math.round(s.dots * c.w / 40)), c.w / 2 * 0.97, h / 2 * 0.8, Math.max(2, (s.r ?? 0.5) * h * 0.5), [], 0, y0 + h / 2).map((p, k) => <ellipse key={k} cx={p.x} cy={p.y} rx={Math.max(1, (s.r ?? 0.5) * h * 0.28)} ry={Math.max(0.8, (s.r ?? 0.5) * h * 0.22)} fill="rgba(157,140,255,0.5)" stroke="rgba(157,140,255,0.8)" strokeWidth={0.4} />) : null}</g>; })}
  </g>;
};

/** Sarcomere (tissue): Z discs, thin actin filaments, thick myosin filaments, M line. Length is the quoted fact. */
const sarcomere: Glyph = (c) => {
  const w = c.w, h = Math.max(c.h, w * 0.5), rows = Math.max(3, Math.min(9, Math.round(h / 6))), gap = h / (rows + 1);
  return <g strokeLinecap="round">
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="rgba(255,150,170,0.08)" stroke={T} strokeWidth={1.2} />
    <rect x={-w * 0.3} y={-h / 2} width={w * 0.6} height={h} fill="rgba(255,120,150,0.18)" />
    {[-w / 2, w / 2].map((x, i) => <line key={i} x1={x} y1={-h / 2} x2={x} y2={h / 2} stroke="rgba(255,255,255,0.85)" strokeWidth={Math.max(1.5, w * 0.012)} />)}
    {Array.from({ length: rows }, (_, i) => { const y = -h / 2 + gap * (i + 1); return <g key={i}><line x1={i % 2 ? -w / 2 : -w / 2} y1={y + gap * 0.25} x2={i % 2 ? w * 0.18 : w * 0.18} y2={y + gap * 0.25} stroke={C.actin} strokeWidth={Math.max(0.8, c.u * 7e-9)} opacity={0.9} /><line x1={w / 2} y1={y - gap * 0.25} x2={-w * 0.18} y2={y - gap * 0.25} stroke={C.actin} strokeWidth={Math.max(0.8, c.u * 7e-9)} opacity={0.9} /><line x1={-w * 0.26} y1={y} x2={w * 0.26} y2={y} stroke="rgba(255,235,160,0.85)" strokeWidth={Math.max(1.4, gap * 0.28)} /></g>; })}
    <line x1={0} y1={-h / 2} x2={0} y2={h / 2} stroke="rgba(255,255,255,0.5)" strokeWidth={0.8} strokeDasharray="2 2" />
  </g>;
};
/** Myofibril cross-section (fly flight muscle): hexagonal lattice of thick filaments with thin filaments between. */
const myofibrilSection: Glyph = (c) => {
  const rx = c.w / 2, ry = c.h / 2, step = Math.max(3.2, rx * 0.13), pts: [number, number, boolean][] = [];
  for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) { const x = (i + (j % 2) * 0.5) * step, y = j * step * 0.866; if ((x / rx) ** 2 + (y / ry) ** 2 < 0.8) pts.push([x, y, true]); }
  return <g><ellipse rx={rx} ry={ry} fill="rgba(255,150,170,0.10)" stroke="#ff9fb0" strokeWidth={1.3} />{pts.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={step * 0.22} fill="rgba(255,235,160,0.85)" />{[0, 2, 4].map((k) => <circle key={k} cx={x + Math.cos(k * 1.047 + 0.5) * step * 0.5} cy={y + Math.sin(k * 1.047 + 0.5) * step * 0.5} r={Math.max(0.6, step * 0.07)} fill={C.actin} />)}</g>)}</g>;
};
/** Microvillus: finger of membrane around a bundle of actin filaments (5–9 nm each), rooted in the terminal web. */
const microvillus: Glyph = (c) => {
  const w = c.w, h = Math.max(c.h, w * 0.18), n = Math.max(3, Math.min(9, Math.round(h / 4)));
  return <g><path d={`M${-w / 2},${-h / 2} H${w / 2 - h / 2} a${h / 2},${h / 2} 0 0 1 0,${h} H${-w / 2}`} fill="rgba(125,249,255,0.12)" stroke={C.cytoLine} strokeWidth={1.2} />
    {Array.from({ length: n }, (_, i) => <line key={i} x1={-w / 2 - w * 0.12} y1={-h * 0.32 + (i * h * 0.64) / (n - 1)} x2={w / 2 - h * 0.6} y2={-h * 0.32 + (i * h * 0.64) / (n - 1)} stroke={C.actin} strokeWidth={Math.max(0.7, c.u * 7e-9)} />)}
    <rect x={-w / 2 - w * 0.16} y={-h * 0.9} width={w * 0.16} height={h * 1.8} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.35)" strokeWidth={0.7} /></g>;
};
/** Ommatidium, seen from above: a hexagonal facet lens (quoted 16–17 µm) over the R1–R6 rhabdomeres (quoted 1.7 µm each) and R7. */
const ommatidium: Glyph = (c) => {
  const R = c.w / 2, rh = Math.max(1.2, c.u * 1.7e-6 / 2), pts = [[-0.42, -0.1], [-0.24, -0.38], [0.2, -0.4], [0.4, -0.1], [0.3, 0.28], [-0.2, 0.3]];
  return <g><path d={`M${[0, 1, 2, 3, 4, 5].map((i) => `${(Math.cos(i * 1.047) * R).toFixed(1)},${(Math.sin(i * 1.047) * R).toFixed(1)}`).join(' L')}Z`} fill="rgba(125,249,255,0.08)" stroke={T} strokeWidth={1.3} />
    <circle r={R * 0.86} fill="none" stroke="rgba(180,240,255,0.5)" strokeWidth={0.8} />
    {[0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={Math.cos(i * 1.047 + 0.52) * R * 0.5} cy={Math.sin(i * 1.047 + 0.52) * R * 0.5} rx={R * 0.18} ry={R * 0.13} fill="none" stroke="rgba(255,190,120,0.6)" strokeWidth={0.7} transform={`rotate(${i * 60 + 30} ${Math.cos(i * 1.047 + 0.52) * R * 0.5} ${Math.sin(i * 1.047 + 0.52) * R * 0.5})`} />)}
    {pts.map(([x, y], i) => <circle key={i} cx={x * R * 1.1} cy={y * R * 1.1} r={rh} fill="rgba(255,235,160,0.85)" stroke="#ffb86b" strokeWidth={0.8} />)}
    <circle cx={0} cy={-0.02 * R} r={rh * 0.8} fill="rgba(255,200,230,0.9)" stroke="#ff9ff3" strokeWidth={0.8} /></g>;
};
/** Gill primary filament with its secondary lamellae: 45.73 per filament (quoted; 46 drawn). */
const gillFilament: Glyph = (c) => {
  const w = c.w, n = Math.round(fv('zebrafish-gill-secondary-filament-count')), h = Math.max(c.h, w * 0.16), step = w / n;
  return <g><rect x={-w / 2} y={-h * 0.04} width={w} height={h * 0.08} fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.6)" strokeWidth={0.7} />
    {Array.from({ length: n }, (_, i) => { const x = -w / 2 + step * (i + 0.5); return <g key={i}><rect x={x - step * 0.2} y={-h * 0.5} width={step * 0.4} height={h * 0.46} rx={step * 0.12} fill="rgba(125,249,255,0.18)" stroke={C.cytoLine} strokeWidth={0.7} /><rect x={x - step * 0.2} y={h * 0.04} width={step * 0.4} height={h * 0.46} rx={step * 0.12} fill="rgba(125,249,255,0.18)" stroke={C.cytoLine} strokeWidth={0.7} />{step > 6 && <circle cx={x} cy={-h * 0.27} r={Math.max(0.8, step * 0.08)} fill={C.blood} opacity={0.8} />}</g>; })}
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={T} strokeWidth={1.1} strokeDasharray="3 3" opacity={0.6} /></g>;
};
/** Intestinal villus: a finger of columnar enterocytes (22 µm tall, quoted) around a core with a capillary and a lacteal. */
const villus: Glyph = (c) => {
  const w = c.w, h = c.h, ent = Math.min(h * 0.4, c.u * fv('zebrafish-enterocyte-length') * 1e-6);
  return <g><path d={`M${-w / 2},${h / 2} V${-h / 2 + h * 0.3} a${h * 0.5},${h * 0.5} 0 0 1 ${h},${-h * 0.3} H${w / 2}`} fill="none" />
    <path d={`M${-w / 2},${-h / 2} H${w / 2 - h / 2} a${h / 2},${h / 2} 0 0 1 0,${h} H${-w / 2}`} fill="rgba(92,242,166,0.08)" stroke={T} strokeWidth={1.3} />
    {Array.from({ length: Math.max(4, Math.round(w / Math.max(3, ent * 0.45))) }, (_, i) => { const na = Math.max(4, Math.round(w / Math.max(3, ent * 0.45))), x = -w / 2 + (w * (i + 0.5)) / na; return <g key={i}><line x1={x} y1={-h / 2} x2={x} y2={-h / 2 + h * 0.17} stroke="rgba(255,255,255,0.5)" strokeWidth={0.6} /><line x1={x} y1={h / 2} x2={x} y2={h / 2 - h * 0.17} stroke="rgba(255,255,255,0.5)" strokeWidth={0.6} /><ellipse cx={x} cy={-h / 2 + h * 0.26} rx={Math.max(0.8, w / na * 0.3)} ry={h * 0.07} fill={C.nuc} /><ellipse cx={x} cy={h / 2 - h * 0.26} rx={Math.max(0.8, w / na * 0.3)} ry={h * 0.07} fill={C.nuc} /></g>; })}
    <path d={`M${-w * 0.45},${-h * 0.1} H${w * 0.4}`} stroke={C.blood} strokeWidth={Math.max(1.2, h * 0.1)} opacity={0.7} strokeLinecap="round" /><path d={`M${-w * 0.42},${h * 0.14} H${w * 0.3}`} stroke="rgba(255,255,200,0.7)" strokeWidth={Math.max(1.2, h * 0.1)} strokeLinecap="round" />
    {ent > 2 && <g stroke="rgba(255,255,255,0.8)" strokeWidth={0.8}><line x1={-w / 2 + 2} y1={-h / 2} x2={-w / 2 + 2} y2={-h / 2 + ent} /><line x1={-w / 2 + 2} y1={-h / 2} x2={-w / 2 + 6} y2={-h / 2} /><line x1={-w / 2 + 2} y1={-h / 2 + ent} x2={-w / 2 + 6} y2={-h / 2 + ent} /></g>}</g>;
};
const enterocyte: Glyph = (c) => {
  const w = c.w, h = Math.max(c.h, w * 0.3);
  return <g><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.15} fill={C.cyto} stroke={C.cytoLine} strokeWidth={1.2} />
    {Array.from({ length: Math.max(4, Math.round(h / 2)) }, (_, i) => { const nb = Math.max(4, Math.round(h / 2)), y = -h / 2 + h * 0.05 + (i / (nb - 1)) * h * 0.9; return <line key={i} x1={w / 2} y1={y} x2={w / 2 + w * 0.14} y2={y} stroke="rgba(255,255,255,0.55)" strokeWidth={0.7} />; })}
    <Nucleus x={-w * 0.28} rx={w * 0.12} ry={h * 0.34} seed={c.id} nucleolus={false} />{[0.1, 0.25, 0.4].map((x, i) => <Mito key={i} x={w * x} y={(i - 1) * h * 0.22} len={Math.max(2, c.u * 1.5e-6)} wid={Math.max(1, c.u * 0.5e-6)} rot={90} />)}</g>;
};
/** Lens: biconvex, with the anterior epithelium, concentric fibre layers and a dense nucleus. */
const lens = (round: boolean): Glyph => (c) => {
  const rx = c.w / 2, ry = c.h / 2, k = round ? 1 : 1;
  return <g><ellipse rx={rx * k} ry={ry} fill="rgba(180,230,255,0.10)" stroke={T} strokeWidth={1.3} />
    {[0.86, 0.7, 0.54, 0.38].map((s, i) => <ellipse key={i} rx={rx * s} ry={ry * s} fill="none" stroke="rgba(180,230,255,0.35)" strokeWidth={0.7} />)}
    <ellipse rx={rx * 0.24} ry={ry * 0.24} fill="rgba(180,230,255,0.25)" />
    <path d={`M${-rx * 0.8},${-ry * 0.6} Q0,${-ry * 1.04} ${rx * 0.8},${-ry * 0.6}`} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={Math.max(1, ry * 0.05)} /></g>;
};
/** Retina layers, outer → inner: photoreceptor segments, outer nuclear, outer plexiform, inner nuclear, inner plexiform, ganglion cells, nerve fibres. */
const retina = layers([{ f: 0.12, fill: 'rgba(255,236,150,0.18)' }, { f: 0.16, fill: 'rgba(157,140,255,0.12)', dots: 14, r: 0.7 }, { f: 0.06, fill: 'rgba(255,255,255,0.08)' }, { f: 0.14, fill: 'rgba(157,140,255,0.12)', dots: 9, r: 0.7 }, { f: 0.2, fill: 'rgba(255,255,255,0.05)' }, { f: 0.1, fill: 'rgba(125,249,255,0.12)', dots: 4, r: 0.8 }, { f: 0.22, fill: 'rgba(255,255,255,0.1)' }]);
const epidermis = layers([{ f: 0.16, fill: 'rgba(240,220,190,0.30)' }, { f: 0.2, fill: 'rgba(240,200,170,0.18)', dots: 8, r: 0.6 }, { f: 0.34, fill: 'rgba(235,170,160,0.14)', dots: 10, r: 0.7 }, { f: 0.3, fill: 'rgba(200,130,120,0.2)', dots: 12, r: 0.7 }]);
const dermis = layers([{ f: 0.3, fill: 'rgba(235,190,170,0.14)' }, { f: 0.7, fill: 'rgba(250,230,210,0.10)' }]);
const cortex = layers([{ f: 0.1, fill: 'rgba(255,255,255,0.06)' }, { f: 0.14, fill: 'rgba(157,140,255,0.10)', dots: 5, r: 0.5 }, { f: 0.14, fill: 'rgba(157,140,255,0.12)', dots: 8, r: 0.5 }, { f: 0.1, fill: 'rgba(157,140,255,0.10)', dots: 4, r: 0.5 }, { f: 0.22, fill: 'rgba(157,140,255,0.14)', dots: 8, r: 0.7 }, { f: 0.2, fill: 'rgba(157,140,255,0.12)', dots: 5, r: 0.7 }, { f: 0.1, fill: 'rgba(255,255,255,0.12)' }]);
/** Myocardium: epicardium, branching cardiomyocyte fibres with capillaries, endocardium. */
const myocardium: Glyph = (c) => { const w = c.w, h = c.h, r = rng(c.id), n = Math.max(3, Math.round(h / 6)); return <g><rect x={-w / 2} y={-h / 2} width={w} height={h} fill="rgba(255,120,150,0.08)" stroke={T} strokeWidth={1.3} /><rect x={-w / 2} y={-h / 2} width={w} height={h * 0.06} fill="rgba(255,236,150,0.3)" /><rect x={-w / 2} y={h * 0.44} width={w} height={h * 0.06} fill="rgba(255,255,255,0.3)" />{Array.from({ length: n }, (_, i) => { const y = -h * 0.4 + ((h * 0.8) * i) / (n - 1), t = (r() - 0.5) * h * 0.04; return <path key={i} d={`M${-w / 2},${y} q${w * 0.25},${t * 4} ${w * 0.5},${t} t${w * 0.5},${-t}`} fill="none" stroke="rgba(255,150,170,0.75)" strokeWidth={Math.max(1, h * 0.03)} />; })}{Array.from({ length: 5 }, (_, i) => <circle key={i} cx={-w * 0.4 + i * w * 0.2} cy={(i % 2 ? 1 : -1) * h * 0.15} r={Math.max(1, h * 0.025)} fill={C.blood} />)}</g>; };
/** Islet of Langerhans: a round cluster of endocrine cells (β core, α and δ mantle) threaded by capillaries. */
const islet: Glyph = (c) => { const R = c.w / 2, r = rng(c.id), cs = Math.max(2, c.u * 10e-6 / 2); const pts = scatter(r, Math.min(260, Math.round((R / cs) ** 2 * 0.6)), R * 0.95, R * 0.95, cs * 1.6); return <g><circle r={R} fill="rgba(255,200,120,0.07)" stroke={T} strokeWidth={1.3} />{pts.map((p, i) => { const edge = Math.hypot(p.x, p.y) / R > 0.65; return <circle key={i} cx={p.x} cy={p.y} r={cs} fill={edge ? 'rgba(255,170,90,0.3)' : 'rgba(125,249,255,0.25)'} stroke={edge ? '#ffa94d' : C.cytoLine} strokeWidth={0.6} />; })}<path d={`M${-R * 0.9},${-R * 0.2} q${R * 0.5},${R * 0.5} ${R * 0.9},${-R * 0.1} t${R * 0.9},${R * 0.2}`} fill="none" stroke={C.blood} strokeWidth={Math.max(1.5, R * 0.04)} opacity={0.65} /></g>; };
/** Glomerulus inside Bowman's capsule: a tuft of capillaries wrapped in podocytes, an afferent and an efferent arteriole, the urinary pole. */
const glomerulus: Glyph = (c) => { const R = c.w / 2, r = rng(c.id); return <g><circle r={R} fill="rgba(125,249,255,0.05)" stroke={T} strokeWidth={1.3} /><circle r={R * 0.94} fill="none" stroke="rgba(125,249,255,0.4)" strokeWidth={0.8} /><path d={blob(R * 0.68, R * 0.68, 0.18, r, 11)} fill="rgba(217,69,90,0.16)" stroke="rgba(217,69,90,0.7)" strokeWidth={Math.max(1, R * 0.03)} />{Array.from({ length: 9 }, (_, i) => { const a = i * 0.7; return <circle key={i} cx={Math.cos(a) * R * (0.25 + (i % 3) * 0.15)} cy={Math.sin(a) * R * (0.25 + (i % 3) * 0.15)} r={R * 0.1} fill="none" stroke="rgba(217,69,90,0.7)" strokeWidth={0.9} />; })}{Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * 6.283; return <circle key={i} cx={Math.cos(a) * R * 0.78} cy={Math.sin(a) * R * 0.78} r={R * 0.045} fill={C.nuc} stroke={C.nucLine} strokeWidth={0.6} />; })}<line x1={-R * 0.1} y1={-R * 0.7} x2={-R * 0.1} y2={-R * 1.25} stroke={C.blood} strokeWidth={R * 0.1} opacity={0.6} /><line x1={R * 0.15} y1={-R * 0.7} x2={R * 0.15} y2={-R * 1.25} stroke="rgba(217,150,150,0.5)" strokeWidth={R * 0.07} /><line x1={0} y1={R * 0.95} x2={0} y2={R * 1.35} stroke="rgba(255,236,150,0.6)" strokeWidth={R * 0.12} /></g>; };
/** Alveolus: a thin type I cell wall, type II cells with lamellar bodies, capillaries with red cells, a macrophage. */
const alveolus: Glyph = (c) => { const R = c.w / 2; return <g><circle r={R} fill="rgba(180,230,255,0.05)" stroke="rgba(240,168,178,0.9)" strokeWidth={Math.max(1.2, R * 0.025)} />{Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 6.283 + 0.3; return <circle key={i} cx={Math.cos(a) * R * 1.08} cy={Math.sin(a) * R * 1.08} r={R * 0.1} fill="rgba(217,69,90,0.25)" stroke="rgba(217,69,90,0.8)" strokeWidth={0.9} />; })}{[0.9, 2.5, 4.4].map((a, i) => <g key={i}><ellipse cx={Math.cos(a) * R} cy={Math.sin(a) * R} rx={R * 0.13} ry={R * 0.1} fill="rgba(125,249,255,0.2)" stroke={C.cytoLine} strokeWidth={0.9} /><circle cx={Math.cos(a) * R} cy={Math.sin(a) * R} r={R * 0.03} fill="rgba(255,236,150,0.9)" /></g>)}<circle cx={Math.cos(5.4) * R * 0.78} cy={Math.sin(5.4) * R * 0.78} r={R * 0.09} fill="rgba(235,246,255,0.2)" stroke={C.white} strokeWidth={0.8} /></g>; };
/** Octopus chromatophore: a pigment sac (10 µm retracted, quoted) pulled open by radial muscles to 300 µm (quoted, dashed ring). */
const chromatophore: Glyph = (c) => { const R = c.w / 2, r = rng(c.id), big = Math.min(c.u * 150e-6, 4000); return <g><circle r={big} fill="none" stroke="rgba(255,200,160,0.55)" strokeWidth={1} strokeDasharray="5 5" />{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.283; return <line key={i} x1={Math.cos(a) * R} y1={Math.sin(a) * R} x2={Math.cos(a) * big * 0.92} y2={Math.sin(a) * big * 0.92} stroke="rgba(255,150,170,0.5)" strokeWidth={Math.max(0.8, R * 0.2)} />; })}<circle r={R} fill="rgba(160,90,40,0.7)" stroke="#d98a3a" strokeWidth={1} />{scatter(r, 8, R * 0.8, R * 0.8, R * 0.3).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={Math.max(0.5, R * 0.1)} fill="#4a2f1f" />)}</g>; };
/** Ciliary rod of the worm's amphid neuron: transition zone with a ring of microtubule doublets, a long axoneme, a tip. */
const cilium: Glyph = (c) => { const w = c.w, h = Math.max(c.h, 2.5); return <g><path d={`M${-w / 2},${-h * 0.5} H${w / 2 - h * 0.5} a${h * 0.5},${h * 0.5} 0 0 1 0,${h} H${-w / 2}`} fill="rgba(125,249,255,0.10)" stroke={C.cytoLine} strokeWidth={1.1} />{[-0.28, -0.14, 0, 0.14, 0.28].map((k, i) => <line key={i} x1={-w / 2} y1={k * h} x2={w / 2 - h * 0.4} y2={k * h} stroke={C.mt} strokeWidth={Math.max(0.5, c.u * 25e-9)} opacity={0.8} />)}<rect x={-w / 2 - h * 0.7} y={-h * 0.9} width={h * 0.7} height={h * 1.8} fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.35)" strokeWidth={0.6} /></g>; };
const cuticle = layers([{ f: 0.1, fill: 'rgba(255,255,255,0.3)' }, { f: 0.35, fill: 'rgba(190,220,255,0.2)' }, { f: 0.35, fill: 'rgba(190,220,255,0.12)' }, { f: 0.2, fill: 'rgba(255,255,255,0.18)' }]);
/** Neurite cross-section with microtubules at their quoted 25 nm. */
const neurite: Glyph = (c) => { const R = c.w / 2, mt = Math.max(0.8, c.u * 25e-9 / 2); return <g><circle r={R} fill={C.cyto} stroke={C.cytoLine} strokeWidth={1.2} />{[[-0.35, -0.2], [0.25, -0.35], [0.4, 0.15], [-0.1, 0.35], [-0.4, 0.2], [0.05, -0.02]].map(([x, y], i) => <circle key={i} cx={x * R} cy={y * R} r={mt} fill="none" stroke={C.mt} strokeWidth={0.8} />)}</g>; };
/** Rhabdomere: a stack of ~60 nm-wide microvilli seen from above (a comb), in a photoreceptor cell. */
const rhabdomere: Glyph = (c) => { const rx = c.w / 2, ry = c.h / 2, n = Math.max(6, Math.min(30, Math.round(rx / 1.6))); return <g><ellipse rx={rx} ry={ry} fill="rgba(255,190,120,0.14)" stroke="#ffb86b" strokeWidth={1.2} />{Array.from({ length: n }, (_, i) => { const x = -rx * 0.8 + (i * rx * 1.6) / (n - 1); return <line key={i} x1={x} y1={-ry * 0.8} x2={x} y2={ry * 0.8} stroke="rgba(255,200,140,0.6)" strokeWidth={0.7} />; })}</g>; };
/** Octopus rhabdom: orthogonal layers of microvilli, alternating direction (schematic). */
const rhabdom: Glyph = (c) => { const rx = c.w / 2, ry = c.h / 2, n = Math.max(4, Math.round(ry / 1.6)); return <g><ellipse rx={rx} ry={ry} fill="rgba(255,190,120,0.10)" stroke="#ffb86b" strokeWidth={1.2} />{Array.from({ length: n }, (_, i) => { const y = -ry * 0.85 + (i * ry * 1.7) / (n - 1); return i % 2 ? <line key={i} x1={-rx * 0.85} y1={y} x2={rx * 0.85} y2={y} stroke="rgba(255,200,140,0.7)" strokeWidth={Math.max(0.8, ry * 0.12)} /> : <g key={i}>{Array.from({ length: 8 }, (_, k) => <circle key={k} cx={-rx * 0.8 + k * rx * 0.23} cy={y} r={Math.max(0.6, ry * 0.06)} fill="rgba(255,200,140,0.8)" />)}</g>; })}</g>; };

// ------------------------------------------------------------------ organs
/** Eyeball: sclera, cornea, iris and pupil, lens, retina, optic nerve. Variants: mammal / fish / octopus / bird. */
const eye = (kind: 'mammal' | 'fish' | 'octopus' | 'bird'): Glyph => (c) => {
  const R = Math.min(c.w, c.h) / 2, lensR = R * (kind === 'fish' ? 0.42 : kind === 'octopus' ? 0.32 : 0.28), pup = kind === 'octopus' ? { rx: R * 0.1, ry: R * 0.26 } : { rx: lensR * 0.7, ry: lensR * 0.7 };
  return <g>
    <path d={`M${-R * 0.1},${R} L${-R * 0.25},${R * 1.5}`} stroke="rgba(255,236,150,0.6)" strokeWidth={R * 0.22} strokeLinecap="round" fill="none" />
    <circle r={R} fill="rgba(235,246,255,0.08)" stroke={O} strokeWidth={1.3} />
    <path d={`M${-R * 0.88},${-R * 0.5} A${R * 0.95},${R * 0.95} 0 0 0 ${-R * 0.5},${R * 0.82}`} transform={`rotate(${180 - 90}) scale(1,1)`} fill="none" stroke="rgba(255,236,150,0.55)" strokeWidth={R * 0.06} />
    <path d={`M${-R * 0.98},${-R * 0.36} Q${-R * 1.22},0 ${-R * 0.98},${R * 0.36}`} fill="rgba(180,230,255,0.22)" stroke="rgba(180,230,255,0.9)" strokeWidth={Math.max(1, R * 0.03)} />
    <ellipse cx={-R * (kind === 'fish' ? 0.62 : 0.55)} cy={0} rx={lensR * (kind === 'fish' ? 1 : 0.55)} ry={lensR} fill="rgba(180,230,255,0.28)" stroke="rgba(180,230,255,0.9)" strokeWidth={1} />
    <path d={`M${-R * 0.7},${-R * 0.34} L${-R * 0.7},${-pup.ry - R * 0.02}  M${-R * 0.7},${R * 0.34} L${-R * 0.7},${pup.ry + R * 0.02}`} stroke="#c98a4a" strokeWidth={R * 0.09} />
    {kind === 'bird' && <path d={`M${R * 0.4},${R * 0.5} L${R * 0.1},${R * 0.1}`} stroke="rgba(80,50,40,0.8)" strokeWidth={R * 0.07} />}
  </g>;
};
/** Hollow tube seen along its length: outer muscle, folded lining, lumen; or a simple epithelial tubule with nuclei. */
const tube = (kind: 'gut' | 'tubule' | 'canal' | 'esophagus'): Glyph => (c) => {
  const w = c.w, h = Math.max(c.h, 3), r = rng(c.id), n = Math.max(6, Math.round(w / (h * 0.7)));
  if (kind === 'canal') return <g><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill="rgba(255,255,255,0.08)" stroke={O} strokeWidth={1.2} /><line x1={-w / 2 + h / 2} y1={0} x2={w / 2 - h / 2} y2={0} stroke="rgba(125,249,255,0.8)" strokeWidth={Math.max(1, h * 0.3)} strokeLinecap="round" /></g>;
  return <g><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.3} fill={C.organ} stroke={O} strokeWidth={1.3} />
    {kind !== 'tubule' && <><rect x={-w / 2} y={-h / 2} width={w} height={h * 0.14} fill="rgba(255,150,150,0.28)" /><rect x={-w / 2} y={h * 0.36} width={w} height={h * 0.14} fill="rgba(255,150,150,0.28)" /></>}
    {kind === 'tubule' ? Array.from({ length: n }, (_, i) => { const x = -w / 2 + ((i + 0.5) * w) / n; return <g key={i}><ellipse cx={x} cy={-h * 0.3} rx={Math.max(1, h * 0.12)} ry={h * 0.12} fill={C.nuc} /><ellipse cx={x + w / n / 2} cy={h * 0.3} rx={Math.max(1, h * 0.12)} ry={h * 0.12} fill={C.nuc} /></g>; })
      : <path d={`M${-w / 2},${-h * 0.2} ${Array.from({ length: n * 2 }, (_, i) => `L${(-w / 2 + ((i + 1) * w) / (n * 2)).toFixed(1)},${((i % 2 ? 1 : -1) * h * (0.14 + r() * 0.05)).toFixed(1)}`).join(' ')}`} fill="none" stroke="rgba(255,180,160,0.8)" strokeWidth={Math.max(1, h * 0.05)} />}
    <rect x={-w / 2 + h * 0.2} y={-h * 0.1} width={w - h * 0.4} height={h * 0.2} rx={h * 0.1} fill="rgba(0,0,0,0.35)" /></g>;
};
/** Spinal cord cross-section: butterfly of grey matter (dorsal and ventral horns, central canal) in white-matter columns. */
const spinalCord: Glyph = (c) => { const rx = c.w / 2, ry = Math.max(c.h / 2, rx * 0.72); return <g><ellipse rx={rx} ry={ry} fill="rgba(255,255,255,0.14)" stroke={O} strokeWidth={1.3} /><path d={`M0,${-ry * 0.1} C${-rx * 0.2},${-ry * 0.5} ${-rx * 0.5},${-ry * 0.8} ${-rx * 0.52},${-ry * 0.55} C${-rx * 0.5},${-ry * 0.2} ${-rx * 0.35},0 ${-rx * 0.62},${ry * 0.12} C${-rx * 0.75},${ry * 0.32} ${-rx * 0.5},${ry * 0.55} ${-rx * 0.3},${ry * 0.4} C${-rx * 0.1},${ry * 0.3} 0,${ry * 0.15} 0,${ry * 0.15} C0,${ry * 0.15} ${rx * 0.1},${ry * 0.3} ${rx * 0.3},${ry * 0.4} C${rx * 0.5},${ry * 0.55} ${rx * 0.75},${ry * 0.32} ${rx * 0.62},${ry * 0.12} C${rx * 0.35},0 ${rx * 0.5},${-ry * 0.2} ${rx * 0.52},${-ry * 0.55} C${rx * 0.5},${-ry * 0.8} ${rx * 0.2},${-ry * 0.5} 0,${-ry * 0.1}Z`} fill="rgba(157,140,255,0.32)" stroke={C.nucLine} strokeWidth={1} /><circle r={Math.max(1.2, rx * 0.04)} fill="rgba(0,0,0,0.5)" stroke={C.white} strokeWidth={0.7} /></g>; };
/** Aorta in cross-section: intima, media (elastic lamellae), adventitia; lumen with blood. Layer thicknesses are schematic. */
const aorta: Glyph = (c) => { const R = c.w / 2; return <g><circle r={R} fill="rgba(255,236,150,0.10)" stroke={O} strokeWidth={1.3} /><circle r={R * 0.9} fill="rgba(217,69,90,0.20)" stroke="rgba(255,150,150,0.7)" strokeWidth={1} />{[0.8, 0.74, 0.68].map((s, i) => <circle key={i} r={R * s} fill="none" stroke="rgba(255,190,120,0.5)" strokeWidth={Math.max(0.8, R * 0.02)} />)}<circle r={R * 0.62} fill="rgba(217,69,90,0.40)" stroke="rgba(255,255,255,0.35)" strokeWidth={1} /></g>; };
/** Trachea in cross-section: a C of cartilage open at the back, ciliated lining, lumen. */
const trachea: Glyph = (c) => { const R = c.w / 2, r = R * 0.86, a = 0.7; return <g><circle r={R} fill="rgba(200,230,255,0.06)" stroke={O} strokeWidth={1.3} /><path d={`M${Math.cos(a) * r},${Math.sin(a) * r} A${r},${r} 0 1 1 ${Math.cos(-a) * r},${Math.sin(-a) * r}`} transform="rotate(90)" fill="none" stroke="rgba(180,230,255,0.7)" strokeWidth={R * 0.12} strokeLinecap="round" /><circle r={R * 0.7} fill="rgba(0,0,0,0.4)" stroke="rgba(255,190,170,0.7)" strokeWidth={R * 0.04} /></g>; };
/** Thyroid: two lobes joined by an isthmus, packed with follicles. */
const thyroid: Glyph = (c) => { const w = c.w, h = c.h, r = rng(c.id); return <g><path d={`M${-w / 2},0 Q${-w / 2},${-h * 0.6} ${-w * 0.2},${-h * 0.3} L${w * 0.2},${-h * 0.3} Q${w / 2},${-h * 0.6} ${w / 2},0 Q${w / 2},${h * 0.6} ${w * 0.2},${h * 0.3} L${-w * 0.2},${h * 0.3} Q${-w / 2},${h * 0.6} ${-w / 2},0Z`} fill="rgba(200,140,120,0.22)" stroke={O} strokeWidth={1.3} />{scatter(r, 30, w * 0.4, h * 0.3, Math.max(2, h * 0.07)).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={Math.max(1, h * 0.03)} fill="rgba(255,236,170,0.4)" stroke="rgba(255,236,170,0.7)" strokeWidth={0.5} />)}</g>; };
/** Testis: an ovoid of coiled seminiferous tubules in lobules, with the epididymis on one edge. */
const testis: Glyph = (c) => { const rx = c.w / 2, ry = c.h / 2, r = rng(c.id); return <g><ellipse rx={rx} ry={ry} fill="rgba(235,200,170,0.12)" stroke={O} strokeWidth={1.3} />{Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.283; return <path key={i} d={`M${Math.cos(a) * rx * 0.85},${Math.sin(a) * ry * 0.85} Q${Math.cos(a + 0.3) * rx * 0.4 + (r() - 0.5) * rx * 0.2},${Math.sin(a + 0.3) * ry * 0.4} ${Math.cos(a + 3.14) * rx * 0.1},${Math.sin(a + 3.14) * ry * 0.1}`} fill="none" stroke="rgba(255,220,170,0.7)" strokeWidth={Math.max(1, rx * 0.04)} />; })}<path d={`M${rx * 0.9},${-ry * 0.6} Q${rx * 1.25},0 ${rx * 0.9},${ry * 0.6}`} fill="none" stroke="rgba(255,180,160,0.7)" strokeWidth={rx * 0.09} /></g>; };
const ovary: Glyph = (c) => { const rx = c.w / 2, ry = c.h / 2, r = rng(c.id); return <g><ellipse rx={rx} ry={ry} fill="rgba(235,200,170,0.12)" stroke={O} strokeWidth={1.3} />{scatter(r, 9, rx * 0.8, ry * 0.8, rx * 0.2).map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r={rx * (0.07 + (i % 4) * 0.035)} fill="rgba(180,230,255,0.15)" stroke="rgba(180,230,255,0.7)" strokeWidth={0.7} />{i % 3 === 0 && <circle cx={p.x} cy={p.y} r={rx * 0.03} fill="rgba(255,236,160,0.9)" />}</g>)}</g>; };
/** Generic solid organ pictogram: bean (kidney-like) or lobed mass with the cut surface showing its tissue (schematic). */
const solid = (kind: 'bean' | 'lobe' | 'ventricle' | 'pancreas'): Glyph => (c) => {
  const rx = c.w / 2, ry = c.h / 2, r = rng(c.id);
  if (kind === 'pancreas') return <g><path d={`M${-rx},${-ry * 0.1} Q${-rx * 0.4},${-ry * 0.9} ${rx * 0.2},${-ry * 0.4} Q${rx * 0.8},${-ry * 0.1} ${rx},${ry * 0.2} Q${rx * 0.4},${ry * 0.8} ${-rx * 0.3},${ry * 0.3} Q${-rx * 0.8},${ry * 0.5} ${-rx},${-ry * 0.1}Z`} fill="rgba(255,225,170,0.16)" stroke={O} strokeWidth={1.3} /><path d={`M${-rx * 0.8},0 Q0,${-ry * 0.1} ${rx * 0.85},${ry * 0.1}`} stroke="rgba(255,255,255,0.45)" strokeWidth={Math.max(1, ry * 0.05)} fill="none" />{scatter(r, 22, rx * 0.7, ry * 0.3, Math.max(2, ry * 0.12)).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={Math.max(1, ry * 0.035)} fill="rgba(255,170,90,0.5)" />)}</g>;
  if (kind === 'ventricle') return <g><path d={`M0,${-ry} Q${rx},${-ry * 0.3} ${rx * 0.6},${ry * 0.6} Q0,${ry * 1.1} ${-rx * 0.6},${ry * 0.6} Q${-rx},${-ry * 0.3} 0,${-ry}Z`} fill="rgba(217,69,90,0.22)" stroke={O} strokeWidth={1.3} /><path d={`M0,${-ry * 0.7} Q${rx * 0.6},${-ry * 0.2} ${rx * 0.4},${ry * 0.5} Q0,${ry * 0.8} ${-rx * 0.4},${ry * 0.5} Q${-rx * 0.6},${-ry * 0.2} 0,${-ry * 0.7}Z`} fill="rgba(80,20,30,0.45)" stroke="rgba(255,150,160,0.5)" strokeWidth={0.8} />{Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283, k = 0.62; return <line key={i} x1={Math.cos(a) * rx * 0.42 * k} y1={Math.sin(a) * ry * 0.45 * k} x2={Math.cos(a + 0.6) * rx * 0.3 * k * 0.6} y2={Math.sin(a + 0.6) * ry * 0.3 * k * 0.6} stroke="rgba(255,150,160,0.7)" strokeWidth={Math.max(0.8, rx * 0.025)} />; })}</g>;
  if (kind === 'lobe') return <g><path d={blob(rx, ry, 0.12, r, 9)} fill="rgba(170,100,80,0.22)" stroke={O} strokeWidth={1.3} />{Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 6.283; return <circle key={i} cx={Math.cos(a) * rx * 0.45} cy={Math.sin(a) * ry * 0.45} r={Math.min(rx, ry) * 0.17} fill="none" stroke="rgba(255,190,160,0.45)" strokeWidth={0.8} />; })}</g>;
  return <g><path d={`M${rx},0 A${rx},${ry} 0 1 0 ${rx * 0.2},${ry * 0.98} Q${rx * 0.05},${ry * 0.2} ${rx * 0.2},${-ry * 0.1} Q${rx * 0.2},${-ry * 0.3} ${rx},0Z`} transform="rotate(10)" fill="rgba(170,90,110,0.24)" stroke={O} strokeWidth={1.3} /><path d={`M${-rx * 0.8},0 A${rx * 0.8},${ry * 0.8} 0 0 1 ${rx * 0.5},${-ry * 0.55}`} fill="none" stroke="rgba(255,190,200,0.5)" strokeWidth={Math.max(1, rx * 0.12)} />{[0.1, 0.4, 0.7].map((k, i) => <circle key={i} cx={-rx * (0.2 - k * 0.2)} cy={ry * (k - 0.35)} r={Math.max(1.2, rx * 0.06)} fill="rgba(0,0,0,0.3)" stroke="rgba(255,190,200,0.5)" strokeWidth={0.7} />)}</g>;
};
/** Octopus arm: tapering muscular hydrostat with the central axial nerve cord and a row of suckers on the oral side (sucker size is quoted: 1.3 cm mean). */
const arm: Glyph = (c) => { const w = c.w, h = Math.max(c.h, w * 0.04), sr = Math.min(h * 0.4, c.u * 0.013 / 2); const n = Math.max(3, Math.min(40, Math.round(w / (sr * 2.6)))); return <g><path d={`M${-w / 2},${-h / 2} L${w / 2},${-h * 0.04} L${w / 2},${h * 0.04} L${-w / 2},${h / 2}Z`} fill="rgba(255,150,170,0.10)" stroke={O} strokeWidth={1.3} /><line x1={-w / 2} y1={0} x2={w / 2} y2={0} stroke="rgba(255,236,150,0.7)" strokeWidth={Math.max(1, h * 0.08)} />{Array.from({ length: n }, (_, i) => { const x = -w / 2 + ((i + 0.5) * w) / n, t = 1 - (x + w / 2) / w; return <circle key={i} cx={x} cy={h * 0.22 * t + h * 0.03} r={Math.max(0.8, sr * (0.4 + 0.6 * t))} fill="rgba(255,150,170,0.25)" stroke="rgba(255,190,200,0.7)" strokeWidth={0.7} />; })}</g>; };
/** Sucker from above: rim, infundibulum with radial grooves and muscles, central acetabulum. */
const sucker: Glyph = (c) => { const R = c.w / 2; return <g><circle r={R} fill="rgba(255,150,170,0.14)" stroke={O} strokeWidth={1.4} /><circle r={R * 0.78} fill="none" stroke="rgba(255,190,200,0.6)" strokeWidth={0.9} />{Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 6.283; return <line key={i} x1={Math.cos(a) * R * 0.42} y1={Math.sin(a) * R * 0.42} x2={Math.cos(a) * R * 0.78} y2={Math.sin(a) * R * 0.78} stroke="rgba(255,190,200,0.55)" strokeWidth={0.8} />; })}<circle r={R * 0.4} fill="rgba(60,20,30,0.55)" stroke="rgba(255,190,200,0.7)" strokeWidth={1} /></g>; };
/** C. elegans pharynx: corpus with its metacorpus bulb, isthmus, terminal bulb (the widest part, 20 µm quoted) with the grinder; triradiate lumen. */
const pharynx: Glyph = (c) => { const w = c.w, h = c.h; return <g><path d={`M${-w / 2},${-h * 0.2} Q${-w * 0.36},${-h * 0.2} ${-w * 0.3},${-h * 0.34} Q${-w * 0.2},${-h * 0.46} ${-w * 0.1},${-h * 0.2} L${w * 0.12},${-h * 0.14} Q${w * 0.2},${-h * 0.5} ${w * 0.4},${-h * 0.5} Q${w / 2},${-h * 0.4} ${w / 2},0 Q${w / 2},${h * 0.4} ${w * 0.4},${h * 0.5} Q${w * 0.2},${h * 0.5} ${w * 0.12},${h * 0.14} L${-w * 0.1},${h * 0.2} Q${-w * 0.2},${h * 0.46} ${-w * 0.3},${h * 0.34} Q${-w * 0.36},${h * 0.2} ${-w / 2},${h * 0.2}Z`} fill="rgba(255,190,120,0.14)" stroke={O} strokeWidth={1.3} /><line x1={-w / 2} y1={0} x2={w * 0.45} y2={0} stroke="rgba(0,0,0,0.5)" strokeWidth={Math.max(1, h * 0.06)} /><path d={`M${w * 0.34},${-h * 0.14} l${w * 0.08},${h * 0.14} l${-w * 0.08},${h * 0.14}`} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={Math.max(1, h * 0.05)} /></g>; };
/** Ganglion: a central neuropil ringed by cell bodies, with nerves leaving. */
const ganglion: Glyph = (c) => { const rx = c.w / 2, ry = c.h / 2, r = rng(c.id); return <g><ellipse rx={rx} ry={ry} fill="rgba(157,140,255,0.10)" stroke={O} strokeWidth={1.3} /><ellipse rx={rx * 0.6} ry={ry * 0.6} fill="rgba(255,255,255,0.12)" />{Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 6.283; return <circle key={i} cx={Math.cos(a) * rx * 0.82} cy={Math.sin(a) * ry * 0.82} r={Math.max(1, Math.min(rx, ry) * 0.06)} fill={C.nuc} stroke={C.nucLine} strokeWidth={0.5} />; })}<path d={`M${rx},0 L${rx * 1.5},${-ry * 0.2} M${rx},${ry * 0.2} L${rx * 1.5},${ry * 0.4}`} stroke="rgba(255,236,150,0.6)" strokeWidth={Math.max(1, ry * 0.1)} fill="none" />{r() > 2 ? null : null}</g>; };
/** Drosophila heart tube in cross-section: a ring of cardiomyocytes around the lumen, pericardial cells on the sides. */
const flyHeart: Glyph = (c) => { const R = c.w / 2; return <g><ellipse rx={R} ry={c.h / 2} fill="none" stroke={O} strokeWidth={1.3} /><ellipse rx={R * 0.78} ry={c.h / 2 * 0.78} fill="rgba(80,20,30,0.45)" stroke="rgba(255,150,160,0.8)" strokeWidth={Math.max(1.2, R * 0.12)} />{[-1, 1].map((s) => [0.2, 0.55].map((y, i) => <circle key={`${s}${i}`} cx={s * R * 1.18} cy={(y - 0.4) * R} r={R * 0.14} fill={C.nuc} stroke={C.nucLine} strokeWidth={0.7} />))}</g>; };

export const TISSUE_GLYPHS: Record<string, { draw: Glyph; note: string }> = {
  'sarcomere': { draw: sarcomere, note: 'One sarcomere, Z disc to Z disc: thin actin filaments (7 nm wide, middle of the quoted 5–9 nm) anchored at each Z disc, thick myosin filaments in the middle, the M line. The quoted length sets the size; filament counts are schematic.' },
  'celegans:sarcomere': { draw: sarcomere, note: 'Quoted: about 1 µm wide (its length is not quoted, so drawn at the same width); filaments schematic.' },
  'drosophila:myofibril': { draw: myofibrilSection, note: 'Cross-section of a flight-muscle myofibril (quoted 1.43 µm): thick filaments in a hexagonal lattice with thin filaments between them (schematic spacing).' },
  'microvillus': { draw: microvillus, note: 'One microvillus (quoted ≈1 µm long): a membrane finger around a bundle of actin filaments, rooted in the terminal web. The width is schematic.' },
  'drosophila:ommatidium': { draw: ommatidium, note: 'Facet lens 16–17 µm (quoted) with the six outer rhabdomeres R1–R6 at the quoted 1.7 µm and the central R7 (R8 lies beneath it); pigment cells schematic.' },
  'drosophila:photoreceptor': { draw: rhabdomere, note: 'One rhabdomere (quoted 1.7 µm): a palisade of microvilli (count and width schematic).' },
  'octopus:photoreceptor': { draw: rhabdom, note: 'Rhabdom (quoted 4–10 µm): layers of microvilli alternating in direction at right angles (schematic).' },
  'zebrafish:gill-filament': { draw: gillFilament, note: 'A primary gill filament (1.545 mm, quoted) with its secondary lamellae: 45.73 per filament (quoted; 46 drawn, per-side arrangement schematic).' },
  'zebrafish:intestinal-villus': { draw: villus, note: 'A villus (138.68 µm, quoted) covered by columnar enterocytes (22.1 µm tall, quoted; one is marked) around a core with a capillary and a lacteal (schematic).' },
  'zebrafish:enterocyte': { draw: enterocyte, note: 'A columnar absorptive cell (22.1 µm long, quoted) with a brush border, basal nucleus and mitochondria (schematic).' },
  'lens': { draw: lens(false), note: 'Lens: capsule, anterior epithelium and concentric layers of fibre cells (schematic); only the thickness is quoted.' },
  'zebrafish:lens': { draw: lens(true), note: 'The fish lens is nearly spherical (quoted diameter ≈710 µm): fibre layers are schematic.' },
  'retina': { draw: retina, note: 'Retina, outer to inner: photoreceptor segments, outer nuclear layer, outer plexiform, inner nuclear, inner plexiform, ganglion cells, nerve fibres. Layer proportions are schematic; only the total thickness is quoted.' },
  'human:epidermis': { draw: epidermis, note: 'Epidermis: stratum corneum, granulosum, spinosum and basale (proportions schematic). Quoted: 0.05–1.5 mm, drawn at the middle of the range.' },
  'human:dermis': { draw: dermis, note: 'Dermis: papillary and reticular layers (schematic). Quoted: 1.5–4 mm, drawn at the middle of the range.' },
  'human:cerebral-cortex': { draw: cortex, note: 'Cerebral cortex: six layers with pyramidal cell bodies (layer proportions schematic); quoted thickness about 2.5 mm.' },
  'human:myocardium': { draw: myocardium, note: 'Heart wall: epicardium, branching cardiomyocyte fibres with capillaries, endocardium (schematic); thickness ≈1.5 cm quoted.' },
  'human:islet-of-langerhans': { draw: islet, note: 'Islet (mean 130 µm, quoted): endocrine cells of about 10 µm (schematic) in a core and a mantle, with a capillary.' },
  'xenopus:glomerulus': { draw: glomerulus, note: 'Glomerulus (about 150 µm, quoted): capillary tuft inside Bowman’s capsule with podocytes, an afferent and an efferent arteriole, and the urinary pole (schematic).' },
  'mouse:alveolus': { draw: alveolus, note: 'An airspace of the quoted mean linear intercept (39.6 µm): thin type I cells, capillaries with red cells, type II cells, a macrophage (schematic).' },
  'octopus:chromatophore': { draw: chromatophore, note: 'Pigment sac of the quoted 10 µm (retracted); the dashed ring is its quoted 300 µm when stretched open by the radial muscles (muscle count schematic).' },
  'celegans:amphid-cilium': { draw: cilium, note: 'Sensory cilium 7.5 µm long (quoted): a microtubule axoneme rising from the transition zone (schematic).' },
  'celegans:cuticle': { draw: cuticle, note: 'Cuticle 0.5 µm thick (quoted), made of several layers (proportions schematic).' },
  'celegans:neuron': { draw: neurite, note: 'Cross-section of a neurite (quoted 100–200 nm) with microtubules at the quoted 25 nm.' },
  'human:eye': { draw: eye('mammal'), note: 'Eyeball: cornea, iris and pupil, lens, retina, optic nerve (schematic section).' },
  'mouse:eye': { draw: eye('mammal'), note: 'Eyeball (quoted axial length 2.8 mm): large lens, cornea, retina (schematic section).' },
  'chicken:eye': { draw: eye('bird'), note: 'Bird eye (quoted axial length 10 mm): schematic section with the pecten.' },
  'zebrafish:eye': { draw: eye('fish'), note: 'Fish eye (quoted 2.3 mm): the spherical lens fills much of the eye (schematic section).' },
  'xenopus:eye': { draw: eye('fish'), note: 'Frog eye (quoted 2.9–3.9 mm): schematic section.' },
  'octopus:eye': { draw: eye('octopus'), note: 'Octopus eye (quoted 17–20 mm): a camera eye with a spherical lens and a horizontal slit pupil (schematic section).' },
  'small-intestine': { draw: tube('gut'), note: 'Gut tube: outer muscle, folded lining, lumen (schematic); length and diameter as quoted.' },
  'large-intestine': { draw: tube('gut'), note: 'Gut tube: schematic.' },
  'caecum': { draw: tube('gut'), note: 'Blind pouch drawn as a gut tube (schematic).' },
  'intestine': { draw: tube('gut'), note: 'Gut tube: schematic.' },
  'esophagus': { draw: tube('esophagus'), note: 'Muscular tube with a folded lining (schematic).' },
  'duodenum': { draw: tube('gut'), note: 'Gut tube: schematic.' },
  'rectum': { draw: tube('gut'), note: 'Gut tube: schematic.' },
  'urethra': { draw: tube('esophagus'), note: 'Tube: schematic.' },
  'vagina': { draw: tube('esophagus'), note: 'Tube: schematic.' },
  'epididymis': { draw: tube('tubule'), note: 'A single tubule about 6 m long (quoted), coiled in life; drawn straight (schematic wall).' },
  'drosophila:midgut': { draw: tube('gut'), note: 'Midgut (6 mm, quoted): epithelium with folds (schematic).' },
  'drosophila:malpighian-tubule': { draw: tube('tubule'), note: 'Excretory tubule (quoted ≈35 µm wide, about 200 cells): a single-layer epithelium with nuclei (schematic).' },
  'celegans:excretory-canal': { draw: tube('canal'), note: 'A canal running through one giant cell: 2 µm wide, about 1 mm long (quoted).' },
  'celegans:excretory-duct': { draw: tube('canal'), note: 'Excretory duct (quoted 15 µm long): schematic.' },
  'human:spinal-cord': { draw: spinalCord, note: 'Spinal cord section (quoted width 13 mm): butterfly of grey matter in white-matter columns, central canal (schematic shapes).' },
  'human:aorta': { draw: aorta, note: 'Aorta in cross-section (quoted lumen diameter 3.09 cm): intima, elastic media, adventitia (schematic layers).' },
  'human:trachea': { draw: trachea, note: 'Trachea in cross-section (quoted ≈2 cm): C-shaped cartilage open at the back, lining (schematic).' },
  'human:thyroid': { draw: thyroid, note: 'Two lobes and an isthmus with follicles (schematic).' },
  'testis': { draw: testis, note: 'Testis: lobules of coiled seminiferous tubules with the epididymis along one edge (schematic).' },
  'ovary': { draw: ovary, note: 'Ovary with follicles of different sizes (schematic).' },
  'human:pancreas': { draw: solid('pancreas'), note: 'Head, body and tail with the main duct and islets (schematic).' },
  'zebrafish:pancreas': { draw: solid('pancreas'), note: 'Pictogram of a pancreas with islets; only the size is quoted.' },
  'liver': { draw: solid('lobe'), note: 'Liver with hepatic lobules (pictogram); only the size is quoted.' },
  'zebrafish:kidney': { draw: solid('bean'), note: 'Pictogram of a kidney; only the size (5–7 mm, middle drawn) is quoted.' },
  'ventricle': { draw: solid('ventricle'), note: 'Ventricle with its muscular wall and trabeculae (pictogram); only the size is quoted.' },
  'drosophila:heart': { draw: flyHeart, note: 'Adult heart tube in cross-section (quoted 81 µm relaxed, 49 µm contracted: relaxed drawn): a ring of cardiomyocytes and pericardial cells (schematic).' },
  'octopus:arm': { draw: arm, note: 'Arm of 40.5 cm (quoted, beak to tip): the axial nerve cord and a row of suckers (sucker count schematic; mean sucker size quoted 1.3 cm).' },
  'octopus:sucker': { draw: sucker, note: 'Sucker 1.3 cm (quoted mean): rim, infundibulum with radial grooves (18° apart in the source, 20 drawn), acetabulum.' },
  'celegans:pharynx': { draw: pharynx, note: 'Pharynx 100 µm long and 20 µm at its widest (the terminal bulb): corpus, isthmus, terminal bulb with the grinder (schematic shape).' },
  'octopus:gastric-ganglion': { draw: ganglion, note: 'Ganglion (quoted ≈3 mm): central neuropil with cell bodies around it (schematic).' },
};
