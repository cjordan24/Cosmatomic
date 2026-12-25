// Shared by api/news.js and api/img.js. Files starting with "_" in api/ are not deployed as endpoints.
// Reads RSS 2.0, RDF and Atom with plain string work: no dependencies.
import { FEEDS, OUTLETS, PICTURES, TOPICS } from '../src/shared/news/feeds.js';

export { FEEDS, OUTLETS, PICTURES, TOPICS };
/** A plain reader's name. It is the same for every site and is never changed to get past a refusal. */
export const UA = 'science-feed-reader/1.0 (RSS reader)';
/** how many of a feed's newest items are kept, and how old an item may be */
export const PER_FEED = 40;
export const MAX_AGE_DAYS = 60;

const NAMED = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…', deg: '°', micro: 'µ', times: '×', eacute: 'é', egrave: 'è', ouml: 'ö', uuml: 'ü', auml: 'ä', copy: '©', reg: '®', trade: '™' };
const point = (n) => { try { return String.fromCodePoint(n); } catch { return ''; } };
/** entity and CDATA decoding, once */
export const ent = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&#(\d+);/g, (_, n) => point(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => point(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, n) => NAMED[n] ?? m).trim();
/** text of a field: decoded (feeds escape their HTML once, and some escape entities again inside it), tags removed, one line */
const plain = (s) => ent(ent(s).replace(/<[^>]*>/g, ' ')).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const tag = (x, names) => { for (const t of names) { const m = x.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`)); if (m) return m[1]; } return ''; };
const attr = (el, name) => { const m = el.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`)); return m ? ent(m[1] ?? m[2]) : ''; };

/** the feed's own summary of an item as plain text, cut to about 240 characters at a word */
export function blurb(x) {
  let s = plain(tag(x, ['description', 'summary']).replace(/&lt;p&gt;\s*The post [\s\S]*$/i, '').replace(/<p>\s*The post [\s\S]*$/i, ''));
  s = s.replace(/\[\s*(?:…|\.\.\.)\s*\]/g, '…').replace(/\s*The post .{0,200} appeared first on .{0,80}$/i, '').trim();
  if (s.length > 240) s = `${s.slice(0, 240).replace(/\s+\S*$/, '').replace(/[,;:.…\s]+$/, '')}…`;
  return s;
}
/** the feed's own picture for an item, when it carries one */
function pic(x) {
  for (const m of x.matchAll(/<(media:thumbnail|media:content|enclosure|link)\b[^>]*>/g)) {
    const el = m[0], url = attr(el, m[1] === 'link' ? 'href' : 'url');
    if (!/^https:\/\//.test(url)) continue;
    if (m[1] === 'media:thumbnail') return url;
    if (m[1] === 'link' && attr(el, 'rel') !== 'enclosure') continue;
    const type = attr(el, 'type'), medium = attr(el, 'medium');
    if (/^image\//.test(type) || medium === 'image' || (!type && !medium && /\.(jpe?g|png|webp|gif)(\?|$)/i.test(url))) return url;
  }
  return '';
}
/** an item's link: RSS text, or Atom's alternate link. Tracking parameters and the fragment are dropped. */
function link(x) {
  let u = ent(tag(x, ['link']));
  if (!u) for (const m of x.matchAll(/<link\b[^>]*>/g)) { const rel = attr(m[0], 'rel'); if (!rel || rel === 'alternate') { u = attr(m[0], 'href'); break; } }
  try {
    const url = new URL(u.trim().replace(/^http:\/\//, 'https://')); // NOIRLab's feed still writes http
    for (const k of [...url.searchParams.keys()]) if (/^(utm_|at_|ref$|source$|fbclid$)/.test(k)) url.searchParams.delete(k);
    url.hash = '';
    return url.toString();
  } catch { return ''; }
}

/** One feed's text -> [{o, t, u, d, ts, s, img}], as the feed orders them. Titles, links, dates, summaries and pictures: never the article body. */
export function parse(o, xml) {
  const out = [];
  for (const m of xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g)) {
    const x = m[2], ts = Date.parse(plain(tag(x, ['pubDate', 'dc:date', 'published', 'updated']))) || 0;
    out.push({ o, t: plain(tag(x, ['title'])), u: link(x), d: ts ? new Date(ts).toISOString().slice(0, 10) : '', ts, s: blurb(x), img: pic(x) });
  }
  return out;
}

/** Keep what can be shown: an https link on the outlet's own site, a headline, a date that is not in the future and not too old. */
export function keep(rows, now = Date.now()) {
  return rows.filter((x) => x.t && x.d && OUTLETS[x.o]?.[1].test(x.u) && x.ts <= now + 864e5 && x.ts >= now - MAX_AGE_DAYS * 864e5)
    .sort((a, b) => b.ts - a.ts).slice(0, PER_FEED);
}

/** Every feed of one topic, read side by side. `feeds[url]` is the number of stories kept, or a short reason when the feed did not answer. */
export async function readTopic(topic, fetcher = fetch) {
  const feeds = {}, items = new Map();
  await Promise.all(FEEDS.filter((f) => f[2] === topic).map(async ([o, url]) => {
    try {
      const r = await fetcher(url, { headers: { 'user-agent': UA, accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' }, signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const rows = keep(parse(o, await r.text()));
      feeds[url] = rows.length;
      for (const x of rows) if (!items.has(x.u)) items.set(x.u, { ...x, k: topic });
    } catch (err) { feeds[url] = String(err?.message || err).slice(0, 80); }
  }));
  return { feeds, items: [...items.values()].sort((a, b) => b.ts - a.ts) };
}
