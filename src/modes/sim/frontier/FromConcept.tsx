/**
 * "From the concept page" quote block (Phase 32, Stage 7). Shows registry text verbatim with a link to its page, or
 * says plainly that the page has no sentence on the point. Used by the three frontier sims.
 */
import { getConcept } from '@/shared/knowledge';
import { conceptRoute } from '@/shared/knowledge/schema';

export function FromConcept({ slug, text, none, testid }: { slug: string; text: string | string[] | undefined; none?: string; testid?: string }) {
  const c = getConcept(slug);
  const list = (Array.isArray(text) ? text : text ? [text] : []).filter(Boolean);
  return (
    <blockquote className="fr-quote" data-testid={testid} data-empty={list.length ? undefined : ''}>
      {list.length
        ? list.map((t, i) => <p key={i}>{t}</p>)
        : <p className="note">{none ?? 'The concept page has no sentence on this.'}</p>}
      <footer className="note">From the concept page <a href={conceptRoute(slug)}>{c?.title ?? slug}</a></footer>
    </blockquote>
  );
}
