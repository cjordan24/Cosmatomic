/**
 * Computing now: four tabs that share one sourced dataset (datasets/engineering/computing-now.json).
 *
 *  NeedsNow        #/engineering/datacentres?tab=needs&it=<MW>&wue=<L/kWh>&m=<mineral>
 *  CloudNow        #/engineering/datacentres?tab=cloud&z=<zones>&down=<zones lost>&n=<workers>
 *  LlmHardwareNow  #/engineering/chips?tab=llm&b=<billions>&f=fp16|fp8|nvfp4&c=<chip>
 *  RaceNow         #/engineering/ai?tab=race&g=<topic>&yr=<years>
 *
 * Every statement opens to the exact words of its source and says who is speaking: the company itself, an independent
 * group, or a public body. The calculators use the plain arithmetic in core/computing/scale.ts.
 */
import { navigate, setQuery, useRoute } from '@/shared/router';
import { KV, Panel, ProvenanceBadge } from '@/ui/components';
import { SourceLinks } from '@/ui/SourcesView';
import { RelatedLinks } from '@/ui/RelatedLinks';
import { formatSig } from '@/core/units/units';
import { chipsForWeights, combinations, spareForOneZone, tokenCeiling, waterLitresPerYear, weightsGB, type Format } from '@/core/computing/scale';
import data from '@datasets/engineering/computing-now.json';
import { EngS9 } from '../s9/EngS9';
import { FORMAT_LABEL, llmChipsScene, mineralsScene, ratesScene, zonesScene } from '../s9/scenes';
import './computingNow.css';

type Label = 'company' | 'estimate' | 'official';
interface Claim { group: string; text: string; source: string; label: Label; quote: string; date?: string }
interface Mineral { name: string; part: string; pct: number; z: number }
interface Chip { id: string; name: string; gb: number; tbs: number; watts: number | null; source: string; note: string }
interface Rate { name: string; short: string; x: number; since: number }
const D = data as unknown as {
  checked: string;
  needs: { claims: Claim[]; minerals: Mineral[]; mineralSource: string; wue: { source: string; aws: number; industry: number }; pue: { source: string; aws: number } };
  cloud: { claims: Claim[] };
  llm: { claims: Claim[]; chips: Chip[]; nvfp4Ratio: number };
  race: { claims: Claim[]; rates: Rate[]; rateSource: string };
};
const CHECKED = '25 December 2026';
const LABEL: Record<Label, string> = { company: 'Company-reported', estimate: 'Independent', official: 'Official' };
const num = (q: URLSearchParams, k: string, d: number, a: number, b: number) => { const v = Number(q.get(k)); return q.has(k) && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };

