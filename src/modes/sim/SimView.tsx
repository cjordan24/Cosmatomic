/**
 * Simulation route — #/sim/<slug>   (Expansion T-C1)
 *
 * Looks the slug up in the simulation registry and lazy-loads `spec.load`. A spec that points at an existing view
 * (`existingRoute`) redirects there. Unknown slugs get a clear not-found message linking to the directory.
 */
import { Component, Suspense, lazy, useEffect, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react';
import { navigate, useRoute } from '@/shared/router';
import type { SimulationSpec } from '@/shared/knowledge/schema';
import { Loading } from '@/ui/components';
import { getSimulation } from './registry';
import '@/shared/simulation/sim.css';

const DIRECTORY = '#/index/sims';

// one lazy component per slug, created once so React keeps its state across re-renders
const LAZY = new Map<string, LazyExoticComponent<ComponentType>>();
function lazyFor(spec: SimulationSpec & { load: NonNullable<SimulationSpec['load']> }) {
  let C = LAZY.get(spec.slug);
  if (!C) { C = lazy(spec.load); LAZY.set(spec.slug, C); }
  return C;
}

function Message({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="sim-message">
      <h1>{title}</h1>
      {children}
      <p><a className="chip" href={DIRECTORY}>All simulations →</a></p>
    </div>
  );
}

class LoadBoundary extends Component<{ slug: string; children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  componentDidUpdate(prev: { slug: string }) { if (prev.slug !== this.props.slug && this.state.error) this.setState({ error: null }); }
  render() {
    if (this.state.error) {
      return <Message title="This simulation could not be loaded"><p className="note warn">{this.state.error.message}</p></Message>;
    }
    return this.props.children;
  }
}

function Redirect({ to }: { to: string }) {
  useEffect(() => { navigate(to, { replace: true }); }, [to]);
  return <Message title="Opening the simulation…"><p className="note">This simulation lives in an existing view: <a href={to}>{to}</a>.</p></Message>;
}

/** `slug` (Phase 31): an environment route such as #/time/<slug> renders a registered simulation in place, so the
 *  environment's top bar stays; without it the slug comes from #/sim/<slug>. */
export default function SimView({ slug: given }: { slug?: string } = {}) {
  const { path } = useRoute();
  const slug = given ?? path[1] ?? '';
  const spec = slug ? getSimulation(slug) : undefined;

  if (!spec) {
    return (
      <Message title={slug ? 'Simulation not found' : 'No simulation chosen'}>
        <p className="note">{slug ? <>There is no simulation called “{slug}”.</> : <>Pick a simulation from the directory.</>}</p>
      </Message>
    );
  }
  if (spec.existingRoute) return <Redirect to={spec.existingRoute} />;
  if (!spec.load) {
    return <Message title={spec.title}><p className="note">This simulation is listed but has not been built yet.</p></Message>;
  }
  const Sim = lazyFor({ ...spec, load: spec.load });
  return (
    <LoadBoundary slug={spec.slug}>
      <Suspense fallback={<Loading label={`Loading ${spec.title}`} />}>
        <Sim key={spec.slug} />
      </Suspense>
    </LoadBoundary>
  );
}
