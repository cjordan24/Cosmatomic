/** What the lab's tools do to an atom or a bond that was clicked: shared by the 3D scene and the flat view. */
import { ELEMENTS } from '../atoms/elements';
import { addBondedAtom, bondInRing, cycleCharge, deleteAtom, deleteBond, duplicateFragment, fragmentOf, moveAtom, replaceElement, toggleBond, translateAtoms, type Structure } from './builder';
import { useLab, type Tool } from './store';
import type { Vec3 } from '@/core/mathematics/vec3';

export const isBondTool = (t: Tool) => t === 'bond' || t === 'delete' || t === 'rotate';
export const isMoveTool = (t: Tool) => t === 'move' || t === 'move-fragment';

export function applyToAtom(i: number): void {
  const st = useLab.getState(), sym = ELEMENTS[st.Z - 1].symbol;
  switch (st.tool) {
    case 'grow': st.apply(addBondedAtom(st.s, i, st.Z), `add ${sym}`); break;
    case 'bond':
      if (st.pendingAtom === null) st.set({ pendingAtom: i, notice: 'Now click the second atom (click a bonded pair again to cycle 1 → 2 → 3).' });
      else { if (st.pendingAtom !== i) st.apply(toggleBond(st.s, st.pendingAtom, i), 'bond'); st.set({ pendingAtom: null }); }
      break;
    case 'charge': st.apply(cycleCharge(st.s, i), 'charge'); break;
    case 'replace': st.apply(replaceElement(st.s, i, st.Z), `replace with ${sym}`); break;
    case 'delete': st.apply(deleteAtom(st.s, i), 'delete'); break;
    case 'duplicate': st.apply(duplicateFragment(st.s, i, [3.5, 0, 0]), 'duplicate'); break;
    default: break;
  }
}

export function applyToBond(k: number): void {
  const st = useLab.getState(), b = st.s.bonds[k];
  if (st.tool === 'delete') st.apply(deleteBond(st.s, k), 'delete bond');
  else if (st.tool === 'bond') st.apply(toggleBond(st.s, b.a, b.b), 'bond order');
  else if (st.tool === 'rotate') {
    if (bondInRing(st.s, k)) st.set({ notice: 'Ring bonds cannot be rotated.', selectedBond: null });
    else st.set({ selectedBond: k, notice: null });
  }
}

/** the atoms a drag that starts on atom `i` carries with it */
export const carried = (s: Structure, i: number, tool: Tool): number[] => (tool === 'move' ? [i] : fragmentOf(s, i));
/** `from` with the carried atoms moved by `delta` (Å) */
export function shifted(from: Structure, idx: number[], delta: Vec3): Structure {
  if (idx.length !== 1) return translateAtoms(from, idx, delta);
  const a = from.atoms[idx[0]];
  return moveAtom(from, idx[0], [a.x + delta[0], a.y + delta[1], a.z + delta[2]]);
}
