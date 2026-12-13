import type { Source } from '@/shared/sources/sources';

/**
 * Wave 9 (2026-12-13). Source for equations held in W8 (research/expansion/reports/W7-sources/out/_manual8.json): the page
 * states the formulas in the form the concept already uses, so the equations were kept and this page was cited. Fetched by
 * the orchestrator (robots.txt first, https allows /, HTTP 200). authorBio is null (not checked).
 */
const V = '2026-12-13';

export const SOURCES: (Source & { verifiedOn: string })[] = [
  {
    id: "physics-info-alternating-current", kind: "book", verifiedOn: V,
    title: "Alternating Current", authors: "Glenn Elert", year: "2026",
    institution: "The Physics Hypertextbook", url: "https://physics.info/current-alternating/", authorBio: null,
    citation: "Glenn Elert. “Alternating Current”. The Physics Hypertextbook. https://physics.info/current-alternating/ (accessed 2026-12-13).",
    usedFor: ["sinusoidal AC written as V(t) = V sin(2πft + φ), V the maximum voltage (amplitude), f the frequency, φ the phase; root mean square of a sinusoid is its amplitude over √2 (V_rms = V/√2, I_rms = I/√2)"],
  },
];
