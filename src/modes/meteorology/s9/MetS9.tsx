/**
 * Phase 32, Stage 9 — the small strip each Meteorology route or tab mounts under its heading:
 *   · "Explore in 3D" (sets `do=3d`), which lazy-loads the route's 3D panel (S9Lab) — absent for pages with no model
 *     to draw (see p32coverage.ts);
 *   · an ordinary link to the route's own Game of Life experiment.
 * Light on purpose: the scene model and its datasets load only when the panel opens.
 */
import { lazy, Suspense } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { hasS9Scene } from './ids';
import './s9.css';

const S9Lab = lazy(() => import('./S9Lab'));

export default function MetS9({ id, route }: { id: string; route: string }) {
  const { query } = useRoute();
  const has = hasS9Scene(id), open = has && query.get('do') === '3d';
  return (
    <div className="met-s9" data-testid="met-s9">
      <div className="met-s9-row">
        {has && !open ? <button className="chip" data-testid="met-s9-open" onClick={() => setQuery({ do: '3d' })}>Explore this in 3D →</button> : null}
        <a className="chip" href={`#/sim/game-of-life?p=meteorology-${route}`} data-testid="met-s9-life">Game of Life experiment</a>
      </div>
      {open ? <Suspense fallback={<p className="note">Loading the 3D scene…</p>}><S9Lab id={id} /></Suspense> : null}
    </div>
  );
}
