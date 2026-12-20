/**
 * Index tab — #/index (contents) · #/index/az · #/index/glossary[?term=] · #/index/sims ·
 * #/index/concept/<slug>[?level=]. Manifest §1 D6. Reads the knowledge layer only through ./data.
 * `path` may include or omit the leading 'index' segment.
 */
import { useEffect } from 'react';
import { useRoute } from '@/shared/router';
import { useVoyager } from '@/shared/store';
import { ENVIRONMENTS } from '@/shared/environments';
import { CONCEPTS, GLOSSARY, SIMULATIONS } from './data';
import { parseIndexPath, parseLevel, type IndexTab } from './helpers';
import TocTree from './TocTree';
import AZIndex from './AZIndex';
import Glossary from './Glossary';
import SimDirectory from './SimDirectory';
import ConceptPage from './ConceptPage';
import './index.css';

const TABS: { tab: Exclude<IndexTab, 'concept'>; label: string; href: string }[] = [
  { tab: 'toc', label: 'Contents', href: '#/index' },
  { tab: 'az', label: 'A–Z', href: '#/index/az' },
  { tab: 'glossary', label: 'Glossary', href: '#/index/glossary' },
  { tab: 'sims', label: 'Simulations', href: '#/index/sims' },
];

export default function IndexView({ path }: { path: string[] }) {
  const { query } = useRoute();
  const reduced = useVoyager((s) => s.settings.reducedMotion);
  const { tab, slug } = parseIndexPath(path);
  // new page → top of the scroll container
  useEffect(() => { document.querySelector('.ix-page')?.scrollTo({ top: 0, behavior: 'auto' }); }, [tab, slug]);

  return (
    <div className={`ix-page${reduced ? ' ix-reduced' : ''}`}>
      <header className="ix-head">
        <h1>Index</h1>
        <p className="note">{CONCEPTS.length} concepts · {GLOSSARY.length} glossary terms · {SIMULATIONS.length} simulations</p>
        <nav aria-label="Index sections" className="chip-row">
          {TABS.map((t) => (
            <a key={t.tab} href={t.href} className={`chip${tab === t.tab ? ' active' : ''}`} aria-current={tab === t.tab ? 'page' : undefined}>{t.label}</a>
          ))}
        </nav>
        {/* Phase 31: the four environments are entered from here on desktop (the top bar keeps its width) */}
        <nav aria-label="Environments" className="chip-row">
          {ENVIRONMENTS.map((e) => <a key={e.id} href={`#/${e.id}`} className="chip">{e.title}</a>)}
        </nav>
      </header>
      <div className="ix-main">
        {tab === 'concept' && slug ? <ConceptPage key={slug} slug={slug} level={parseLevel(query.get('level'))} />
          : tab === 'az' ? <AZIndex />
          : tab === 'glossary' ? <Glossary term={query.get('term')} />
          : tab === 'sims' ? <SimDirectory />
          : <TocTree selected={query.get('node')} />}
      </div>
    </div>
  );
}
