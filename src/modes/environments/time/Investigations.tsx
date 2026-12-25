import { setQuery } from '@/shared/router';
import { StatusBadge } from '@/ui/KnowledgeStatus';
import { signalYears } from './model';
import { Reading } from './Reading';

function Track() {
  return <figure>
    <svg viewBox="0 0 300 135" role="img" aria-label="A central impression with five toe marks fanning out above it">
      <g fill="currentColor">
        <path d="M103 96 Q96 61 141 61 Q185 57 202 92 Q191 105 163 117 Q123 127 103 96" opacity=".5"/>
        {[-56,-29,0,26,55].map((angle,i) => <g key={angle} transform={`rotate(${angle} 150 103)`}>
          <ellipse cx="150" cy="43" rx="8" ry="18"/>
          <text x="150" y="18" textAnchor="middle">{i+1}</text>
        </g>)}
      </g>
    </svg>
    <figcaption>Five toes · schematic of the Grand Canyon <i>Chelichnus</i> example, drawn without scale.</figcaption>
  </figure>;
}

export function Past({ light, step }: { light: boolean; step: number }) {
  const stages = light ? [
    <><p>A detector measures microwave brightness at different frequencies. Compare the FIRAS measurements with a smooth blackbody curve. Where do the residuals depart from zero?</p>
      <a href="#/cosmic/cmb?tab=spectrum">Inspect the measured spectrum →</a></>,
    <><p>The light last scattered when the universe was about 380,000 years old. Tiny temperature differences carry clues to the density variations from which structure grew.</p>
      <a href="#/cosmic/cmb?tab=power">Compare Planck’s points with the model curve →</a>
      <p>Read the peaks as strength of temperature variation by angular scale. Higher multipoles correspond to finer patterns on the sky.</p></>,
    <><p>The photons trace a surface of last scattering. They cannot show the initial instant or settle how expansion ends.</p>
      <strong>What would change this interpretation?</strong><p>Compare the clustering of galaxies today with what the early fluctuations should have grown into.</p>
      <a href="#/time?era=future&topic=cosmos">What could happen to the universe?</a></>,
  ] : [
    <><Track/><p>Count the toe marks. The foot pressed into sediment. The sediment could dry and harden, and new sediment could fill the print.</p></>,
    <p>Look beyond a single print. Repeated pairs of front and hind impressions suggest a four-footed animal walking across the surface. Can that tell us its species?</p>,
    <><p>The rock predates the known tortoise fossil record. That makes the old tortoise attribution hard to defend. <i>Chelichnus</i> names a kind of trace. Different animals could leave similar prints.</p>
      <strong>What would change this interpretation?</strong><p>Could associated bones fit the toes, stride and age of this trackway?</p></>,
  ];
  return <>
    <h2>What survived?</h2>
    <p>A footprint can outlive the foot that made it. What else has survived?</p>
    <div className="tj-row">{['See the trace','Reconstruct the event','Find the limit'].map((label,i) =>
      <button key={label} className="chip" aria-pressed={step === i} onClick={() => setQuery({step:i})}>{i+1} · {label}</button>)}</div>
    <div aria-live="polite" className="tj-panel"><StatusBadge status={step ? 'theoretical' : 'established'}/>{stages[step]}</div>
    <Reading topic={light ? 'cmb' : 'stone'}/>
  </>;
}

export function Signal({ distance }: { distance: number }) {
  const { sent, delivered, answer } = signalYears(distance);
  return <>
    <p>Imagine Earth and a transmitter at rest in one frame. Signals travel at light speed through empty space. Both stations reply immediately.</p>
    <label>Distance · <strong>{distance} light-years</strong>
      <input type="range" min="1" max="1000" value={distance} onChange={e => setQuery({ly:e.target.value})}/>
    </label>
    <div className="tj-grid" aria-live="polite">
      {[[sent,'They transmit'],[0,'Earth receives and replies'],[delivered,'They receive and reply'],[answer,'Earliest answer on Earth']].map(([n,label]) =>
        <div key={n}><strong>{n === 0 ? 'Now' : `${Number(n)>0?'+':''}${n} yr`}</strong><br/>{label}</div>)}
    </div>
  </>;
}

export function Present({ light, returned, distance }: { light: boolean; returned: boolean; distance: number }) {
  return <>
    <h2>What can we measure here and now?</h2>
    {light ? <>
      <p>Stand on Earth today, {new Date().toISOString().slice(0,10)} UTC. Set the distance to move the emission date while keeping the reception date fixed.</p>
      <Signal distance={distance}/>
      <a href={`#/time?era=future&topic=signals&ly=${distance}`}>Will anyone hear the answer?</a>
    </> : <>
      <p>Move the present · Earth, {returned ? 'December 1758' : '1705'}</p>
      <div className="tj-panel">
        <StatusBadge status="cultural-record"/>
        <h3>Three comets or three visits?</h3>
        <div className="tj-dates" aria-label="Comet reports">
          <b>1531</b><span>76 years</span><b>1607</b><span>75 years</span><b>1682</b>
        </div>
        <p><strong>Forecast · 1705</strong> Halley compared the similar orbits. Gravity could bring one comet back around 1758. The gaps suggest a test. The orbit explains why the test might work.</p>
        <div aria-live="polite">{returned && <p><strong>Observation · December 1758</strong> Observers sighted the returning comet. Rediscovery came before its closest approach to the Sun in 1759.</p>}</div>
        <button className="chip active" onClick={() => setQuery({year:returned ? null : 1758})}>{returned ? 'Rewind to 1705' : 'Advance to December 1758'}</button>
      </div>
      <p><a href="#/time?era=future&topic=choices">Can a society change course because it heard a prediction?</a> A comet ignores its forecast. A flood warning might persuade a town to move.</p>
    </>}
    <details><summary>Do we share a single now?</summary>
      <p>Light takes time to travel. Even after correcting for that delay, observers moving relative to one another can <a href="#/time/spacetime-diagram?do=sim">disagree about distant simultaneity</a>. They agree on the order of events <a href="#/time/spacetime-diagram?do=cone">connected by a causal signal</a>.</p>
      <p>A minute of waiting can feel long. That experience leaves the clock reading unchanged.</p>
    </details>
    <Reading topic="comet"/>
  </>;
}
