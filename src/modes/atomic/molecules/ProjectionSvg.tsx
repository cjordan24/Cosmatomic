/**
 * Flat drawing of a molecule: its atoms and bonds seen down the z axis, from the same positions the 3D scene uses
 * (back atoms first). Shared by the Atomic and Biologic pages when WebGL is missing or `gl=off`.
 */
import { useMemo } from 'react';
import { cpkColor } from '@/rendering/colors';
import { projectAtoms, type AtomFrame, type ProjAtom } from '../s9/s9model';
import '../s9/s9.css';

export function ProjectionSvg({ atoms, bonds = [], frame, label, selected = [], onPick, testid }: { atoms: ProjAtom[]; bonds?: [number, number][]; /** fixed framing, for atoms that move */ frame?: AtomFrame; label: string; selected?: number[]; onPick?: (i: number) => void; testid?: string }) {
  const W = 520, H = 420;
  const pts = useMemo(() => projectAtoms(atoms, W, H, 28, frame), [atoms, frame]);
  const at = useMemo(() => { const m = new Map<number, { cx: number; cy: number }>(); pts.forEach((p) => m.set(p.i, p)); return m; }, [pts]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label} (flat view from the front)`} className="atomic-s9-svg" data-testid={testid}>
      {bonds.map(([a, b], k) => { const p = at.get(a), q = at.get(b); return p && q ? <line key={k} x1={p.cx} y1={p.cy} x2={q.cx} y2={q.cy} stroke="#8a94b8" strokeWidth={2} /> : null; })}
      {pts.map((p) => (
        <circle key={p.i} cx={p.cx} cy={p.cy} r={p.r} fill={p.color} stroke={selected.includes(p.i) ? '#ffd84a' : '#0b1020'} strokeWidth={selected.includes(p.i) ? 3 : 1}
          onClick={onPick ? () => onPick(p.i) : undefined} style={onPick ? { cursor: 'pointer' } : undefined} data-testid={testid ? `${testid}-atom-${p.i}` : undefined}>
          <title>{`atom #${p.i + 1}`}</title>
        </circle>
      ))}
    </svg>
  );
}

/** a full-page stage for routes whose 3D viewport fills the page */
export function FlatStage({ children }: { children: React.ReactNode }) {
  return <div className="viewport atomic-s9-flat-stage">{children}</div>;
}

const R_DRAW = (Z: number) => (Z === 1 ? 0.25 : 0.38);
export const molAtoms = (atoms: { Z: number; x: number; y: number; z: number }[]): ProjAtom[] => atoms.map((a) => ({ x: a.x, y: a.y, z: a.z, r: R_DRAW(a.Z), color: cpkColor(a.Z) }));
