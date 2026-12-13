#!/usr/bin/env python3
"""Apply quote-verified W10 verdicts (dropped sentences re-sourced).

  python3 -I apply10.py <repo> [--write]

- state "still in the concept" (W6 DROP never applied): FIX replaces the text (prose, validity, variable), DROP and anything
  structural go to the manual list, SUPPORTED/FRAMING keep it.
- state "removed in W7": SUPPORTED/FIX re-insert the sentence into its prose string, after the nearest earlier sentence of the
  same field that is still in the concept (current text, i.e. after W7 FIX), or before the nearest later one. Equations,
  scalar strings and array elements go to the manual list.
- add_sources appended to the concept's sources list.
Writes reports/W10/out/_applied10.json and _manual10.json. Not idempotent: git checkout the concept files before re-running.
"""
import json, os, sys, glob, re
repo = sys.argv[1]; write = '--write' in sys.argv
base = os.path.join(repo, 'research/expansion/reports')
W10 = f'{base}/W10'
ver = json.load(open(f'{W10}/out/_verify10.json'))
bad = {sid for p in ver['problems'] for sid, _ in p['quote_failures']}
# W7 inputs + verdicts, to know each removed sentence's neighbours and their current text
w7in, w7v = {}, {}
for f in glob.glob(f'{base}/W7-sources/in/H*.json'):
    for c in json.load(open(f)): w7in[c['slug']] = c['sentences']
for f in glob.glob(f'{base}/W7-sources/out/H*.json'):
    for v in json.load(open(f))['verdicts']: w7v[v['sid']] = v
def current(s):
    v = w7v.get(s['sid'], {})
    if v.get('v') == 'DROP': return None
    return v['new'] if v.get('v') == 'FIX' else s['text']
files, manual, applied = {}, [], []
def block(src, slug):
    m = re.search(r"\n  \{\n    slug: '" + re.escape(slug) + "',", src)
    end = src.find('\n  {\n', m.end()); end = end if end > 0 else src.find('\n];', m.end())
    return m.start(), end
def lit(s, d):
    s = s.replace('\\', '\\\\').replace(d, '\\' + d)
    return s.replace('${', '\\${') if d == '`' else s
def find_once(b, text):
    for d in ("'", '"', '`'):
        c = lit(text, d)
        if b.count(c) == 1: return c, d
    return None, None
PROSE = ('foundational.body', 'intermediate.body', 'advanced.body')
for g in 'ABC':
    packets = {p['slug']: p for p in json.load(open(f'{W10}/in/W10-{g}.json'))}
    rep = json.load(open(f'{W10}/out/W10-{g}.json'))
    sent = {s['sid']: s for p in packets.values() for s in p['sentences']}
    for v in rep['verdicts']:
        sid = v['sid']; slug = sid.split('#')[0]; p = packets[slug]; s = sent[sid]; f = s['field']
        path = os.path.join(repo, p['file']); src = files.setdefault(path, open(path).read()); a, z = block(src, slug); b = src[a:z]
        def M(reason): manual.append({**v, 'old': s['text'], 'field': f, 'state': s['state'], 'file': p['file'], 'reason': reason})
        if v['v'] in ('SUPPORTED', 'FIX') and sid in bad: M('quote failed verify'); continue
        nb = None
        if s['state'].startswith('still'):
            if v['v'] in ('SUPPORTED', 'FRAMING'): continue
            if v['v'] == 'DROP': M('W6 DROP confirmed: remove by hand'); continue
            c, d = find_once(b, s['text'])
            if not c: M('old text not found once'); continue
            nb = b.replace(c, lit(v['new'], d))
        else:
            if v['v'] in ('DROP', 'FRAMING'): continue
            text = v['new'] if v['v'] == 'FIX' else s['text']
            if f not in PROSE and not f.startswith('crossField'): M('restore by hand (structured field)'); continue
            L = [x for x in w7in[slug] if x['field'] == f]; i = next(k for k, x in enumerate(L) if x['sid'] == sid)
            done = False
            for x in reversed(L[:i]):
                cur = current(x)
                if cur is None: continue
                c, d = find_once(b, cur)
                if c: j = b.index(c) + len(c); nb = b[:j] + ' ' + lit(text, d) + b[j:]; done = True
                break
            if not done:
                for x in L[i + 1:]:
                    cur = current(x)
                    if cur is None: continue
                    c, d = find_once(b, cur)
                    if c: j = b.index(c); nb = b[:j] + lit(text, d) + ' ' + b[j:]; done = True
                    break
            if not done: M('no neighbour found'); continue
        if nb is not None and nb != b:
            files[path] = src[:a] + nb + src[z:]; applied.append({'sid': sid, 'v': v['v'], 'field': f, 'state': s['state']})
    for c in rep.get('concepts', []):
        add = c.get('add_sources', [])
        if not add: continue
        p = packets[c['slug']]; path = os.path.join(repo, p['file']); src = files.setdefault(path, open(path).read())
        a, z = block(src, c['slug']); b = src[a:z]
        m = re.search(r"\n    sources: \[([^\]]*)\]", b); ids = re.findall(r"'([^']+)'", m.group(1))
        new = [x for x in add if x not in ids]
        if not new: continue
        inner = m.group(1).rstrip()
        nb = b[:m.start(1)] + inner + ''.join(f", '{x}'" for x in new) + b[m.end(1):]
        files[path] = src[:a] + nb + src[z:]; applied.append({'sid': c['slug'], 'v': 'SOURCES', 'added': new})
if write:
    for path, s in files.items(): open(path, 'w').write(s)
json.dump(applied, open(f'{W10}/out/_applied10.json', 'w'), indent=1, ensure_ascii=False)
json.dump(manual, open(f'{W10}/out/_manual10.json', 'w'), indent=1, ensure_ascii=False)
from collections import Counter
print('applied' if write else 'would apply', Counter(x['v'] for x in applied), '| manual', len(manual), Counter(m['reason'] for m in manual))
