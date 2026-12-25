// GET /api/img?u=<article address>: the article's own share picture (its og:image), for feed cards whose feed item carries none.
// Only outlets listed in PICTURES (src/shared/news/feeds.js) are asked, with one plain request; if a page refuses, the card stays
// without a picture. The page is read only as far as the tag, and the CDN keeps the answer for a week, so each article is asked once.
import { OUTLETS, PICTURES, UA, ent } from './_feed.js';

const allowed = (u) => u.length <= 400 && PICTURES.some((o) => OUTLETS[o][1].test(u));

export default async function handler(req, res) {
  const u = new URL(req.url || '/', 'http://x').searchParams.get('u') || '';
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!allowed(u)) { res.statusCode = 400; res.end('{"img":null}'); return; }
  let img = null;
  try {
    const ac = new AbortController(), timer = setTimeout(() => ac.abort(), 8000);
    const r = await fetch(u, { headers: { 'user-agent': UA, accept: 'text/html' }, signal: ac.signal });
    if (r.ok && allowed(r.url)) {
      const dec = new TextDecoder();
      let html = '';
      for await (const chunk of r.body) {
        html += dec.decode(chunk, { stream: true });
        const m = html.match(/<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i) || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i);
        if (m) { const v = ent(m[1]); if (/^https:\/\//.test(v)) img = v; break; }
        if (html.length > 4e5 || /<\/head>/i.test(html)) break;
      }
      ac.abort();
    }
    clearTimeout(timer);
  } catch { /* no picture */ }
  res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${img ? 604800 : 3600}`);
  res.statusCode = 200;
  res.end(JSON.stringify({ img }));
}
