/**
 * Drawings for the atom → object scale chain (Phase 30). Only the outer size of each drawing is to scale (the quoted or
 * derived length of its rung); everything inside — nucleon packing, the electron cloud, wire metal, rebar ribs, the fibre
 * core, grid holes, wood grain, the substrate under a thin film — is schematic, and `glyphNote` says so for each one.
 * A second dimension is used only when a source quotes it (cell diameter, fuel-rod diameter, GPHS thickness, the 2 × 4's
 * 88.9 mm, the can's radius); otherwise the other dimension is a schematic proportion and the note says that too.
 */
import type { ReactNode } from 'react';
import { SCALE_FACTS, type Rung, type ScaleItem } from './scaleChain';

type Kind = 'wire' | 'rebar' | 'fibre' | 'glassfibre' | 'particle' | 'balloon' | 'thruster' | 'cell' | 'can' | 'rod' | 'block' | 'board' | 'blade' | 'layer';
interface ObjSpec { kind: Kind; color: string; /** fact giving the second dimension, if one is quoted */ second?: string; secondTimes?: number; /** schematic h ÷ w (or w ÷ h for vertical shapes) when no second dimension is quoted */ aspect?: number; vertical?: boolean; note: string }

const OBJ: Record<string, ObjSpec> = {
  Z2: { kind: 'balloon', color: '#f4f1e8', note: 'Balloon outline at the quoted release diameter; the knot and string are schematic.' },
  Z3: { kind: 'cell', color: '#6fa8dc', second: 'z3-object-18650-lithium-ion-cell-diameter', note: 'Side view: quoted length 65 mm and diameter 18 mm; the terminal and wrap are schematic.' },
  Z5: { kind: 'glassfibre', color: '#d9f2ff', note: 'Cross-section of one glass-wool fibre at the middle of the quoted 1–10 µm.' },
  Z8: { kind: 'rebar', color: '#8a9099', note: 'Cross-section of a No. 4 bar at its quoted 0.500 in diameter; the ribs are schematic.' },
  Z13: { kind: 'can', color: '#c8ccd0', second: 'z13-object-aluminum-beverage-can-radius', secondTimes: 2, vertical: true, note: 'Side view: quoted height 12.2 cm; width drawn as twice the quoted 3.31 cm radius (derived). Rim and tab schematic.' },
  Z14: { kind: 'rebar', color: '#8a9099', note: 'Cross-section of a No. 4 bar at its quoted 0.500 in diameter; the ribs are schematic.' },
  Z20: { kind: 'rebar', color: '#8a9099', note: 'Cross-section of a No. 4 bar at its quoted 0.500 in diameter; the ribs are schematic.' },
  Z22: { kind: 'layer', color: '#f7f7f2', aspect: 6, note: 'Edge view of the paint film at the middle of the quoted 4–5 mil; its width and the wood below are schematic.' },
  Z27: { kind: 'blade', color: '#b9a37a', aspect: 0.35, vertical: true, note: 'Blade at its quoted 118 mm root-to-tip height; its width and airfoil shape are schematic.' },
  Z29: { kind: 'wire', color: '#c87533', note: 'Cross-section of the bare conductor at its quoted 80.8 mil (2.05 mm) diameter; no insulation is drawn because none is quoted.' },
  Z32: { kind: 'fibre', color: '#bfe9ff', note: 'Cross-section at the quoted 125 µm cladding diameter; the light-carrying core is schematic (its size is not quoted here).' },
  Z33: { kind: 'board', color: '#d9b07a', note: 'End view of a dry 2 × 4: both 38.1 mm and 88.9 mm are in the quoted sentence; the grain is schematic.' },
  Z49: { kind: 'layer', color: '#a6e3c8', aspect: 6, note: 'Edge view of the 170 nm ITO layer (one measured panel); its width and the glass below are schematic.' },
  Z52: { kind: 'layer', color: '#5d6d7e', aspect: 6, note: 'Edge view of the CdTe absorber at 2 µm — the source says “typically thicker than 2 µm”, so this is a lower bound. Width and substrate schematic.' },
  Z54: { kind: 'thruster', color: '#9aa7b8', note: 'Face-on view of the ion engine at its quoted 30 cm diameter; the grid holes are schematic.' },
  Z57: { kind: 'particle', color: '#e2c79a', note: 'One FCC catalyst sphere at the middle of the quoted 50–150 µm; the pores are schematic.' },
  Z92: { kind: 'rod', color: '#9fb3a0', second: 'z92-object-rod-diameter', note: 'Side view: quoted length 12 ft and diameter about 1 cm (both quoted); the end plugs are schematic.' },
  Z94: { kind: 'block', color: '#7f8c8d', second: 'z94-object-gphs-thickness', note: 'Side view of the GPHS block: quoted 4 in length and 2 in thickness; the bevels are schematic.' },
};

