#!/usr/bin/env python3
"""Phase 31 orchestrator check of research agent outputs (independent of the agents).

  PAGETEXT_CACHE=<fresh dir the agents never used> python3 -I verify31.py <repo> [R1 R2 ...]

Re-fetches every cited page (robots.txt first, via research/expansion/tools/pagetext.py) and checks:
  - every cited `src` resolves to a source in the agent file or the existing Source index;
  - new source ids do not clash with existing ids or another agent's ids (same id + same URL across agents is shared);
  - URLs are https and not on the off-limits list;
  - the page is readable (HTTP 200, not PDF, not near-empty);
  - every quote is a normalised substring of the page text.
Writes research/phase31/out/_verify-<agent>.json: {quotes: {"src||quote": "ok"|reason}, pages: {url: "read"|reason}}.
"""
import json, os, sys, glob, importlib.util, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
repo = sys.argv[1]
spec = importlib.util.spec_from_file_location('pagetext', os.path.join(repo, 'research/expansion/tools/pagetext.py'))
pt = importlib.util.module_from_spec(spec); spec.loader.exec_module(pt)

OFF = ['openstax.org', 'libretexts.org', 'wikipedia.org', 'wikimedia.org', 'education.jlab.org', 'ams.org', 'iopscience.iop.org',
       'export.arxiv.org', 'link.springer.com', 'nap.nationalacademies.org', 'nap.edu', 'adsabs.harvard.edu', 'ui.adsabs.harvard.edu',
       'britannica.com', 'psychologytoday.com', 'healthline.com', 'webmd.com', 'medium.com', 'quora.com', 'reddit.com', 'youtube.com']

existing = json.load(open(os.path.join(repo, 'research/phase31/in/_existing.json')))
EXIST_URL = {s['id']: s['url'] for s in existing['sources']}

def off_limits(url):
    host = urllib.parse.urlsplit(url).netloc.lower()
    return any(host == d or host.endswith('.' + d) for d in OFF)

page_cache = {}
def body(url):
    if url not in page_cache:
        try:
            t = pt.norm(open(pt.fetch(url)).read())
            if len(t) < 300: raise RuntimeError(f'near-empty page ({len(t)} chars)')
            page_cache[url] = (t, 'read')
        except Exception as e:
            page_cache[url] = (None, f'failed: {e}')
    return page_cache[url]

def cites(obj):
    """yield every {src, quote} anywhere in an agent file"""
    if isinstance(obj, dict):
        if 'cite' in obj and isinstance(obj['cite'], list):
            for c in obj['cite']:
                if isinstance(c, dict) and 'src' in c and 'quote' in c: yield c
        for v in obj.values(): yield from cites(v)
    elif isinstance(obj, list):
        for v in obj: yield from cites(v)

agents = sys.argv[2:] or sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(repo, 'research/phase31/out/R*.json')))
all_new = {}
for a in sorted(glob.glob(os.path.join(repo, 'research/phase31/out/R*.json'))):
    for s in json.load(open(a)).get('sources', []):
        all_new.setdefault(s['id'], []).append((os.path.basename(a)[:-5], s['url']))

for ag in agents:
    data = json.load(open(os.path.join(repo, f'research/phase31/out/{ag}.json')))
    own = {s['id']: s for s in data.get('sources', [])}
    src_problem = {}
    for sid, s in own.items():
        url = s.get('url', '')
        if sid in EXIST_URL and EXIST_URL[sid] != url: src_problem[sid] = f'id clashes with existing source ({EXIST_URL[sid]})'
        elif len({u for _, u in all_new.get(sid, [])}) > 1: src_problem[sid] = f'id used by several agents for different URLs {all_new[sid]}'
        elif not url.startswith('https://'): src_problem[sid] = 'not https'
        elif off_limits(url): src_problem[sid] = 'off-limits host'
    quotes, pages = {}, {}
    for c in cites(data):
        key = f"{c['src']}||{c['quote']}"
        if key in quotes: continue
        sid = c['src']
        url = own[sid]['url'] if sid in own else EXIST_URL.get(sid)
        if url is None: quotes[key] = 'unknown source id'; continue
        if sid in src_problem: quotes[key] = src_problem[sid]; continue
        if len(c['quote'].strip()) < 25: quotes[key] = 'quote too short'; continue
        text, status = body(url); pages[url] = status
        if text is None: quotes[key] = status; continue
        quotes[key] = 'ok' if pt.norm(c['quote']) in text else 'quote not on page'
    out = {'agent': ag, 'quotes': quotes, 'pages': pages, 'sourceProblems': src_problem}
    json.dump(out, open(os.path.join(repo, f'research/phase31/out/_verify-{ag}.json'), 'w'), indent=1, ensure_ascii=False)
    ok = sum(v == 'ok' for v in quotes.values())
    print(f'{ag}: quotes ok {ok}/{len(quotes)}; pages read {sum(v == "read" for v in pages.values())}/{len(pages)}; source problems {len(src_problem)}')
