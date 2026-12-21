/**
 * Phase 32, Stage 9 — the 3D panel of one Meteorology route or tab (lazy; opened with `do=3d`).
 * The scene, its control and its readout all follow the route's own address keys, so the page's existing readouts
 * change with it. Reset clears the control's key; Close removes `do`. Nothing is stored or sent.
 */
import { lazy, Suspense, useMemo } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { use3DAvailable } from '@/rendering/Scene3D';
import { KV } from '@/ui/components';
import { SCENES } from './model';
import S9Flat from './S9Flat';

const S9Scene3D = lazy(() => import('./S9Scene3D'));

export default function S9Lab({ id }: { id: string }) {
  const { query } = useRoute();
  const three = use3DAvailable();
  const qs = query.toString();
  const scene = useMemo(() => SCENES[id](new URLSearchParams(qs)), [id, qs]);
  const c = scene.control;
  const write = (v: string) => setQuery({ [c.key]: c.kind === 'choice' && c.clear === v ? null : v });
  const flat = <S9Flat scene={scene} />;
  const announce = scene.readout.map(([k, v]) => `${k}: ${v}`).join('. ');
  return (
    <section className="met-s9-lab" aria-labelledby={`met-s9-h-${id}`}>
      <h2 id={`met-s9-h-${id}`}>{scene.title} <span className="met-s9-kind">{scene.kind}</span></h2>
      <div className="met-s9-row">
        {c.kind === 'range'
          ? <label className="slider-row"><span style={{ minWidth: 110 }}>{c.label}</span>
              <input type="range" min={c.min} max={c.max} step={c.step} value={c.value} aria-label={`3D scene control: ${c.label}`} data-testid="met-s9-control" onChange={(e) => write(e.target.value)} />
              <span data-testid="met-s9-control-value">{c.value} {c.unit}</span></label>
          : <label className="slider-row"><span style={{ minWidth: 110 }}>{c.label}</span>
              <select className="text-input" aria-label={`3D scene control: ${c.label}`} data-testid="met-s9-control" value={c.value} onChange={(e) => write(e.target.value)}>
                {c.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select></label>}
        <button className="chip" data-testid="met-s9-reset" onClick={() => setQuery({ [c.key]: null })}>Reset</button>
        <button className="chip" data-testid="met-s9-close" onClick={() => setQuery({ do: null, s9: null })}>Close 3D</button>
      </div>
      <div className="met-s9-scene" data-testid={`meteorology-s9-${id}-scene`} data-renderer={three ? '3d' : '2d'}>
        {three ? <Suspense fallback={flat}><S9Scene3D scene={scene} fallback={flat} announce={announce} /></Suspense> : flat}
      </div>
      <dl className="kv met-s9-readout" aria-label="3D scene readout" data-testid="met-s9-readout">
        {scene.readout.map(([k, v]) => <KV key={k} k={k} v={v} />)}
      </dl>
      <p className="note">{scene.scale} The scene and the flat drawing show the same state, computed from this page’s model and data.</p>
    </section>
  );
}
