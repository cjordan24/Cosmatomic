/**
 * Phase 32, Stage 9: the 3D view section mounted at the end of each engineering route or tab.
 *
 *   <EngS9 id="logic-bits" title="…" scene={bitsScene(v)} control={{ kind: 'range', key: 'v', … }} />
 *
 * - The scene is the route's own model (built by a pure function in scenes.ts) drawn through Scene3D, lazy-loaded;
 *   the flat SVG of the same primitives is the fallback (no WebGL, `gl=off`, or while loading).
 * - The control writes the route's EXISTING address key (or calls the view's own action), so the route's own panels and
 *   this scene and readout all change together; nothing moves by itself.
 * - `do=3d` in the address scrolls to this section and focuses its heading.
 * - Test ids: `engineering-s9-<id>-scene` (with data-renderer), `-control`, `-readout`.
 */
import { Fragment, lazy, Suspense, useEffect, useRef } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { use3DAvailable } from '@/rendering/Scene3D';
import { EngS9Flat } from './EngS9Flat';
import type { S9Scene, V3 } from './prims';
import './engS9.css';

const EngS93D = lazy(() => import('./EngS93D'));

export type S9Control =
  | { kind: 'range'; key: string; label: string; min: number; max: number; step: number; value: number; show?: string; map?: (v: number) => string | null }
  | { kind: 'options'; key: string; label: string; value: string; options: [string, string][]; nullFor?: string }
  | { kind: 'button'; label: string; onClick: () => void; disabled?: boolean };

/** the Life experiment of each engineering route (src/modes/sim/life/modes/engineering.ts) */
export const lifeIdFor = (id: string) => `engineering-${id.split('-')[0]}`;

export interface EngS9Props { id: string; title: string; scene: S9Scene; control: S9Control | S9Control[]; camera?: V3; note?: string }

function Control({ c, testid }: { c: S9Control; testid?: string }) {
  if (c.kind === 'button') return <button className="chip" data-testid={testid} disabled={c.disabled} onClick={c.onClick}>{c.label}</button>;
  if (c.kind === 'options') return (
    <label className="slider-row"><span style={{ minWidth: 90 }}>{c.label}</span>
      <select data-testid={testid} value={c.value} aria-label={`3D view: ${c.label}`} onChange={(e) => setQuery({ [c.key]: e.target.value === c.nullFor ? null : e.target.value })}>
        {c.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select></label>
  );
  return (
    <label className="slider-row"><span style={{ minWidth: 90 }}>{c.label}</span>
      <input data-testid={testid} type="range" min={c.min} max={c.max} step={c.step} value={c.value} aria-label={`3D view: ${c.label}`} onChange={(e) => setQuery({ [c.key]: c.map ? c.map(Number(e.target.value)) : e.target.value })} />
      <span>{c.show ?? c.value}</span></label>
  );
}

export function EngS9({ id, title, scene, control, camera, note }: EngS9Props) {
  const three = use3DAvailable();
  const { query } = useRoute();
  const head = useRef<HTMLHeadingElement>(null);
  const wantFocus = query.get('do') === '3d';
  useEffect(() => {
    if (!wantFocus || !head.current) return;
    head.current.scrollIntoView({ block: 'start' });
    head.current.focus({ preventScroll: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  const controls = Array.isArray(control) ? control : [control];
  const flat = <EngS9Flat prims={scene.prims} description={scene.description} />;
  const life = lifeIdFor(id);
  return (
    <section className="eng-s9" aria-labelledby={`eng-s9-h-${id}`} data-testid={`engineering-s9-${id}-scene`} data-renderer={three ? '3d' : '2d'}>
      <h3 id={`eng-s9-h-${id}`} ref={head} tabIndex={-1}>{title} <span className="note">· 3D view</span></h3>
      <div className="eng-s9-controls">
        {controls.map((c, i) => <Control key={i} c={c} testid={i === 0 ? `engineering-s9-${id}-control` : undefined} />)}
      </div>
      {three
        ? <Suspense fallback={flat}><EngS93D prims={scene.prims} description={scene.description} announce={scene.readout.slice(0, 2).map(([k, v]) => `${k}: ${v}`).join('; ')} label={title} fallback={flat} camera={camera} /></Suspense>
        : <div className="scene3d scene3d-fallback" data-renderer="2d">{flat}</div>}
      <dl className="kv" aria-label={`${title}: values`} data-testid={`engineering-s9-${id}-readout`}>
        {scene.readout.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}
      </dl>
      <p className="note">{note ? `${note} ` : ''}Drawn from this page's own model; sizes are for display unless the description says “to scale”. Starts still; turn and zoom with the buttons or arrow keys. <a href={`#/sim/game-of-life?p=${life}`}>Game of Life experiment</a> (a separate pattern experiment, not a model of this page).</p>
    </section>
  );
}
