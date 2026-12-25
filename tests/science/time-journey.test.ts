import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { getConcept } from '@/shared/knowledge';
import { getSource } from '@/shared/sources/sources';
import { paths, readJourney, schedule, signalYears } from '@/modes/environments/time/model';
import { evidence, readings } from '@/modes/environments/time/Reading';
import { Past, Present } from '@/modes/environments/time/Investigations';
import { Cosmos, Civilizations } from '@/modes/environments/time/Space';
import { Work, Worlds, Choices } from '@/modes/environments/time/Society';

const route = (q: string) => readJourney(new URLSearchParams(q));

test('chapters are scoped by era and malformed controls fall back safely', () => {
  for (const q of ['', 'era=__proto__&topic=signals', 'era=present&topic=cmb&ly=Infinity&year=2000&step=-1']) {
    expect(route(q)).toMatchObject({era:'present',topic:'comet',distance:100,step:0,returned:false});
  }
  expect(route('era=past&topic=cmb&step=2')).toMatchObject({topic:'cmb',step:2});
  expect(route('era=future&topic=constructor').topic).toBe('work');
  expect(route('era=future&topic=signals&ly=1001').distance).toBe(100);
});

test('shift and signal intervals', () => {
  expect(schedule(false)).toEqual({start:17,end:21,overlap:2});
  expect(schedule(true)).toEqual({start:9,end:13,overlap:0});
  expect(signalYears(100)).toEqual({sent:-100,delivered:100,answer:200});
  expect(signalYears(37).answer).toBe(74);
});

test('readings resolve through the shared registries', () => {
  for (const item of Object.values(evidence).flat()) {
    for (const id of item.sources) expect(getSource(id),id).toBeDefined();
  }
  for (const {concepts,sources} of Object.values(readings)) {
    for (const slug of concepts) expect(getConcept(slug),slug).toBeDefined();
    for (const id of sources) expect(getSource(id),id).toBeDefined();
  }
});

test('only the forecast is available before rediscovery', () => {
  const render = (returned:boolean) => renderToStaticMarkup(createElement(Present,{returned,light:false,distance:100}));
  expect(render(false)).toContain('Forecast · 1705');
  expect(render(false)).not.toMatch(/Observation · December|1759|sighted/);
  expect(render(true)).toContain('Observation · December');
  expect(render(true)).toContain('Forecast · 1705');
});

test('offline rendering includes investigations, links, social comparisons and all fates', () => {
  for (const light of [true,false]) {
    for (const step of [0,1,2]) {
      const html = renderToStaticMarkup(createElement(Past,{light,step}));
      if (step===2) expect(html).toContain('What would change');
      else if (light) expect(html).toContain('#/cosmic/cmb?tab=' + (step ? 'power' : 'spectrum'));
    }
  }
  expect(renderToStaticMarkup(createElement(Work))).toContain('2 hours of overlap');
  expect(renderToStaticMarkup(createElement(Worlds))).toContain('Parable of the Sower');
  expect(renderToStaticMarkup(createElement(Choices))).toContain('What has to hold?');
  expect(renderToStaticMarkup(createElement(Civilizations,{distance:100}))).toContain('+200');
  const cosmos = renderToStaticMarkup(createElement(Cosmos));
  for (const [name] of paths) expect(cosmos).toContain(name);
});

test('claims cut by the source ruling stay out, and case links follow their cases', () => {
  const choices = renderToStaticMarkup(createElement(Choices));
  const html = [Worlds, Cosmos].map(C => renderToStaticMarkup(createElement(C))).join('') + choices
    + renderToStaticMarkup(createElement(Civilizations,{distance:100})) + paths.flat().join(' ');
  expect(html).not.toMatch(/Metropolis|California|700 million|80% chance|layoffs|feared future|Fermi|Little expansion|Limited coverage|As stars fade|phantom|additional mechanism|beyond local detection/i);
  const [, coasts, automation, breakdown] = choices.split('<summary>');
  expect(coasts).toContain('tab=sea');
  expect(automation).toContain('topic=work');
  expect(breakdown).not.toContain('<a ');
});
