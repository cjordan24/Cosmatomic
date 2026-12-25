/**
 * Science news feed: the page's own logic, kept apart from React so it can be tested (tests/science/news-feed.test.ts).
 * Stories come from /api/news as the outlets' feeds give them; nothing here writes or rewrites a headline.
 */
import { OUTLETS, TOPICS, type TopicKey } from '@/shared/news/feeds';

export interface Story { t: string; o: string; u: string; d: string; ts: number; k: TopicKey; s: string; img: string }
export interface StoryList { n: string; items: Story[] }

export const TOPIC_KEYS = Object.keys(TOPICS) as TopicKey[];
export const isTopic = (k: unknown): k is TopicKey => typeof k === 'string' && Object.hasOwn(TOPICS, k);
/** each topic's colour: the mode's own accent (theme.css); general science takes the plain text colour */
export const TOPIC_COLOR: Record<TopicKey, string> = { general: '#e6ecff', cosmic: '#b18cff', atomic: '#7df9ff', spectral: '#f5c76b', biologic: '#5cf2a6', engineering: '#ff8a65', meteorology: '#82b1ff' };
export const outletName = (o: string): string => OUTLETS[o]?.[0] ?? o;

const https = (v: unknown): v is string => typeof v === 'string' && /^https:\/\//.test(v);
/** One story from an answer or from storage, or null when it cannot be shown safely. The link must be on the outlet's own site. */
export function story(x: unknown, k?: TopicKey): Story | null {
  if (!x || typeof x !== 'object') return null;
  const r = x as Record<string, unknown>, topic = k ?? r.k;
  if (typeof r.t !== 'string' || !r.t.trim() || typeof r.o !== 'string' || !OUTLETS[r.o] || !https(r.u) || !OUTLETS[r.o][1].test(r.u)) return null;
  if (typeof r.d !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(r.d) || !isTopic(topic)) return null;
  return { t: r.t.slice(0, 400), o: r.o, u: r.u, d: r.d, ts: Number(r.ts) || 0, k: topic, s: typeof r.s === 'string' ? r.s.slice(0, 260) : '', img: https(r.img) ? r.img : '' };
}
export const stories = (rows: unknown, k?: TopicKey): Story[] => (Array.isArray(rows) ? rows.map((x) => story(x, k)).filter((x): x is Story => x !== null) : []);

/**
 * Several topics as one feed, newest first. A story filed under two topics is shown once; it keeps the mode's topic
 * rather than "General science", because that is the narrower section its outlet chose.
 */
export function merge(groups: Story[][]): Story[] {
  const by = new Map<string, Story>();
  for (const g of groups) for (const x of g) { const had = by.get(x.u); if (!had || (had.k === 'general' && x.k !== 'general')) by.set(x.u, had ? { ...x, img: x.img || had.img } : x); }
  return [...by.values()].sort((a, b) => b.ts - a.ts || a.u.localeCompare(b.u));
}

/** Remix: a different assortment, stories not yet seen first. `rnd` is Math.random unless a test passes its own. */
export function remix(items: Story[], seen: ReadonlySet<string>, rnd: () => number = Math.random): Story[] {
  const shuffle = (a: Story[]) => a.map((x) => [rnd(), x] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  return [...shuffle(items.filter((x) => !seen.has(x.u))), ...shuffle(items.filter((x) => seen.has(x.u)))];
}

/** "3 h ago" from a time stamp; empty when unknown or in the future */
export function ago(ts: number, now: number = Date.now()): string {
  const m = Math.floor((now - ts) / 6e4);
  if (!ts || m < 0) return '';
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : `${Math.floor(m / 1440)} d ago`;
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "24 Dec 2026" from "2026-12-24" */
export const day = (d: string): string => `${Number(d.slice(8, 10))} ${MONTHS[Number(d.slice(5, 7)) - 1] ?? ''} ${d.slice(0, 4)}`;

// ---- kept in this browser only: saved lists and the stories already seen ----
export const LISTS_KEY = 'vv.news.lists';
export const SEEN_KEY = 'vv.news.seen';
const FIRST: StoryList[] = [{ n: 'Read later', items: [] }];
export function readLists(raw: string | null): StoryList[] {
  try {
    const v: unknown = JSON.parse(raw ?? 'null');
    if (!Array.isArray(v)) return FIRST;
    const lists = v.filter((l): l is { n: string; items: unknown[] } => !!l && typeof l.n === 'string' && Array.isArray(l.items))
      .map((l) => ({ n: l.n.slice(0, 40), items: stories(l.items).slice(0, 500) }));
    return lists.length ? lists : FIRST;
  } catch { return FIRST; }
}
export function readSeen(raw: string | null): Set<string> {
  try { const v: unknown = JSON.parse(raw ?? '[]'); return new Set(Array.isArray(v) ? v.filter((u): u is string => typeof u === 'string') : []); } catch { return new Set(); }
}
export const inList = (l: StoryList, u: string): boolean => l.items.some((x) => x.u === u);
/** the list as plain text, for the clipboard */
export const listText = (l: StoryList): string => `${l.n}\n\n${l.items.map((x) => `${x.t}\n${outletName(x.o)}, ${day(x.d)}\n${x.u}`).join('\n\n')}`;
