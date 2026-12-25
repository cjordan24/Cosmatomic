/**
 * Science news feed: #/news (every topic) and #/news/<topic> (general, cosmic, atomic, spectral, biologic, engineering,
 * meteorology). One story a screen in a snap-scrolling column, read live from the outlets' own RSS feeds by /api/news.
 *
 * What is shown is the outlet's: its headline word for word as a link to its article, its feed's short summary and its
 * picture, credited and loaded from its server. Never the article body. A story's topic is the section its outlet filed
 * it under. Lists and seen stories are kept in the reader's browser only.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type RefObject } from 'react';
import { navigate } from '@/shared/router';
import { FEEDS, PICTURES, TOPICS, type TopicKey } from '@/shared/news/feeds';
import { LISTS_KEY, SEEN_KEY, TOPIC_COLOR, TOPIC_KEYS, ago, day, inList, isTopic, kindName, listText, merge, outletName, readLists, readSeen, remix, spread, stories, type Story, type StoryList } from './model';
import './news.css';

type Answer = { at: number; items: Story[]; feeds: Record<string, number | string> };
/** answers already read in this visit, by topic; Refresh empties it */
const CACHE = new Map<TopicKey, Answer>();
const FRESH_MS = 15 * 60 * 1000;
const BATCH = 24;
/** share pictures already asked for: address -> picture, or '' when there is none */
const PICS = new Map<string, string>();

