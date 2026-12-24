import { useState } from 'react';
import { StatusBadge } from '@/ui/KnowledgeStatus';
import { schedule } from './model';

const lenses = [
  ['Utilitarianism', 'Across workers and families, how much well-being does shorter work create, and what does uncertainty cost?'],
  ['Capability approach', 'Who can actually use the extra hours for education, rest or care?'],
  ['Republican freedom as non-domination', 'Even on a day when the shift stays put, who has unchecked power over the worker’s plans?'],
];

export function Work() {
  const [judgment, judge] = useState('');
  const [lens, choose] = useState(0);
  const [refuse, change] = useState(false);
  const {start, end, overlap} = schedule(refuse);
  return <>
    <h3>Who owns the hours we save?</h3>
    <p><strong>Fictional experiment</strong> · Your workday has fallen from eight hours to four. Your pay is unchanged. You enrolled in an evening class. Overnight, the scheduling system moves tomorrow’s shift from 9 am–1 pm to 5–9 pm. Your class starts at 6. You cannot refuse.</p>
    <div className="tj-panel" aria-live="polite">
      <p>{refuse ? 'One new rule · You can refuse without penalty. You keep the morning shift.' : 'Original rule · The change is binding.'}</p>
      <div className="tj-strip"><span>Shift</span><b style={{gridColumn:`${start-7} / ${end-7}`}}>{refuse ? '9 am–1 pm' : '5–9 pm'}</b></div>
      <div className="tj-strip"><span>Class</span><b style={{gridColumn:'11 / 13'}}>6–8</b></div>
      <p>6–8 pm class · <strong>{overlap} hours of overlap</strong></p>
    </div>
    <h4>Your first judgment</h4>
    <div className="tj-row">{['Utopian','Dystopian','Mixed','Uncertain'].map(j =>
      <button className="chip" key={j} aria-pressed={judgment === j} onClick={() => judge(j)}>{j}</button>)}</div>
    <h4>Keep the facts fixed. Change the question.</h4>
    <StatusBadge status="philosophical"/>
    <div className="tj-row">{lenses.map(([name],i) => <button key={name} className="chip" aria-pressed={lens === i} onClick={() => choose(i)}>{name}</button>)}</div>
    <p aria-live="polite">{lenses[lens][1]}</p>
    <button className="chip active" onClick={() => change(!refuse)}>{refuse ? 'Restore the original rule' : 'Change one rule · Allow refusal'}</button>
    {refuse && <p>Did your judgment{judgment && ` (“${judgment}”)`} change because you can attend class, or because you can say no? Who covers the evening shift now?</p>}
    <p><a href="#/time?era=future&topic=worlds">Who else imagined a shorter working day?</a></p>
  </>;
}

const works = [
  ['1516', 'Thomas More', 'Utopia', 'On an imagined island, citizens work six hours a day. Enslaved people do unwanted work.', 'Read the island as a challenge to European ideas of leisure. Whose time counts?'],
  ['1905', 'Rokeya Sakhawat Hossain', 'Sultana’s Dream', 'Written in British India, the story takes us to Ladyland. Women scientists harness solar power. A working day lasts two hours. Men live in seclusion.', 'Women gain public space and scientific authority. Does reversing confinement abolish it?'],
  ['1927', 'Fritz Lang', 'Metropolis', 'In this industrial-era film, the same future city looks different from its towers and its underground machine rooms.', 'Follow the camera down. Workers spend their bodies sustaining the comfort above. Who would disappear from a view confined to the skyline?'],
  ['1993', 'Octavia E. Butler', 'Parable of the Sower', 'The novel opens in an imagined California of 2024, a date now behind us. A community breaks apart. Survivors begin building another.', 'Read the journey as a warning about unequal safety. Who can afford protection, and who must find safety in strangers? What can a warning achieve even when details fail to come true?'],
];

export function Worlds() {
  return <>
    <h3>The futures people once imagined</h3>
    <p>Compare two works. Dates mark publication or release. The shared themes suggest questions about power without assuming direct influence.</p>
    <StatusBadge status="cultural-record"/>
    {works.map(([year, author, title, setting, reading]) => <details key={year}>
      <summary>{year} · <i>{title}</i> · {author}</summary>
      <p>{setting}</p><p><strong>One reading</strong> · {reading}</p>
    </details>)}
    <h4>Twenty years from now</h4>
    <p>Picture a morning in your life. Now imagine the same street as a neighbor might see it. Which details did you borrow from <a href="#/perception?s=memory">memory</a>?</p>
    <details><summary>Why might the two pictures differ?</summary>
      <p>Remembered places and people can supply pieces of an imagined event. In an adapted fluency task, Shrikanth and colleagues asked participants to generate positive and negative future events for themselves and their country.</p>
      <p>US participants leaned positive about personal futures and negative about national ones. A Canadian sample showed a similar pattern. The pattern depended on ties to the group. These samples and this task cannot predict your <a href="#/perception?s=belief">expectations</a> or those of every community.</p>
    </details>
  </>;
}

const cases = [
  ['Population · revised projection', 'The UN’s 2024 projection put the world population in 2100 about 700 million below its estimate a decade earlier. It estimated an 80% chance of a peak this century.', 'Population counts, births and deaths', 'Future fertility and survival follow modeled paths. Lower fertility helped shift the estimate.', 'A headcount cannot tell us who gets care or how well people live.', 'New birth records and survival trends'],
  ['Coasts · one projection, two policies', 'Use NOAA’s Intermediate scenario for both towns. One restores wetlands and funds relocation for renters and owners. The other protects expensive property and leaves renters to retreat alone.', 'Tide gauges record past water levels.', 'Assume 1 m of global mean sea level rise by 2100. Local change can differ.', 'The same hazard leaves different families with the moving bill.', 'Local water levels, habitat surveys and displacement records'],
  ['Automation · two scenarios', 'Imagine a cooperative sharing the gains as paid free time. Now give one owner the gains and a tool to monitor every minute.', 'Task descriptions can indicate exposure to automation. They cannot count future layoffs.', 'Tools save time and workplaces adopt them.', 'Who controls the schedule? A productivity gain guarantees neither job losses nor leisure.', 'Compare hours, pay, dismissals and control over shifts after adoption.'],
  ['Breakdown · two scenarios', 'After a storm, supply networks fail. In one story clinics close. In another, neighbors pool transport to keep clinics open.', 'Clinic opening hours and deliveries', 'Which institutions survive? Can local networks still share supplies?', 'Who can reach care without a car?', 'Track missed appointments alongside volunteer trips and supply shortages.'],
];
const questions = ['What is measured?', 'What has to hold?', 'Who gains or loses?', 'What would make us revise it?'];

export function Choices() {
  return <>
    <h3>What kind of future is this?</h3>
    <p>A forecast says what we expect, like Halley’s return date. A projection asks what follows if assumptions hold. An exploratory scenario tells a possible story. A preferred or feared future expresses a judgment about what matters.</p>
    <a href="#/meteorology/future?tab=kinds">Compare definitions →</a>
    <p>Open a case to test its assumptions. The social outcomes below are illustrations.</p>
    {cases.map(([title, story, ...answers],i) => <details key={title}>
      <summary>{title}</summary><p>{story}</p>
      <dl>{questions.map((q,j) => <div key={q}><dt>{q}</dt><dd>{answers[j]}</dd></div>)}</dl>
      {i===1 && <a href="#/meteorology/future?tab=sea">Explore the sea level projection</a>}
      {i===2 && <a href="#/time?era=future&topic=work">Return to the four-hour shift</a>}
    </details>)}
  </>;
}
