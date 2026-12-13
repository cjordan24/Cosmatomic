#!/usr/bin/env python3
"""Apply quote-verified W7 verdicts to the concept files, inside each concept's own block.

  python3 -I apply7.py <repo> [--write]

- Skips every FIX/SUPPORTED whose quote failed verify7.py (out/_verify8.json); those go to out/_manual8.json.
- Prose FIX: exact replacement of the old sentence (must occur once in the concept block).
- Prose DROP: removes the sentence from its string; if the sentence is a whole array element, removes the element.
  Whole scalar strings (summary, analogy, misconception, history) go to the manual list.
- equations.variable 'sym = meaning [unit]': FIX rewrites meaning/unit; DROP removes the variable object.
- equations.validity: FIX rewrites the string; DROP removes the property. equations.expr: manual.
- history: a SUPPORTED/FIX by a readable page re-points `source` to that page.
- sources: add_sources appended, remove_sources removed, in the concept's `sources: [...]`.
Writes out/_applied8.json (what changed) and out/_manual8.json (what is left for hand editing).
"""
import json, os, sys, glob, re
repo = sys.argv[1]; write = '--write' in sys.argv
base = os.path.join(repo, 'research/expansion/reports/W7-sources')
ver = json.load(open(f'{base}/out/_verify8.json'))
bad = {sid for p in ver['problems'] for sid, _ in p['quote_failures']}
valid = {x['id'] for x in json.load(open(f'{base}/in/_existing-sources.json'))} | set(json.load(open(f'{base}/out/_gen8.json'))) | set(json.load(open(f'{base}/out/_gen.json')))
files, manual, applied = {}, [], []

def block(src, slug):
    m = re.search(r"\n  \{\n    slug: '" + re.escape(slug) + "',", src)
    if not m: raise KeyError(slug)
    end = src.find('\n  {\n', m.end())
    if end < 0: end = src.find('\n];', m.end())
    return m.start(), end

def lit(s, delim):  # text as it appears inside a TS string with this delimiter
    s = s.replace('\\', '\\\\').replace(delim, '\\' + delim)
    return s.replace('${', '\\${') if delim == '`' else s

def find_once(b, text):
    for d in ("'", '"', '`'):
        c = lit(text, d)
        if b.count(c) == 1: return c, d
    return None, None

