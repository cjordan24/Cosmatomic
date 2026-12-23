import { useState } from 'react';
import { StatusBadge } from '@/ui/KnowledgeStatus';
import { Signal } from './Investigations';
import { paths } from './model';

export function Civilizations({ distance }: { distance: number }) {
  return <>
    <h3>Could civilizations miss one another?</h3>
    <p>Fermi’s paradox asks why, if technological life spreads widely, we have no confirmed evidence of it. How long would two societies need to keep listening?</p>
    <Signal distance={distance}/>
    <p>The original sender could fall silent before we hear them. Their station must be listening when our reply arrives, and ours when their answer returns.</p>
    <details><summary>Four ways to read silence</summary>
      <StatusBadge status="speculative"/>
      <dl>
        <dt>Rare technology</dt><dd>Count independent detections in a well-defined sample of nearby systems.</dd>
        <dt>Limited coverage</dt><dd>Measure the sky, frequencies and times actually searched at a given sensitivity.</dd>
        <dt>Brief detectable phases</dt><dd>Revisit a candidate signal over years to check persistence.</dd>
        <dt>Little expansion</dt><dd>Compare isolated signatures with clusters around neighboring stars.</dd>
      </dl>
      <p>Each test misses some signals. Silence alone cannot tell us that every civilization meets the same fate.</p>
    </details>
  </>;
}

export function Cosmos() {
  const [index, select] = useState(0);
  const [name,,condition,test] = paths[index];
  return <>
    <h3>What could happen to the universe?</h3>
    <p>Supernova brightness helps estimate distance. The spacing of galaxy clusters carries a characteristic scale calibrated with the microwave background. Together these constrain past expansion. No ending has been measured.</p>
    <figure>
      <svg viewBox="0 0 365 160" role="img" aria-label="Schematic relative size versus time. A single expanding history reaches today. The standard path continues upward. Alternatives turn down, rise steeply or turn up again after contraction.">
        <path d="M8 145 Q25 104 180 75" stroke="currentColor" strokeWidth="3" fill="none"/>
        {paths.map(([title,d],i) => <path key={title} d={d} fill="none" stroke="currentColor" strokeDasharray={['10 3','5 4','2 4','8 4 2 4'][i]} strokeWidth={i===index?4:1.5} opacity={i===index?1:.55}/>)}
        <circle cx="180" cy="75" r="5" fill="currentColor"/>
        <g fill="currentColor"><text x="6" y="18">Relative size ↑</text><text x="148" y="98">Today</text><text x="80" y="147">Time →</text></g>
      </svg>
      <figcaption>Schematic · solid observed history, dashed possibilities. The bold path shows your selection. Alternatives lack the standard model’s level of support.</figcaption>
    </figure>
    <div className="tj-row">{paths.map(([label],i) => <button key={label} className="chip" aria-pressed={index===i} onClick={() => select(i)}>{label}</button>)}</div>
    <div className="tj-panel" aria-live="polite">
      <StatusBadge status={index ? 'speculative' : 'theoretical'}/>
      <h4>{name}</h4><p>{condition}</p><strong>How could we check?</strong><p>{test}</p>
    </div>
    <p><a href="#/time/entropy-box">Explore entropy</a> · <a href="#/time/expansion-grid">Model expansion up to today</a> · <a href="#/cosmic/universe">Inspect cosmic history</a></p>
    <h4>Could future astronomers discover the Big Bang?</h4>
    <p>If accelerated expansion continues long enough, the cosmic microwave background could stretch beyond local detection. Which observations should we preserve?</p>
    <a href="#/time?era=past&topic=cmb">Return to the ancient light →</a>
  </>;
}
