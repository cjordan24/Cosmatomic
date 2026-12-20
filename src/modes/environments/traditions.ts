/** MAGIC, RELIGION, SORCERY & MYSTICISM environment (Gate 31E). Curates the knowledge registry; see ./types.ts. */
import type { EnvironmentSpec } from './types';

export const SPEC: EnvironmentSpec = {
  id: 'traditions',
  intro: [
    'Ritual, magic, religion and myth are studied here with the methods of anthropology, archaeology, history, psychology and religious studies. The aim is to describe documented traditions and what scholars have found about them, without promoting or dismissing anyone’s beliefs. Nothing here simulates supernatural powers.',
  ],
  distinctions: [
    { title: 'Cultural record', text: 'What a text, artefact or tradition says. Citing it documents the belief, not the event.' },
    { title: 'Scholarly interpretation', text: 'How historians and anthropologists explain the record. Interpretations can compete.' },
    { title: 'Empirical finding', text: 'What studies have measured, such as the effects of ritual or expectation, with their limits.' },
    { title: 'Transmission or resemblance', text: 'Two similar stories are linked only when a source documents contact between them. Otherwise they are shown as resemblances.' },
  ],
  sections: [
    { id: 'origins', title: 'Ritual, magic and religion: origins and forms', blurb: 'Animism, shamanism, divination, sorcery and witchcraft, and how scholars have tried to define them.', concepts: ['defining-magic-religion-and-sorcery', 'animism-and-shamanism', 'ritual-and-social-cohesion', 'divination-and-astrology', 'mysticism-and-mystical-experience'], pages: ['timeline'], gaps: ['a geographic map of traditions (no coordinates were sourced)', 'polytheism and monotheism', 'occult philosophies and ceremonial magic', 'sacred symbols, objects and spaces', 'Egyptian sources (museum pages unreadable)'] },
    { id: 'myth', title: 'Comparative mythology and narrative', blurb: 'Recurring themes, documented borrowings and independent inventions, and myth in modern fiction.', concepts: ['comparative-mythology', 'mesopotamian-flood-narratives-and-transmission', 'myth-in-modern-fiction'], pages: ['timeline'], gaps: ['a theme-by-tradition comparison explorer', 'a relationship map of documented cultural exchanges'] },
    { id: 'mind', title: 'Psychology and mystical experience', blurb: 'The cognitive science of religion, trance, ritual and expectation.', concepts: ['cognitive-science-of-religion', 'mysticism-and-mystical-experience', 'agency-detection-and-magical-thinking', 'placebo-and-nocebo-effects', 'hallucinations-and-altered-states', 'dreaming-rem-and-lucid-dreams'], sims: ['cultural-transmission'] },
    { id: 'society', title: 'Religion, magic and social order', blurb: 'Sacred authority, persecution and witch trials, and religion as a source of resistance, reform and mutual aid.', concepts: ['religion-and-political-authority', 'witch-trials-and-persecution', 'religious-movements-resistance-and-mutual-aid'], pages: ['timeline'] },
    { id: 'science', title: 'Magic, science and technology', blurb: 'Alchemy and chemistry, astrology and astronomy, healing, and stage magic.', concepts: ['alchemy-and-the-origins-of-chemistry', 'astrology-and-the-history-of-astronomy', 'stage-magic-and-misdirection', 'myth-in-modern-fiction'], gaps: ['traditional healing and medicine', 'historical artifact and manuscript collections (licensing not checked)'], views: [{ label: 'Reactions', route: '#/atomic/reactions' }, { label: 'Solar system', route: '#/cosmic' }] },
  ],
  pages: [
    { slug: 'timeline', title: 'Timeline of documented traditions', summary: 'Dated records and scholarly interpretations, filterable by theme, region and record type.', load: () => import('./traditions/TimelinePage') },
  ],
};