const TO_M: Record<string, number> = { mm: 1e-3, cm: 1e-2, m: 1, in: 0.0254, inch: 0.0254, ft: 0.3048 };
const factM = (id: string) => { const f = SCALE_FACTS[id]; return f && f.value != null && f.unit ? f.value * (TO_M[f.unit] ?? NaN) : NaN; };

/** Width × height in metres of a rung's drawing (x across the screen, y up). */
export function rungDims(item: ScaleItem, r: Rung): [number, number] {
  if (r.level !== 'object') return item.kind === 'molecule' && r.level === 'atom' ? [r.m, r.m * 0.5] : [r.m, r.m];
  const s = OBJ[item.id];
  if (!s) return [r.m, r.m];
  if (s.kind === 'board') return [r.m * (88.9 / 38.1), r.m];
  if (s.kind === 'layer') return [r.m * (s.aspect ?? 6), r.m];
  const other = s.second ? factM(s.second) * (s.secondTimes ?? 1) : NaN;
  if (s.vertical) return [Number.isFinite(other) ? other : r.m * (s.aspect ?? 1), r.m];
  if (Number.isFinite(other)) return [r.m, other];
  return [r.m, r.m];
}

export function glyphNote(item: ScaleItem, r: Rung): string {
  if (r.level === 'nucleus') return `Protons (orange) and neutrons (grey) for ${nucleons(item, r).label}; their number follows the isotope, their packing is schematic. Only the outer size (twice the quoted rms charge radius) is to scale.`;
  if (r.level === 'atom' && item.kind === 'molecule') return 'Two nuclei the quoted bond length apart; the atom circles and the bond line are schematic.';
  if (r.level === 'atom') return 'Electron cloud drawn as a soft sphere at twice the van der Waals radius; its fading edge is schematic. The nucleus at its centre is far too small to see at this size.';
  return OBJ[item.id]?.note ?? 'Outline only.';
}

function nucleons(item: ScaleItem, r: Rung): { Z: number; A: number; label: string } {
  const spec = SCALE_FACTS[r.fact]?.specimen ?? '';
  const A = Number(/-(\d+)/.exec(spec)?.[1]);
  const Z = item.Z ?? 1;
  return Number.isFinite(A) && A >= Z ? { Z, A, label: spec } : { Z, A: Z, label: `${item.symbol} (isotope not given; protons only)` };
}

const CPK: Record<string, string> = { H: '#f2f2f2', C: '#6d6d6d', N: '#3050f8', O: '#ff3b3b', S: '#ffd02a', CL: '#1ff01f', NA: '#ab5cf2', F: '#90e050' };

