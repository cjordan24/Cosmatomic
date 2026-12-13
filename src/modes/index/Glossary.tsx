/** Index — glossary (#/index/glossary[?term=<slug>]). The selected term is highlighted and scrolled to. */
import { useEffect, useMemo, useState } from 'react';
import { setQuery } from '@/shared/router';
import { conceptRoute } from '@/shared/knowledge/schema';
import { SourceLinks } from '@/ui/SourcesView';
import { GLOSSARY, getConcept } from './data';
import { DISCIPLINE_LABEL, azBuckets, matchesQuery } from './helpers';
import { Empty, LetterBar, useJump } from './parts';

export default function Glossary({ term }: { term: string | null }) {
  const [q, setQ] = useState('');
  const jump = useJump();
  const shown = useMemo(() => GLOSSARY.filter((t) => t.slug === term || matchesQuery(q, t.term, t.definition, t.aliases)), [q, term]);
  const buckets = azBuckets(shown, (t) => t.term);
  useEffect(() => { if (term) jump(`term-${term}`); }, [term]);

  return (
    <div className="ix-glossary">
      <div className="ix-tools">
        <input type="search" className="text-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search terms and definitions" aria-label="Search the glossary" />
      </div>
      <LetterBar present={new Set(buckets.map((b) => b.letter))} prefix="gl" label="Jump to letter" />
      {term && !GLOSSARY.some((t) => t.slug === term) && <p className="note warn" role="status">No glossary term “{term}”.</p>}
      {buckets.length === 0 ? <Empty>{GLOSSARY.length ? 'No term matches this search.' : 'No glossary terms have been added yet.'}</Empty> : buckets.map((b) => (
        <section key={b.letter} id={`gl-${b.letter}`} className="ix-bucket" aria-labelledby={`gl-h-${b.letter}`}>
          <h2 id={`gl-h-${b.letter}`} tabIndex={-1}>{b.letter}</h2>
          <dl className="ix-terms">
            {b.items.map((t) => {
              const c = t.concept ? getConcept(t.concept) : undefined;
              return (
                <div key={t.slug} id={`term-${t.slug}`} className={`ix-term${t.slug === term ? ' sel' : ''}`}>
                  <dt>
                    <h3 tabIndex={-1}>{t.term}</h3>
                    {t.aliases?.length ? <span className="note"> also: {t.aliases.join(', ')}</span> : null}
                  </dt>
                  <dd>
                    <p>{t.definition}</p>
                    <p className="note">
                      {DISCIPLINE_LABEL[t.discipline]}
                      {c && <> · Explained in <a href={conceptRoute(c.slug)}>{c.title}</a></>}
                      {' · '}<button type="button" className="link-btn" onClick={() => setQuery({ term: t.slug })}>link to this term</button>
                    </p>
                    {t.sources?.length ? <p className="note">Sources: <SourceLinks ids={t.sources} /></p> : null}
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      ))}
    </div>
  );
}
