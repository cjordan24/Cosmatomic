#!/usr/bin/env python3
"""Orchestrator check of the W6 auditors' reports (independent of the auditors).
  python3 -I verify.py <repo>            -> completeness + quote check for every out/*.json; writes out/_verify.json
A SUPPORTED/FIX verdict passes only if its quote is on the page of its `src` (using the same extractor the auditors used).
"""
import json, os, sys, glob, importlib.util
spec = importlib.util.spec_from_file_location('pagetext', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pagetext.py'))
pt = importlib.util.module_from_spec(spec); spec.loader.exec_module(pt)

repo = sys.argv[1]
base = os.path.join(repo, 'research/expansion/reports/W6-prose')
summary, problems = {}, []
for inp in sorted(glob.glob(f'{base}/in/*.json')):
    g = os.path.basename(inp)[:-5]
    out = f'{base}/out/{g}.json'
    packets = json.load(open(inp))
    sids = [s['sid'] for p in packets for s in p['sentences']]
    url_of = {}
    for p in packets:
        for s in p['sources']:
            if not s.get('missing'): url_of[(p['slug'], s['id'])] = s['url']
    if not os.path.exists(out):
        summary[g] = 'NO REPORT'; continue
    rep = json.load(open(out)); vs = rep['verdicts']
    seen = {}
    for v in vs: seen[v['sid']] = seen.get(v['sid'], 0) + 1
    missing = [s for s in sids if s not in seen]; dup = [s for s, n in seen.items() if n > 1]; extra = [s for s in seen if s not in set(sids)]
    counts = {}
    for v in vs: counts[v['v']] = counts.get(v['v'], 0) + 1
    qfail = []
    for v in vs:
        if v['v'] in ('SUPPORTED', 'FIX'):
            slug = v['sid'].split('#')[0]
            url = url_of.get((slug, v.get('src')))
            if not url: qfail.append((v['sid'], 'src not a source of this concept')); continue
            try:
                body = pt.norm(open(pt.fetch(url)).read())
            except Exception as e:
                qfail.append((v['sid'], f'page unreadable: {e}')); continue
            q = pt.norm(v.get('quote', ''))
            if not q: qfail.append((v['sid'], 'no quote'))
            elif q not in body: qfail.append((v['sid'], 'quote not on page'))
            if v['v'] == 'FIX' and not v.get('new'): qfail.append((v['sid'], 'FIX without new text'))
    summary[g] = {'sentences': len(sids), 'verdicts': counts, 'missing': len(missing), 'dup': len(dup), 'extra': len(extra), 'quote_failures': len(qfail)}
    problems.append({'group': g, 'missing': missing, 'dup': dup, 'extra': extra, 'quote_failures': qfail})
json.dump({'summary': summary, 'problems': problems}, open(f'{base}/out/_verify.json', 'w'), indent=1, ensure_ascii=False)
for g, s in summary.items(): print(g, s)
