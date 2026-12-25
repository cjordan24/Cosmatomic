/**
 * Phase 32, Stage 9 (biologic): the two things each biologic view mounts — the lazy 3D page for `do=3d`, and a small
 * "Open in 3D" link that keeps the page's current settings. Kept tiny so the views' own chunks stay small.
 */
import { lazy, Suspense } from 'react';
import { useRoute } from '@/shared/router';
import './s9.css';

const S9Page = lazy(() => import('./S9Page'));

export function S9View({ route, tab }: { route: string; tab: string | null }) {
  return <Suspense fallback={null}><S9Page route={route} tab={tab} /></Suspense>;
}

/** `low`: on phones the link sits at the foot of the stage, for pages whose heading takes the top (body, proteins). */
export function S9Link({ route, low }: { route: string; low?: boolean }) {
  const { query } = useRoute();
  const q = new URLSearchParams(query);
  q.set('do', '3d');
  return <a className={`bio9-open chip ${low ? 'bio9-low' : ''}`} href={`#/biologic/${route === 'atlas' ? '' : route}?${q.toString()}`} data-testid="biologic-s9-open">Open in 3D</a>;
}
