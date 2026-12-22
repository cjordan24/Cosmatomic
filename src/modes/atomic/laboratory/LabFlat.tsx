/**
 * The lab without WebGL: the structure seen from the front, with every tool of the 3D scene. Click an atom or a bond to
 * apply the tool, click empty space to place an atom, drag to move an atom or a whole fragment in the plane of the
 * screen (depth is kept), pick a bond to rotate about it with the panel's slider. Atoms and bonds take the keyboard as
 * well: Tab to one, Enter applies the tool, and with a move tool the arrow keys shift it by 0.1 Å.
 * Every edit goes through the lab's own store, so undo and strict-mode validation work as in 3D.
 */
import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { ELEMENTS } from '../atoms/elements';
import { cpkColor } from '@/rendering/colors';
import { FlatStage, molAtoms } from '../molecules/ProjectionSvg';
import { projectAtoms, type AtomFrame } from '../s9/s9model';
import { addAtom, type Structure } from './builder';
import { useLab } from './store';
import { applyToAtom, applyToBond, carried, isBondTool, isMoveTool, shifted } from './tools';

const W = 520, H = 420, PAD = 28;
/** window on the structure: its middle and width (Å), never tighter than 6 Å, with room to drag */
export function labFrame(s: Structure): AtomFrame {
  if (!s.atoms.length) return { x: 0, y: 0, span: 6 };
  const xs = s.atoms.map((a) => a.x), ys = s.atoms.map((a) => a.y), lo = [Math.min(...xs), Math.min(...ys)], hi = [Math.max(...xs), Math.max(...ys)];
  return { x: (lo[0] + hi[0]) / 2, y: (lo[1] + hi[1]) / 2, span: Math.max(6, hi[0] - lo[0] + 2.5, hi[1] - lo[1] + 2.5) };
}

