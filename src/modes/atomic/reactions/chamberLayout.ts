/**
 * Schematic layout for the chamber's 3D view (Phase 32, atomic). Pure TypeScript.
 *
 * NOT a geometry: each formula unit is drawn as a small cluster of its atoms (one sphere per atom, spread evenly on a
 * little sphere), and the clusters sit on a regular grid, grouped by species. Positions say nothing about bond lengths,
 * angles, packing or motion. Geometry optimisation lives in the 3D lab (VGFF-1), physical motion in the molecule
 * view's molecular dynamics.
 */
import type { ChamberSetup, ChamberState } from './chamber';

export interface PlacedAtom { el: string; x: number; y: number; z: number }
export interface PlacedUnit { species: string; side: 'reactant' | 'product'; cx: number; cy: number; cz: number }
export interface BoxLayout { atoms: PlacedAtom[]; units: PlacedUnit[]; side: number }

export const UNIT_SPACING = 1;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));

/** Atom list of one formula unit, in a stable order (Hill-like: C, H, then alphabetical). */
export function unitAtoms(atoms: Map<string, number>): string[] {
  const keys = [...atoms.keys()].sort((a, b) => (a === 'C' ? -1 : b === 'C' ? 1 : a === 'H' ? -1 : b === 'H' ? 1 : a.localeCompare(b)));
  return keys.flatMap((k) => Array<string>(atoms.get(k) ?? 0).fill(k));
}

/** Offsets of n atoms on a small sphere (Fibonacci spiral); one atom sits at the centre. */
export function clusterOffsets(n: number): [number, number, number][] {
  if (n <= 1) return [[0, 0, 0]];
  const r = 0.1 + 0.11 * Math.cbrt(n);
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n, rad = Math.sqrt(1 - y * y), th = GOLDEN * i;
    return [r * Math.cos(th) * rad, r * y, r * Math.sin(th) * rad];
  });
}

/** Clusters for one chamber state, on a cubic grid centred on the origin. */
export function layoutBox(s: ChamberSetup, st: ChamberState): BoxLayout {
  const list: { x: ChamberSetup['reactants'][number]; side: 'reactant' | 'product'; n: number }[] = [
    ...s.reactants.map((x, i) => ({ x, side: 'reactant' as const, n: st.reactants[i] })),
    ...s.products.map((x, i) => ({ x, side: 'product' as const, n: st.products[i] })),
  ].filter((e) => e.x.counted && e.n > 0);
  const total = list.reduce((t, e) => t + e.n, 0);
  const g = Math.max(1, Math.ceil(Math.cbrt(total)));
  const half = ((g - 1) * UNIT_SPACING) / 2;
  const atoms: PlacedAtom[] = [];
  const units: PlacedUnit[] = [];
  let slot = 0;
  for (const e of list) {
    const order = unitAtoms(e.x.parsed.atoms);
    const offs = clusterOffsets(order.length);
    for (let u = 0; u < e.n; u++, slot++) {
      const ix = slot % g, iy = Math.floor(slot / (g * g)), iz = Math.floor(slot / g) % g;
      const cx = ix * UNIT_SPACING - half, cy = iy * UNIT_SPACING - half, cz = iz * UNIT_SPACING - half;
      units.push({ species: e.x.raw, side: e.side, cx, cy, cz });
      order.forEach((el, k) => atoms.push({ el, x: cx + offs[k][0], y: cy + offs[k][1], z: cz + offs[k][2] }));
    }
  }
  return { atoms, units, side: g * UNIT_SPACING };
}
