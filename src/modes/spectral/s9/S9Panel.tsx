/**
 * Phase 32, Stage 9 (spectral): the 3D view mounted at the foot of every spectral route and tab.
 *
 * Closed by default (one button, so the existing page and its tests are unchanged); `do=3d` in the address opens it
 * directly. One control writes the route's EXISTING query key (so the tab's own drawing and readouts follow it too),
 * the scene and a linked readout change with it, Reset clears that key. The 3D part is lazy-loaded; without WebGL (or
 * with gl=off) the same layers are drawn as an SVG. Nothing is stored or sent, and nothing makes sound.
 */
import { lazy, Suspense, useMemo } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { use3DAvailable } from '@/rendering/Scene3D';
import { formatSig } from '@/core/units/units';
import { heightColour, project, rgbCss, type S9Result, type S9Spec } from './spec';
import './s9.css';

const S9Scene3D = lazy(() => import('./S9Scene3D'));

export type S9Control =
  | { key: string; label: string; unit?: string; def: number; value: number; min: number; max: number; step?: number; log?: boolean }
  | { key: string; label: string; def: string; value: string; options: [string, string][] };

export interface S9PanelProps {
  /** route slug as in App.tsx ('atlas' for #/spectral) */
  route: string;
  tab?: string;
  /** what the 3D view shows, a few words */
  title: string;
  control: S9Control;
  /** builds the scene from the tab's current state; called only while the view is open */
  build: () => S9Result;
  /** extra value the scene depends on besides the address (data that arrives later, e.g. a worker's map) */
  dep?: unknown;
}