async function ask(k: TopicKey): Promise<Answer> {
  const had = CACHE.get(k);
  if (had && Date.now() - had.at < FRESH_MS) return had;
  const r = await fetch(`/api/news?topic=${k}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { items?: unknown; feeds?: unknown };
  const a: Answer = { at: Date.now(), items: stories(j.items, k), feeds: (j.feeds && typeof j.feeds === 'object' ? j.feeds : {}) as Answer['feeds'] };
  CACHE.set(k, a);
  return a;
}

function Picture({ x, root }: { x: Story; root: RefObject<HTMLDivElement | null> }) {
  const canAsk = PICTURES.includes(x.o);
  const [src, setSrc] = useState(x.img || PICS.get(x.u) || '');
  const [gone, setGone] = useState(!x.img && (PICS.get(x.u) === '' || !canAsk));
  const fig = useRef<HTMLElement>(null);
  useEffect(() => {
    if (src || gone || !fig.current) return;
    let live = true;
    // ask only as the card comes near, so a long feed does not open hundreds of article pages
    const io = new IntersectionObserver((en) => {
      if (!en.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fetch(`/api/img?u=${encodeURIComponent(x.u)}`).then((r) => (r.ok ? r.json() : null)).then((j: { img?: unknown } | null) => {
        const v = j && typeof j.img === 'string' && /^https:\/\//.test(j.img) ? j.img : '';
        PICS.set(x.u, v);
        if (live) v ? setSrc(v) : setGone(true);
      }).catch(() => { if (live) setGone(true); });
    }, { root: root.current, rootMargin: '150% 0px 150% 0px' });
    io.observe(fig.current);
    return () => { live = false; io.disconnect(); };
  }, [src, gone, x.u, root]);
  if (gone) return null;
  return (
    <figure className={`news-fig ${src ? '' : 'wait'}`} ref={fig}>
      {src && <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setGone(true)} onLoad={(e) => { if (e.currentTarget.naturalWidth <= 260) fig.current?.classList.add('small'); }} />}
      <figcaption>Picture: {outletName(x.o)}</figcaption>
    </figure>
  );
}

function SaveMenu({ x, lists, toggle, create }: { x: Story; lists: StoryList[]; toggle: (i: number, x: Story) => void; create: (name: string, x: Story) => void }) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem('n') as HTMLInputElement;
    if (input.value.trim()) create(input.value, x);
    input.value = '';
  };
  // the menu may be longer than a short card, so it is moved up as far as it takes to stay on the screen
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const m = box.current, f = m?.closest('.news-feed');
    if (!m || !f) return;
    m.style.marginTop = '0';
    const past = m.getBoundingClientRect().bottom - f.getBoundingClientRect().bottom + 8;
    if (past > 0) m.style.marginTop = `${-past}px`;
  }, [lists.length]);
  return (
    <div ref={box} className="news-menu" role="dialog" aria-label="Add this story to a list">
      <p>Add to a list</p>
      {lists.map((l, i) => (
        <button key={l.n} type="button" aria-pressed={inList(l, x.u)} onClick={() => toggle(i, x)}>
          <span className="ck" aria-hidden="true">{inList(l, x.u) ? '✓' : '+'}</span>{l.n}<span className="n">{l.items.length}</span>
        </button>
      ))}
      <form onSubmit={submit}><input name="n" maxLength={40} placeholder="New list" aria-label="Name of a new list" autoComplete="off" /><button type="submit">Create</button></form>
    </div>
  );
}

export default function NewsView({ topic }: { topic: string | null }) {
  const key: TopicKey | 'all' = isTopic(topic) ? topic : 'all';
  const wanted = useMemo<TopicKey[]>(() => (key === 'all' ? TOPIC_KEYS : [key]), [key]);
  const [items, setItems] = useState<Story[]>([]);
  const [state, setState] = useState<'loading' | 'ok' | 'down'>('loading');
  const [info, setInfo] = useState<{ feeds: Record<string, number | string>; at: number; missing: TopicKey[] }>({ feeds: {}, at: 0, missing: [] });
  const [mixed, setMixed] = useState(false);
  const [shown, setShown] = useState(BATCH);
  const [lists, setLists] = useState<StoryList[]>(() => readLists(localStorage.getItem(LISTS_KEY)));
  const [open, setOpen] = useState(-1); // the list on screen, or -1 for the live feed
  const [menu, setMenu] = useState<string | null>(null); // the story whose "add to a list" menu is open
  const [about, setAbout] = useState(false);
  const [copied, setCopied] = useState('');
  const [round, setRound] = useState(0);
  const [turn, setTurn] = useState(0); // counts answers, so the feed returns to its first story once each one is drawn
  const seen = useRef<Set<string>>(readSeen(localStorage.getItem(SEEN_KEY)));
  const feed = useRef<HTMLDivElement>(null);
  const more = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  // read the chosen topics side by side; a topic that fails is named, the rest are shown
  useEffect(() => {
    let live = true;
    setState('loading');
    Promise.allSettled(wanted.map(ask)).then((res) => {
      if (!live) return;
      const good = res.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
      setItems(spread(merge(good.map((a) => a.items))));
      setInfo({ feeds: Object.assign({}, ...good.map((a) => a.feeds)) as Record<string, number | string>, at: good.length ? Math.min(...good.map((a) => a.at)) : 0, missing: wanted.filter((_, i) => res[i].status === 'rejected') });
      setState(good.length ? 'ok' : 'down');
      setMixed(false);
      setShown(BATCH);
      setTurn((n) => n + 1);
    });
    return () => { live = false; };
  }, [wanted, round]);

  // the first story again after each answer and whenever a list is opened or left
  useLayoutEffect(() => { if (feed.current) feed.current.scrollTop = 0; }, [turn, open]);
  useEffect(() => { setCopied(''); }, [open]);

  const list = open >= 0 ? lists[open] : null;
  const all = list ? list.items : items;
  const cards = list ? all : all.slice(0, shown);

  // more cards as the reader nears the end
  useEffect(() => {
    if (list || shown >= all.length || !more.current) return;
    const io = new IntersectionObserver((en) => { if (en.some((e) => e.isIntersecting)) setShown((n) => n + BATCH); }, { root: feed.current, rootMargin: '0px 0px 150% 0px' });
    io.observe(more.current);
    return () => io.disconnect();
  }, [list, shown, all.length]);

  // a card counts as seen once it has been the one on screen for half a second
  const timer = useRef(0);
  const see = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const el = feed.current;
      if (!el || !el.clientHeight || open >= 0) return;
      const u = (el.children[Math.round(el.scrollTop / el.clientHeight)] as HTMLElement | undefined)?.dataset.u;
      if (u && !seen.current.has(u)) {
        seen.current.add(u);
        try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen.current].slice(-3000))); } catch { /* storage full or off */ }
      }
    }, 500);
  }, [open]);
  // `items` too: Remix changes the first card without a scroll
  useEffect(() => { see(); return () => window.clearTimeout(timer.current); }, [see, cards.length, state, items]);

  const save = (next: StoryList[]) => { setLists(next); try { localStorage.setItem(LISTS_KEY, JSON.stringify(next)); } catch { /* storage full or off */ } };
  const toggle = (i: number, x: Story) => save(lists.map((l, j) => (j !== i ? l : { ...l, items: inList(l, x.u) ? l.items.filter((y) => y.u !== x.u) : [{ ...x, img: x.img || PICS.get(x.u) || '' }, ...l.items] })));
  const create = (name: string, x: Story) => {
    const n = name.trim().slice(0, 40), at = lists.findIndex((l) => l.n.toLowerCase() === n.toLowerCase());
    if (at >= 0) { if (!inList(lists[at], x.u)) toggle(at, x); } else save([...lists, { n, items: [{ ...x, img: x.img || PICS.get(x.u) || '' }] }]);
  };
  const dropList = () => {
    if (!list || (list.items.length && !window.confirm(`Delete the list “${list.n}” and its ${list.items.length} saved ${list.items.length > 1 ? 'stories' : 'story'}?`))) return;
    const next = lists.filter((_, i) => i !== open);
    save(next.length ? next : [{ n: 'Read later', items: [] }]);
    setOpen(-1);
  };
  const top = () => { if (feed.current) feed.current.scrollTop = 0; };
  const refresh = () => { for (const k of wanted) CACHE.delete(k); setOpen(-1); setRound((r) => r + 1); };
  const doRemix = () => { setOpen(-1); setItems((cur) => remix(cur, seen.current)); setMixed(true); setShown(BATCH); top(); };
  const step = (d: number) => feed.current?.scrollBy({ top: d * feed.current.clientHeight, behavior: 'smooth' });
  const go = (k: TopicKey | 'all') => { setOpen(-1); setMenu(null); if (k === key) top(); else navigate(k === 'all' ? '/news' : `/news/${k}`); };

  useEffect(() => { const d = dialog.current; if (!d) return; if (about && !d.open) d.showModal(); if (!about && d.open) d.close(); }, [about]);
  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => { if (!(e.target as HTMLElement).closest?.('.news-menu, .news-add')) setMenu(null); };
    // Escape hands the keyboard back to the button that opened the menu, which would otherwise vanish with the focus in it
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      [...(feed.current?.querySelectorAll<HTMLElement>('.news-card[data-u]') ?? [])].find((c) => c.dataset.u === menu)?.querySelector<HTMLElement>('.news-add')?.focus();
      setMenu(null);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', esc); };
  }, [menu]);

  const color = key === 'all' ? '#7df9ff' : TOPIC_COLOR[key];
  const failed = Object.values(info.feeds).filter((v) => typeof v !== 'number').length;
  const note = list ? `Saved in this browser: ${list.n}`
    : state === 'loading' ? 'Reading the feeds…'
    : state === 'down' ? 'The live feed cannot be reached'
    : `${items.length} stories · ${key === 'all' ? 'all topics' : TOPICS[key][1].toLowerCase()} · ${mixed ? 'remixed, unseen first' : 'newest first'}${failed ? ` · ${failed} ${failed > 1 ? 'feeds' : 'feed'} did not answer` : ''}${info.missing.length ? ` · not reached: ${info.missing.map((k) => TOPICS[k][0]).join(', ')}` : ''}`;

  return (
    <div className="news-page" style={{ '--accent': color } as CSSProperties}>
      <div className="news-top">
        <nav className="news-chips" aria-label="News topics">
          <button className={`chip ${key === 'all' && open < 0 ? 'active' : ''}`} aria-pressed={key === 'all' && open < 0} onClick={() => go('all')}>All science</button>
          {TOPIC_KEYS.map((k) => (
            <button key={k} className={`chip ${key === k && open < 0 ? 'active' : ''}`} aria-pressed={key === k && open < 0} title={TOPICS[k][1]} style={{ '--k': TOPIC_COLOR[k] } as CSSProperties} onClick={() => go(k)}>
              <i className="dot" aria-hidden="true" />{TOPICS[k][0]}
            </button>
          ))}
          <span className="sep" aria-hidden="true" />
          <button className="chip act" onClick={refresh} title="Read the feeds again and show the newest stories">↻ Refresh</button>
          <button className="chip act" aria-pressed={mixed && open < 0} onClick={doRemix} disabled={!items.length} title="A different assortment, stories you have not seen first">⤮ Remix</button>
          {lists.map((l, i) => (
            <button key={l.n} className={`chip ${open === i ? 'active' : ''}`} aria-pressed={open === i} onClick={() => { setOpen(i); setMenu(null); top(); }}>{l.n} <span className="n">{l.items.length}</span></button>
          ))}
          <button className="chip act" onClick={() => setAbout(true)} aria-haspopup="dialog">About this feed</button>
        </nav>
        <p className="news-note" role="status">{note}</p>
      </div>

      <div className="news-feed" ref={feed} tabIndex={0} aria-label="Science news, one story a screen" role="feed" aria-busy={state === 'loading'} onScroll={see}
        onKeyDown={(e) => {
          if ((e.target as HTMLElement).closest('input, button, a') && e.target !== e.currentTarget && !['PageDown', 'PageUp'].includes(e.key)) return;
          if (['ArrowDown', 'PageDown', 'j'].includes(e.key)) { e.preventDefault(); step(1); }
          if (['ArrowUp', 'PageUp', 'k'].includes(e.key)) { e.preventDefault(); step(-1); }
        }}>
        {(list || state === 'ok') && cards.map((x, i) => {
          const isSaved = lists.some((l) => inList(l, x.u));
          return (
            <article className="news-card" key={x.u} data-u={x.u} aria-posinset={i + 1} aria-setsize={-1} style={{ '--k': TOPIC_COLOR[x.k] } as CSSProperties}>
              <div className={`news-clip ${menu === x.u ? 'open' : ''}`}>
                <button type="button" className={`news-add ${isSaved ? 'in' : ''}`} aria-haspopup="dialog" aria-expanded={menu === x.u} aria-label={isSaved ? 'Saved. Change its lists' : 'Add to a list'} title={isSaved ? 'Saved. Change its lists' : 'Add to a list'} onClick={() => setMenu(menu === x.u ? null : x.u)}>{isSaved ? '✓' : '+'}</button>
                {menu === x.u && <SaveMenu x={x} lists={lists} toggle={toggle} create={create} />}
                <Picture x={x} root={feed} />
                <div className="news-in">
                  <div className="news-meta">
                    <span className="pub">{outletName(x.o)}</span>
                    <span className="kind">{kindName(x.o)}</span>
                    <button type="button" className="k" onClick={() => go(x.k)} title={`Only ${TOPICS[x.k][1].toLowerCase()}`}>{TOPICS[x.k][0]}</button>
                    <span>{ago(x.ts) ? `${ago(x.ts)} · ` : ''}{day(x.d)}</span>
                  </div>
                  <a className="news-h" href={x.u} target="_blank" rel="noopener noreferrer">{x.t}</a>
                  {x.s && <p className="news-s">{x.s}</p>}
                  <div className="news-foot">
                    <a className="news-cta" href={x.u} target="_blank" rel="noopener noreferrer">Read at {outletName(x.o)} →</a>
                    {i === 0 && <span className="hint">Swipe up or press ↓ for the next story</span>}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
        {list ? (
          <div className="news-card news-end">
            <div>
              <p>{list.items.length ? `${list.items.length} saved in “${list.n}”. Lists are kept in this browser only.` : `Nothing in “${list.n}” yet. Press + on a story to file it here.`}</p>
              {list.items.length > 0 && <button type="button" className="news-cta" onClick={() => { navigator.clipboard?.writeText(listText(list)).then(() => setCopied('Copied'), () => setCopied('Could not copy')); }}>{copied || 'Copy the list as text'}</button>}
              <button type="button" className="news-cta" onClick={dropList}>Delete this list</button>
              <button type="button" className="news-cta" onClick={() => setOpen(-1)}>Back to the feed</button>
            </div>
          </div>
        ) : state === 'loading' ? (
          <div className="news-card news-end news-wait"><p>Reading the newest stories…</p></div>
        ) : state === 'down' ? (
          <div className="news-card news-end">
            <div>
              <p>The live feed cannot be reached right now, so there are no stories to show. Nothing is made up in its place.</p>
              <button type="button" className="news-cta" onClick={refresh}>Try again</button>
            </div>
          </div>
        ) : shown < all.length ? (
          <div className="news-card news-end news-wait" ref={more}><p>Loading more stories…</p></div>
        ) : (
          <div className="news-card news-end">
            <div>
              <p>{all.length ? 'That is every story the feeds hold right now.' : 'The feeds hold no stories for this topic right now.'}</p>
              <button type="button" className="news-cta" onClick={refresh}>↻ Refresh</button>
              {key !== 'all' && <button type="button" className="news-cta" onClick={() => go('all')}>All science</button>}
            </div>
          </div>
        )}
      </div>

      <div className="news-nav">
        <button type="button" onClick={() => step(-1)} aria-label="Previous story">↑</button>
        <button type="button" onClick={() => step(1)} aria-label="Next story">↓</button>
      </div>

      <dialog className="news-about" ref={dialog} aria-label="About this feed" onClose={() => setAbout(false)} onClick={(e) => { if (e.target === e.currentTarget) setAbout(false); }}>
        {about && (
          <div className="news-about-in">
            <h2>About this feed</h2>
            <p>These are live headlines from the outlets' own RSS feeds, read again at most every 15 minutes. Each headline is the outlet's, word for word, and links to its article. The short summary and the picture are the outlet's too, taken from its feed or from its article's share picture, and credited. No article text is copied and nothing here is written or checked by Voyager Ventures: a headline is news, not one of this site's sourced values.</p>
            <p>Sources are scientific journals, major universities, laboratories and agencies, and established news outlets, and each card says which. The newest day comes first; within a day, outlets and kinds of source are mixed so that no single one fills the screen. Stories older than two weeks are left out. So are corrections, pictures of the day, podcasts, videos, opinion, paid pieces, lists of the year, and universities' news about their own people: first by the outlet's own labels, then by the form of the headline, so an odd one can still slip through. A journal entry is the paper itself, not a news report about it.</p>
            <p>A story's topic is the section its outlet filed it under, never a guess from its words. Only feeds whose sites allow them to be read are used. Lists and seen stories stay in this browser; there are no accounts.</p>
            {(key === 'all' ? TOPIC_KEYS : [key]).map((k) => (
              <section key={k}>
                <h3 style={{ color: TOPIC_COLOR[k] }}>{TOPICS[k][0]} <span>{TOPICS[k][1]}</span></h3>
                <ul>
                  {FEEDS.filter((f) => f[2] === k).map(([o, url]) => {
                    const got = info.feeds[url];
                    return <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{outletName(o)}</a> <em>{kindName(o)}</em> <code>{url.replace(/^https:\/\/(www\.)?/, '')}</code> <span className={typeof got === 'number' ? 'ok' : 'bad'}>{typeof got === 'number' ? `${got} ${got === 1 ? 'story' : 'stories'}` : got ? `did not answer (${got})` : state === 'ok' && !info.missing.includes(k) ? 'no answer recorded' : 'not read'}</span></li>;
                  })}
                </ul>
              </section>
            ))}
            {info.at > 0 && <p className="note">Read {ago(info.at) || 'just now'}.</p>}
            <button type="button" className="news-cta" onClick={() => setAbout(false)}>Close</button>
          </div>
        )}
      </dialog>
    </div>
  );
}
