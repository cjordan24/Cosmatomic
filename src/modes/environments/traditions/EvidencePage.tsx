/**
 * Evidence desk — #/traditions/evidence (Phase 32, Stage 5). The statements the knowledge registry holds for one
 * subject of the Traditions hub, one card per statement, split into layers by what kind of statement each is.
 * This page is 2D by design: it is a reading and sorting desk, so there is no 3D scene and no canvas.
 *
 * Every statement shown comes verbatim from the registry or the generated timeline (see evidenceModel.ts). The text
 * written here describes the page and the collection only.
 *
 * Address (shareable view state only): c (subject), show (entry state: terms | limits | layers), layers, status,
 * limits, a, b (the two compare slots). The source filter is kept in React state. The address is read once per
 * mount; an address change from outside mounts the page again (useAddressEpoch). Nothing is stored or sent.
 */
import { useEffect, useMemo, useState } from 'react';
import { conceptRoute, glossaryRoute, KNOWLEDGE_STATUS_LABEL, type KnowledgeStatus } from '@/shared/knowledge/schema';
import { useSimQuery } from '@/shared/simulation/useSimQuery';
import { SOURCES } from '@/shared/sources/sources';
import { StatusBadge } from '@/ui/KnowledgeStatus';
import { SourceLinks } from '@/ui/SourcesView';
import { TYPE_LABEL } from './archiveModel';
import {
  KIND_HINT, KIND_LABEL, KIND_ORDER, SHOW_STATES, buildCards, compareCards, countByKind, decodeKinds, encodeKinds, entryState, filterCards, hubConcepts,
  resolveConcept, sourcesIn, statusesIn, type CardKind, type EvidenceCard, type ShowState,
} from './evidenceModel';
import { useAddressEpoch } from './useAddressEpoch';
import './evidence.css';

const STATUS_KEYS = Object.keys(KNOWLEDGE_STATUS_LABEL) as KnowledgeStatus[];
const CLEARED = 'none';

/** The same short form SourceLinks shows, so the source filter and the citations read alike. */
function sourceLabel(id: string): string {
  const s = SOURCES.find((x) => x.id === id);
  return s ? `${s.authors.split(',')[0]} (${s.year})` : id;
}

/** What to call a card in a button name or a status line: its title when it has one, otherwise its place in its layer. */
function cardName(card: EvidenceCard, cards: EvidenceCard[]): string {
  if (card.title) return card.title;
  const n = cards.filter((c) => c.kind === card.kind).indexOf(card) + 1;
  return `${KIND_LABEL[card.kind]}, entry ${n}`;
}

function CardBody({ card }: { card: EvidenceCard }) {
  return (
    <>
      <div className="ev-card-head">
        <span className="ev-kind">{KIND_LABEL[card.kind]}</span>
        {card.status && <StatusBadge status={card.status} />}
        {card.record && <span className="ev-kind">{TYPE_LABEL[card.record.recordType]}</span>}
      </div>
      {card.title && <strong className="ev-card-title">{card.kind === 'misconception' ? `“${card.title}”` : card.title}</strong>}
      {card.record && <p className="note">{card.record.dateNote}</p>}
      <p>{card.text}</p>
      {card.limits && <p className="ev-limits"><strong>Stated limits:</strong> {card.limits}</p>}
      <p className="note">
        {card.sources.length ? <>Sources: <SourceLinks ids={card.sources} /></> : 'No source is attached to this one entry in the collection. The sources for the subject are on its full page.'}
      </p>
      {card.sharedWithConcept && <p className="note">Shown here because it cites the same source as this subject: <SourceLinks ids={card.sharedWithConcept} /></p>}
      {card.termSlug && <p className="note"><a href={glossaryRoute(card.termSlug)}>Open this term in the glossary</a></p>}
    </>
  );
}

/** An address change from outside (pasted, edited, Back or Forward on the same page) mounts the page again, so it reads the new address. */
export default function EvidencePage() {
  const epoch = useAddressEpoch();
  return <EvidenceBody key={epoch} />;
}

