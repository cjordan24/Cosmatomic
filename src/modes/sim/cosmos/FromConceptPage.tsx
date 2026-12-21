/**
 * Registry text, pulled at runtime from the concept page (Phase 32, Stage 7, cosmos sims). Adds no wording of its own
 * beyond the "From the concept page" label and the link.
 */
import { getConcept } from '@/shared/knowledge';
import { conceptRoute } from '@/shared/knowledge/schema';

export interface Pick {
  summary?: boolean;
  /** indexes of foundational body paragraphs */
  body?: number[];
  /** intermediate-level paragraphs */
  inter?: number[];
  misconceptions?: boolean;
  openQuestions?: boolean;
  /** keep only sentences that contain this text (case-insensitive) */
  match?: string;
}

const sentences = (p: string) => p.match(/[^.!?]+[.!?]+(\s|$)/g)?.map((s) => s.trim()) ?? [p];

export function conceptLines(slug: string, pick: Pick): string[] {
  const c = getConcept(slug);
  if (!c) return [];
  const out: string[] = [];
  if (pick.summary) out.push(c.summary);
  for (const i of pick.body ?? []) { const p = c.levels.foundational.body[i]; if (p) out.push(p); }
  for (const i of pick.inter ?? []) { const p = c.levels.intermediate?.body[i]; if (p) out.push(p); }
  if (pick.misconceptions) for (const m of c.misconceptions ?? []) out.push(`Misconception: “${m.claim}” ${m.correction}`);
  if (pick.openQuestions) for (const q of c.openQuestions ?? []) out.push(`Open question: ${q}`);
  if (!pick.match) return out;
  const key = pick.match.toLowerCase();
  return out.flatMap(sentences).filter((s) => s.toLowerCase().includes(key));
}

export function FromConceptPage({ slug, pick, testId }: { slug: string; pick: Pick; testId?: string }) {
  const c = getConcept(slug);
  const lines = conceptLines(slug, pick);
  if (!c || !lines.length) return null;
  return (
    <blockquote className="csim-quote" data-testid={testId}>
      <p className="note">From the concept page <a href={conceptRoute(slug)}>{c.title}</a>:</p>
      {lines.map((l, i) => <p key={i}>{l}</p>)}
    </blockquote>
  );
}
