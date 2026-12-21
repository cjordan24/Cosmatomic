/**
 * Phase 32, Stage 9 (atomic): flat drawings of the routes that already had a 3D viewport (molecules, lab, materials,
 * the Lennard-Jones fluid). Each is a view down the z axis of the SAME atom positions the 3D scene draws (back atoms
 * first; crystals and the fluid are tilted slightly so stacked atoms do not hide each other), shown when WebGL is missing or `gl=off`. Atoms with an index can be clicked.
 */
import { useEffect, useMemo, useState } from 'react';
import { advance, type LJState } from '../phases/lj';
import { ELEMENTS } from '../atoms/elements';
import { addAtom, addBondedAtom, cycleCharge, deleteAtom, duplicateFragment, replaceElement, toggleBond } from '../laboratory/builder';
import { useLab } from '../laboratory/store';
import { cpkColor } from '@/rendering/colors';
import { atomicNumber, toCartesian, type Crystal } from '../materials/crystal';
import { projectAtoms, type ProjAtom } from './s9model';

export function ProjectionSvg({ atoms, bonds = [], label, selected = [], onPick, testid }: { atoms: ProjAtom[]; bonds?: [number, number][]; label: string; selected?: number[]; onPick?: (i: number) => void; testid?: string }) {
  const W = 520, H = 420;
  const pts = useMemo(() => projectAtoms(atoms, W, H, 28), [atoms]);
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

/** an n × n × n supercell's atoms, as CrystalScene places them */
export function crystalAtoms(x: Crystal, n: number): ProjAtom[] {
  const out: ProjAtom[] = [];
  for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) for (let w = 0; w < n; w++) for (const s of x.sites) {
    const p = toCartesian(x, [s.xyz[0] + u, s.xyz[1] + v, s.xyz[2] + w]);
    out.push({ x: p[0] + 0.13 * p[2], y: p[1] + 0.09 * p[2], z: p[2], r: 0.45, color: cpkColor(atomicNumber(s.el)) });
  }
  return out;
}

/** Lennard-Jones particles (reduced units) */
export function ljAtoms(x: ArrayLike<number>, N: number): ProjAtom[] {
  return Array.from({ length: N }, (_, i) => ({ x: x[3 * i] + 0.15 * x[3 * i + 2], y: x[3 * i + 1] + 0.1 * x[3 * i + 2], z: x[3 * i + 2], r: 0.42, color: '#7df9ff' }));
}

/** The Lennard-Jones fluid without WebGL: the same simulation, advanced on a timer instead of the 3D frame loop. */
export function LJFlat({ sim, running, speed, target }: { sim: { current: LJState }; running: boolean; speed: number; target: number }) {
  const [, setN] = useState(0);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => { advance(sim.current, 0.1 * speed, 0.004, target); setN((k) => k + 1); }, 100);
    return () => clearInterval(id);
  }, [sim, running, speed, target]);
  const s = sim.current;
  return <ProjectionSvg atoms={ljAtoms(s.x, s.N)} label={`Lennard-Jones fluid, ${s.N} atoms`} testid="atomic-s9-phases-lj-flat" />;
}

/**
 * The lab without WebGL: the same structure from the front. Clicking an atom applies the active tool, as the 3D
 * scene does (grow, bond, charge, replace, delete, duplicate); with an empty structure a button places the first atom.
 * Every edit goes through the lab's own store, so undo and strict-mode validation work as in 3D.
 */
export function LabFlat() {
  const lab = useLab();
  const { s, tool, Z } = lab;
  const pick = (i: number) => {
    const st = useLab.getState(), sym = ELEMENTS[st.Z - 1].symbol;
    if (st.tool === 'grow') st.apply(addBondedAtom(st.s, i, st.Z), `add ${sym}`);
    else if (st.tool === 'bond') { if (st.pendingAtom === null) st.set({ pendingAtom: i, notice: 'Now click the second atom.' }); else { if (st.pendingAtom !== i) st.apply(toggleBond(st.s, st.pendingAtom, i), 'bond'); st.set({ pendingAtom: null }); } }
    else if (st.tool === 'charge') st.apply(cycleCharge(st.s, i), 'charge');
    else if (st.tool === 'replace') st.apply(replaceElement(st.s, i, st.Z), `replace with ${sym}`);
    else if (st.tool === 'delete') st.apply(deleteAtom(st.s, i), 'delete');
    else if (st.tool === 'duplicate') st.apply(duplicateFragment(st.s, i, [3.5, 0, 0]), 'duplicate');
    else st.set({ notice: 'This tool needs the 3D view (dragging); grow, bond, charge, replace, delete and duplicate work here.' });
  };
  return (
    <FlatStage>
      <div style={{ pointerEvents: 'auto', textAlign: 'center' }}>
        {s.atoms.length === 0
          ? <button className="chip" onClick={() => lab.apply(addAtom(s, Z, [0, 0, 0]), `place ${ELEMENTS[Z - 1].symbol}`)} data-testid="atomic-s9-lab-place">Place one {ELEMENTS[Z - 1].symbol} atom (flat view)</button>
          : <ProjectionSvg atoms={molAtoms(s.atoms)} bonds={s.bonds.map((b) => [b.a, b.b] as [number, number])} label={`Structure being built, ${s.atoms.length} atoms`} selected={lab.pendingAtom !== null ? [lab.pendingAtom] : []} onPick={pick} testid="atomic-s9-lab-flat" />}
        <p className="note">Flat view (no WebGL): tool “{tool}” applies when you click an atom.</p>
      </div>
    </FlatStage>
  );
}
