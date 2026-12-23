import { getConcept } from '@/shared/knowledge';
import { StatusBadge } from '@/ui/KnowledgeStatus';
import { conceptRoute, type EvidenceItem } from '@/shared/knowledge/schema';
import { SourceLinks } from '@/ui/SourcesView';

export const evidence: Partial<Record<keyof typeof readings, EvidenceItem[]>> = {
  comet: [{
    text: 'Moving observers can disagree about simultaneity but share the same causal structure.',
    status: 'established', sources: ['einstein-online-sr-tour-relativity-space-time', 'einstein-online-sr-tour-spacetime'],
    caveat: 'The comet timeline compares records in one frame.',
  }],
  cmb: [{
    text: 'FIRAS sampled the spectrum and Planck measured temperature fluctuations across the sky.',
    status: 'established', sources: ['lambda-firas', 'planck-pla'],
    caveat: 'The fitted curves in the comparison views are models.',
  }],
  choices: [{
    text: 'The NOAA Intermediate scenario uses a global mean rise of 1 m by 2100.',
    status: 'theoretical', sources: ['sweet-2022', 'nca5-app3'],
    caveat: 'The scenarios have no assigned odds. The two towns are fictional.',
  }],
};

export const readings = {
  stone: { concepts: [], sources: [], pending: 'Track identification and preservation' },
  cmb: { concepts: ['cosmic-time-and-age-of-universe'], sources: ['planck-2018-vi'], pending: 'Last scattering and structure formation' },
  comet: { concepts: ['keplers-laws-of-planetary-motion', 'relativity-of-simultaneity', 'light-cones-and-causality', 'influences-on-felt-time'], sources: [], pending: 'Historical comet reports and return' },
  work: { concepts: [], sources: [], pending: 'Ethical perspectives' },
  worlds: { concepts: ['reconstructive-memory-and-false-memory'], sources: [], pending: 'The four works and future thinking studies' },
  choices: { concepts: [], sources: ['nca5-front'], pending: 'Demographic revision and task exposure' },
  signals: { concepts: ['light-cones-and-causality'], sources: [], pending: 'Detectability and search coverage' },
  cosmos: { concepts: ['expanding-universe-hubble-law', 'arrow-of-time'], sources: ['planck-2018-vi'], pending: 'Alternative endings and future detectability' },
};

export function Reading({ topic }: { topic: keyof typeof readings }) {
  const { concepts, sources, pending } = readings[topic];
  return <details className="tj-reading">
    <summary>Sources and limits</summary>
    {evidence[topic]?.map(item => <p key={item.text}>
      <StatusBadge status={item.status}/> {item.text} {item.caveat} <SourceLinks ids={item.sources}/>
    </p>)}
    {concepts.map(slug => {
      const c = getConcept(slug)!;
      return <p key={slug}><a href={conceptRoute(slug)}>{c.title}</a> · <SourceLinks ids={c.sources} /></p>;
    })}
    {!!sources.length && <p>Data and models · <SourceLinks ids={sources} /></p>}
    <p>Pending source verification · {pending}. Diagrams by Cosmatomic are explanatory sketches.</p>
  </details>;
}
