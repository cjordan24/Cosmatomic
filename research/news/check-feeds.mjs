// Checks every feed in src/shared/news/feeds.js, or the addresses given as arguments, the way a feed must be checked
// before it is added:  node research/news/check-feeds.mjs [https://site/feed.xml ...]
//   1. the site's robots.txt is read; it must allow the feed's address for every client ("*");
//   2. a site whose robots.txt turns away AI crawlers by name is read through its public feed only (the owner's decision,
//      25 Dec 2026): it is marked FEED ONLY here and must never be in PICTURES, so its article pages are never opened.
//      A robots.txt that cannot be read is still a refusal;
//   3. the feed is asked for once, with the same plain reader name the site function uses; it must answer 200 with dated items.
// One request per feed and one robots.txt per site; sites are read side by side, one site's feeds with a pause between. Nothing is retried and no refusal is worked round.
import { FEEDS, OUTLETS, PICTURES } from '../../src/shared/news/feeds.js';
import { UA, keep, parse } from '../../api/_feed.js';

const AI = /^(gptbot|chatgpt-user|oai-searchbot|claudebot|claude-web|anthropic-ai|ccbot|google-extended|perplexitybot|bytespider|applebot-extended|amazonbot|meta-externalagent|cohere-ai)$/i;
const get = (u) => fetch(u, { headers: { 'user-agent': UA, accept: '*/*' }, signal: AbortSignal.timeout(15000) });
function groups(txt) {
  const out = []; let cur = null, lastUA = false;
  for (const raw of txt.split(/\r?\n/)) {
    const m = raw.replace(/#.*/, '').trim().match(/^([A-Za-z-]+)\s*:\s*(.*)$/); if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === 'user-agent') { if (!lastUA) { cur = { ua: [], rules: [] }; out.push(cur); } cur.ua.push(v.toLowerCase()); lastUA = true; }
    else { lastUA = false; if ((k === 'allow' || k === 'disallow') && cur) cur.rules.push([k, v]); }
  }
  return out;
}
const rx = (p) => new RegExp(`^${p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\\\$$/, '$')}`);
/** the longest matching rule of the "*" group wins; allow wins a tie */
function star(gs, path) {
  let best = ['allow', ''];
  for (const g of gs.filter((x) => x.ua.includes('*'))) for (const [k, v] of g.rules) if (v && rx(v).test(path) && (v.length > best[1].length || (v.length === best[1].length && k === 'allow'))) best = [k, v];
  return best;
}
const robots = new Map();
/** a site's robots.txt, read once however many feeds ask */
const rules = (origin) => {
  if (!robots.has(origin)) robots.set(origin, get(`${origin}/robots.txt`).then(async (r) => {
    if (r.status === 404) return { gs: [] };
    if (!r.ok) return { unread: `HTTP ${r.status}` };
    const txt = await r.text();
    return /^\s*</.test(txt) ? { unread: `a web page from ${new URL(r.url).host} instead` } : { gs: groups(txt) }; // a robot check answers 200 and is not a robots.txt without rules
  }, (e) => ({ unread: String(e.message) })));
  return robots.get(origin);
};
const names = (rb) => [...new Set((rb.gs ?? []).filter((g) => g.rules.some(([k, v]) => k === 'disallow' && v)).flatMap((g) => g.ua.filter((u) => AI.test(u))))];
async function check([o, url]) {
  const U = new URL(url), rb = await rules(U.origin);
  if (rb.unread) return `REFUSED: robots.txt not read (${rb.unread})`;
  const [k, rule] = star(rb.gs, U.pathname + U.search);
  if (k === 'disallow') return `REFUSED: robots.txt disallows ${rule}`;
  try {
    const r = await get(url);
    if (!r.ok) return `REFUSED: HTTP ${r.status}`;
    const all = parse(o, await r.text()), kept = o === '?' ? all : keep(all);
    if (!all.length) return 'REFUSED: no items';
    // the articles may live on another site than the feed: its robots.txt decides whether pages may be opened for a picture
    const page = new URL((kept[0] ?? all.find((x) => OUTLETS[o]?.[1].test(x.u)) ?? (o === '?' ? all[0] : null))?.u || url), art = await rules(page.origin), ai = [...new Set([...names(rb), ...names(art)])];
    const only = art.unread ? 'article site\'s robots.txt not read' : ai.length ? 'robots.txt names AI crawlers' : '';
    if (only && PICTURES.includes(o)) return `REFUSED: ${o} is in PICTURES but ${only}`;
    if (PICTURES.includes(o) && star(art.gs, page.pathname)[0] === 'disallow') return `REFUSED: ${o} is in PICTURES but robots.txt disallows its articles`;
    return `ok: ${all.length} items, ${kept.length} kept, newest ${all.map((x) => x.d).sort().pop() || 'undated'}, ${all.filter((x) => x.img).length} with a picture${only ? ` · FEED ONLY: ${only}` : ''}`;
  } catch (e) { return `REFUSED: ${e.message}`; }
}
const rows = process.argv.length > 2 ? process.argv.slice(2).map((u) => ['?', u, '?']) : FEEDS;
// sites side by side, one site's feeds one after another with a pause
const bySite = Map.groupBy(rows, (f) => new URL(f[1]).host), verdicts = new Map();
await Promise.all([...bySite.values()].map(async (list) => { for (const f of list) { verdicts.set(f, await check(f)); await new Promise((r) => setTimeout(r, 400)); } }));
for (const f of rows) console.log(`${f[2].padEnd(12)} ${f[1]}\n             ${verdicts.get(f)}`);
const bad = [...verdicts.values()].filter((v) => !v.startsWith('ok')).length;
console.log(`\n${rows.length - bad} of ${rows.length} feeds pass.`);
process.exitCode = bad ? 1 : 0;
