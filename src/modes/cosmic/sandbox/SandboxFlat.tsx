/**
 * The gravity sandbox without WebGL: the same live simulation, advanced on a timer by the same code as the 3D scene and
 * drawn on a 2D canvas (bodies, trails, names, reference positions, Lagrange points, arrows and the potential map).
 */
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { FlatCanvas, type FlatDraw } from '@/rendering/flat/FlatCanvas';
import { cameraFrom, projector } from '@/rendering/flat/project';
import { heliocentric } from '../solar-system/ephemeris';
import { arrowLength, paintPotential, POTENTIAL_N } from './instruments';
import { advanceLive, AU, bodySize, type Live, type SceneProps } from './live';
import { accelerations, lagrangePoints } from './nbody';

const START = cameraFrom([0, 2.2, 1.4]);

export function SandboxFlat(p: SceneProps) {
  const now = useRef(p); now.current = p;
  const { live, running } = p;
  const carry = useRef(0);
  useEffect(() => {
    if (!running) return;
    let last = performance.now(), told = 0;
    const id = setInterval(() => {
      const t = performance.now(), q = now.current;
      carry.current = advanceLive(q.live.current, carry.current, (t - last) / 1000, q);
      last = t;
      if (t - told > 120) { told = t; q.onTick(); }
    }, 33);
    return () => clearInterval(id);
  }, [running]);
  const map = useMemo(() => { const c = document.createElement('canvas'); c.width = c.height = POTENTIAL_N; return { c, at: 0, live: null as Live | null }; }, []);

  const draw = useCallback<FlatDraw>((g, w, h, cam) => {
    const q = now.current, L = q.live.current, ext = L.extentAu, P = projector(cam), s = (Math.min(w, h) / 2 / (ext * 1.15)) * cam.zoom;
    /** physics km (z north) → canvas */
    const at = (x: ArrayLike<number>): [number, number] => { const [a, b] = P(x[0] / AU, x[2] / AU, -x[1] / AU); return [w / 2 + a * s, h / 2 - b * s]; };
    const scene = (x: number, y: number, z: number): [number, number] => { const [a, b] = P(x, y, z); return [w / 2 + a * s, h / 2 - b * s]; };
    g.fillStyle = '#020309'; g.fillRect(0, 0, w, h);
    if (q.showField) {
      const t = performance.now();
      if (t - map.at > 400 || map.live !== L) { map.at = t; map.live = L; paintPotential(map.c.getContext('2d')!, L.sim, ext); }
      const half = ext * 1.6, [ox, oy] = scene(-half, 0, -half), [ax, ay] = scene(half, 0, -half), [bx, by] = scene(-half, 0, half), N = POTENTIAL_N;
      g.save(); g.globalAlpha = q.fieldOpacity; g.transform((ax - ox) / N, (ay - oy) / N, (bx - ox) / N, (by - oy) / N, ox, oy); g.drawImage(map.c, 0, 0); g.restore();
    }
    const R = Math.ceil(ext * 3), line = (a: [number, number], b: [number, number]) => { g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
    g.strokeStyle = '#12203c'; g.lineWidth = 1;
    if (R <= 60) for (let i = -R; i <= R; i++) { line(scene(i, 0, -R), scene(i, 0, R)); line(scene(-R, 0, i), scene(R, 0, i)); }
    for (const b of L.sim.bodies) {
      const tr = L.trails.get(b.id), n = L.trailN.get(b.id) ?? 0;
      if (!tr || n < 2) continue;
      g.strokeStyle = b.color || '#888'; g.globalAlpha = 0.55; g.beginPath();
      for (let i = 0; i < n; i++) { const [x, y] = scene(tr[3 * i], tr[3 * i + 1], tr[3 * i + 2]); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke(); g.globalAlpha = 1;
    }
    if (q.compare) {
      const sun = L.sim.bodies.find((b) => b.id === 'sun')?.x ?? [0, 0, 0];
      g.strokeStyle = '#ffffff'; g.setLineDash([2, 2]);
      for (const b of L.sim.bodies) {
        if (b.id === 'sun') continue;
        const ref = heliocentric(b.id, q.jd0 + L.sim.t / 86400), [x, y] = at([ref[0] + sun[0], ref[1] + sun[1], ref[2] + sun[2]]);
        g.beginPath(); g.arc(x, y, Math.max(4, ext * 0.016 * s), 0, 2 * Math.PI); g.stroke();
      }
      g.setLineDash([]);
    }
    if (q.showVectors) {
      const acc = accelerations(L.sim.bodies), vmax = Math.max(1e-12, ...L.sim.bodies.map((b) => Math.hypot(...b.v))), amax = Math.max(1e-30, ...acc.map((a) => Math.hypot(...a)));
      const arrow = (from: number[], d: number[], max: number, color: string) => {
        const m = Math.hypot(...d); if (!(m > 0)) return;
        const len = arrowLength(m, max, ext) * AU, [x0, y0] = at(from), [x1, y1] = at(from.map((v, k) => v + (d[k] / m) * len)), a = Math.atan2(y1 - y0, x1 - x0), k = Math.min(7, Math.hypot(x1 - x0, y1 - y0) * 0.3);
        g.strokeStyle = g.fillStyle = color; g.lineWidth = 1.5; line([x0, y0], [x1, y1]);
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - k * Math.cos(a - 0.45), y1 - k * Math.sin(a - 0.45)); g.lineTo(x1 - k * Math.cos(a + 0.45), y1 - k * Math.sin(a + 0.45)); g.fill();
      };
      L.sim.bodies.forEach((b, i) => { arrow(b.x, b.v, vmax, '#7df9ff'); arrow(b.x, acc[i], amax, '#f5c76b'); });
    }
    g.font = '11px system-ui, sans-serif';
    const deep = (x: number[]) => P(x[0] / AU, x[2] / AU, -x[1] / AU)[2];
    for (const b of [...L.sim.bodies].sort((a, c) => deep(a.x) - deep(c.x))) {
      const [x, y] = at(b.x), r = Math.max(2.5, bodySize(b.mass, ext) * s);
      g.fillStyle = b.color || '#ccc'; g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.fill();
      g.fillStyle = '#c9d1e8'; g.fillText(b.name, x + r + 4, y - r);
    }
    const [a, b] = q.showL && q.lPair ? q.lPair.map((id) => L.sim.bodies.find((x) => x.id === id)) : [];
    if (a && b) for (const pt of lagrangePoints(a, b)) {
      const [x, y] = at(pt.x);
      g.fillStyle = '#b18cff'; g.fillRect(x - 3, y - 3, 6, 6); g.fillText(pt.name, x + 6, y - 5);
    }
  }, [map]);
  return <FlatCanvas fill="page" animate label={`Gravity sandbox: ${live.current.sim.bodies.map((b) => b.name).join(', ')}`} draw={draw} start={START} resetKey={live.current.extentAu} testid="cosmic-sandbox-flat" />;
}
