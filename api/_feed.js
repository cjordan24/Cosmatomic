// Shared by api/news.js and api/img.js. Files starting with "_" in api/ are not deployed as endpoints.
// Reads RSS 2.0, RDF and Atom with plain string work: no dependencies.
import { FEEDS, FILED, OUTLETS, PICTURES, TOPICS } from '../src/shared/news/feeds.js';

export { FEEDS, FILED, OUTLETS, PICTURES, TOPICS };
/** A plain reader's name. It is the same for every site and is never changed to get past a refusal. */
export const UA = 'science-feed-reader/1.0 (RSS reader)';
/** how many of a feed's newest items are kept (fewer for a journal, whose whole issue comes out at once), and how old an item may be */
export const PER_FEED = 25;
export const PER_JOURNAL = 12;
export const MAX_AGE_DAYS = 14;

/**
 * What a feed carries besides news. The outlet's own filing decides first (FILED in feeds.js, and the labels below); what no
 * label shows is told by the form of the headline, never by its subject.
 */
const NOT_LABEL = /^(sponsored( content| article)?|podcasts?|opinions?|editorials?( and announcements)?|(\d{4} )?year in review)$/i;
const NOT_PATH = /\/(sounds|iplayer|image-article|picture-of-the-day|soma|podcasts?|audio|videos?|commentisfree|opinions?|newsletters?|reviews?|quizzes)\/|-podcast\/?$/;
const PAID = /brought to you by|sponsored (by|content|article)|\bepisode\b.*\bpodcast|\bpodcast\b.*\bepisode|bonus episode/i;
const NOT_NEWS = new RegExp([
  /^(apod|podcast|video|opinion|editorial|(policy|business) watch|chemistry in pictures):|^(on this day|(can|did) you solve it)\b|^watch\b.*\b(live(stream)?|trailer|launch(es)?|online|tonight|today)\b/, // regular items
  /[-–—|:] ?(podcast|video|in pictures|opinion|cartoon|(brief )?letters?)$|podcasts?:|(image|picture|photo) of the day|ask me anything|\bquiz\b|puzzle no\b|crossword puzzle$/,
  /year in review|^(the )?best of (20\d\d|(this|the) year)\b|highlights of (20\d\d|the year)|[’']s 20\d\d:/, // the year looked back on
  /\b(\d{1,2}|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|best|most (popular|read|loved|viewed))\b.*\b(discoveries|achievements|breakthroughs|stories|images|photos|pictures|quotes|moments|books|highlights)\b.*\b(20\d\d|(this|the) year)\b/, // "The 9 wildest animal discoveries of 2026"
  /\b(top|best|these|our|favou?rite|biggest|coolest|strangest|weirdest|most \w+)\b.*\b(species|events)( (of|in|from))? (20\d\d|(this|the) year)\b/, // a list of them, not "12 extreme weather events worse in 2026"
].map((x) => x.source).join('|'), 'i');
/** a journal's notices about earlier papers, and its contents page; "Correction of atmospheric turbulence" is a paper's subject */
const NOT_PAPER = /^((author|publisher) )?(correction|retraction)\b(?! of\b)|^(erratum|expression of concern|in this issue|comment on|response to comment)\b/i;
/** a university's or laboratory's news about its own people and events rather than its research */
const CAMPUS = /^remembering\b|\b(alum(n(a|i|us))?|scholarships?|fellowships?|commencement|tuition|dean|provost|chancellor|trustees?|mourns?|in memoriam|(student|staff|faculty) spotlight|workshop|master[’']s|academic year|elected (to|as)|appointed|honou?red|celebrates?|award winners?|remembered for)\b|\b(wins?|receives?|awarded)\b.*\b(award|prize|medal|honou?rs?)\b|\bnamed\b.*\b(to|as|head|director|chair|president|fellows?|scholars?|advisor|professor)\b/i;
/** the same at a university only: an agency's farewell is to a spacecraft, and it is a telescope that turns 5 */
const CAMPUS_ONLY = /\bfarewell\b|\bturns \d+$/i;

const NAMED = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…', deg: '°', micro: 'µ', times: '×', szlig: 'ß', oslash: 'ø', aelig: 'æ', laquo: '«', raquo: '»', middot: '·', minus: '−', copy: '©', reg: '®', trade: '™' };
const MARKS = { acute: '\u0301', grave: '\u0300', circ: '\u0302', uml: '\u0308', tilde: '\u0303', cedil: '\u0327', ring: '\u030a', caron: '\u030c' };
/** an accented letter's name ("ntilde") as the letter */
const accent = (n) => { const m = n.match(/^([a-z])(acute|grave|circ|uml|tilde|cedil|ring|caron)$/i); return m ? (m[1] + MARKS[m[2]]).normalize('NFC') : undefined; };
const point = (n) => { try { return String.fromCodePoint(n); } catch { return ''; } };
/** entity and CDATA decoding, once */
export const ent = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&#(\d+);/g, (_, n) => point(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => point(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (m, n) => NAMED[n] ?? accent(n) ?? m).trim();
/** tags taken out: those inside a word or sentence ("CO<sub>2</sub>") leave nothing behind, the others a space. A bare "<" ("T < 10 K") is not a tag. */
const untag = (s) => s.replace(/<\/?(?:sub|sup|i|em|b|strong|a)(?:\s[^<>]*)?>/gi, '').replace(/<[/!?]?[a-z[-][^<>]*>/gi, ' ');
/** text of a field: decoded (feeds escape their HTML once, and some escape entities again inside it), tags removed, one line */
const plain = (s) => untag(ent(untag(ent(s)))).replace(/\s+/g, ' ').trim();
const tag = (x, names) => { for (const t of names) { const m = x.match(new RegExp(`<${t}(?:\\s[^>]*)?>([\\s\\S]*?)</${t}>`)); if (m) return m[1]; } return ''; };
const attr = (el, name) => { const m = el.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`)); return m ? ent(m[1] ?? m[2]) : ''; };

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻' }, SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉', '+': '₊', '-': '₋' };
const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', theta: 'θ', kappa: 'κ', lambda: 'λ', Lambda: 'Λ', mu: 'μ', nu: 'ν', pi: 'π', rho: 'ρ', sigma: 'σ', Sigma: 'Σ', tau: 'τ', phi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Omega: 'Ω', times: '×', ensuremath: '', sim: '~', approx: '≈', pm: '±', to: '→', rightarrow: '→', infty: '∞', ell: 'ℓ', hbar: 'ħ' };
/** marks over a letter: an overline makes a neutrino an antineutrino, so it is never dropped */
const OVER = { overline: '\u0304', bar: '\u0304', hat: '\u0302', widehat: '\u0302', tilde: '\u0303', widetilde: '\u0303', vec: '\u20d7' };
const over = (s) => s.replace(/\{\{([^{}]*)\}\}/g, '{$1}').replace(/\\(overline|bar|widehat|hat|widetilde|tilde|vec)(?![A-Za-z])\s*(?:\{([^{}\\]*)\}|([^\s{}\\]))/g, (_, w, a, b) => `{${[...(a ?? b)].map((c) => (/[\p{L}\p{N}]/u.test(c) ? c + OVER[w] : c)).join('')}}`);
const shift = (v, map) => ([...v].every((c) => map[c]) ? [...v].map((c) => map[c]).join('') : v);
/** an amount of money between two dollar signs ("from $100 to $50"), which is not TeX */
const MONEY = /^\d[^\\^_{}]*[\s(–—-]$/;
/** the TeX that physics journals leave in a title ("${\\mathrm{CO}}_{2}$"), written as the characters it stands for */
export const untex = (s) => s.replace(/\$([^$]+)\$/g, (all, m) => (MONEY.test(m) ? all : over(m
  .replace(/\\(?:mathrm|mathbf|mathit|mathcal|mathbb|text|textrm|bm|boldsymbol)\b/g, '').replace(/\\sqrt(?![A-Za-z])\s*/g, '√')
  .replace(/\\(?!(?:overline|bar|widehat|hat|widetilde|tilde|vec)(?![A-Za-z]))([A-Za-z]+) ?/g, (__, w) => GREEK[w] ?? w)).replace(/\\[,;:! ]/g, ' ')
  .replace(/\^\{([^{}]*)\}|\^(\S)/g, (__, a, b) => shift((a ?? b).replace(/−/g, '-'), SUP)).replace(/_\{([^{}]*)\}|_(\S)/g, (__, a, b) => shift((a ?? b).replace(/−/g, '-'), SUB))
  .replace(/[{}]/g, ''))).replace(/\s+/g, ' ').trim();

/** a journal's description holds authors, abstract and citation on separate lines: only the abstract is kept, or nothing */
function abstract(x) {
  const lines = ent(tag(x, ['description', 'summary'])).split(/<br\s*\/?>|<\/p>/i).map(plain).filter((l) => l && !/^\[|^Author\(s\)/.test(l));
  const s = (lines.pop() ?? '').replace(/\s*\[[^\]]*\(\d{4}\)\]$/, '');
  return /^Journal Name:|, Volume \d+, |^Published |^Pages: /.test(s) ? '' : untex(s.replace(/^(Significance|Abstract)(?=[A-Z])/, ''));
}
/** the feed's own summary of an item as plain text, cut to about 240 characters at a word */
export function blurb(x, journal = false) {
  let s = journal || /<description>\s*Author\(s\):/.test(x) ? abstract(x) : plain(tag(x, ['description', 'summary']).replace(/&lt;p&gt;\s*The post [\s\S]*$/i, '').replace(/<p>\s*The post [\s\S]*$/i, ''));
  s = s.replace(/^<!\[CDATA\[|\]\]>$/g, '').trim();
  const t = plain(tag(x, ['title']));
  // some feeds open the summary with the headline again; when it goes on in the same sentence it is not a repeat
  if (t && s.startsWith(t) && !/^\s*[,’'(]?\s*[a-z]/.test(s.slice(t.length))) s = s.slice(t.length).replace(/^[\s.:–—-]+/, '');
  s = s.replace(/\[\s*(?:…|\.\.\.)\s*\]/g, '…').replace(/\s*The post .{0,200} appeared first on .{0,80}$/i, '').trim();
  if (s.length > 240) s = `${s.slice(0, 240).replace(/\s+\S*$/, '').replace(/[,;:.…\s]+$/, '')}…`;
  return s;
}
/** the feed's own picture for an item, when it carries one */
function pic(x) {
  for (const m of x.matchAll(/<(media:thumbnail|media:content|enc:enclosure|enclosure|link)\b[^>]*>/g)) {
    const el = m[0], url = attr(el, m[1] === 'link' ? 'href' : m[1] === 'enc:enclosure' ? 'rdf:resource' : 'url');
    if (!/^https:\/\//.test(url)) continue;
    if (m[1] === 'media:thumbnail') return url;
    if (m[1] === 'link' && attr(el, 'rel') !== 'enclosure') continue;
    const type = attr(el, 'type') || attr(el, 'enc:type'), medium = attr(el, 'medium');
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

/** a date as feeds write it; Science's news feed puts spaces inside the time ("2026-12-24 T02:00:00 Z") */
const when = (d) => Date.parse(d.replace(/^(\d{4}-\d\d-\d\d) T([\d:.]+) ?Z$/, '$1T$2Z')) || 0;

/** the labels an outlet files a story under: RSS text, Atom's `term`, or the type and section a journal gives a paper */
const labels = (x) => [...x.matchAll(/<(category|dc:type|prism:section)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/\1>)/g)].map((m) => plain(m[3] || attr(m[2], 'term'))).filter(Boolean);

/** One feed's text -> [{o, t, u, d, ts, s, img, c}], as the feed orders them; `c` is the outlet's own labels. Titles, links, dates, summaries and pictures: never the article body. */
export function parse(o, xml) {
  const out = [];
  for (const m of xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/g)) {
    const x = m[2], ts = when(plain(tag(x, ['pubDate', 'dc:date', 'published', 'updated']))), journal = OUTLETS[o]?.[2] === 'journal', t = plain(tag(x, ['title']));
    out.push({ o, t: journal ? untex(t) : t, u: link(x), d: ts ? new Date(ts).toISOString().slice(0, 10) : '', ts, s: blurb(x, journal), img: pic(x), c: labels(x) });
  }
  return out;
}

/** is this item news? */
export function isNews(x) {
  const path = new URL(x.u).pathname, kind = OUTLETS[x.o][2], filed = FILED[x.o] ?? {}, c = x.c ?? [];
  if (filed.only && !c.some((l) => filed.only.test(l))) return false;
  if (c.some((l) => NOT_LABEL.test(l) || filed.not?.test(l))) return false;
  if ((filed.from && !filed.from.test(path)) || filed.skip?.test(path) || NOT_PATH.test(path)) return false;
  if (NOT_NEWS.test(x.t) || PAID.test(x.s)) return false;
  return kind === 'journal' ? !NOT_PAPER.test(x.t) : kind === 'media' || !(CAMPUS.test(x.t) || (kind === 'university' && CAMPUS_ONLY.test(x.t)));
}
/** Keep what can be shown: news, with an https link on the outlet's own site, a headline, and a date within the last two weeks. */
export function keep(rows, now = Date.now()) {
  return rows.filter((x) => x.t && x.d && OUTLETS[x.o]?.[1].test(x.u) && x.ts <= now + 864e5 && x.ts >= now - MAX_AGE_DAYS * 864e5 && isNews(x))
    .sort((a, b) => b.ts - a.ts).slice(0, OUTLETS[rows[0]?.o]?.[2] === 'journal' ? PER_JOURNAL : PER_FEED);
}

/** Every feed of one topic, read side by side. `feeds[url]` is the number of stories kept, or a short reason when the feed did not answer. */
export async function readTopic(topic, fetcher = fetch) {
  const feeds = {}, items = new Map();
  await Promise.all(FEEDS.filter((f) => f[2] === topic).map(async ([o, url]) => {
    try {
      const r = await fetcher(url, { headers: { 'user-agent': UA, accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml' }, signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const xml = await r.text();
      if (!/<(rss|rdf:RDF|feed)\b/.test(xml)) throw new Error('not a feed'); // a page that asks whether we are a robot also answers 200
      const rows = keep(parse(o, xml));
      feeds[url] = rows.length;
      for (const x of rows) if (!items.has(x.u)) items.set(x.u, { ...x, c: undefined, k: topic });
    } catch (err) { feeds[url] = String(err?.message || err).slice(0, 80); }
  }));
  return { feeds, items: [...items.values()].sort((a, b) => b.ts - a.ts) };
}
