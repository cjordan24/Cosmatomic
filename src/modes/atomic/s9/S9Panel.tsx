/**
 * Phase 32, Stage 9 (atomic): the frame every Atomic route uses for its 3D view and its Game of Life experiment.
 *
 *  S9Panel   a route without a 3D scene of its own: closed, it is one line ("Open in 3D" + the Life link); with
 *            `do=3d` in the address it opens the route's 3D view (lazy, starts still, 2D fallback) with its
 *            controls and readout. Wrapper: data-testid="atomic-s9-<route>-scene" data-renderer="3d|2d".
 *  S9Wrap    a route that already has a 3D viewport: shows it when WebGL is available, otherwise a flat drawing of
 *            the same state. Same wrapper testid; `display: contents` so the page layout does not change.
 *  S9LifeLink  the ordinary link to the route's Life experiment.
 * Nothing is stored or sent; the only state is the address.
 */
import { lazy, Suspense, type ReactNode } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { hasWebGL, webglDisabledByQuery } from '@/rendering/webgl';
import type { S9Spec } from './s9model';
import { S9Svg } from './S9Svg';
import './s9.css';

const S9Scene3D = lazy(() => import('./S9Scene3D'));

export const lifeHref = (route: string) => `#/sim/game-of-life?p=atomic-${route}`;
export function S9LifeLink({ route }: { route: string }) {
  return <a href={lifeHref(route)} data-testid={`atomic-s9-${route}-life`}>Game of Life experiment</a>;
}

export interface S9PanelProps {
  route: string;
  title: string;
  /** what kind of model the view draws, and its scaling */
  note: ReactNode;
  spec: S9Spec;
  view: 'top' | 'front';
  description: string;
  controls?: ReactNode;
  readout: ReactNode;
  onPick?: (key: string) => void;
}

/** same rule as Scene3D's use3DAvailable, without loading the 3D libraries into the page's own chunk */
export function useS9Three(): boolean {
  const { query } = useRoute();
  return !webglDisabledByQuery(query) && hasWebGL();
}

export function useS9Open(): boolean {
  const { query } = useRoute();
  return query.get('do') === '3d';
}

export function S9Panel({ route, title, note, spec, view, description, controls, readout, onPick }: S9PanelProps) {
  const open = useS9Open();
  const three = useS9Three();
  if (!open) {
    return (
      <div className="atomic-s9-bar" data-testid={`atomic-s9-${route}-bar`}>
        <button className="chip" onClick={() => setQuery({ do: '3d' })} data-testid={`atomic-s9-${route}-open`}>Open in 3D: {title}</button>
        <S9LifeLink route={route} />
      </div>
    );
  }
  const flat = <S9Svg spec={spec} view={view} label={title} onPick={onPick} testid={`atomic-s9-${route}-flat`} />;
  return (
    <section className="atomic-s9" data-testid={`atomic-s9-${route}-scene`} data-renderer={three ? '3d' : '2d'} aria-label={`${title}, 3D view`}>
      <div className="atomic-s9-head">
        <h3>{title}</h3>
        <button className="chip" onClick={() => setQuery({ do: null })} data-testid={`atomic-s9-${route}-close`}>Close 3D view</button>
      </div>
      <p className="note">{note}</p>
      {controls && <div className="atomic-s9-controls">{controls}</div>}
      {three ? <Suspense fallback={<p className="note">Loading the 3D view…</p>}><S9Scene3D spec={spec} description={description} label={title} fallback={flat} onPick={onPick} /></Suspense> : flat}
      <div className="atomic-s9-readout" data-testid={`atomic-s9-${route}-readout`} aria-live="polite">{readout}</div>
      <p className="note"><S9LifeLink route={route} /> · a pattern experiment with its own question; it is not chemistry or physics.</p>
    </section>
  );
}

/** An existing 3D viewport, with a flat drawing of the same state when WebGL is off. */
export function S9Wrap({ route, children, fallback }: { route: string; children: ReactNode; fallback: ReactNode }) {
  const three = useS9Three();
  return (
    <div className="atomic-s9-wrap" data-testid={`atomic-s9-${route}-scene`} data-renderer={three ? '3d' : '2d'}>
      {three ? children : fallback}
    </div>
  );
}