for inp in sorted(glob.glob(f'{base}/in/w8/W8-[AB].json')):
    g = os.path.basename(inp)[:-5]; out = f'{base}/out/{g}.json'
    packets = {p['slug']: p for p in json.load(open(inp))}
    rep = json.load(open(out))
    sent = {s['sid']: s for p in packets.values() for s in p['sentences']}
    cmeta = {c['slug']: c for c in rep.get('concepts', [])}
    for v in rep['verdicts']:
        sid = v['sid']; slug = sid.split('#')[0]; p = packets[slug]; s = sent[sid]; path = os.path.join(repo, p['file'])
        src = files.setdefault(path, open(path).read()); a, z = block(src, slug); b = src[a:z]; f = s['field']; old = s['text']
        def M(reason): manual.append({**v, 'old': old, 'field': f, 'file': p['file'], 'reason': reason})
        if v['v'] in ('FIX', 'SUPPORTED') and sid in bad: M('quote failed verify'); continue
        if v['v'] in ('FIX', 'SUPPORTED') and v.get('src') not in valid: M('cites a source that was not written'); continue
        nb = None
        if f.startswith('history'):
            m = re.search(r"\{ text: (['\"`])(.*?)\1, source: '([^']+)' \}", b)
            hits = [h for h in re.finditer(r"\{ text: (['\"`])((?:\\.|(?!\1).)*)\1, source: '([^']+)' \}", b) if h.group(2).replace("\\'", "'") == old]
            if len(hits) != 1: M('history entry not found') if v['v'] != 'FRAMING' else None; continue
            h = hits[0]; d = h.group(1)
            if v['v'] in ('SUPPORTED', 'FIX'):
                text = v['new'] if v['v'] == 'FIX' else old
                new = '{ text: ' + d + lit(text, d) + d + ", source: '" + v['src'] + "' }"
                if new != h.group(0): nb = b[:h.start()] + new + b[h.end():]
            elif v['v'] == 'DROP': M('history DROP: remove entry by hand'); continue
        elif v['v'] not in ('FIX', 'DROP'): continue
        elif f == 'equations.expr': M('equation expression'); continue
        elif f == 'equations.variable':
            mm = re.match(r'^(.*?) = (.*?)(?: \[(.*)\])?\s*$', old)
            if not mm: M('variable text not parsed'); continue
            sym = mm.group(1)
            hits = list(re.finditer(r"\{ symbol: '" + re.escape(sym.replace("'", "\\'")) + r"', meaning: (['\"])((?:\\.|(?!\1).)*)\1(?:, unit: '([^']*)')? \}", b))
            hits = [h for h in hits if h.group(2).replace("\\'", "'") == mm.group(2)]
            if len(hits) != 1: M(f'variable occurs {len(hits)}x'); continue
            h = hits[0]
            if v['v'] == 'FIX':
                nm = re.match(r'^(.*?) = (.*?)(?: \[(.*)\])?\s*$', v['new'])
                if not nm or nm.group(1) != sym: M('variable FIX changes symbol'); continue
                obj = "{ symbol: '" + sym.replace("'", "\\'") + "', meaning: '" + lit(nm.group(2), "'") + "'" + (f", unit: '{nm.group(3)}'" if nm.group(3) else '') + ' }'
                nb = b[:h.start()] + obj + b[h.end():]
            else:
                st, en = h.start(), h.end()
                if b[en:en + 2] == ', ': en += 2
                elif b[st - 2:st] == ', ': st -= 2
                nb = b[:st] + b[en:]
        elif f == 'equations.validity':
            c, d = find_once(b, old)
            if not c: M('validity not found once'); continue
            i = b.index(c)
            if v['v'] == 'FIX': nb = b[:i] + lit(v['new'], d) + b[i + len(c):]
            else:
                m = re.search(r",?\s*validity: " + re.escape(d + c + d), b)
                if not m: M('validity DROP not located'); continue
                nb = b[:m.start()] + b[m.end():]
        else:
            c, d = find_once(b, old)
            if not c: M('sentence not found once in block'); continue
            i = b.index(c)
            if v['v'] == 'FIX':
                nb = b[:i] + lit(v['new'], d) + b[i + len(c):]
            else:
                before, after = b[i - 1:i], b[i + len(c):i + len(c) + 1]
                if after == ' ': nb = b[:i] + b[i + len(c) + 1:]
                elif before == ' ': nb = b[:i - 1] + b[i + len(c):]
                elif before == d and after == d:
                    m = re.compile(r'\n?[ \t]*' + re.escape(d + c + d) + r',?')
                    mm = m.search(b)
                    prev = b[:mm.start()].rstrip()[-1:] if mm else ''
                    if f.endswith(('body', 'steps', 'examples')) or f in ('openQuestions',) or f.startswith('crossField'):
                        nb = b[:mm.start()] + b[mm.end():]
                    else: M('DROP of a whole scalar string'); continue
                else: M('DROP boundary unclear'); continue
        if nb is not None and nb != b:
            src = src[:a] + nb + src[z:]; files[path] = src
            applied.append({'sid': sid, 'v': v['v'], 'field': f})
    # sources
    for slug, c in cmeta.items():
        p = packets[slug]; path = os.path.join(repo, p['file']); src = files.setdefault(path, open(path).read())
        a, z = block(src, slug); b = src[a:z]
        ms = list(re.finditer(r"\n    sources: \[([^\]]*)\]", b))
        if len(ms) != 1: manual.append({'sid': slug, 'reason': 'sources list not found'}); continue
        m = ms[-1]; ids = re.findall(r"'([^']+)'", m.group(1))
        rm = {r['id'] for r in c.get('remove_sources', [])}
        new_ids = [i for i in ids if i not in rm] + [i for i in c.get('add_sources', []) if i not in ids and i in valid]
        # keep any id still used by this concept's history
        for hid in re.findall(r"source: '([^']+)'", b):
            if hid not in new_ids: new_ids.append(hid)
        lines, cur = [], "    sources: ["
        for i, x in enumerate(new_ids):
            tok = f"'{x}'" + (', ' if i < len(new_ids) - 1 else '')
            if len(cur) + len(tok) > 130: lines.append(cur.rstrip()); cur = '      '
            cur += tok
        lines.append(cur + ']')
        nb = b[:m.start()] + '\n' + '\n'.join(lines) + b[m.end():]
        files[path] = src[:a] + nb + src[z:]
        applied.append({'sid': slug, 'v': 'SOURCES', 'added': [i for i in new_ids if i not in ids], 'removed': sorted(set(ids) - set(new_ids))})
if write:
    for path, s in files.items(): open(path, 'w').write(s)
json.dump(applied, open(f'{base}/out/_applied8.json', 'w'), indent=1, ensure_ascii=False)
json.dump(manual, open(f'{base}/out/_manual8.json', 'w'), indent=1, ensure_ascii=False)
from collections import Counter
print('would apply' if not write else 'applied', Counter(x['v'] for x in applied), '| manual', len(manual), Counter(m['reason'] for m in manual))
