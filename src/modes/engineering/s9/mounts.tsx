/**
 * Phase 32, Stage 9: 3D view sections for tabs whose existing view holds no address state of its own (history, models,
 * batteries, systems map). Each reads one new, shareable `s9…` key; defaults keep the address clean.
 */
import { useRoute } from '@/shared/router';
import { EngS9 } from './EngS9';
import { batteryScene, historyScene, mapScene, modelsScene, type TimelineEv } from './scenes';

const numQ = (q: URLSearchParams, k: string, d: number, a: number, b: number) => { const v = Number(q.get(k)); return q.has(k) && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };

export function AiHistoryS9({ events }: { events: TimelineEv[] }) {
  const { query } = useRoute();
  const first = events[0].year, last = events[events.length - 1].year;
  const y = Math.round(numQ(query, 's9y', last, first, last));
  return <EngS9 id="ai-history" camera={[0, 4, 10]} title="The timeline up to a year" scene={historyScene(events, y)} control={{ kind: 'range', key: 's9y', label: 'show entries up to', min: first, max: last, step: 1, value: y }} />;
}

export function AiModelsS9({ models }: { models: { family: string; disclosed: string[]; undisclosed: string[] }[] }) {
  const { query } = useRoute();
  const m = Math.round(numQ(query, 's9m', 0, 0, models.length - 1));
  return <EngS9 id="ai-models" title="What each developer discloses" scene={modelsScene(models, m)} control={{ kind: 'options', key: 's9m', label: 'model family', value: String(m), nullFor: '0', options: models.map((x, i) => [String(i), x.family]) }} />;
}

export function BatteryS9({ d2008, d2020 }: { d2008: number; d2020: number }) {
  const { query } = useRoute();
  const kWh = Math.round(numQ(query, 's9kwh', 60, 10, 120));
  return <EngS9 id="machines-storage" title="The same energy in 2008 and 2020 cells" scene={batteryScene(kWh, d2008, d2020)} control={{ kind: 'range', key: 's9kwh', label: 'energy to store (kWh)', min: 10, max: 120, step: 5, value: kWh }} />;
}

export function SystemsMapS9({ systems, flows }: { systems: { name: string; flows: string[] }[]; flows: readonly string[] }) {
  const { query } = useRoute();
  const f = Math.round(numQ(query, 's9f', 0, 0, flows.length - 1));
  return <EngS9 id="systems-map" title="Systems and the flows through them" scene={mapScene(systems, flows, f)} control={{ kind: 'options', key: 's9f', label: 'flow', value: String(f), nullFor: '0', options: flows.map((x, i) => [String(i), x]) }} />;
}
