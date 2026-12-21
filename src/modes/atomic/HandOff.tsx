/**
 * Phase 32 (atomic): context hand-off strips. Ordinary links (context.ts builds the addresses), so every step survives
 * reload, Back and sharing. Mounted with one line each from the periodic table, the element page and the lab.
 */
import { useEffect } from 'react';
import { useRoute } from '@/shared/router';
import { getElement } from './atoms/elements';
import { addAtom } from './laboratory/builder';
import { useLab } from './laboratory/store';
import { ATOMIC_LIFE_HREF, backLabel, chamberHref, currentPath, elementHref, labHref, safeBack, tableHref, validZ } from './context';
import './handoff.css';

const nameOf = (Z: number) => getElement(Z)?.name;

/** Periodic table: the element selected by `?sel=` (set by every "Back to … in the periodic table" link). */
export function TableHandOff() {
  const { query } = useRoute();
  const Z = validZ(query.get('sel'));
  const color = query.get('color');
  const e = Z ? getElement(Z) : undefined;
  useEffect(() => {
    if (Z) document.querySelector<HTMLButtonElement>(`.ptable [data-z="${Z}"]`)?.focus({ preventScroll: true });
  }, [Z]);
  const here = tableHref(Z, color);
  return (
    <div className="atomic-handoff" data-testid="atomic-table-handoff">
      {e ? (
        <>
          <span>Selected: <strong>{e.name}</strong> ({e.symbol}, Z = {e.Z}).</span>
          <a href={`#${elementHref(e.Z, here)}`} data-testid="atomic-handoff-atom">Open {e.symbol} in the atom viewer</a>
          <a href={`#${labHref(e.Z, here)}`} data-testid="atomic-handoff-lab">Open {e.symbol} in the 3D lab</a>
          <a href={`#${tableHref(null, color)}`}>Clear selection</a>
        </>
      ) : <span className="note">Choose an element to open it in the atom viewer; from there it can go to the 3D lab and back.</span>}
      <span style={{ flex: 1 }} />
      <a href={`#${chamberHref()}`} data-testid="atomic-chamber-link">Reaction chamber</a>
      <a href={ATOMIC_LIFE_HREF} data-testid="atomic-life-link">Game of Life experiment</a>
    </div>
  );
}

/** Element page (the atom viewer): back to where the reader came from, and on to the 3D lab. */
export function ElementHandOff({ Z }: { Z: number }) {
  const { path, query } = useRoute();
  const e = getElement(Z);
  if (!e) return null;
  const back = safeBack(query.get('back'), tableHref(Z, null))!;
  const here = currentPath(path, query);
  return (
    <div className="atomic-handoff" data-testid="atomic-element-handoff">
      <a href={`#${back}`} data-testid="atomic-handoff-back">{backLabel(back, nameOf)}</a>
      <a href={`#${labHref(Z, here)}`} data-testid="atomic-handoff-lab">Open {e.symbol} in the 3D lab</a>
      <span className="note" style={{ flexBasis: '100%', margin: 0 }}>Schematic: the shell model and the nucleus packing. Approximate: the probability cloud and orbitals for more than one electron (hydrogenic with Slater charges). The lab's first geometry is a guess until it is optimised.</span>
    </div>
  );
}

/** Lab: `?el=` picks that element in the palette; the reader may place one atom; "Back to …" returns. */
export function LabHandOff() {
  const { query } = useRoute();
  const Z = validZ(query.get('el'));
  const back = Z ? safeBack(query.get('back'), elementHref(Z)) : null;
  const set = useLab((s) => s.set);
  useEffect(() => { if (Z) set({ Z }); }, [Z, set]);
  if (!Z || !back) return null;
  const e = getElement(Z)!;
  const place = () => {
    const { s, apply } = useLab.getState();
    const x = s.atoms.length ? Math.max(...s.atoms.map((a) => a.x)) + 2.5 : 0;
    apply(addAtom(s, Z, [x, 0, 0]), `place ${e.symbol}`);
  };
  return (
    <div className="atomic-handoff" data-testid="atomic-lab-handoff">
      <span>From {e.name}: {e.symbol} is picked in the element palette.</span>
      <button className="chip" onClick={place} data-testid="atomic-lab-place">Place one {e.symbol} atom</button>
      <a href={`#${back}`} data-testid="atomic-handoff-back">{backLabel(back, nameOf)}</a>
      <span className="note" style={{ flexBasis: '100%', margin: 0 }}>Your current structure is kept; placing an atom is one undoable edit.</span>
    </div>
  );
}
