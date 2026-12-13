#!/usr/bin/env python3
"""W7 orchestrator check of the source-repair reports (independent of the auditors).

  PAGETEXT_CACHE=<fresh dir> python3 -I verify7.py <repo>      -> writes reports/W7-sources/out/_verify8.json

Run with a cache directory the auditors never used, so every page is fetched again (robots.txt first) by the orchestrator.
Checks per group: every sid exactly once; verdict shape; new-source ids unique (vs the index and other groups), URL not
off-limits, page readable; every SUPPORTED/FIX quote is on the page of its `src`, and `src` is a source of that concept
(old, or listed in its add_sources).
"""
import json, os, sys, glob, re, datetime, importlib.util, urllib.parse
spec = importlib.util.spec_from_file_location('pagetext', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pagetext.py'))
pt = importlib.util.module_from_spec(spec); spec.loader.exec_module(pt)

OFF = ['openstax.org', 'libretexts.org', 'wikipedia.org', 'wikimedia.org', 'education.jlab.org', 'ams.org', 'iopscience.iop.org',
       'export.arxiv.org', 'link.springer.com', 'wiki.cosmos.esa.int', 'kinetics.nist.gov', 'nap.nationalacademies.org',
       'nap.edu', 'goldbook.iupac.org', 'webb.nasa.gov', 'adsabs.harvard.edu', 'ui.adsabs.harvard.edu', 'britannica.com']

repo = sys.argv[1]
base = os.path.join(repo, 'research/expansion/reports/W7-sources')
existing = {s['id']: s for s in json.load(open(f'{base}/in/_existing-sources.json'))}
url_to_existing = {s.get('url'): s['id'] for s in existing.values() if s.get('url')}
page_log, page_cache = {}, {}

def body(url):
    if url not in page_cache:
        try:
            t = pt.norm(open(pt.fetch(url)).read())
            if len(t) < 300: raise RuntimeError(f'near-empty page ({len(t)} chars)')
            page_cache[url] = t; page_log[url] = 'read'
        except Exception as e:
            page_cache[url] = None; page_log[url] = f'failed: {e}'
    return page_cache[url]

def off_limits(url):
    if 'bio.libretexts.org' in url and '/Biology_(Kimball)/' in url: return False  # J. Kimball's own book, not an OpenStax copy (already cited in the index)
    host = urllib.parse.urlsplit(url).netloc.lower()
    return any(host == d or host.endswith('.' + d) for d in OFF)

summary, problems, new_all = {}, [], {}
for inp in sorted(glob.glob(f'{base}/in/w8/W8-[AB].json')):
    g = os.path.basename(inp)[:-5]; out = f'{base}/out/{g}.json'
    packets = json.load(open(inp))
    if not os.path.exists(out): summary[g] = 'NO REPORT'; continue
    rep = json.load(open(out)); P = {'group': g, 'issues': []}
    sids = [s['sid'] for p in packets for s in p['sentences']]
    seen = {}
    for v in rep['verdicts']: seen[v['sid']] = seen.get(v['sid'], 0) + 1
    P['missing'] = [s for s in sids if s not in seen]; P['dup'] = [s for s, n in seen.items() if n > 1]
    P['extra'] = [s for s in seen if s not in set(sids)]
    news = {s['id']: s for s in rep.get('new_sources', [])}
    for sid_, s in news.items():
        if sid_ in existing: P['issues'].append((sid_, 'new id already in index'))
        if sid_ in new_all: P['issues'].append((sid_, f'new id also added by {new_all[sid_][0]}'))
        if s.get('url') in url_to_existing: P['issues'].append((sid_, f'URL already indexed as {url_to_existing[s["url"]]}'))
        if off_limits(s.get('url', '')): P['issues'].append((sid_, 'off-limits domain'))
        if not s.get('usedFor'): P['issues'].append((sid_, 'no usedFor'))
        if body(s['url']) is None: P['issues'].append((sid_, 'page unreadable on re-fetch: ' + page_log[s['url']]))
        new_all[sid_] = (g, s)
    cmap = {c['slug']: c for c in rep.get('concepts', [])}
    def url_of(slug, src):
        p = next(p for p in packets if p['slug'] == slug)
        own = {s['id']: s.get('url') for s in p['sources']}
        if src in own: return own[src]
        if src in cmap.get(slug, {}).get('add_sources', []):
            if src in news: return news[src]['url']
            if src in existing: return existing[src].get('url')
            return new_all.get(src, (None, {}))[1].get('url')
        return None
    counts, qfail = {}, []
    for v in rep['verdicts']:
        counts[v['v']] = counts.get(v['v'], 0) + 1
        if v['v'] not in ('SUPPORTED', 'FIX', 'DROP', 'FRAMING'): qfail.append((v['sid'], f'bad verdict {v["v"]}')); continue
        if v['v'] in ('SUPPORTED', 'FIX'):
            slug = v['sid'].split('#')[0]; url = url_of(slug, v.get('src'))
            if not url: qfail.append((v['sid'], f'src {v.get("src")} not a source of this concept')); continue
            b = body(url)
            if b is None: qfail.append((v['sid'], 'page unreadable on re-fetch')); continue
            q = pt.norm(v.get('quote', ''))
            if not q: qfail.append((v['sid'], 'no quote'))
            elif q not in b: qfail.append((v['sid'], 'quote not on page'))
            elif len(q.split()) > 40: qfail.append((v['sid'], 'quote over 40 words'))
            if v['v'] == 'FIX' and not v.get('new'): qfail.append((v['sid'], 'FIX without new text'))
    P['quote_failures'] = qfail
    summary[g] = {'sentences': len(sids), 'verdicts': counts, 'new_sources': len(news), 'missing': len(P['missing']),
                  'dup': len(P['dup']), 'extra': len(P['extra']), 'issues': len(P['issues']), 'quote_failures': len(qfail)}
    problems.append(P)
json.dump({'checked': datetime.date.today().isoformat(), 'cache': pt.CACHE, 'summary': summary, 'problems': problems,
           'pages': page_log}, open(f'{base}/out/_verify8.json', 'w'), indent=1, ensure_ascii=False)
for g, s in summary.items(): print(g, s)
print('pages re-fetched:', len(page_log), '| failed:', sum(1 for v in page_log.values() if v != 'read'))