/** One rung's drawing, centred on (0,0), filling w × h pixels. `uid` keeps gradient ids unique on the page. */
export function RungGlyph({ item, r, w, h, uid, on }: { item: ScaleItem; r: Rung; w: number; h: number; uid: string; on?: boolean }): ReactNode {
  const id = uid.replace(/[^a-zA-Z0-9_-]/g, '_');
  const sw = on ? 2.4 : 1.2;
  if (r.level === 'nucleus') {
    const { Z, A } = nucleons(item, r);
    const R = w / 2, n = A, ball = Math.max(0.6, (R / Math.sqrt(n)) * 0.95);
    // Vogel sunflower packing: an even, schematic fill of the disc
    const pts: ReactNode[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    // protons spread through the nucleus: every (A/Z)-th position
    const step = n / Z;
    let next = 0, pi = 0;
    for (let i = 0; i < n; i++) {
      const rr = (R - ball) * Math.sqrt((i + 0.5) / n), t = i * golden;
      const proton = i >= next && pi < Z; if (proton) { pi++; next += step; }
      pts.push(<circle key={i} cx={rr * Math.cos(t)} cy={rr * Math.sin(t)} r={ball} fill={proton ? '#ff9d6e' : '#a7adb5'} stroke="rgba(0,0,0,0.35)" strokeWidth={Math.min(0.6, ball * 0.15)} />);
    }
    return <g>{w > 6 ? pts : null}<circle r={R} fill="none" stroke="#ff9d6e" strokeWidth={sw} strokeDasharray={w > 6 ? '3 3' : undefined} /></g>;
  }
  if (r.level === 'atom' && item.kind === 'molecule') {
    const pair = SCALE_FACTS[r.fact]?.structure.replace(/^bond-/, '').toUpperCase().split('-') ?? ['?', '?'];
    const ar = Math.min(h * 0.45, w * 0.18);
    return (
      <g>
        <line x1={-w / 2} x2={w / 2} y1={0} y2={0} stroke="#cfd8dc" strokeWidth={Math.max(1.5, h * 0.12)} />
        {[-w / 2, w / 2].map((x, k) => <g key={k}><circle cx={x} cy={0} r={ar} fill={CPK[pair[k]] ?? '#bbb'} opacity={0.9} stroke="rgba(0,0,0,0.4)" /><text x={x} y={ar * 0.35} fontSize={Math.max(8, ar * 0.9)} textAnchor="middle" fill="#111">{pair[k] === 'CL' ? 'Cl' : pair[k] === 'NA' ? 'Na' : pair[k]}</text></g>)}
        <line x1={-w / 2} x2={w / 2} y1={h * 0.75} y2={h * 0.75} stroke="#7df9ff" strokeWidth={sw} />
      </g>
    );
  }
  if (r.level === 'atom') {
    return (
      <g>
        <defs><radialGradient id={`${id}-cloud`}><stop offset="0%" stopColor="#7df9ff" stopOpacity={0.55} /><stop offset="70%" stopColor="#7df9ff" stopOpacity={0.18} /><stop offset="100%" stopColor="#7df9ff" stopOpacity={0.03} /></radialGradient></defs>
        <circle r={w / 2} fill={`url(#${id}-cloud)`} />
        <circle r={Math.max(1, w * 0.012)} fill="#ff9d6e" />
        <circle r={w / 2} fill="none" stroke="#7df9ff" strokeWidth={sw} strokeDasharray="4 3" opacity={0.8} />
      </g>
    );
  }
  const s = OBJ[item.id];
  if (!s) return <circle r={w / 2} fill="none" stroke="#e8e2d0" strokeWidth={sw} />;
  const c = s.color, edge = on ? '#ffffff' : 'rgba(0,0,0,0.5)';
  const metal = (
    <defs>
      <radialGradient id={`${id}-m`} cx="35%" cy="35%"><stop offset="0%" stopColor="#ffffff" stopOpacity={0.7} /><stop offset="45%" stopColor={c} /><stop offset="100%" stopColor="#222" stopOpacity={0.9} /></radialGradient>
      <linearGradient id={`${id}-l`} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#fff" stopOpacity={0.5} /><stop offset="40%" stopColor={c} /><stop offset="100%" stopColor="#333" /></linearGradient>
    </defs>
  );
  const R = w / 2;
  switch (s.kind) {
    case 'wire': case 'glassfibre':
      return <g>{metal}<circle r={R} fill={`url(#${id}-m)`} stroke={edge} strokeWidth={sw} /></g>;
    case 'fibre':
      return <g>{metal}<circle r={R} fill={`url(#${id}-m)`} stroke={edge} strokeWidth={sw} /><circle r={R * 0.08} fill="#fff8b0" /></g>;
    case 'rebar':
      return <g>{metal}{Array.from({ length: 12 }, (_, k) => { const t = (k / 12) * 2 * Math.PI; return <circle key={k} cx={R * Math.cos(t)} cy={R * Math.sin(t)} r={R * 0.09} fill={c} />; })}<circle r={R * 0.95} fill={`url(#${id}-m)`} stroke={edge} strokeWidth={sw} /></g>;
    case 'particle':
      return <g>{metal}<circle r={R} fill={`url(#${id}-m)`} stroke={edge} strokeWidth={sw} />{Array.from({ length: 40 }, (_, k) => { const t = k * 2.399, rr = R * 0.85 * Math.sqrt((k + 0.5) / 40); return <circle key={k} cx={rr * Math.cos(t)} cy={rr * Math.sin(t)} r={R * 0.04} fill="rgba(60,40,20,0.45)" />; })}</g>;
    case 'balloon':
      return <g>{metal}<circle r={R} fill={`url(#${id}-m)`} stroke={edge} strokeWidth={sw} /><path d={`M ${-R * 0.06} ${R} L ${R * 0.06} ${R} L 0 ${R * 1.08} Z`} fill={c} /><path d={`M 0 ${R * 1.08} q ${R * 0.08} ${R * 0.2} 0 ${R * 0.4}`} stroke="#ccc" fill="none" strokeWidth={Math.max(0.5, R * 0.01)} /></g>;
    case 'thruster':
      return <g>{metal}<circle r={R} fill={`url(#${id}-m)`} stroke={edge} strokeWidth={sw} /><circle r={R * 0.8} fill="#2b2f36" />{Array.from({ length: 90 }, (_, k) => { const t = k * 2.399, rr = R * 0.76 * Math.sqrt((k + 0.5) / 90); return <circle key={k} cx={rr * Math.cos(t)} cy={rr * Math.sin(t)} r={R * 0.03} fill="#5ec8ff" opacity={0.8} />; })}</g>;
    case 'cell': {
      return <g>{metal}<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.12} fill={`url(#${id}-l)`} stroke={edge} strokeWidth={sw} /><rect x={w / 2 - w * 0.03} y={-h * 0.18} width={w * 0.03} height={h * 0.36} fill="#ccc" /><rect x={-w / 2 + w * 0.08} y={-h / 2} width={w * 0.5} height={h} fill="rgba(255,255,255,0.08)" /></g>;
    }
    case 'can':
      return <g>{metal}<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.12} fill={`url(#${id}-l)`} stroke={edge} strokeWidth={sw} /><ellipse cx={0} cy={-h / 2 + h * 0.03} rx={w * 0.42} ry={h * 0.025} fill="none" stroke="#666" /><ellipse cx={w * 0.1} cy={-h / 2 + h * 0.03} rx={w * 0.08} ry={h * 0.012} fill="#999" /></g>;
    case 'rod':
      return <g>{metal}<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.4} fill={`url(#${id}-l)`} stroke={edge} strokeWidth={Math.min(sw, h * 0.2 + 0.4)} /></g>;
    case 'block':
      return <g>{metal}<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.06} fill={`url(#${id}-l)`} stroke={edge} strokeWidth={sw} /><rect x={-w / 2 + w * 0.06} y={-h / 2 + h * 0.12} width={w * 0.88} height={h * 0.76} fill="none" stroke="rgba(255,255,255,0.25)" /></g>;
    case 'board':
      return <g><rect x={-w / 2} y={-h / 2} width={w} height={h} fill={c} stroke={edge} strokeWidth={sw} />{[0.3, 0.55, 0.8, 1.05, 1.3].map((k) => <circle key={k} cx={-w * 0.7} cy={h * 0.9} r={w * k} fill="none" stroke="rgba(120,70,20,0.45)" strokeWidth={Math.max(0.5, h * 0.015)} />)}<rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={edge} strokeWidth={sw} /></g>;
    case 'blade':
      return <g><path d={`M ${-w * 0.35} ${h / 2} L ${-w * 0.35} ${h * 0.38} C ${-w * 0.5} ${0} ${-w * 0.3} ${-h * 0.3} ${-w * 0.1} ${-h / 2} L ${w * 0.25} ${-h / 2} C ${w * 0.4} ${-h * 0.2} ${w * 0.5} ${h * 0.1} ${w * 0.35} ${h * 0.38} L ${w * 0.35} ${h / 2} Z`} fill={c} stroke={edge} strokeWidth={sw} /><rect x={-w / 2} y={h * 0.38} width={w} height={h * 0.12} fill="#8d7a55" stroke={edge} strokeWidth={sw} /></g>;
    case 'layer':
      return <g><rect x={-w / 2} y={h / 2} width={w} height={h * 1.6} fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.15)" strokeDasharray="3 3" /><rect x={-w / 2} y={-h / 2} width={w} height={h} fill={c} stroke={edge} strokeWidth={sw} /></g>;
  }
  return null;
}
