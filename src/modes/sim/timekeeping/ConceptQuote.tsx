/** A sentence quoted from a concept page, with its link. Shows nothing if the registry has no such sentence. */
import { conceptHref, conceptSentence, conceptTitle } from './conceptText';

export function ConceptQuote({ slug, find, testid }: { slug: string; find: string; testid?: string }) {
  const s = conceptSentence(slug, find);
  if (!s) return null;
  return (
    <blockquote className="tk-quote" data-testid={testid}>
      <p>{s}</p>
      <footer className="note">From the concept page <a href={conceptHref(slug)}>{conceptTitle(slug)}</a></footer>
    </blockquote>
  );
}
