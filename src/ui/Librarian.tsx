/**
 * The Librarian — overlay UI (Expansion T-E4). Codes only against `LibResult` from the contract.
 * Opens on Ctrl/⌘+K or `window.dispatchEvent(new Event('librarian:open'))`; renders nothing while closed.
 * The engine and corpus are imported lazily on first open. Navigation happens only on Enter or click —
 * never while the user is typing. The existing `/` quick-search shortcut is left alone.
 */
import { Fragment, useCallback, useDeferredValue, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { LibDoc, LibDocType, LibHit, LibResult } from '@/shared/librarian/contract';
import { navigate } from '@/shared/router';
import { useVoyager } from '@/shared/store';
import './librarian.css';

// ───────────────────────── pure helpers (tested in tests/science/librarian-ui.test.ts) ─────────────────────────

/** Display order and labels for result groups. */
export const TYPE_ORDER: LibDocType[] = ['concept', 'simulation', 'view', 'glossary', 'entity', 'encyclopedia', 'index-section'];
export const TYPE_LABEL: Record<LibDocType, string> = {
  concept: 'Concepts',
  simulation: 'Simulations',
  view: 'Views',
  glossary: 'Glossary',
  entity: 'Entities',
  encyclopedia: 'Encyclopedia',
  'index-section': 'Index sections',
};

/** Example queries shown when the prompt is empty. They are only query strings; the engine resolves them. */
export const EXAMPLE_QUERIES = [
  'explain mitosis',
  'define osmosis',
  'compare mitosis and meiosis',
  'what should I learn before DNA replication',
  'simulate a series circuit',
  'show me the periodic table',
  'plate tectonics for beginners',
  'equation for Ohm’s law',
];

export interface Segment { text: string; hit: boolean }

/**
 * Split `text` into plain and highlighted segments for every case-insensitive occurrence of a matched term.
 * Terms shorter than 2 characters are ignored; overlapping ranges are merged.
 */
export function highlightSegments(text: string, matched: readonly string[]): Segment[] {
  if (!text) return [];
  const terms = [...new Set(matched.map((m) => m.trim().toLowerCase()).filter((m) => m.length >= 2))];
  if (!terms.length) return [{ text, hit: false }];
  const lower = text.toLowerCase();
  const ranges: [number, number][] = [];
  for (const t of terms) {
    for (let i = lower.indexOf(t); i !== -1; i = lower.indexOf(t, i + t.length)) ranges.push([i, i + t.length]);
  }
  if (!ranges.length) return [{ text, hit: false }];
  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged: [number, number][] = [];
  for (const r of ranges) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  const out: Segment[] = [];
  let pos = 0;
  for (const [a, b] of merged) {
    if (a > pos) out.push({ text: text.slice(pos, a), hit: false });
    out.push({ text: text.slice(a, b), hit: true });
    pos = b;
  }
  if (pos < text.length) out.push({ text: text.slice(pos), hit: false });
  return out;
}

export type ItemSection = 'direct' | 'compare' | LibDocType | 'related';
export interface NavItem { key: string; section: ItemSection; hit: LibHit }
export interface Group { section: ItemSection; label: string; items: NavItem[] }

const itemKey = (section: ItemSection, h: LibHit) => `${section}|${h.doc.id}|${h.route}`;

/**
 * Arrange a result into display groups: the direct hit first, then the comparison pair, then hits grouped
 * by document type (in TYPE_ORDER, engine order kept inside a group), then related docs. A hit already shown
 * as direct or in the comparison is not repeated. `flat` is the keyboard-navigation order.
 */
export function groupResult(r: LibResult | null): { groups: Group[]; flat: NavItem[] } {
  if (!r) return { groups: [], flat: [] };
  const groups: Group[] = [];
  const seen = new Set<string>();
  const take = (section: ItemSection, label: string, hits: readonly LibHit[]) => {
    const items: NavItem[] = [];
    for (const h of hits) {
      const id = `${h.doc.id}|${h.route}`;
      if (seen.has(id)) continue;
      seen.add(id);
      items.push({ key: itemKey(section, h), section, hit: h });
    }
    if (items.length) groups.push({ section, label, items });
  };
  if (r.direct) take('direct', 'Best match', [r.direct]);
  if (r.compare) take('compare', 'Comparison', r.compare);
  for (const t of TYPE_ORDER) take(t, TYPE_LABEL[t], r.hits.filter((h) => h.doc.type === t));
  // any type the UI does not know yet still shows, after the known ones
  const unknown = r.hits.filter((h) => !TYPE_ORDER.includes(h.doc.type));
  if (unknown.length) take('index-section', 'Other', unknown);
  take('related', 'Related', r.related);
  return { groups, flat: groups.flatMap((g) => g.items) };
}

/** True when nothing navigable came back. */
export function isEmptyResult(r: LibResult | null): boolean {
  return !!r && !r.direct && !r.compare && r.hits.length === 0 && r.related.length === 0;
}

/** Ctrl+K (or ⌘+K) with no other modifier. */
export function isOpenShortcut(e: Pick<KeyboardEvent, 'key' | 'ctrlKey' | 'metaKey' | 'altKey' | 'shiftKey'>): boolean {
  return (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k';
}

/** Level / fidelity chips for a hit. Fidelity is read only if a future corpus puts it on the doc. */
export function chipsFor(hit: LibHit, level?: LibResult['level']): string[] {
  const chips: string[] = [];
  const f = (hit.doc as LibDoc & { fidelity?: unknown }).fidelity;
  if (typeof f === 'string' && f) chips.push(f);
  const lv = hit.doc.levels ?? [];
  if (level && lv.includes(level)) chips.push(level);
  else for (const l of lv) chips.push(l);
  return chips;
}

// ───────────────────────── component ─────────────────────────

type Engine = { interpret: (q: string, corpus: LibDoc[]) => LibResult; corpus: LibDoc[] };
let enginePromise: Promise<Engine> | null = null;
function loadEngine(): Promise<Engine> {
  enginePromise ??= Promise.all([import('@/shared/librarian/engine'), import('@/shared/librarian/corpus')])
    .then(([e, c]) => ({ interpret: e.interpret, corpus: c.buildCorpus() }))
    .catch((err) => { enginePromise = null; throw err; });
  return enginePromise;
}

const FOCUSABLE = 'input, button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

function Highlight({ text, matched }: { text: string; matched: string[] }) {
  return <>{highlightSegments(text, matched).map((s, i) => (s.hit ? <mark key={i}>{s.text}</mark> : <Fragment key={i}>{s.text}</Fragment>))}</>;
}

export default function Librarian() {
  const reducedMotion = useVoyager((s) => s.settings.reducedMotion);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [sel, setSel] = useState(0);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [loadError, setLoadError] = useState(false);
  const deferred = useDeferredValue(query);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<Element | null>(null);
  const uid = useId();
  const titleId = `${uid}-title`, listId = `${uid}-list`;

  const show = useCallback(() => {
    if (!open) returnFocus.current = document.activeElement;
    setOpen(true);
  }, [open]);
  const close = useCallback(() => {
    setOpen(false);
    const el = returnFocus.current;
    if (el instanceof HTMLElement) requestAnimationFrame(() => el.focus());
  }, []);

  // global triggers: Ctrl/⌘+K toggles, custom event opens
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isOpenShortcut(e)) return;
      e.preventDefault();
      if (open) close(); else show();
    };
    const onOpen = () => show();
    window.addEventListener('keydown', onKey);
    window.addEventListener('librarian:open', onOpen);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('librarian:open', onOpen); };
  }, [open, show, close]);

  // lazy-load the engine on first open
  useEffect(() => {
    if (!open || engine) return;
    let live = true;
    setLoadError(false);
    loadEngine().then((e) => { if (live) setEngine(e); }, () => { if (live) setLoadError(true); });
    return () => { live = false; };
  }, [open, engine]);

  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  const result = useMemo<LibResult | null>(() => {
    const q = deferred.trim();
    if (!engine || !q) return null;
    try { return engine.interpret(q, engine.corpus); } catch { return null; }
  }, [engine, deferred]);
  const { groups, flat } = useMemo(() => groupResult(result), [result]);

  useEffect(() => { setSel(0); }, [result]);

  // keep the selected option visible
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${sel}"]`);
    el?.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [sel, reducedMotion]);

  const go = (item: NavItem | undefined) => {
    if (!item) return;
    close();
    setQuery('');
    navigate(item.hit.route);
  };

  const onDialogKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === 'Tab') {
      const nodes = [...(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])];
      if (!nodes.length) return;
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };

  const onInputKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (flat.length) setSel((s) => (s + 1) % flat.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (flat.length) setSel((s) => (s - 1 + flat.length) % flat.length); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      // only act on a result computed for what is actually typed (not a stale deferred one)
      if (deferred === query) go(flat[sel]);
    }
  };

  if (!open) return null;

  const q = query.trim();
  const empty = isEmptyResult(result);
  const active = flat[sel];
  const status = !engine ? (loadError ? 'index unavailable' : 'loading index…')
    : !q ? 'ready'
    : result ? `${result.intent}${result.level ? ` · ${result.level}` : ''}${result.typeFilter ? ` · ${result.typeFilter}` : ''} · ${flat.length} result${flat.length === 1 ? '' : 's'}`
    : '…';
  let idx = 0;

  return (
    <div className={`lib-backdrop${reducedMotion ? ' lib-still' : ''}`} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={dialogRef} className="lib-dialog" role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onDialogKey}>
        <div className="lib-head">
          <span id={titleId} className="lib-title">Librarian</span>
          <span className="lib-status" aria-live="polite">{status}</span>
          <button type="button" className="chip lib-close" onClick={close} aria-label="Close the Librarian">Esc</button>
        </div>

        <div className="lib-prompt">
          <span className="lib-caret" aria-hidden="true">&gt;</span>
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label="Ask the Librarian"
            aria-expanded={flat.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active ? `${uid}-opt-${sel}` : undefined}
            placeholder="explain, define, show, compare, simulate…"
            spellCheck={false}
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
          />
        </div>

        {result?.direct && active?.section === 'direct' && (
          <div className="lib-direct" role="status">
            Opening <strong>{result.direct.doc.title}</strong> <span className="lib-route">{result.direct.route}</span> — press <kbd>Enter</kbd>
          </div>
        )}

        <div ref={listRef} id={listId} className="lib-body" role="listbox" aria-label="Librarian results">
          {loadError && <p className="note warn">The Librarian index could not be loaded. Close and try again.</p>}

          {!q && engine && (
            <div className="lib-examples">
              <p className="note">Try one of these:</p>
              <div className="chip-row">
                {EXAMPLE_QUERIES.map((ex) => (
                  <button key={ex} type="button" className="chip lib-example" onClick={() => { setQuery(ex); inputRef.current?.focus(); }}>{ex}</button>
                ))}
              </div>
              <p className="note lib-hint"><kbd>↑</kbd><kbd>↓</kbd> move · <kbd>Enter</kbd> open · <kbd>Esc</kbd> close</p>
            </div>
          )}

          {q && result?.notice && !empty && <p className="note warn lib-notice">{result.notice}</p>}

          {q && empty && result && (
            <div className="lib-empty">
              <p>Nothing in Voyager matches “{q}”.</p>
              {result.notice && <p className="note">{result.notice}</p>}
              {result.suggestions.length > 0 && (
                <div className="lib-suggest">
                  <span className="note">Did you mean</span>
                  <div className="chip-row">
                    {result.suggestions.map((s) => (
                      <button key={s} type="button" className="chip" onClick={() => { setQuery(s); inputRef.current?.focus(); }}>{s}</button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {q && !empty && result && result.suggestions.length > 0 && (
            <p className="note lib-suggest-inline">Did you mean{' '}
              {result.suggestions.map((s, i) => (
                <Fragment key={s}>{i > 0 && ', '}<button type="button" className="lib-link" onClick={() => { setQuery(s); inputRef.current?.focus(); }}>{s}</button></Fragment>
              ))}?
            </p>
          )}

          {groups.map((g) => (
            <div key={g.section} className={`lib-group lib-group-${g.section}`} role="group" aria-label={g.label}>
              <div className="lib-group-label" aria-hidden="true">{g.label}</div>
              {g.items.map((it) => {
                const i = idx++;
                const h = it.hit;
                const chips = chipsFor(h, result?.level);
                return (
                  <div
                    key={it.key}
                    id={`${uid}-opt-${i}`}
                    data-idx={i}
                    role="option"
                    aria-selected={i === sel}
                    className={`lib-item${i === sel ? ' active' : ''}`}
                    onMouseMove={() => { if (sel !== i) setSel(i); }}
                    onMouseDown={(e) => { e.preventDefault(); go(it); }}
                  >
                    <div className="lib-item-head">
                      <span className="lib-item-title"><Highlight text={h.doc.title} matched={h.matched} /></span>
                      {g.section !== h.doc.type && <span className="lib-type">{TYPE_LABEL[h.doc.type] ?? h.doc.type}</span>}
                      {chips.map((c) => <span key={c} className="lib-chip">{c}</span>)}
                    </div>
                    {h.excerpt && <div className="lib-excerpt"><Highlight text={h.excerpt} matched={h.matched} /></div>}
                    {h.why && <div className="lib-why">{h.why}</div>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
