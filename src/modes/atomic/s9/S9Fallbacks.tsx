/**
 * Phase 32, Stage 9 (atomic): flat drawings of the routes that already had a 3D viewport (molecules, lab, materials,
 * the Lennard-Jones fluid). Each is a view down the z axis of the SAME atom positions the 3D scene draws (back atoms
 * first; crystals and the fluid are tilted slightly so stacked atoms do not hide each other), shown when WebGL is missing or `gl=off`. Atoms with an index can be clicked.
 */
import { useEffect, useState } from 'react';
import { advance, type LJState } from '../phases/lj';
import { cpkColor } from '@/rendering/colors';
import { atomicNumber, toCartesian, type Crystal } from '../materials/crystal';
import { FlatStage, ProjectionSvg, molAtoms } from '../molecules/ProjectionSvg';
import type { ProjAtom } from './s9model';

export { FlatStage, ProjectionSvg, molAtoms };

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
