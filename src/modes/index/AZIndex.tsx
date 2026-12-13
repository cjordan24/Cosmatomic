/** Index — A–Z of concepts, glossary terms and existing views (#/index/az), with letter jump links. */
import { useMemo, useState } from 'react';
import { conceptRoute, glossaryRoute } from '@/shared/knowledge/schema';
import { CONCEPTS, GLOSSARY, allViews } from './data';
import { azBuckets, matchesQuery } from './helpers';
import { Empty, LetterBar } from './parts';

type Kind = 'concept' | 'term' | 'view';
interface Entry { key: string; label: string; kind: Kind; href: string; note?: string; extra?: string[] }
const KIND_LABEL: Record<Kind, string> = { concept: 'Concept', term: 'Term', view: 'View' };

export default function AZIndex() {
  const [q, setQ] = useState('');
  const [kinds, setKinds] = useState<Set<Kind>>(new Set(['concept', 'term', 'view']));
  const all = useMemo<Entry[]>(() => [
    ...CONCEPTS.map((c) => ({ key: `c:${c.slug}`, label: c.title, kind: 'concept' as const, href: conceptRoute(c.slug), note: c.summary, extra: c.aliases })),
    ...CONCEPTS.flatMap((c) => c.aliases.map((a) => ({ key: `ca:${c.slug}:${a}`, label: a, kind: 'concept' as const, href: conceptRoute(c.slug), note: `see ${c.title}` }))),
    ...GLOSSARY.map((t) => ({ key: `t:${t.slug}`, label: t.term, kind: 'term' as const, href: glossaryRoute(t.slug), note: t.definition, extra: t.aliases })),
    ...allViews().map((v) => ({ key: `v:${v.route}`, label: v.label, kind: 'view' as const, href: v.route, note: v.route })),
  ], []);
  const shown = all.filter((e) => kinds.has(e.kind) && matchesQuery(q, e.label, e.note, e.extra));
  const buckets = azBuckets(shown, (e) => e.label);
  const toggle = (k: Kind) => setKinds((p) => { const n = new Set(p); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  return (
    <div className="ix-az">
      <div className="ix-tools">
        <input type="search" className="text-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter A–Z" aria-label="Filter the A–Z index" />
        <div className="chip-row" role="group" aria-label="Entry types">
          {(Object.keys(KIND_LABEL) as Kind[]).map((k) => (
            <button key={k} type="button" className={`chip${kinds.has(k) ? ' active' : ''}`} aria-pressed={kinds.has(k)} onClick={() => toggle(k)}>{KIND_LABEL[k]}s</button>
          ))}
        </div>
      </div>
      <LetterBar present={new Set(buckets.map((b) => b.letter))} prefix="az" label="Jump to letter" />
      {buckets.length === 0 ? <Empty>{all.length ? 'Nothing matches this filter.' : 'No concepts, terms or views have been added yet.'}</Empty> : buckets.map((b) => (
        <section key={b.letter} id={`az-${b.letter}`} className="ix-bucket" aria-labelledby={`az-h-${b.letter}`}>
          <h2 id={`az-h-${b.letter}`} tabIndex={-1}>{b.letter}</h2>
          <ul className="ix-list">
            {b.items.map((e) => (
              <li key={e.key}>
                <a href={e.href}>{e.label}</a> <span className={`ix-kind ix-kind-${e.kind}`}>{KIND_LABEL[e.kind]}</span>
                {e.note && <span className="note"> — {e.note}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
