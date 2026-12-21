/**
 * Registry text for the timekeeping pages (Phase 32, Stage 7). Every statement about the world that these pages show is
 * pulled at runtime from a concept page through `getConcept(slug)`; nothing is restated here. `conceptSentence` finds the
 * sentence of a concept's summary, foundational body, misconceptions, open questions or evidence that contains a
 * fragment, so a page can quote it ("From the concept page") with a link to `#/index/concept/<slug>`.
 */
import { getConcept } from '@/shared/knowledge';

/** every text of a concept, in reading order */
export function conceptTexts(slug: string): string[] {
  const c = getConcept(slug);
  if (!c) return [];
  return [
    c.summary,
    ...c.levels.foundational.body,
    ...(c.misconceptions ?? []).flatMap((m) => [m.claim, m.correction]),
    ...(c.openQuestions ?? []),
    ...(c.evidence ?? []).flatMap((e) => [e.text, e.caveat ?? '']),
  ].filter(Boolean);
}

/** the sentence (split at ". ") of the concept that contains `fragment` (case-insensitive), or null */
export function conceptSentence(slug: string, fragment: string): string | null {
  const f = fragment.toLowerCase();
  for (const text of conceptTexts(slug)) {
    if (!text.toLowerCase().includes(f)) continue;
    const parts = text.split(/(?<=[.!?])\s+(?=[A-Z‘'“"(])/);
    return parts.find((p) => p.toLowerCase().includes(f)) ?? text;
  }
  return null;
}

export const conceptTitle = (slug: string) => getConcept(slug)?.title ?? slug;
export const conceptHref = (slug: string) => `#/index/concept/${slug}`;
