/** The same colony without WebGL (Phase 36): cells projected onto a 2D canvas, far ones first, about 15 frames a second. */
import { useEffect, useRef } from 'react';
import type { FieldProps } from './CellField';
import { makeEmbedding, placement } from './embed';
import { Drawn } from './look';
import { ease, fit, HALF } from './orbit';

const FRAME = 1000 / 15;

export function FlatField({ colony, preset, orbit, running, drift, wake, onGeneration }: FieldProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const clock = useRef({ time: 0, step: 0 });
  useEffect(() => {
    const canvas = ref.current, g = canvas?.getContext('2d'); if (!canvas || !g) return;
    const embed = makeEmbedding(preset.sim, preset.surface), drawn = new Drawn(colony, preset).collect(), at = placement(), c = clock.current;
    const round = preset.look.cell === 'sphere';
    let timer = 0, last = performance.now();
    const paint = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1), w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      const ca = Math.cos(orbit.az), sa = Math.sin(orbit.az), ce = Math.cos(orbit.el), se = Math.sin(orbit.el), f = h / 2 / HALF, far = orbit.dist * fit(orbit, preset.reach, w, h), mix = running ? c.step : 1;
      const list: [depth: number, x: number, y: number, size: number, k: number][] = [];
      for (let k = 0; k < drawn.count; k++) {
        const { p, s } = embed.at(drawn.site[k], c.time, colony.head, c.step, at);
        const x = p[0] * ca - p[2] * sa, z0 = p[0] * sa + p[2] * ca, y = p[1] * ce - z0 * se, d = far - (p[1] * se + z0 * ce);
        if (d > 0.5) list.push([d, w / 2 + (x * f) / d, h / 2 - (y * f) / d, (s * preset.look.fill * (drawn.grow[2 * k] * (1 - mix) + drawn.grow[2 * k + 1] * mix) * f) / d, k]);
      }
      list.sort((a, b) => b[0] - a[0]);
      for (const [d, x, y, size, k] of list) {
        const shade = Math.min(1, Math.max(0.25, 1.25 - (d - far + 5) / 12)), col = drawn.colour;
        g.fillStyle = `rgb(${[0, 1, 2].map((i) => Math.round(255 * shade * col[3 * k + i])).join(' ')})`;
        if (round) { g.beginPath(); g.arc(x, y, size / 2, 0, Math.PI * 2); g.fill(); } else g.fillRect(x - size / 2, y - size / 2, size, size);
      }
    };
    const frame = () => {
      timer = 0;
      const now = performance.now(), dt = Math.min(0.2, (now - last) / 1000); last = now;
      if (running) { c.time += dt; c.step += dt * preset.rate; if (c.step >= 1) { c.step = 0; colony.advance(); drawn.collect(); onGeneration(); } }
      const moving = ease(orbit, dt, running ? drift : 0);
      paint();
      if (running || moving) timer = window.setTimeout(frame, FRAME);
    };
    wake.current = () => { if (!timer) { last = performance.now(); timer = window.setTimeout(frame, 0); } };
    const seen = new ResizeObserver(() => wake.current()); seen.observe(canvas);
    wake.current();
    return () => { clearTimeout(timer); seen.disconnect(); wake.current = () => {}; };
  }, [colony, preset, orbit, running, drift, wake, onGeneration]);
  return <canvas ref={ref} className="automaton-flat" aria-hidden="true" />;
}
