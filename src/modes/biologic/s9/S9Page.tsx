/**
 * Phase 32, Stage 9 (biologic): the 3D view of one route or tab — #/biologic/<route>?tab=<tab>&do=3d (lazy).
 *
 * The route's existing model draws a scene (./routesA.ts, ./routesB.ts) through Scene3D; without WebGL, with gl=off
 * or if the scene fails, a front-view SVG of the same primitives is shown. Controls write the SAME query keys as the
 * 2D page wherever it has them, so "Back to the 2D page" keeps the state. Starts still; nothing is stored or sent.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { navigate, setQuery, useRoute } from '@/shared/router';
import { use3DAvailable } from '@/rendering/Scene3D';
import { ProvenanceBadge } from '@/ui/components';
import { SourceLinks } from '@/ui/SourcesView';
import { loadStructure, type PdbStructure } from '@/core/biology/pdb';
import { bounds2D, depthOf, readVals, type Control, type Prim, type RouteSpec, type Vals } from './scene';
import { specFor } from './specs';
import '../p32/p32bio.css';

const S9Scene3D = lazy(() => import('./S9Scene3D'));

function S9Flat({ prims, label, testid }: { prims: Prim[]; label: string; testid: string }) {
  const b = bounds2D(prims), pad = 0.4, W = b.x1 - b.x0 + 2 * pad, H = b.y1 - b.y0 + 2 * pad;
  const X = (x: number) => x - b.x0 + pad, Y = (y: number) => b.y1 - y + pad;
  const sorted = [...prims].sort((p, q) => depthOf(p) - depthOf(q));
  const sw = Math.max(W, H) / 300;
  return (
    <svg className="bio32-flat" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} data-testid={testid} preserveAspectRatio="xMidYMid meet">
      {sorted.map((p, i) => {
        switch (p.k) {
          case 'sphere': { const sc = p.s ?? [1, 1, 1]; return <ellipse key={i} cx={X(p.p[0])} cy={Y(p.p[1])} rx={p.r * sc[0]} ry={p.r * sc[1]} fill={p.c} fillOpacity={(p.o ?? 1) * 0.8} stroke={p.c} strokeWidth={sw} />; }
          case 'box': return <rect key={i} x={X(p.p[0] - p.s[0] / 2)} y={Y(p.p[1] + p.s[1] / 2)} width={p.s[0]} height={p.s[1]} fill={p.c} fillOpacity={(p.o ?? 1) * 0.7} stroke={p.c} strokeWidth={sw} />;
          case 'rod': return <line key={i} x1={X(p.a[0])} y1={Y(p.a[1])} x2={X(p.b[0])} y2={Y(p.b[1])} stroke={p.c} strokeOpacity={p.o ?? 1} strokeWidth={Math.max(sw, 2 * p.r)} strokeLinecap="round" />;
          case 'line': return <polyline key={i} points={p.pts.map((q) => `${X(q[0])},${Y(q[1])}`).join(' ')} fill="none" stroke={p.c} strokeWidth={sw * 1.5} />;
          case 'text': return <text key={i} x={X(p.p[0])} y={Y(p.p[1])} fontSize={(p.h ?? 0.2) * 0.9} fill={p.c ?? '#e6ecff'} textAnchor="middle">{p.text}</text>;
          default: return null;
        }
      })}
    </svg>
  );
}

function ControlInput({ c, value, slug, def }: { c: Control; value: number | string; slug: string; def: number | string }) {
  const id = `biologic-s9-${slug}-${c.key}`;
  const write = (raw: string | number) => setQuery({ [c.key]: String(raw) === String(def) ? null : String(raw) });
  if (c.kind === 'select') {
    return <label>{c.label} <select value={String(value)} onChange={(e) => write(e.target.value)} data-testid={id}>{c.options.map(([o, l]) => <option key={o} value={o}>{l}</option>)}</select></label>;
  }
  const v = Number(value), pos = c.log ? Math.log10(v) : v;
  const text = `${Number(v.toPrecision(4))}${c.unit ? ` ${c.unit}` : ''}`;
  return (
    <label style={{ flex: '1 1 260px' }}>{c.label}
      <input type="range" min={c.log ? Math.log10(c.min) : c.min} max={c.log ? Math.log10(c.max) : c.max} step={c.log ? 0.01 : c.step} value={pos}
        aria-valuetext={text} data-testid={id} style={{ flex: 1 }}
        onChange={(e) => { const x = Number(e.target.value); write(c.log ? Number((10 ** x).toPrecision(3)) : x); }} />
      <span>{text}</span>
    </label>
  );
}

function Page({ spec }: { spec: RouteSpec }) {
  const { query } = useRoute();
  const three = use3DAvailable();
  const vals: Vals = useMemo(() => readVals(spec.controls, query, spec.extra), [spec, query]);
  const defs: Vals = useMemo(() => readVals(spec.controls, new URLSearchParams()), [spec]);
  const loadId = spec.load ? spec.load(vals) : null;
  const [loaded, setLoaded] = useState<{ id: string; data: PdbStructure } | null>(null);
  useEffect(() => { if (!loadId) return; let live = true; loadStructure(loadId).then((d) => { if (live) setLoaded({ id: loadId, data: d }); }); return () => { live = false; }; }, [loadId]);
  const data = loadId && loaded?.id === loadId ? loaded.data : undefined;
  const built = useMemo(() => spec.build(vals, data), [spec, vals, data]);
  const slug = spec.slug;
  const back = (() => { const q = new URLSearchParams(query); q.delete('do'); const s = q.toString(); return `/biologic/${spec.route === 'atlas' ? '' : spec.route}${s ? `?${s}` : ''}`; })();
  const reset = () => setQuery(Object.fromEntries([...spec.controls.map((c) => c.key), ...(spec.extra ?? [])].map((k) => [k, null])));
  const changed = spec.controls.some((c) => String(vals[c.key]) !== String(defs[c.key]));
  const flat = <S9Flat prims={built.prims} label={built.description} testid={`biologic-s9-${slug}-flat`} />;
  return (
    <div className="center-stage bio32-stage" data-testid={`biologic-s9-${slug}`}>
      <h1 id={`biologic-s9-${slug}-h`}>{spec.title} <ProvenanceBadge cls="derived" title="Drawn from the page's existing model and quoted data; layout as stated below" /></h1>
      <p className="note" style={{ maxWidth: 900 }}>{spec.action}. <button className="link-btn" onClick={() => navigate(back)} data-testid={`biologic-s9-${slug}-back`}>← Back to the 2D page</button></p>
      <div className="bio32-grid">
        <div>
          <div className="bio32-card" style={{ padding: 0 }} data-testid={`biologic-s9-${slug}-scene`} data-renderer={three ? '3d' : '2d'}>
            {three ? <Suspense fallback={flat}><S9Scene3D prims={built.prims} description={built.description} fallback={flat} camera={spec.camera} label={spec.title} /></Suspense> : flat}
          </div>
          <div className="bio32-row" role="group" aria-label="Controls">
            {spec.controls.map((c) => <ControlInput key={c.key} c={c} value={vals[c.key]} def={defs[c.key]} slug={slug} />)}
            <button className="chip" onClick={reset} disabled={!changed && !(spec.extra ?? []).some((k) => query.has(k))} data-testid={`biologic-s9-${slug}-reset`}>Reset</button>
          </div>
          <p className="note" data-testid={`biologic-s9-${slug}-description`}>{built.description}</p>
        </div>
        <div>
          <div className="bio32-card">
            <h2>Result</h2>
            <dl className="kv" aria-label="Result" data-testid={`biologic-s9-${slug}-readout`}>
              {built.readout.map(([k, v], i) => <div key={k} style={{ display: 'contents' }}><dt>{k}</dt><dd data-testid={i === 0 ? `biologic-s9-${slug}-value` : undefined}>{v}</dd></div>)}
            </dl>
          </div>
          <div className="bio32-card">
            <h3>Try this</h3>
            <ol className="bio32-guide">
              <li>Change “{spec.controls[0].label}” and watch the scene and the first result.</li>
              <li>Turn the view with the arrow buttons; nothing moves on its own.</li>
              <li>Go back to the 2D page: the same settings are in the address.</li>
            </ol>
          </div>
          <div className="bio32-card">
            <h3>What this shows</h3>
            <p className="note" style={{ margin: 0 }}>{spec.honesty} {spec.sources.length > 0 && <SourceLinks ids={spec.sources} />}</p>
            <p className="note">Baseline: the 2D page’s defaults (Reset). Educational illustration; no clinical meaning.</p>
            <p className="note"><a href={`#/sim/game-of-life?p=${spec.life}`} data-testid={`biologic-s9-${slug}-life`}>Game of Life experiment</a> (a separate pattern experiment, not biology)</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function S9Page({ route, tab }: { route: string; tab: string | null }) {
  const spec = specFor(route, tab);
  if (!spec) return <div className="center-stage bio32-stage"><p className="note">No 3D view for this page yet. <button className="link-btn" onClick={() => setQuery({ do: null })}>← Back</button></p></div>;
  return <Page spec={spec} />;
}