export function LabFlat() {
  const lab = useLab();
  const { s, tool, Z, pendingAtom, selectedBond } = lab;
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ idx: number[]; from: Structure; at: [number, number]; moved: boolean } | null>(null);
  // the window stays put while something is being dragged or rotated, so the drawing does not chase the pointer
  const held = useRef<AtomFrame>(labFrame(s));
  if (!drag.current && selectedBond === null) held.current = labFrame(s);
  const frame = held.current, perPx = frame.span / (Math.min(W, H) - 2 * PAD);
  const pts = projectAtoms(molAtoms(s.atoms), W, H, PAD, frame);
  const at = new Map(pts.map((p) => [p.i, p]));

  /** pointer → position in Å in the plane of the screen */
  const place = (e: { clientX: number; clientY: number }): [number, number] => {
    const r = svg.current!.getBoundingClientRect(), k = Math.max(W / r.width, H / r.height); // the drawing is letterboxed in its box
    return [frame.x + (e.clientX - r.left - r.width / 2) * k * perPx, frame.y - (e.clientY - r.top - r.height / 2) * k * perPx];
  };
  const down = (i: number, e: PointerEvent) => {
    if (!isMoveTool(tool)) return;
    e.preventDefault(); svg.current?.setPointerCapture(e.pointerId);
    drag.current = { idx: carried(s, i, tool), from: s, at: place(e), moved: false };
  };
  const move = (e: PointerEvent) => {
    const d = drag.current; if (!d) return;
    const [x, y] = place(e); d.moved = true;
    lab.preview(shifted(d.from, d.idx, [x - d.at[0], y - d.at[1], 0]));
  };
  const up = () => { const d = drag.current; if (!d) return; drag.current = null; if (d.moved) lab.commit(d.from); };
  const background = (e: { clientX: number; clientY: number }) => {
    if (tool === 'grow' || s.atoms.length === 0) { const [x, y] = place(e); lab.apply(addAtom(s, Z, [x, y, 0]), `place ${ELEMENTS[Z - 1].symbol}`); }
    lab.set({ pendingAtom: null, selectedBond: null });
  };
  const keyAtom = (i: number, e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); applyToAtom(i); return; }
    const step = ({ ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] } as Record<string, [number, number]>)[e.key];
    if (!step || !isMoveTool(tool)) return;
    e.preventDefault(); lab.preview(shifted(s, carried(s, i, tool), [step[0], step[1], 0])); lab.commit(s);
  };
  const name = (i: number) => `${ELEMENTS[s.atoms[i].Z - 1].name} ${i + 1}`;
  const bonds = isBondTool(tool);

  return (
    <FlatStage>
      <div style={{ pointerEvents: 'auto', textAlign: 'center' }}>
        {s.atoms.length === 0 && <button className="chip" onClick={() => lab.apply(addAtom(s, Z, [0, 0, 0]), `place ${ELEMENTS[Z - 1].symbol}`)} data-testid="atomic-s9-lab-place">Place one {ELEMENTS[Z - 1].symbol} atom (flat view)</button>}
        {s.atoms.length > 0 && (
          <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Structure being built, ${s.atoms.length} atoms (flat view from the front)`} className="atomic-s9-svg" data-testid="atomic-s9-lab-flat"
            style={{ touchAction: isMoveTool(tool) ? 'none' : undefined }} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <rect width={W} height={H} fill="transparent" onClick={background} />
            {s.bonds.map((b, k) => {
              const p = at.get(b.a)!, q = at.get(b.b)!, len = Math.hypot(q.cx - p.cx, q.cy - p.cy) || 1, nx = -(q.cy - p.cy) / len, ny = (q.cx - p.cx) / len;
              const on = k === selectedBond, off = b.order === 2 ? [-3, 3] : b.order === 3 ? [-5, 0, 5] : [0];
              return (
                <g key={k} data-testid={`atomic-s9-lab-flat-bond-${k}`} {...(bonds ? { role: 'button', tabIndex: 0, 'aria-label': `Bond ${name(b.a)} to ${name(b.b)}, order ${b.order}${on ? ', selected' : ''}`, onClick: () => applyToBond(k), onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); applyToBond(k); } }, style: { cursor: 'pointer' } } : {})}>
                  {off.map((o) => <line key={o} x1={p.cx + nx * o} y1={p.cy + ny * o} x2={q.cx + nx * o} y2={q.cy + ny * o} stroke={on ? '#ffd84a' : '#8a94b8'} strokeWidth={on ? 4 : 2.5} />)}
                  {bonds && <line x1={p.cx} y1={p.cy} x2={q.cx} y2={q.cy} stroke="transparent" strokeWidth={18} />}
                </g>
              );
            })}
            {pts.map((p) => {
              const a = s.atoms[p.i], on = p.i === pendingAtom;
              return (
                <g key={p.i} role="button" tabIndex={0} aria-label={name(p.i)} style={{ cursor: isMoveTool(tool) ? 'grab' : 'pointer' }} data-testid={`atomic-s9-lab-flat-atom-${p.i}`}
                  onClick={() => applyToAtom(p.i)} onPointerDown={(e) => down(p.i, e)} onKeyDown={(e) => keyAtom(p.i, e)}>
                  <circle cx={p.cx} cy={p.cy} r={p.r} fill={cpkColor(a.Z)} stroke={on ? '#ffd84a' : '#0b1020'} strokeWidth={on ? 3 : 1} />
                  {(a.Z !== 1 || a.charge !== 0) && <text x={p.cx + p.r + 2} y={p.cy - p.r + 2} fontSize={13} fill={a.charge ? '#f5c76b' : '#e6ecff'} pointerEvents="none">{ELEMENTS[a.Z - 1].symbol}{a.charge ? (a.charge > 0 ? '⁺' : '⁻') : ''}</text>}
                </g>
              );
            })}
          </svg>
        )}
        <p className="note">Flat view from the front: {isMoveTool(tool) ? 'drag an atom, or focus it and use the arrow keys (depth is kept).' : tool === 'rotate' ? 'pick a bond, then turn it with the slider in the panel.' : `“${tool}” applies when you click an atom${bonds ? ' or a bond' : ''}.`}</p>
      </div>
    </FlatStage>
  );
}
