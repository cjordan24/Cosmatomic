/**
 * Phase 32, Stage 9 (cosmic): mounted once in each 2D cosmic view. Renders an ordinary "Open in 3D" link (to the same
 * address plus `do=3d`) and, when the address carries `do=3d`, the route's 3D panel (lazy, so pages that do not open
 * it load nothing new).
 */
import { lazy, Suspense } from 'react';
import { useRoute } from '@/shared/router';

const S9Routes = lazy(() => import('./S9Routes'));
export type S9Route = 'plasma' | 'relativity' | 'grtests' | 'compact' | 'lensing' | 'galaxies' | 'nebulae' | 'universe' | 'ladder' | 'cmb' | 'darkmatter' | 'models' | 'gw' | 'hr' | 'planets';

export function s9Href(path: string[], query: URLSearchParams): string {
  const q = new URLSearchParams(query);
  q.set('do', '3d');
  return `#/${path.join('/')}?${q.toString()}`;
}

export function CosmicS9({ route }: { route: S9Route }) {
  const { path, query } = useRoute();
  const open = query.get('do') === '3d';
  return (
    <>
      {!open && <a className="chip cosmic-s9-open" href={s9Href(path, query)} data-testid={`cosmic-s9-${route}-open`}>Open in 3D</a>}
      {open && <Suspense fallback={null}><S9Routes route={route} /></Suspense>}
    </>
  );
}

export default CosmicS9;