/** the 2D fallback: the same layers as the 3D scene, as an SVG (top view with a surface, oblique front view without) */
export function S9Fallback({ spec, label }: { spec: S9Spec; label: string }) {
  const W = 320, H = 200, top = spec.layers.some((l) => l.kind === 'surface');
  const P = (p: [number, number, number]) => project(p, top, W, H);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label} (flat drawing)`} className="s9-flat">
      <rect x={0} y={0} width={W} height={H} fill="#0b0f1c" />
      {spec.layers.map((l, k) => {
        if (l.kind === 'surface') {
          const cw = (W - 24) / l.nx, ch = (H - 24) / l.nz;
          return <g key={k}>{l.v.map((v, i) => <rect key={i} x={12 + (i % l.nx) * cw} y={12 + Math.floor(i / l.nx) * ch} width={cw + 0.5} height={ch + 0.5} fill={rgbCss(heightColour(v, l.signed))} />)}</g>;
        }
        if (l.kind === 'curve') {
          const pts = l.pts.map((p) => (top ? P([p[0], 0, p[2]]) : P(p)));
          return <polyline key={k} points={pts.map((q) => q.join(',')).join(' ')} fill="none" stroke={l.color} strokeWidth={1.5} />;
        }
        if (l.kind === 'bars') return <g key={k}>{l.bars.map((b, i) => { const [x0, y0] = P([b.at[0], 0, b.at[1]]), [, y1] = P([b.at[0], top ? 0 : b.h, b.at[1]]); return top ? <circle key={i} cx={x0} cy={y0} r={2 + 6 * b.h} fill={b.color} /> : <line key={i} x1={x0} y1={y0} x2={x0} y2={y1} stroke={b.color} strokeWidth={4} />; })}</g>;
        if (l.kind === 'point') { const [x, y] = P(top ? [l.at[0], 0, l.at[2]] : l.at); return <g key={k}><circle cx={x} cy={y} r={4} fill={l.color} />{l.label && <text x={x + 6} y={y - 5} fill={l.color} fontSize={10}>{l.label}</text>}</g>; }
        // radial: the φ = 0 cut (the plane containing the pattern's axis), drawn as a polar curve
        const cx = W / 2, cy = H / 2, s = Math.min(W, H) * 0.42;
        const pts: string[] = [];
        for (let a = 0; a < l.nT; a++) { const th = (Math.PI * a) / (l.nT - 1), r = l.r[a * l.nP] * s; pts.push(`${cx + r * Math.sin(th)},${cy - r * Math.cos(th)}`); }
        for (let a = l.nT - 1; a >= 0; a--) { const th = (Math.PI * a) / (l.nT - 1), r = l.r[a * l.nP + Math.floor(l.nP / 2)] * s; pts.push(`${cx - r * Math.sin(th)},${cy - r * Math.cos(th)}`); }
        return <polygon key={k} points={pts.join(' ')} fill="none" stroke={l.color} strokeWidth={1.5} />;
      })}
      <text x={W - 12} y={H - 3} textAnchor="end" fill="#9fb0d8" fontSize={9}>{top ? `${spec.axes[0]} → · ${spec.axes[2]} ↓ · colour = ${spec.axes[1]}` : `${spec.axes[0]} → · ${spec.axes[1]} ↑`}</text>
    </svg>
  );
}

export function S9Panel({ route, tab, title, control, build, dep }: S9PanelProps) {
  const { query } = useRoute();
  const open = query.get('do') === '3d';
  const three = use3DAvailable();
  const qs = query.toString();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const res = useMemo(() => (open ? build() : null), [open, qs, dep]);
  const id = `spectral-s9-${route}`;
  const write = (v: number | string) => setQuery({ [control.key]: v === control.def ? null : String(v) });
  const life = `#/sim/game-of-life?p=spectral-${route}`;

  return (
    <section className="s9-panel" aria-label={`3D model: ${title}`} data-testid={`${id}-panel`}>
      <div className="s9-head">
        <strong>3D model · {title}</strong>
        {open
          ? <button className="chip" onClick={() => setQuery({ do: null })} data-testid={`${id}-close`}>Close the 3D model</button>
          : <button className="chip" onClick={() => setQuery({ do: '3d' })} data-testid={`${id}-open`}>Open the 3D model</button>}
        <a href={life} data-testid={`${id}-life`}>Game of Life experiment</a>
      </div>
      {open && res && (
        <>
          <div className="s9-controls">
            {'options' in control
              ? <label className="s9-field">{control.label}
                  <select className="text-input" value={control.value} onChange={(e) => write(e.target.value)} aria-label={`3D model control: ${control.label}`} data-testid={`${id}-ctl`}>
                    {control.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select></label>
              : <label className="s9-field">{control.label}
                  <input type="range" aria-label={`3D model control: ${control.label}`} data-testid={`${id}-ctl`}
                    min={control.log ? Math.log10(control.min) : control.min} max={control.log ? Math.log10(control.max) : control.max}
                    step={control.log ? 0.01 : control.step ?? (control.max - control.min) / 100}
                    value={control.log ? Math.log10(control.value) : control.value}
                    onChange={(e) => { const x = Number(e.target.value); write(control.log ? Number((10 ** x).toPrecision(4)) : x); }} />
                  <span className="s9-val">{formatSig(control.value, 4)}{control.unit ? ` ${control.unit}` : ''}</span></label>}
            <button className="chip" onClick={() => setQuery({ [control.key]: null })} data-testid={`${id}-reset`}>Reset</button>
          </div>
          <output className="s9-readout" data-testid={`${id}-readout`} data-value={res.readout.value}>{res.readout.label}: <b>{res.readout.text}</b></output>
          <div className="s9-scene" data-testid={`${id}-scene`} data-renderer={three ? '3d' : '2d'} data-tab={tab ?? ''}>
            <Suspense fallback={<S9Fallback spec={res.spec} label={title} />}>
              <S9Scene3D spec={res.spec} description={res.description} label={title} fallback={<><S9Fallback spec={res.spec} label={title} /><p className="note s9-small">{res.description}</p></>} />
            </Suspense>
          </div>
          <p className="note s9-small">{res.description} Heights and colours are scaled to fit the box (schematic); the numbers are in the readout and in the panels above. Axes: {res.spec.axes.join(' · ')}.</p>
        </>
      )}
    </section>
  );
}

export default S9Panel;
