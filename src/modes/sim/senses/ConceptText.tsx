/**
 * "From the concept page" block for the senses and sleep sims (Phase 32, Stage 7). Shows registry text verbatim with
 * a link to its page, or says plainly that the page has no sentence on the point. Nothing here is written by hand.
 */
import { getConcept } from '@/shared/knowledge';
import { conceptRoute } from '@/shared/knowledge/schema';
import { registrySentences } from './sleepModel';

/** Every sentence a concept page offers at the foundational level: summary, body, misconception corrections, open questions. */
export function conceptSentences(slug: string): string[] {
  const c = getConcept(slug);
  if (!c) return [];
  return registrySentences([c.summary, ...(c.levels?.foundational?.body ?? []), ...(c.misconceptions ?? []).map((m) => m.correction), ...(c.openQuestions ?? [])]);
}
export const conceptSummary = (slug: string) => getConcept(slug)?.summary ?? '';
export const conceptBody = (slug: string) => getConcept(slug)?.levels?.foundational?.body ?? [];
export const conceptOpen = (slug: string) => getConcept(slug)?.openQuestions ?? [];
export const conceptMisconceptions = (slug: string) => getConcept(slug)?.misconceptions ?? [];

export function ConceptText({ slug, text, none, testid, label }: { slug: string; text: string | readonly string[] | undefined; none?: string; testid?: string; label?: string }) {
  const c = getConcept(slug);
  const list = (Array.isArray(text) ? [...text] : text ? [text as string] : []).filter(Boolean);
  return (
    <blockquote className="sns-quote" data-testid={testid} data-empty={list.length ? undefined : ''}>
      {label && <div className="sns-quote-label">{label}</div>}
      {list.length ? list.map((t, i) => <p key={i}>{t}</p>) : <p className="note">{none ?? 'The concept page has no sentence on this.'}</p>}
      <footer className="note">From the concept page <a href={conceptRoute(slug)}>{c?.title ?? slug}</a></footer>
    </blockquote>
  );
}