function EvidenceBody() {
  const q = useSimQuery();
  const concepts = useMemo(() => hubConcepts(), []);
  const first = concepts[0].slug;

  const [slug, setSlug] = useState(() => resolveConcept(q.str('c', first)).slug);
  const [show, setShow] = useState<ShowState | ''>(() => q.str('show', '', SHOW_STATES) as ShowState | '');
  const concept = useMemo(() => resolveConcept(slug), [slug]);
  const cards = useMemo(() => buildCards(concept), [concept]);
  const preset = useMemo(() => entryState(show, cards), [show, cards]);
  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  const [kinds, setKinds] = useState<CardKind[]>(() => decodeKinds(q.str('layers', '') || null) ?? preset.kinds);
  const [status, setStatus] = useState<KnowledgeStatus | 'all'>(() => q.str('status', 'all', STATUS_KEYS) as KnowledgeStatus | 'all');
  const [limitsOnly, setLimitsOnly] = useState(() => q.flag('limits', preset.limitsOnly));
  const [source, setSource] = useState('all');
  const readSlot = (key: 'a' | 'b', fallback: string | null) => { const raw = q.str(key, ''); return raw === '' ? fallback : byId.has(raw) ? raw : null; };
  const [a, setA] = useState<string | null>(() => readSlot('a', preset.a));
  // the same entry cannot sit in both slots: a comparison of an entry with itself says nothing
  const [b, setB] = useState<string | null>(() => { const v = readSlot('b', preset.b); return v !== null && v === readSlot('a', preset.a) ? null : v; });

  useEffect(() => {
    q.write(
      { c: slug, show: show || null, layers: encodeKinds(kinds), status, limits: limitsOnly, a: a ?? (preset.a ? CLEARED : null), b: b ?? (preset.b ? CLEARED : null) },
      { c: first, layers: encodeKinds(preset.kinds), status: 'all', limits: preset.limitsOnly, ...(preset.a ? { a: preset.a } : {}), ...(preset.b ? { b: preset.b } : {}) },
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, show, kinds, status, limitsOnly, a, b]);

  // an entry state named in the address puts the keyboard focus on the part it is about
  useEffect(() => {
    if (!show) return;
    const el = document.getElementById(show === 'terms' || show === 'compare' ? 'ev-h-compare' : 'ev-h-entries');
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: 'start' });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = countByKind(cards);
  const visible = filterCards(cards, { kinds, status, limitsOnly, source });
  const statuses = statusesIn(cards);
  const sources = sourcesIn(cards);
  const cardA = a ? byId.get(a) : undefined;
  const cardB = b ? byId.get(b) : undefined;
  const result = cardA && cardB ? compareCards(cardA, cardB) : null;
  const filtered = status !== 'all' || limitsOnly || source !== 'all';

  const chooseConcept = (next: string) => {
    const c = resolveConcept(next);
    const start = entryState(show, buildCards(c));
    setSlug(c.slug); setStatus('all'); setSource('all'); setA(start.a); setB(start.b);
  };
  /** putting an entry in one slot takes it out of the other; pressing the pressed button empties the slot */
  const putA = (id: string) => { if (id === a) { setA(null); return; } setA(id); if (id === b) setB(null); };
  const putB = (id: string) => { if (id === b) { setB(null); return; } setB(id); if (id === a) setA(null); };
  const toggleKind = (k: CardKind) => setKinds((cur) => KIND_ORDER.filter((x) => (x === k ? !cur.includes(k) : cur.includes(x))));
  const reset = () => { setShow(''); setKinds([...KIND_ORDER]); setStatus('all'); setLimitsOnly(false); setSource('all'); setA(null); setB(null); };

  const slot = (name: 'A' | 'B', card: EvidenceCard | undefined, clear: () => void) => (
    <div className="ev-slot" role="group" aria-label={`Compare slot ${name}`} data-slot={name} data-card-id={card?.id ?? ''} tabIndex={-1}>
      <p className="ev-slot-name">Slot {name}</p>
      {card ? (
        <>
          <CardBody card={card} />
          <div className="ev-card-actions"><button type="button" className="ev-btn" onClick={(e) => { const box = e.currentTarget.closest<HTMLElement>('.ev-slot'); clear(); box?.focus(); }} aria-label={`Clear slot ${name}`}>Clear slot {name}</button></div>
        </>
      ) : <p className="ev-empty">Slot {name} is empty. Choose “Compare as {name}” on an entry below.</p>}
    </div>
  );

  return (
    <section className="ev-page" aria-labelledby="ev-h">
      <h1 id="ev-h">Evidence desk</h1>
      <p className="note ev-intro">This page lays out the statements this collection holds for one subject, split by what kind of statement each is: a term, a statement that carries a status label, a history note, an open question, a misconception with its correction, or a timeline record. Every statement is shown as the collection holds it, with its sources. A cultural record documents a belief, not an event. Nothing here ranks traditions, and the order of the layers is a reading order only.</p>

      <h2 id="ev-h-controls">Choose what to show</h2>
      <div className="ev-controls" role="group" aria-labelledby="ev-h-controls">
        <div className="ev-row">
          <label>Subject
            <select data-testid="evidence-concept" value={concept.slug} onChange={(e) => chooseConcept(e.target.value)}>
              {concepts.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
            </select>
          </label>
          {concept.status && <span>Subject as a whole: <StatusBadge status={concept.status} /></span>}
          <a href={conceptRoute(concept.slug)} data-testid="evidence-full-page">Open the full page for {concept.title}</a>
        </div>
        <fieldset className="ev-layers">
          <legend>Layers (number of entries held)</legend>
          {KIND_ORDER.map((k) => (
            <label key={k}>
              <input type="checkbox" data-testid={`evidence-layer-${k}`} checked={kinds.includes(k)} onChange={() => toggleKind(k)} />
              {KIND_LABEL[k]} <span className="ev-count">({counts[k]})</span>
            </label>
          ))}
        </fieldset>
        <div className="ev-row">
          <label>Status label
            <select data-testid="evidence-status" value={status} onChange={(e) => setStatus(e.target.value as KnowledgeStatus | 'all')}>
              <option value="all">any (no status filter)</option>
              {statuses.map((s) => <option key={s} value={s}>{KNOWLEDGE_STATUS_LABEL[s]}</option>)}
              {status !== 'all' && !statuses.includes(status) && <option value={status}>{KNOWLEDGE_STATUS_LABEL[status]}</option>}
            </select>
          </label>
          <label>Source
            <select data-testid="evidence-source" value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="all">any (no source filter)</option>
              {sources.map((s) => <option key={s} value={s}>{sourceLabel(s)}</option>)}
            </select>
          </label>
          <label>
            <input type="checkbox" data-testid="evidence-limits" checked={limitsOnly} onChange={(e) => setLimitsOnly(e.target.checked)} />
            Only entries with stated limits
          </label>
          <button type="button" className="ev-btn" data-testid="evidence-reset" onClick={reset}>Reset</button>
        </div>
        <p className="note" style={{ margin: 0 }}>Only the status-labelled statements carry a status label and stated limits, so those two filters leave that layer only. The source filter keeps entries that cite the chosen source.</p>
        <p className="note" style={{ margin: 0 }} role="status" data-testid="evidence-shown">Showing {visible.length} of {cards.length} entries for {concept.title}.</p>
      </div>

      <h2 id="ev-h-compare" tabIndex={-1}>Compare two entries</h2>
      <div data-testid="evidence-compare" role="group" aria-labelledby="ev-h-compare">
        <div className="ev-compare">
          {slot('A', cardA, () => setA(null))}
          {slot('B', cardB, () => setB(null))}
        </div>
        <div role="status">
          {result ? (
            <dl className="ev-result" data-testid="evidence-compare-result">
              <div><dt>Same kind of statement</dt><dd>{result.sameKind ? 'Yes' : 'No'}</dd></div>
              <div><dt>Same status label</dt><dd>{result.sameStatus === null ? 'Not applicable: at least one of the two carries no status label' : result.sameStatus ? 'Yes' : 'No'}</dd></div>
              <div><dt>Shared sources</dt><dd>{result.sharedSources.length ? <SourceLinks ids={result.sharedSources} /> : 'None'}</dd></div>
            </dl>
          ) : <p className="ev-empty">Fill both slots to see whether the two entries are the same kind of statement, carry the same status label, and cite any of the same sources.</p>}
        </div>
        <p className="note ev-caution">Two statements that cite the same source are not thereby in agreement. This comparison reports labels and citations only. It does not weigh one statement against the other.</p>
      </div>

      <h2 id="ev-h-entries" tabIndex={-1}>Entries by layer</h2>
      {kinds.length === 0 && <p className="ev-empty">Every layer is switched off. Tick a layer above, or use Reset.</p>}
      {KIND_ORDER.filter((k) => kinds.includes(k)).map((k) => {
        const rows = visible.filter((c) => c.kind === k);
        return (
          <section key={k} aria-labelledby={`ev-layer-${k}`} data-layer={k}>
            <h3 id={`ev-layer-${k}`}>{KIND_LABEL[k]} <span className="ev-count">({rows.length}{filtered ? ` of ${counts[k]}` : ''})</span></h3>
            <p className="note" style={{ margin: 0 }}>{KIND_HINT[k]}</p>
            {counts[k] === 0 ? <p className="ev-empty">No entries of this kind yet.</p>
              : rows.length === 0 ? <p className="ev-empty">No entry in this layer matches the filters.</p>
              : (
                <ul className="ev-cards">
                  {rows.map((card) => {
                    const name = cardName(card, cards);
                    return (
                      <li key={card.id} className="ev-card" data-testid="evidence-card" data-kind={card.kind} data-card-id={card.id} data-picked={card.id === a || card.id === b ? '' : undefined}>
                        <CardBody card={card} />
                        <div className="ev-card-actions">
                          <button type="button" className="ev-btn" aria-pressed={card.id === a} aria-label={`Compare as A: ${name}`} onClick={() => putA(card.id)}>Compare as A</button>
                          <button type="button" className="ev-btn" aria-pressed={card.id === b} aria-label={`Compare as B: ${name}`} onClick={() => putB(card.id)}>Compare as B</button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
          </section>
        );
      })}
    </section>
  );
}
