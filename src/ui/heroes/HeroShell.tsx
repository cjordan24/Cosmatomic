/**
 * Puts the living model above a tab's own page (Phase 36). The page keeps a full screen to itself just below, so tools that
 * fill the window (the solar system, the spectrum) work exactly as before, one scroll or one click down.
 *
 * An address that already names a state (`#/biologic?sel=…`) opens at the page itself; so does returning to a tab's front
 * page from inside it. The page is never remounted when the opening comes or goes.
 */
import { lazy, Suspense, useLayoutEffect, useRef, type ReactNode } from 'react';
import { navigate, useRoute } from '@/shared/router';
import { useVoyager } from '@/shared/store';
import { HERO_COPY, type ShellTab } from './copy';
import './hero.css';

const TabHero = lazy(() => import('./TabHero'));
/** query keys that open something beside the page rather than setting its state */
const BESIDE = ['enc', 'gl'];

export function HeroShell({ tab, children }: { tab: ShellTab | null; children: ReactNode }) {
  const { query } = useRoute();
  const reduced = useVoyager((s) => s.settings.reducedMotion);
  const box = useRef<HTMLDivElement>(null), page = useRef<HTMLDivElement>(null), opened = useRef(false);
  const go = (el: HTMLElement | null, smooth = !reduced) => box.current?.scrollTo({ top: el ? el.offsetTop : 0, behavior: smooth ? 'smooth' : 'auto' });
  useLayoutEffect(() => {
    if (tab && (opened.current || [...query.keys()].some((k) => !BESIDE.includes(k)))) go(page.current, false);
    opened.current = true;
  // only when the opening appears; later changes to the address belong to the page
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);
  const copy = tab && HERO_COPY[tab];
  return (
    <div className={`hero-shell${tab ? ' has-hero' : ''}${tab === 'atomic' ? ' hero-flow' : ''}`} ref={box}>
      {tab && copy && (
        <Suspense fallback={<section className="tab-hero" aria-busy="true" />}>
          <TabHero tab={tab}>
            <p className="hero-title">{copy.title}</p>
            <p className="hero-line">{copy.line}</p>
            <button className="hero-cta" onClick={() => go(page.current)}>{copy.action} <span aria-hidden="true">↓</span></button>
            {/* live headlines: all of science from the home opening, the mode's own field from a mode's */}
            <button className="hero-news" onClick={() => navigate(tab === 'home' ? '/news' : `/news/${tab}`)}>{tab === 'home' ? 'Latest science news' : `Latest ${copy.title.toLowerCase()} news`} <span aria-hidden="true">→</span></button>
          </TabHero>
        </Suspense>
      )}
      <div className="hero-page" ref={page}>
        {tab && tab !== 'atomic' && <button className="hero-rail" onClick={() => go(null)}><span aria-hidden="true">↑</span> Living model</button>}
        <div className="hero-page-body">{children}</div>
      </div>
    </div>
  );
}
