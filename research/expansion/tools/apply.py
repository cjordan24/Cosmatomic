#!/usr/bin/env python3
"""Apply quote-verified FIX / DROP verdicts to the concept files by exact substring replacement.
  python3 -I apply.py <repo> [--write]
Only a sentence whose old text occurs exactly once in its concept file is changed automatically; everything else is listed
in out/_manual.json for hand editing (equation expressions/variables are synthesised in the packets, so they are never auto-applied).
A verdict is skipped if its quote failed verify.py (out/_verify.json). Without --write it only reports.
"""
import json, os, sys, glob, re
repo = sys.argv[1]; write = '--write' in sys.argv
base = os.path.join(repo, 'research/expansion/reports/W6-prose')
ver = json.load(open(f'{base}/out/_verify.json'))
scope = set(json.load(open(f'{base}/out/_scope.json'))['apply'])
bad = {(p['group'], sid) for p in ver['problems'] for sid, _ in p['quote_failures']}
files, manual, applied, skipped = {}, [], 0, 0
def esc(s):  # the same sentence as written in a TS single-quoted string
    return s
for inp in sorted(glob.glob(f'{base}/in/*.json')):
    g = os.path.basename(inp)[:-5]; out = f'{base}/out/{g}.json'
    if not os.path.exists(out): continue
    packets = json.load(open(inp)); text = {s['sid']: (p, s) for p in packets for s in p['sentences']}
    for v in json.load(open(out))['verdicts']:
        if v['v'] not in ('FIX', 'DROP'): continue
        if v['sid'].split('#')[0] not in scope: continue
        p, s = text[v['sid']]; path = os.path.join(repo, p['file'])
        if v['v'] == 'FIX' and (g, v['sid']) in bad: skipped += 1; manual.append({**v, 'old': s['text'], 'file': p['file'], 'reason': 'quote failed'}); continue
        if s['field'].startswith('equations.'): manual.append({**v, 'old': s['text'], 'file': p['file'], 'reason': 'equation field'}); continue
        src = files.setdefault(path, open(path).read()); old = s['text']
        cands = [old, old.replace("'", "\\'"), old.replace('’', "'")]
        hit = next((c for c in cands if src.count(c) == 1), None)
        if hit is None: manual.append({**v, 'old': old, 'file': p['file'], 'reason': f'old text occurs {src.count(old)}x'}); continue
        if v['v'] == 'FIX':
            i = src.index(hit); ls = src.rfind('\n', 0, i) + 1; le = src.find('\n', i); line = src[ls:le if le > 0 else len(src)]
            m = re.search(r"['\"`]", line.split(hit)[0]); delim = m.group(0) if m else "'"
            new = v['new'].replace('\\', '\\\\').replace(delim, '\\' + delim)
            if delim == '`': new = new.replace('${', '\\${')
            files[path] = src.replace(hit, new)
        else:
            i = src.index(hit)
            if src[i + len(hit):i + len(hit) + 1] == ' ': files[path] = src[:i] + src[i + len(hit) + 1:]
            elif src[i - 1:i] == ' ': files[path] = src[:i - 1] + src[i + len(hit):]
            else: manual.append({**v, 'old': old, 'file': p['file'], 'reason': 'DROP is a whole string; edit by hand'}); continue
        applied += 1
if write:
    for path, s in files.items(): open(path, 'w').write(s)
json.dump(manual, open(f'{base}/out/_manual.json', 'w'), indent=1, ensure_ascii=False)
print('applied' if write else 'would apply', applied, '| manual', len(manual), '| skipped (quote failed)', skipped)
