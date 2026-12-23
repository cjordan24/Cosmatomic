export const chapters = {
  past: { stone: 'Stone', cmb: 'Light' },
  present: { comet: 'Halley’s comet', light: 'A distant signal' },
  future: { work: 'Work & freedom', worlds: 'Imagined worlds', choices: 'Social projections', signals: 'Civilizations', cosmos: 'Cosmic fates' },
};
export type Era = keyof typeof chapters;
export const eras = Object.keys(chapters) as Era[];

export function readJourney(query: URLSearchParams) {
  const requested = query.get('era');
  const era = eras.find(e => e === requested) ?? 'present';
  const topics = Object.keys(chapters[era]);
  const topic = topics.find(t => t === query.get('topic') && era === requested) ?? topics[0];
  const distance = Number(query.get('ly'));
  const step = query.get('step');
  return {
    era, topic,
    distance: Number.isInteger(distance) && distance >= 1 && distance <= 1000 ? distance : 100,
    returned: query.get('year') === '1758',
    step: step === '1' || step === '2' ? Number(step) : 0,
  };
}

export function signalYears(distance: number) {
  return { sent: -distance, delivered: distance, answer: 2 * distance };
}

export function schedule(refuse: boolean) {
  const start = refuse ? 9 : 17;
  const end = start + 4;
  return { start, end, overlap: Math.max(0, Math.min(end, 20) - Math.max(start, 18)) };
}

export const paths = [
  ['Standard · Continued expansion', 'M180 75 Q250 58 350 30', 'A positive cosmological constant (Λ) keeps expansion going. As stars fade, heat death becomes possible. Energy can remain even as the differences needed to do work disappear.', 'Do supernova distances across redshifts agree with a constant Λ?'],
  ['Alternative · Big Crunch', 'M180 75 Q280 47 330 145', 'Expansion would have to stop and reverse. A decrease in acceleration alone would leave galaxies moving apart.', 'Compare the expansion rate inferred from galaxy clustering at different epochs with models that allow a turnaround.'],
  ['Alternative · Big Rip', 'M180 75 Q265 54 269 6', 'If phantom dark energy grows in density sufficiently and persistently, even bound systems could come apart in finite time.', 'Do distances and clustering together allow the sustained growth in density this would require?'],
  ['Alternative · Bounce or cycles', 'M180 75 Q252 58 288 122 Q310 153 352 86', 'A contraction would need new physics to restart expansion. Repeating the process requires an additional mechanism.', 'Test a specific bounce model’s predictions for primordial fluctuations against the microwave sky.'],
];
