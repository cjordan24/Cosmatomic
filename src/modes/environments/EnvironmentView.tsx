/**
 * Phase 31 environments — #/time, #/dimensions, #/perception, #/traditions  (Gate 31A)
 *
 *   #/<env>              hub: sections, each listing concepts (with knowledge status), simulations (with fidelity),
 *                         reused views and the research areas not yet covered
 *   #/<env>/<sim-slug>   a registered simulation, rendered in place so the environment's top bar stays
 *   #/<env>/<page-slug>  an environment page (timeline, comparison table …)
 *
 * The hub reads everything from the knowledge registry; it holds no concept text of its own.
 */
import { lazy, Suspense, useEffect, useMemo, useState, type ComponentType, type LazyExoticComponent } from 'react';
import { conceptRoute } from '@/shared/knowledge/schema';
import { getConcept, getSimulation } from '@/shared/knowledge';
import { environmentMeta, type EnvironmentId } from '@/shared/environments';
import { useVoyager } from '@/shared/store';
import { Loading } from '@/ui/components';
import { StatusBadge, StatusLegend } from '@/ui/KnowledgeStatus';
import SimView from '@/modes/sim/SimView';
import { FidelityBadge } from '@/modes/index/parts';
import { loadEnvironmentSpec } from './specs';
import { setQuery, useRoute } from '@/shared/router';
import { LIFE_SLUG, lifeRoute } from '@/modes/sim/life/route';
import type { EnvAction, EnvironmentSpec, EnvSection } from './types';
import '@/modes/index/index.css'; // fidelity badge styles
import './env.css';

const TabHero = lazy(() => import('@/ui/heroes/TabHero')); // Phase 36: the living model that opens each environment

const PAGE_CACHE = new Map<string, LazyExoticComponent<ComponentType>>();

/** sim slugs an environment lists (only these open in place) */
export const envSimSlugs = (spec: EnvironmentSpec) => new Set([...spec.sections.flatMap((s) => s.sims ?? []), ...(spec.sections.some((s) => s.life) ? [LIFE_SLUG] : [])]);

/**
 * An action link (Phase 32). Before the browser follows it, the hub's own address is rewritten to remember the
 * section (`?s=<id>`), so Back returns to that section instead of the top of the page.
 */
function ActionLink({ action, section, className = 'env-action' }: { action: EnvAction; section?: string; className?: string }) {
  return <a className={className} href={action.to} data-action onClick={() => { if (section) setQuery({ s: section }); }}>{action.label} <span aria-hidden="true">→</span></a>;
}

/** where a simulation listed by an environment opens: in place when it is new, at its own view when it already existed */
export const envSimRoute = (env: EnvironmentId, slug: string) => {
  const s = getSimulation(slug);
  return s?.existingRoute ? s.existingRoute : `#/${env}/${slug}`;
};

function Section({ env, spec, sec }: { env: EnvironmentId; spec: EnvironmentSpec; sec: EnvSection }) {
  const concepts = sec.concepts.map((slug) => ({ slug, c: getConcept(slug) })).filter((x) => x.c);
  const sims = (sec.sims ?? []).map((slug) => getSimulation(slug)).filter((s): s is NonNullable<typeof s> => !!s);
  const pages = (sec.pages ?? []).map((p) => spec.pages?.find((x) => x.slug === p)).filter((p): p is NonNullable<typeof p> => !!p);
  return (
    <section className="env-section" id={`env-${sec.id}`} aria-labelledby={`env-h-${sec.id}`}>
      <h2 id={`env-h-${sec.id}`} tabIndex={-1}>{sec.title}</h2>
      <p className="note">{sec.blurb}</p>
      {(sec.action || sec.life) && (
        <p className="env-actions">
          {sec.action && <ActionLink action={sec.action} section={sec.id} />}
          {sec.life && <ActionLink action={{ label: `Life experiment: ${sec.life.question}`, to: lifeRoute(env, sec.life.preset) }} section={sec.id} className="env-action env-life" />}
        </p>
      )}
      <div className="env-cols">
        {(sims.length > 0 || pages.length > 0) && (
          <div>
            <h3>Explore</h3>
            <ul className="env-list">
              {pages.map((p) => <li key={p.slug}><a href={`#/${env}/${p.slug}`}>{p.title}</a><span className="note"> — {p.summary}</span></li>)}
              {sims.map((s) => (
                <li key={s.slug}><a href={envSimRoute(env, s.slug)}>{s.title}</a> <FidelityBadge fidelity={s.fidelity} />
                  <span className="note"> — {s.summary}</span></li>
              ))}
            </ul>
          </div>
        )}
        {concepts.length > 0 && (
          <div>
            <h3>Concepts</h3>
            <ul className="env-list">
              {concepts.map(({ slug, c }) => (
                <li key={slug}><a href={conceptRoute(slug)}>{c!.title}</a> {c!.status && <StatusBadge status={c!.status} />}
                  <span className="note"> — {c!.summary}</span>
                  {sec.actions?.[slug] && <> <ActionLink action={sec.actions[slug]} section={sec.id} className="env-action env-action-inline" /></>}</li>
              ))}
            </ul>
          </div>
        )}
        {sec.views?.length ? (
          <div>
            <h3>Elsewhere in Voyager</h3>
            <ul className="env-list">{sec.views.map((v) => <li key={v.route}><a href={v.route}>{v.label}</a>{v.note && <span className="note"> — {v.note}</span>}</li>)}</ul>
          </div>
        ) : null}
      </div>
      {sec.gaps?.length ? (
        <p className="env-gaps"><span className="ix-kind">not covered yet</span> {sec.gaps.join(' · ')}</p>
      ) : null}
    </section>
  );
}

