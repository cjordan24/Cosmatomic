import type { Source } from '@/shared/sources/sources';

/**
 * Sources added by T-B4 (mathematics and engineering). Every URL below was opened on `verifiedOn` and the
 * section it is cited for was read. `authorBio` is null because author affiliations were not checked.
 */
export const SOURCES: (Source & { verifiedOn: string })[] = [
  {
    id: 'nasa-grc-bernoulli', kind: 'report',
    citation: 'NASA Glenn Research Center, Beginners Guide to Aeronautics: Bernoulli’s Equation (web page).',
    title: 'Beginners Guide to Aeronautics — Bernoulli’s Equation', authors: 'NASA Glenn Research Center', year: 'n.d.', institution: 'NASA Glenn Research Center',
    url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/bernoullis-equation/',
    authorBio: null,
    usedFor: ['p_t = p_s + ρV²/2 and its restrictions: steady, incompressible, inviscid, no heat added, along one streamline, negligible height change'],
    verifiedOn: '2026-12-13',
  },
];
