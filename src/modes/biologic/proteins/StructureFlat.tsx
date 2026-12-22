/**
 * A PDB structure without WebGL: the same trace or atoms, coordinates and colours as the 3D scene, drawn on a 2D canvas
 * from the back to the front. It turns with buttons or by dragging.
 */
import { useCallback, useMemo } from 'react';
import { FlatCanvas, type FlatDraw } from '@/rendering/flat/FlatCanvas';
import { projector } from '@/rendering/flat/project';

export interface FlatChain { points: [number, number, number][]; colors: string[] }
export interface FlatAtom { p: [number, number, number]; color: string }
export function StructureFlat({ chains, atoms, atomRadius, label }: { chains: FlatChain[]; atoms: FlatAtom[]; atomRadius: number; label: string }) {
  const reach = useMemo(() => {
    let r = 0.1;
    for (const c of chains) for (const p of c.points) r = Math.max(r, Math.hypot(...p));
    for (const a of atoms) r = Math.max(r, Math.hypot(...a.p));
    return r;
  }, [chains, atoms]);
  const draw = useCallback<FlatDraw>((g, w, h, cam) => {
    const P = projector(cam), s = (Math.min(w, h) / 2 / (reach * 1.08)) * cam.zoom, X = (x: number) => w / 2 + x * s, Y = (y: number) => h / 2 - y * s;
    const items: { z: number; paint: () => void }[] = [];
    const dim = (z: number) => 0.45 + 0.55 * Math.min(1, Math.max(0, (z / reach + 1) / 2)); // farther parts are fainter
    for (const c of chains) {
      const q = c.points.map((p) => P(...p));
      for (let i = 1; i < q.length; i++) {
        const [a, b] = [q[i - 1], q[i]], z = (a[2] + b[2]) / 2;
        items.push({ z, paint: () => { g.globalAlpha = dim(z); g.strokeStyle = c.colors[i]; g.lineWidth = Math.max(1.5, 0.16 * s); g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.stroke(); } });
      }
    }
    for (const a of atoms) {
      const q = P(...a.p);
      items.push({ z: q[2], paint: () => { g.globalAlpha = dim(q[2]); g.fillStyle = a.color; g.beginPath(); g.arc(X(q[0]), Y(q[1]), Math.max(1.2, atomRadius * s), 0, 2 * Math.PI); g.fill(); } });
    }
    g.lineCap = 'round';
    items.sort((a, b) => a.z - b.z).forEach((i) => i.paint());
  }, [chains, atoms, atomRadius, reach]);
  return <FlatCanvas fill="stage" label={label} draw={draw} testid="bio-protein-flat" />;
}