/** One card per topic; each statement opens to its source's own words. */
function Claims({ claims, groups }: { claims: Claim[]; groups: [string, string][] }) {
  return (
    <div className="stage-grid cn-grid">
      {groups.map(([g, title]) => (
        <section key={g} className="cn-card" aria-label={title}>
          <h3>{title}</h3>
          {claims.filter((c) => c.group === g).map((c) => (
            <div key={c.text} className="cn-claim">
              <p>{c.text}</p>
              <details><summary><span className={`cn-label cn-${c.label}`}>{LABEL[c.label]}</span>{c.date && !c.date.startsWith('read') && <span className="cn-date">{c.date}</span>}<span className="cn-date">exact words</span></summary>
                <blockquote className="quote">“{c.quote}”</blockquote></details>
              <SourceLinks ids={[c.source]} />
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

function LabelKey() {
  return (
    <>
      <p className="note"><span className="cn-label cn-company">{LABEL.company}</span> the company says it about itself. <span className="cn-label cn-estimate">{LABEL.estimate}</span> another group counted, measured or estimated it. <span className="cn-label cn-official">{LABEL.official}</span> a public body.</p>
      <p className="note">Pages read on {CHECKED}.</p>
    </>
  );
}

export function NeedsNow() {
  const { query } = useRoute();
  const it = num(query, 'it', 10, 0.1, 1000), wue = num(query, 'wue', D.needs.wue.aws, 0, 3), M = D.needs.minerals;
  const m = Math.round(num(query, 'm', 0, 0, M.length - 1)), sel = M[m];
  const litres = waterLitresPerYear(it, wue);
  return (
    <>
      <Panel id="need-controls" className="left-panel" title="Water for one data centre">
        <label className="slider-row"><span style={{ minWidth: 70 }}>IT load</span><input type="range" min={-1} max={3} step={0.01} value={Math.log10(it)} aria-label="IT load (log)" onChange={(e) => setQuery({ it: (10 ** Number(e.target.value)).toPrecision(3) })} /><span>{formatSig(it, 3)} MW</span></label>
        <label className="slider-row"><span style={{ minWidth: 70 }}>WUE</span><input type="range" min={0} max={3} step={0.01} value={wue} aria-label="Water usage effectiveness" onChange={(e) => setQuery({ wue: e.target.value })} /><span>{wue.toFixed(2)} L/kWh</span></label>
        <div className="chip-row">
          <button className="chip" onClick={() => setQuery({ wue: null })}>AWS 2025 ({D.needs.wue.aws})</button>
          <button className="chip" onClick={() => setQuery({ wue: String(D.needs.wue.industry) })}>Industry average, as AWS works it out ({D.needs.wue.industry})</button>
        </div>
        <dl className="kv" aria-label="Water values">
          <KV k="Water in a year" v={litres / 1e6} unit="million L" sig={3} title="IT load × hours × WUE" />
          <KV k="Water in a day" v={litres / 365 / 1000} unit="m³" sig={3} />
        </dl>
        <p className="note">Assumes the load never changes. Water used to make the electricity is not counted. <SourceLinks ids={[D.needs.wue.source]} /></p>
      </Panel>
      <div className="center-stage hr-stage">
        <div className="stage-head"><h1>What a data centre needs <ProvenanceBadge cls="observed" title={`Public bodies and company pages, read ${CHECKED}`} /></h1>
          <p>Electricity that never stops, a way to carry heat out, water in many designs, and a long list of metals.</p></div>
        <Claims claims={D.needs.claims} groups={[['power', 'Power that never stops'], ['cooling', 'Carrying the heat away'], ['water', 'Water'], ['materials', 'Materials'], ['reuse', 'After use']]} />
        <EngS9 id="datacentres-needs" title="How much of each mineral the U.S. imports" scene={mineralsScene(M, m)} control={{ kind: 'options', key: 'm', label: 'mineral', value: String(m), options: M.map((x, i) => [String(i), x.name]), nullFor: '0' }} />
        <p className="note">Import shares are for all U.S. use of each mineral, not only data centres. <SourceLinks ids={[D.needs.mineralSource]} /></p>
      </div>
      <Panel id="need-detail" className="right-panel" title="Reading this page">
        <LabelKey />
        <div className="chip-row"><button className="chip" onClick={() => navigate(`/atomic/element/${sel.z}`)}>{sel.name} as an element →</button>
          <button className="chip" onClick={() => setQuery({ tab: null })}>Electricity use →</button></div>
        <h4>Not shown</h4>
        <p className="note">Tonnes of steel, concrete or copper in a typical data centre, and the land it takes: no source that met this site's rules was found.</p>
        <RelatedLinks id="instrument:datacentres" limit={3} />
      </Panel>
    </>
  );
}

export function CloudNow() {
  const { query } = useRoute();
  const z = Math.round(num(query, 'z', 3, 3, 6)), down = Math.min(z, Math.round(num(query, 'down', 1, 0, 6))), n = Math.round(num(query, 'n', 8, 4, 64));
  return (
    <>
      <Panel id="cloud-controls" className="left-panel" title="Who shares your servers?">
        <label className="slider-row"><span style={{ minWidth: 70 }}>Servers</span><input type="range" min={4} max={64} step={2} value={n} aria-label="Number of servers" onChange={(e) => setQuery({ n: e.target.value })} /><span>{n}</span></label>
        <dl className="kv" aria-label="Sharding values">
          <KV k="Fixed pairs" v={String(n / 2)} title="servers ÷ 2" />
          <KV k="Mixed pairs (shuffle sharding)" v={combinations(n, 2).toLocaleString('en')} title="ways to choose 2 of n" />
        </dl>
        <p className="note">Give each customer two servers. With fixed pairs, one bad customer hits everyone on that pair. With mixed pairs, few others share both. <SourceLinks ids={['aws-shuffle-sharding']} /></p>
        <h4>Spare capacity</h4>
        <p className="note">To lose one of {z} zones and carry on, buy {Math.round(spareForOneZone(z) * 100)} % extra. More zones need less.</p>
      </Panel>
      <div className="center-stage hr-stage">
        <div className="stage-head"><h1>How a cloud like AWS runs <ProvenanceBadge cls="observed" title={`Amazon's own documentation, read ${CHECKED}`} /></h1>
          <p>Many buildings, servers split between customers, and the expectation that something is always broken.</p></div>
        <Claims claims={D.cloud.claims} groups={[['places', 'Regions and zones'], ['servers', 'Inside a server'], ['sharing', 'Sharing machines'], ['failure', 'Planning for failure']]} />
        <EngS9 id="datacentres-cloud" title="Lose a zone" scene={zonesScene(z, down)} control={[
          { kind: 'range', key: 'down', label: 'zones down', min: 0, max: z, step: 1, value: down },
          { kind: 'range', key: 'z', label: 'zones', min: 3, max: 6, step: 1, value: z }]} />
      </div>
      <Panel id="cloud-detail" className="right-panel" title="Reading this page">
        <LabelKey />
        <p className="note">Everything here is Amazon describing itself. AWS is the example because it documents its design in detail; other clouds differ.</p>
        <div className="chip-row"><button className="chip" onClick={() => navigate('/engineering/network')}>How packets travel →</button>
          <button className="chip" onClick={() => setQuery({ tab: 'needs' })}>What the buildings need →</button></div>
        <h4>Not shown</h4>
        <p className="note">How many servers AWS has: no figure was found on the pages read.</p>
        <RelatedLinks id="instrument:datacentres" limit={3} />
      </Panel>
    </>
  );
}

const FORMATS = Object.keys(FORMAT_LABEL) as Format[];
export function LlmHardwareNow() {
  const { query } = useRoute();
  const b = num(query, 'b', 70, 1, 2000), f = FORMATS.find((x) => x === query.get('f')) ?? 'fp16', C = D.llm.chips, chip = C.find((x) => x.id === query.get('c')) ?? C[0];
  const gb = weightsGB(b, f), n = chipsForWeights(gb, chip.gb);
  return (
    <>
      <Panel id="llm-controls" className="left-panel" title="Fit a model into memory">
        <label className="slider-row"><span style={{ minWidth: 70 }}>Model</span><input type="range" min={0} max={3.3} step={0.01} value={Math.log10(b)} aria-label="Parameters in billions (log)" onChange={(e) => setQuery({ b: (10 ** Number(e.target.value)).toPrecision(3) })} /><span>{formatSig(b, 3)} billion</span></label>
        <div className="chip-row cn-gap" role="group" aria-label="Number format">{FORMATS.map((x) => <button key={x} className={`chip ${x === f ? 'active' : ''}`} aria-pressed={x === f} onClick={() => setQuery({ f: x === 'fp16' ? null : x })}>{FORMAT_LABEL[x]}</button>)}</div>
        <div className="chip-row" role="group" aria-label="Chip">{C.map((x) => <button key={x.id} className={`chip ${x === chip ? 'active' : ''}`} aria-pressed={x === chip} onClick={() => setQuery({ c: x === C[0] ? null : x.id })}>{x.name}</button>)}</div>
        <dl className="kv" aria-label="Model memory values">
          <KV k="Size of the weights" v={gb} unit="GB" sig={3} title="parameters × bytes each" />
          <KV k="Chips to hold them" v={String(n)} />
          <KV k="Upper limit, one answer" v={tokenCeiling(n, chip.tbs, gb)} unit="tokens/s" sig={3} title="total memory bandwidth ÷ size of the weights" />
        </dl>
        <p className="note">The limit assumes every weight is read once for each token and nothing else slows it. Real systems are slower for one answer, and answer many people at once. Models that use only some of their weights at a time can go faster.</p>
      </Panel>
      <div className="center-stage hr-stage">
        <div className="stage-head"><h1>Machines built for language models <ProvenanceBadge cls="observed" title={`Chip makers' own documents, read ${CHECKED}`} /></h1>
          <p>Four ideas: multiply in bulk, keep memory close, use shorter numbers, and link many chips into one.</p></div>
        <Claims claims={D.llm.claims} groups={[['matrix', 'Multiply in bulk'], ['memory', 'Keep memory close'], ['numbers', 'Use shorter numbers'], ['links', 'Link many chips']]} />
        <EngS9 id="chips-llm" title="Chips needed to hold the model" scene={llmChipsScene(b, f, chip)} control={[
          { kind: 'range', key: 'b', label: 'billion parameters', min: 0, max: 3.3, step: 0.01, value: Math.log10(b), show: formatSig(b, 3), map: (v) => (10 ** v).toPrecision(3) },
          { kind: 'options', key: 'f', label: 'number format', value: f, options: FORMATS.map((x) => [x, FORMAT_LABEL[x]]), nullFor: 'fp16' }]} />
        <h3>Memory of four AI chips</h3>
        <div className="cn-scroll"><table className="table-mini" aria-label="Memory of AI chips">
          <thead><tr><th>Chip</th><th>Memory</th><th>Bandwidth</th><th>Power, up to</th><th>Source</th></tr></thead>
          <tbody>{C.map((x) => <tr key={x.id} className={x === chip ? 'sel' : ''}><td>{x.name}{x.note && <span className="note"> ({x.note})</span>}</td><td>{formatSig(x.gb, 3)} GB</td><td>{formatSig(x.tbs, 3)} TB/s</td><td>{x.watts ? `${x.watts} W` : 'not on the page read'}</td><td><SourceLinks ids={[x.source]} /></td></tr>)}</tbody>
        </table></div>
        <p className="note">Peak figures from each maker, not measured side by side. The chips are of different ages.</p>
      </div>
      <Panel id="llm-detail" className="right-panel" title="Reading this page">
        <LabelKey />
        <p className="note">The 4-bit size uses NVIDIA's “approximately {D.llm.nvfp4Ratio}x” saving, which is less than 4 because small scaling factors are stored too.</p>
        <div className="chip-row"><button className="chip" onClick={() => navigate('/engineering/ai?tab=attention')}>What the multiplications do →</button>
          <button className="chip" onClick={() => navigate('/engineering/ai?tab=race')}>The AI race now →</button></div>
        <h4>Not shown</h4>
        <p className="note">Memory for the running conversation, which adds to the weights and varies by model.</p>
        <RelatedLinks id="instrument:chips" limit={3} />
      </Panel>
    </>
  );
}

const RACE: [string, string][] = [['compute', 'Computing power'], ['chips', 'Chips'], ['models', 'Models'], ['money', 'Money'], ['rules', 'Rules and safety']];
export function RaceNow() {
  const { query } = useRoute();
  const g = RACE.find(([k]) => k === query.get('g'))?.[0], yr = Math.round(num(query, 'yr', 3, 1, 5));
  return (
    <>
      <Panel id="race-controls" className="left-panel" title="Choose a topic">
        <div className="chip-row" role="group" aria-label="Topic">
          <button className={`chip ${g ? '' : 'active'}`} aria-pressed={!g} onClick={() => setQuery({ g: null })}>All</button>
          {RACE.map(([k, l]) => <button key={k} className={`chip ${k === g ? 'active' : ''}`} aria-pressed={k === g} onClick={() => setQuery({ g: k })}>{l}</button>)}
        </div>
        <LabelKey />
        <p className="note"><strong>This page goes out of date quickly.</strong> For newer items, open the news feed.</p>
        <button className="chip" onClick={() => navigate('/news/engineering')}>Engineering news →</button>
      </Panel>
      <div className="center-stage hr-stage">
        <div className="stage-head"><h1>Computing and the AI race, {CHECKED} <ProvenanceBadge cls="observed" title={`Dated statements, read ${CHECKED}`} /></h1>
          <p>Companies and countries are competing over computing power, chips, models and rules. No single number says who is ahead.</p></div>
        <Claims claims={D.race.claims} groups={RACE.filter(([k]) => !g || k === g)} />
        <EngS9 id="ai-race" title="What the yearly growth rates add up to" scene={ratesScene(D.race.rates, yr)} control={{ kind: 'range', key: 'yr', label: 'years', min: 1, max: 5, step: 1, value: yr }} />
        <p className="note">Rates are Epoch AI's estimates. They were measured over different periods: {D.race.rates.map((r) => `${r.name} since ${r.since}`).join('; ')}. <SourceLinks ids={[D.race.rateSource]} /></p>
      </div>
      <Panel id="race-detail" className="right-panel" title="What is missing">
        <p className="note">OpenAI and Meta have no entries of their own. Their sites bar automated reading, so their pages were not read.</p>
        <p className="note">Companies rarely say how large their newest models are, or how much computing or energy training took.</p>
        <p className="note">This page was written with Claude, made by Anthropic, one of the companies in the race.</p>
        <div className="chip-row"><button className="chip" onClick={() => setQuery({ tab: 'models', g: null, yr: null })}>What each developer discloses →</button>
          <button className="chip" onClick={() => navigate('/engineering/chips?tab=llm')}>Machines built for language models →</button>
          <button className="chip" onClick={() => navigate('/engineering/datacentres?tab=needs')}>What a data centre needs →</button></div>
        <RelatedLinks id="instrument:ai" limit={3} />
      </Panel>
    </>
  );
}
