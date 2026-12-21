/**
 * Phase 32, Stage 9 (cosmic): the shell every route's 3D view uses. A fixed panel over the page (so no page layout
 * changes; portalled to <body> so a transformed ancestor cannot move it off-screen), opened by `do=3d` in the address. The 3D scene is lazy; without WebGL or with `gl=off` the same SceneSpec
 * is drawn flat as SVG. Nothing is stored or sent: shareable settings live in the address only.
 */
import { Fragment, lazy, Suspense, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { setQuery, useRoute } from '@/shared/router';
import { hasWebGL, webglDisabledByQuery } from '@/rendering/webgl';
import { flatOf, flatPath, specIsFinite, type S9Model, type SceneSpec } from './spec';
import './s9.css';

const S9Scene3D = lazy(() => import('./S9Scene3D'));

export function FlatSpec({ spec, label }: { spec: SceneSpec; label: string }) {
  const e = spec.extent, plane = spec.flat ?? 'xz', w = e * 0.012;
  const pts = (spec.points ?? []).flatMap((g) => g.pts.slice(0, 4000).map((p) => ({ p: flatOf(p, plane), c: g.color, r: Math.max(w * 1.2, g.size * 0.35) })));
  return (
    <svg viewBox={`${-e} ${-e} ${2 * e} ${2 * e}`} role="img" aria-label={label} style={{ background: '#020309', maxHeight: 460 }}>
      {spec.lines.map((l, i) => <path key={`l${i}`} d={flatPath(l.pts, plane)} fill="none" stroke={l.color} strokeWidth={w} strokeOpacity={l.opacity ?? 1} strokeDasharray={l.dashed ? `${w * 4} ${w * 3}` : undefined} />)}
      {pts.map((q, i) => <circle key={`p${i}`} cx={q.p[0]} cy={q.p[1]} r={q.r} fill={q.c} />)}
      {spec.spheres.map((s, i) => { const [x, y] = flatOf(s.p, plane); return (
        <g key={`s${i}`}>
          <circle cx={x} cy={y} r={s.r} fill={s.wire ? 'none' : s.color} stroke={s.wire ? s.color : '#c9d1e8'} strokeWidth={w * (s.wire ? 1 : 0.4)} fillOpacity={s.opacity ?? 1} strokeOpacity={s.wire ? (s.opacity ?? 0.6) : 0.5} />
          {s.label && <text x={x} y={y - s.r - e * 0.02} fontSize={e * 0.05} fill="#c9d1e8" textAnchor="middle">{s.label}</text>}
        </g>
      ); })}
    </svg>
  );
}

export interface S9PanelProps {
  /** testid slug, e.g. 'relativity-light' → cosmic-s9-relativity-light-scene */
  slug: string;
  title: string;
  model: S9Model;
  /** the route's Life preset id */
  life: string;
  /** what kind of model this is (computed / schematic / data), one line */
  kind: string;
  /** address keys the reset clears */
  resetKeys: string[];
  controls: ReactNode;
}

export function S9Panel({ slug, title, model, life, kind, resetKeys, controls }: S9PanelProps) {
  const { query } = useRoute();
  const three = !webglDisabledByQuery(query) && hasWebGL();
  const ok = specIsFinite(model.spec);
  const flat = <FlatSpec spec={model.spec} label={`Flat view. ${model.description}`} />;
  return createPortal(
    <section className="panel cosmic-s9" role="region" aria-label={`3D view: ${title}`} data-testid={`cosmic-s9-${slug}-scene`} data-renderer={three && ok ? '3d' : '2d'}>
      <div className="cosmic-s9-head">
        <h2>3D view · {title}</h2>
        <button className="chip" onClick={() => setQuery({ do: null })} data-testid={`cosmic-s9-${slug}-close`}>Close</button>
      </div>
      <p className="note cosmic-s9-kind">{kind}</p>
      <div className="cosmic-s9-controls" role="group" aria-label="Scene controls">{controls}
        <button className="chip" onClick={() => setQuery(Object.fromEntries(resetKeys.map((k) => [k, null])))} data-testid={`cosmic-s9-${slug}-reset`}>Reset</button>
      </div>
      {three && ok
        ? <Suspense fallback={flat}><S9Scene3D spec={model.spec} description={model.description} fallback={flat} /></Suspense>
        : <div className="scene3d scene3d-fallback" data-renderer="2d">{flat}<p className="note">{model.description}</p></div>}
      <dl className="kv" aria-label={`${title}: readout`} data-testid={`cosmic-s9-${slug}-readout`} aria-live="polite">
        {model.readout.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}
      </dl>
      <p className="note">Paused until you change a control: nothing moves on its own. Settings are kept in the address only. <a href={`#/sim/game-of-life?p=${life}`} data-testid={`cosmic-s9-${slug}-life`}>Game of Life experiment</a> (a separate pattern experiment, not a model of this page).</p>
    </section>
  , document.body);
}
