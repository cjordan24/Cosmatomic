import { useEffect, useRef, useState } from 'react';
import { useRoute } from '@/shared/router';
import { Past, Present } from './Investigations';
import { Work, Worlds, Choices } from './Society';
import { Civilizations, Cosmos } from './Space';
import { chapters, eras, readJourney, type Era } from './model';
import { Reading } from './Reading';
import './journey.css';

function Future({ topic, distance }: { topic: string; distance: number }) {
  const pages = {
    work: <Work/>, worlds: <Worlds/>, choices: <Choices/>,
    signals: <Civilizations distance={distance}/>, cosmos: <Cosmos/>,
  };
  const key = topic as keyof typeof pages;
  return <>
    <h2>Who gets to call a future good?</h2>
    <p>Start with a working day, compare imagined societies, then test projections. Or ask how far a signal can reach and what could happen to the universe.</p>
    {pages[key]}<Reading topic={key}/>
  </>;
}

export default function Journey() {
  const {query} = useRoute();
  const {era, topic, distance, step, returned} = readJourney(query);
  const overview = useRef<HTMLElement>(null);
  const section = query.get('s');
  // an address that names a chapter opens at the journey, below the tab's living model (Phase 36 rule)
  const opened = useRef(false);
  useEffect(() => {
    const arriving = !opened.current && query.has('era');
    opened.current = true;
    if (!section && overview.current && (arriving || overview.current.getBoundingClientRect().top < 0)) {
      overview.current.scrollIntoView({block:'start'});
    }
  }, [era, topic, section]);
  const [visited, remember] = useState<Partial<Record<Era,string>>>({});
  useEffect(() => {
    remember(previous => ({...previous, [era]:topic}));
  }, [era,topic]);

  function link(next: Era, target?: string) {
    const related = topic === 'signals' && next === 'present' ? 'light'
      : topic === 'light' && next === 'future' ? 'signals' : undefined;
    const chapter = target ?? related ?? visited[next] ?? Object.keys(chapters[next])[0];
    if (next === era && chapter === topic && !query.has('s')) return query.size ? '#/time?' + query : '#/time';
    const params = new URLSearchParams({era:next,topic:chapter});
    if (chapter === 'light' || chapter === 'signals') params.set('ly',String(distance));
    return '#/time?' + params;
  }

  return <section ref={overview} className="tj" aria-label="Explore time">
    <nav aria-label="Time perspectives" className="tj-line">
      <svg viewBox="0 0 600 72" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 36H300"/>
        <path strokeDasharray="6 6" d="M300 36Q400 36 448 9 M300 36H448 M300 36Q400 36 448 63"/>
      </svg>
      <span aria-hidden="true" className="tj-point"/>
      {eras.map(e => <a key={e} aria-label={e[0].toUpperCase()+e.slice(1)} aria-current={era===e?'page':undefined} href={link(e)}>
        <strong>{e}</strong>
        {e==='future' ? <small>Forecast<br/>Scenario<br/>Hope</small> : <small>{e==='past'?'Recorded traces':'Observer'}</small>}
      </a>)}
    </nav>
    <p className="note">One solid record leads to a local observation point. Dashed paths organize possibilities from here. Their number and spacing imply no probabilities.</p>
    <nav className="tj-row" aria-label={`${era} chapters`}>
      {Object.entries(chapters[era]).map(([key,label]) =>
        <a key={key} className="chip" href={link(era,key)} aria-current={key===topic?'page':undefined}>{label}</a>)}
    </nav>
    <article key={topic}>
      {era==='past' ? <Past light={topic==='cmb'} step={step}/>
        : era==='present' ? <Present light={topic==='light'} returned={returned} distance={distance}/>
        : <Future topic={topic} distance={distance}/>}
    </article>
    <small>Review draft · Source checks are incomplete. See sources and limits for each chapter.</small>
  </section>;
}
