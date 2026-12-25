#!/usr/bin/env python3
"""Check every quote in datasets/engineering/computing-now.json against its page.

  python3 -I research/computing-2026-12/verify.py <cache-dir>     (an empty dir = every page is fetched again)

Pages come from SOURCES in src/shared/sources/sources.ts. Hosts run side by side; pages of one host run in turn, 3 s apart.
"""
import json, os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlparse
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TOOL = os.path.join(ROOT, 'research/expansion/tools/pagetext.py')
env = dict(os.environ, PAGETEXT_CACHE=os.path.abspath(sys.argv[1])); os.makedirs(env['PAGETEXT_CACHE'], exist_ok=True)
d = json.load(open(os.path.join(ROOT, 'datasets/engineering/computing-now.json')))
src = open(os.path.join(ROOT, 'src/shared/sources/sources.ts')).read()
url = {i: u for i, u in re.findall(r"\{ id: '([^']+)'.*?\burl: '([^']+)'", src, re.S)}
want = {}
def add(s, q): want.setdefault(s, []).append(q)
for sec in ('needs', 'cloud', 'llm', 'race'):
    for c in d[sec]['claims']: add(c['source'], c['quote'])
for q in d['needs']['mineralQuotes']: add(d['needs']['mineralSource'], q)
for k in ('wue', 'pue'): add(d['needs'][k]['source'], d['needs'][k]['quote'])
for c in d['llm']['chips']:
    for q in c['quotes']: add(c['source'], q)
for r in d['race']['rates']: add(d['race']['rateSource'], r['quote'])
run = lambda *a: subprocess.run([sys.executable, '-I', TOOL, *a], env=env, capture_output=True, text=True).stdout.strip()
def host(items):
    out = []
    for n, (s, qs) in enumerate(items):
        if n: time.sleep(3)
        p = run('fetch', url[s])
        if p.startswith('ERROR'): out += [(s, q, p) for q in qs]; continue
        out += [(s, q, run('has', url[s], q)) for q in qs]
    return out
hosts = {}
for s, qs in want.items():
    if s not in url: print('NO SOURCE ENTRY', s); continue
    hosts.setdefault(urlparse(url[s]).netloc, []).append((s, qs))
with ThreadPoolExecutor(8) as ex: res = [r for h in ex.map(host, hosts.values()) for r in h]
bad = [r for r in res if not re.match(r'(FOUND|YES|OK|True)', r[2], re.I)]
for s, q, r in bad: print('MISSING', s, '|', q[:110], '|', r[:90])
print(f'{len(res) - len(bad)} of {len(res)} quotes found on {len(want)} pages')
sys.exit(1 if bad else 0)