function Hub({ env, spec }: { env: EnvironmentId; spec: EnvironmentSpec }) {
  const Feature = spec.feature;
  const meta = environmentMeta(env);
  const [legend, setLegend] = useState(false);
  const { query } = useRoute();
  // arriving with ?s=<section> (a shared link, a reload, or Back from an action): go to that section and focus its heading
  useEffect(() => {
    const id = query.get('s');
    if (!id || !spec.sections.some((s) => s.id === id)) return;
    document.getElementById(`env-${id}`)?.scrollIntoView({ behavior: 'auto' });
    document.getElementById(`env-h-${id}`)?.focus({ preventScroll: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec]);
  return (
    <>
      <header className="env-head">
        <TabHero tab={env}>
          <h1>{meta.title}</h1>
          <p className="env-tagline">{meta.tagline}</p>
          {spec.lead && <p className="env-lead"><ActionLink action={spec.lead} className="chip env-lead-action" /></p>}
        </TabHero>
        {Feature && <Feature />}
        {spec.intro.map((p, i) => <p key={i} className="env-intro">{p}</p>)}
        {spec.distinctions?.length ? (
          <div className="env-distinctions">
            {spec.distinctions.map((d) => <div key={d.title}><strong>{d.title}</strong><p>{d.text}</p>{d.action && <p className="env-card-action"><ActionLink action={d.action} /></p>}</div>)}
          </div>
        ) : null}
        <nav className="chip-row" aria-label={`${meta.title} sections`}>
          {spec.sections.map((s) => <a key={s.id} className="chip" href={`#/${env}?s=${s.id}`} onClick={(e) => { e.preventDefault(); document.getElementById(`env-${s.id}`)?.scrollIntoView(); }}>{s.title}</a>)}
          <button className={`chip ${legend ? 'active' : ''}`} aria-expanded={legend} onClick={() => setLegend((o) => !o)}>How settled is it?</button>
        </nav>
        {legend && <div className="env-legend"><p className="note">Concepts carry a status label for how settled their subject is. It is separate from a simulation’s fidelity badge and from data provenance.</p><StatusLegend /></div>}
      </header>
      {spec.sections.map((sec) => <Section key={sec.id} env={env} spec={spec} sec={sec} />)}
    </>
  );
}

export default function EnvironmentView({ env, sub }: { env: EnvironmentId; sub?: string }) {
  const [spec, setSpec] = useState<EnvironmentSpec | null>(null);
  const reduced = useVoyager((s) => s.settings.reducedMotion);
  useEffect(() => { let live = true; setSpec(null); loadEnvironmentSpec[env]().then((s) => { if (live) setSpec(s); }); return () => { live = false; }; }, [env]);
  const page = useMemo(() => (spec && sub ? spec.pages?.find((p) => p.slug === sub) : undefined), [spec, sub]);

  if (!spec) return <Loading label={`Loading ${environmentMeta(env).title}`} />;
  if (sub && page) {
    let C = PAGE_CACHE.get(`${env}/${page.slug}`);
    if (!C) { C = lazy(page.load); PAGE_CACHE.set(`${env}/${page.slug}`, C); }
    return <div className={`env-page${reduced ? ' env-reduced' : ''}`}><EnvBack env={env} /><Suspense fallback={<Loading label={`Loading ${page.title}`} />}><C /></Suspense></div>;
  }
  if (sub && envSimSlugs(spec).has(sub)) return <SimView slug={sub} />;
  if (sub) {
    return (
      <div className="env-page"><EnvBack env={env} />
        <h1>Not found</h1><p className="note">“{sub}” is not part of {environmentMeta(env).title}.</p>
      </div>
    );
  }
  return <div className={`env-page${reduced ? ' env-reduced' : ''}`}><Suspense fallback={<Loading label="Loading overview" />}><Hub env={env} spec={spec} /></Suspense></div>;
}

function EnvBack({ env }: { env: EnvironmentId }) {
  return <p className="env-back"><a href={`#/${env}`}>← {environmentMeta(env).title}</a></p>;
}

