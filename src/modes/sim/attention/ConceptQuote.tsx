/**
 * Registry text for a concept, shown at runtime from getConcept (never written in this folder). Used for every
 * statement about attention, felt time, belief, placebo, agency or transmission on the Stage 7 pages.
 */
import { getConcept } from '@/shared/knowledge';

export type QuotePart = 'summary' | 'body' | 'misconceptions' | 'openQuestions';

export function ConceptQuote({ slug, parts = ['summary'], testId }: { slug: string; parts?: QuotePart[]; testId?: string }) {
  const c = getConcept(slug);
  if (!c) return null;
  return (
    <div className="att-quote" data-testid={testId}>
      <p className="note">From the concept page <a href={`#/index/concept/${slug}`}>{c.title}</a>:</p>
      {parts.includes('summary') && <p>{c.summary}</p>}
      {parts.includes('body') && c.levels.foundational.body.map((b, i) => <p key={i}>{b}</p>)}
      {parts.includes('misconceptions') && (c.misconceptions ?? []).map((m, i) => <p key={`m${i}`}><em>Common belief:</em> {m.claim} <em>Correction:</em> {m.correction}</p>)}
      {parts.includes('openQuestions') && (c.openQuestions ?? []).map((q, i) => <p key={`q${i}`}><em>Open question:</em> {q}</p>)}
    </div>
  );
}
