#!/usr/bin/env python3
"""Phase 31: turn verified research files into knowledge-layer TypeScript.

  python3 -I gen31.py <repo>

Reads research/phase31/out/R*.json and their _verify-R*.json (run verify31.py first). A sentence/item is kept only if
it has at least one cite and EVERY cite verified 'ok'. A concept is kept only if its summary (or, failing that, a
verified foundational sentence ≤ 160 chars) and ≥ 3 foundational sentences survive. Writes:
  src/shared/knowledge/sources/p31.ts            sources actually cited by kept text (authorBio null: not checked)
  src/shared/knowledge/concepts/p31-<env>.ts      one file per environment
  src/shared/knowledge/glossary/p31.ts
  src/modes/environments/traditions/timelineLinks.ts   documented links between timeline records (R8 "links")
  research/phase31/out/_dropped.json              everything dropped, with the reason
Overrides (hand decisions, documented) are read from research/phase31/overrides.json if present.
"""
import json, os, sys, glob, re

repo = sys.argv[1]
OUT = os.path.join(repo, 'research/phase31/out')
existing = json.load(open(os.path.join(repo, 'research/phase31/in/_existing.json')))
EXIST_SRC = {s['id'] for s in existing['sources']}
EXIST_CONCEPTS = set(existing['concepts'])
EXIST_TERMS = set(existing['terms'])
ENV = {'R10': 'time', 'R1': 'time', 'R2': 'time', 'R3': 'dimensions', 'R4': 'dimensions', 'R5': 'perception', 'R6': 'perception', 'R7': 'traditions', 'R8': 'traditions'}
ENV_VIEW = {'time': ('Time', '#/time'), 'dimensions': ('Alternate Dimensions', '#/dimensions'), 'perception': ('Psychology & Perception', '#/perception'), 'traditions': ('Magic, Religion & Mysticism', '#/traditions')}
KINDS = {'journal-article', 'book', 'database', 'standard', 'software', 'report'}
STATUSES = {'established', 'supported-unresolved', 'theoretical', 'speculative', 'philosophical', 'cultural-record', 'reported-experience', 'unsupported'}
DISCIPLINES = {'physics', 'astronomy', 'chemistry', 'biology', 'earth', 'atmosphere', 'mathematics', 'engineering', 'psychology', 'philosophy', 'anthropology', 'history'}
VERIFIED_ON = '2026-12-13'
overrides = json.load(open(os.path.join(repo, 'research/phase31/overrides.json'))) if os.path.exists(os.path.join(repo, 'research/phase31/overrides.json')) else {}

dropped, kept_concepts, kept_terms, used_sources, new_sources = [], {}, [], set(), {}

def ok_cites(item, ver):
    cs = item.get('cite') or []
    if not cs: return None
    if all(ver.get(f"{c['src']}||{c['quote']}") == 'ok' for c in cs): return [c['src'] for c in cs]
    return None

def why(item, ver):
    cs = item.get('cite') or []
    return 'no cite' if not cs else '; '.join(ver.get(f"{c['src']}||{c['quote']}", 'unchecked') for c in cs if ver.get(f"{c['src']}||{c['quote']}") != 'ok')

def paragraphs(sents):
    if not sents: return []
    n = min(4, max(1, (len(sents) + 2) // 3))
    size = -(-len(sents) // n)
    return [' '.join(sents[i:i + size]) for i in range(0, len(sents), size)]

files = sorted(glob.glob(os.path.join(OUT, 'R[0-9].json')) + glob.glob(os.path.join(OUT, 'R[0-9][0-9].json')))
all_new_slugs = set()
for f in files:
    for c in json.load(open(f)).get('concepts', []): all_new_slugs.add(c['slug'])

REWRITE = overrides.get('rewrite', {})   # exact original sentence -> orchestrator wording (same cites; recorded with reason)
DROP = set(overrides.get('drop', {}))    # exact sentences the orchestrator judged unsupported by their quotes
# support audits: OVERREACH -> auditor rewrite, UNSUPPORTED -> drop; hand overrides win; auditReject keeps the original
AUDIT_RECORD_SUMMARY = {}
for af in overrides.get('audits', []):
    ap = os.path.join(OUT, af)
    if not os.path.exists(ap): print(f'audit {af} missing'); continue
    for x in json.load(open(ap))['items']:
        t = x['text']
        if t in overrides.get('auditReject', {}): continue
        if x['field'] == 'record':
            if x['verdict'] == 'OVERREACH' and x.get('rewrite') and x['rewrite'] != t: AUDIT_RECORD_SUMMARY[x['slug'].split(':', 1)[1]] = x['rewrite']
            continue
        if x['verdict'] == 'UNSUPPORTED': DROP.add(t)
        elif x['verdict'] == 'OVERREACH' and x.get('rewrite') and t not in REWRITE: REWRITE[t] = {'text': x['rewrite'], 'reason': f"{af}: {x['why']}"}
ESTATUS = {k: v for k, v in overrides.get('evidenceStatus', {}).items() if not k.startswith('_')}
def apply_overrides(obj):
    if isinstance(obj, dict):
        if isinstance(obj.get('text'), str) and obj['text'] in ESTATUS and 'status' in obj: obj['status'] = ESTATUS[obj['text']]
        for k in ('text', 'definition', 'claim', 'correction', 'expr'):
            if isinstance(obj.get(k), str) and obj[k] in REWRITE: obj[k] = REWRITE[obj[k]]['text']
        for v in obj.values(): apply_overrides(v)
    elif isinstance(obj, list):
        obj[:] = [v for v in obj if not (isinstance(v, dict) and (v.get('text') in DROP or v.get('definition') in DROP or v.get('expr') in DROP))]
        for v in obj: apply_overrides(v)

for f in files:
    ag = os.path.basename(f)[:-5]
    if ag not in ENV: continue  # R9 has no concepts
    data = json.load(open(f))
    apply_overrides(data)
    vf = os.path.join(OUT, f'_verify-{ag}.json')
    if not os.path.exists(vf): print(f'{ag}: not verified, skipped'); continue
    ver = json.load(open(vf))['quotes']
    for s in data.get('sources', []): new_sources.setdefault(s['id'], s)
    for c in data.get('concepts', []):
        slug = c['slug']
        tag = f'{ag}:{slug}'
        if slug in EXIST_CONCEPTS: dropped.append([tag, 'slug exists already']); continue
        if c.get('discipline') not in DISCIPLINES or not c.get('taxonomy') or c['taxonomy'][0] != c.get('discipline'):
            dropped.append([tag, f"discipline/taxonomy mismatch {c.get('discipline')} {c.get('taxonomy')}"]); continue
        srcs = []
        def keep(items, label):
            out = []
            for i, it in enumerate(items or []):
                s = ok_cites(it, ver)
                if s is None: dropped.append([f'{tag}#{label}{i}', why(it, ver), it.get('text') or it.get('claim') or it.get('expr')]); continue
                srcs.extend(s); out.append((it, s))
            return out
        found = keep(c.get('foundational'), 'f')
        inter = keep(c.get('intermediate'), 'i')
        summ = c.get('summary') or {}
        summary = None
        if ok_cites(summ, ver) is not None and len(summ.get('text', '')) <= 160:
            summary = summ['text']; srcs.extend(ok_cites(summ, ver))
        elif found and len(found[0][0]['text']) <= 160:
            summary = found[0][0]['text']
        if summary is None or len(found) < 3:
            dropped.append([tag, f'concept dropped: summary {"ok" if summary else "unverified"}, {len(found)} foundational sentences kept']); continue
        evidence = []
        for it, s in keep(c.get('evidence'), 'e'):
            st = it.get('status') if it.get('status') in STATUSES else None
            if not st: dropped.append([f'{tag}#evidence', 'bad status', it.get('text')]); continue
            e = {'status': st, 'text': it['text'], 'sources': sorted(set(s))}
            if it.get('caveat'): e['caveat'] = it['caveat']
            evidence.append(e)
        eqs = []
        for it, s in keep(c.get('equations'), 'q'):
            e = {'expr': it['expr'], 'variables': [{k: v for k, v in var.items() if v not in ('', None)} for var in it.get('variables', [])]}
            if it.get('name'): e['name'] = it['name']
            if it.get('validity'): e['validity'] = it['validity']
            eqs.append(e)
        mis = [{'claim': it['claim'], 'correction': it['correction']} for it, s in keep(c.get('misconceptions'), 'm')]
        hist = [{'text': it['text'], 'source': s[0]} for it, s in keep(c.get('history'), 'h')]
        oq = [it['text'] for it, s in keep(c.get('openQuestions'), 'o')]
        known = EXIST_CONCEPTS | all_new_slugs
        concept = {
            'slug': slug, 'title': c['title'], 'aliases': c.get('aliases', []), 'discipline': c['discipline'], 'taxonomy': c['taxonomy'],
            'summary': summary,
            'levels': {'foundational': {'body': paragraphs([it['text'] for it, _ in found])}},
            'prerequisites': [p for p in c.get('prerequisites', []) if p in known and p != slug],
            'related': [r for r in c.get('related', []) if r in known and r != slug],
            'simulations': [], 'views': [{'label': ENV_VIEW[ENV[ag]][0], 'route': ENV_VIEW[ENV[ag]][1]}],
            'terms': [], 'sources': [], 'keywords': c.get('keywords', []),
        }
        # advanced level: no new prose. The later half of a long intermediate list (≥ 4 sentences) plus every evidence finding with
        # its stated limits: the research-level account. Same verified sentences; the ledger shows them again with status badges.
        inter_s = [it['text'] for it, _ in inter]
        adv = []
        if len(inter_s) >= 4: h = (len(inter_s) + 1) // 2; adv += inter_s[h:]; inter_s = inter_s[:h]
        adv += [e['text'] + (f" Limits: {e['caveat']}" if e.get('caveat') else '') for e in evidence]
        if inter_s: concept['levels']['intermediate'] = {'body': paragraphs(inter_s)}
        if not adv and mis: adv = [m['correction'] for m in mis]  # fall back to verified misconception corrections
        if adv: concept['levels']['advanced'] = {'body': adv}
        else: dropped.append([tag, 'no advanced level (no evidence, intermediate or misconceptions)'])
        if eqs: concept['equations'] = eqs
        if mis: concept['misconceptions'] = mis
        if hist: concept['history'] = hist
        if oq: concept['openQuestions'] = oq
        if c.get('status') in STATUSES and c['status'] != 'established': concept['status'] = c['status']
        if evidence: concept['evidence'] = evidence
        concept['sources'] = list(dict.fromkeys(srcs))
        concept['_terms'] = c.get('terms', [])
        concept['_env'] = ENV[ag]
        kept_concepts[slug] = concept
        used_sources.update(concept['sources'])
    for t in data.get('terms', []):
        tag = f"{ag}:term:{t['slug']}"
        if t['slug'] in EXIST_TERMS or any(k['slug'] == t['slug'] for k in kept_terms): dropped.append([tag, 'term slug exists already']); continue
        s = ok_cites(t, ver)
        if s is None: dropped.append([tag, why(t, ver), t.get('definition')]); continue
        if t.get('discipline') not in DISCIPLINES: dropped.append([tag, 'bad discipline']); continue
        term = {'slug': t['slug'], 'term': t['term'], 'definition': t['definition'], 'discipline': t['discipline'], 'sources': sorted(set(s))}
        if t.get('concept'): term['concept'] = t['concept']
        kept_terms.append(term); used_sources.update(s)

# R9: simulation-model sources enter the index when at least one of their quotes verified (sim specs cite them by id)
r9 = os.path.join(OUT, 'R9.json')
if os.path.exists(r9) and os.path.exists(os.path.join(OUT, '_verify-R9.json')):
    v9 = json.load(open(os.path.join(OUT, '_verify-R9.json')))['quotes']
    d9 = json.load(open(r9))
    for s9 in d9.get('sources', []): new_sources.setdefault(s9['id'], s9)
    for k, v in v9.items():
        if v == 'ok': used_sources.add(k.split('||')[0])

# term ↔ concept links (only to kept concepts)
for t in kept_terms:
    if t.get('concept') and t['concept'] not in kept_concepts and t['concept'] not in EXIST_CONCEPTS: del t['concept']
term_slugs = {t['slug'] for t in kept_terms}
for c in kept_concepts.values():
    c['terms'] = [s for s in c.pop('_terms') if s in term_slugs]
    c['prerequisites'] = [p for p in c['prerequisites'] if p in kept_concepts or p in EXIST_CONCEPTS]
    c['related'] = [r for r in c['related'] if r in kept_concepts or r in EXIST_CONCEPTS]

for k, v in overrides.get('concepts', {}).items():
    if k in kept_concepts: kept_concepts[k].update(v)

# one id per URL: an existing Source-index id wins, otherwise the alphabetically first new id
EXIST_BY_URL = {x['url']: x['id'] for x in existing['sources']}
by_url = {}
for sid in sorted(new_sources):
    u = new_sources[sid]['url']
    by_url.setdefault(u, EXIST_BY_URL.get(u, sid))
CANON = {sid: by_url[new_sources[sid]['url']] for sid in new_sources}
canon = lambda sid: CANON.get(sid, sid)
for c in kept_concepts.values():
    c['sources'] = list(dict.fromkeys(canon(x) for x in c['sources']))
    for e in c.get('evidence', []): e['sources'] = sorted({canon(x) for x in e['sources']})
    for h in c.get('history', []): h['source'] = canon(h['source'])
for t in kept_terms: t['sources'] = sorted({canon(x) for x in t['sources']})
used_sources = {canon(x) for x in used_sources}
json.dump(CANON, open(os.path.join(OUT, '_canon.json'), 'w'), indent=1)

def ts(v): return json.dumps(v, ensure_ascii=False, indent=2)
HEAD = '/* Generated by research/phase31/tools/gen31.py from verified research files (Phase 31). Do not edit by hand: edit research/phase31/overrides.json or the research file and regenerate. */\n'
# timeline records (R8): every cite verified, minus orchestrator drops; field fixes from overrides['records'][id]
recs = []
r8 = os.path.join(OUT, 'R8.json')
if os.path.exists(r8) and os.path.exists(os.path.join(OUT, '_verify-R8.json')):
    v8 = json.load(open(os.path.join(OUT, '_verify-R8.json')))['quotes']
    RFIX = {k: v for k, v in overrides.get('records', {}).items() if not k.startswith('_')}
    for r in json.load(open(r8)).get('records', []):
        fix = RFIX.get(r['id'], {})
        if fix.get('drop'): dropped.append([f"record:{r['id']}", fix['drop']]); continue
        s8 = ok_cites(r, v8)
        if s8 is None: dropped.append([f"record:{r['id']}", why(r, v8)]); continue
        if r['id'] in AUDIT_RECORD_SUMMARY: r = {**r, 'summary': AUDIT_RECORD_SUMMARY[r['id']]}
        r = {**r, **{k: v for k, v in fix.items() if k != 'reason'}}
        recs.append({'id': r['id'], 'label': r['label'], 'start': r['start'], 'end': r['end'], 'dateNote': r['dateNote'], 'region': r['region'],
                     'place': r.get('place') or None, 'recordType': r['recordType'], 'theme': r['theme'], 'summary': r['summary'], 'sources': sorted({canon(x) for x in s8})})
        used_sources.update(canon(x) for x in s8)
# documented links between two kept records (R8 "links"): every cite verified, both ends kept, kind one of the four,
# the earlier record first, one link per pair. Hand decisions come from overrides['links'][id]: {drop: reason} removes
# a link; other fields (label, summary, kind) are merged like record fixes. A link that fails a shape check is dropped
# with its reason, never repaired here: the direction of a link carries meaning, so the research file must be fixed.
# Anything else between two records is only a resemblance.
links = []
LINK_KINDS = ('transmission', 'reference', 'continuity', 'connection')
if os.path.exists(r8) and os.path.exists(os.path.join(OUT, '_verify-R8.json')):
    LFIX = {k: v for k, v in overrides.get('links', {}).items() if not k.startswith('_')}
    rec_by_id = {r['id']: r for r in recs}
    raw_links = json.load(open(r8)).get('links', [])
    for k in LFIX:
        if k not in {l.get('id') for l in raw_links}: print(f'WARNING: overrides.links names no link in R8.json: {k}', file=sys.stderr)
    seen_ids, seen_pairs = set(), set()
    for l in raw_links:
        fix = LFIX.get(l['id'], {})
        def lose(reason): dropped.append([f"link:{l['id']}", reason])
        if fix.get('drop'): lose(fix['drop']); continue
        if l['id'] in seen_ids: lose('repeated link id'); continue
        seen_ids.add(l['id'])
        l8 = ok_cites(l, v8)
        if l8 is None: lose(why(l, v8)); continue
        l = {**l, **{k: v for k, v in fix.items() if k in ('label', 'summary', 'kind')}}
        gone = [x for x in (l['from'], l['to']) if x not in rec_by_id]
        if gone: lose('record not kept: ' + ', '.join(gone)); continue
        if l['kind'] not in LINK_KINDS: lose(f"bad kind {l['kind']}"); continue
        if l['from'] == l['to']: lose('a record cannot be linked to itself'); continue
        f0, t0 = rec_by_id[l['from']]['start'], rec_by_id[l['to']]['start']
        if f0 > t0 or (f0 == t0 and not l['from'] < l['to']): lose('wrong order: the earlier record must be "from" (same start year: smaller id first)'); continue
        pair = frozenset((l['from'], l['to']))
        if pair in seen_pairs: lose('a link between these two records already exists'); continue
        if not str(l.get('label', '')).strip() or not str(l.get('summary', '')).strip(): lose('empty label or summary'); continue
        seen_pairs.add(pair)
        links.append({'id': l['id'], 'from': l['from'], 'to': l['to'], 'kind': l['kind'], 'label': l['label'], 'summary': l['summary'], 'sources': sorted({canon(x) for x in l8})})
        used_sources.update(canon(x) for x in l8)
with open(os.path.join(repo, 'src/modes/environments/traditions/timelineLinks.ts'), 'w') as fh:
    fh.write(HEAD + "export interface TimelineLink { id: string; from: string; to: string; kind: 'transmission' | 'reference' | 'continuity' | 'connection'; label: string; summary: string; sources: string[] }\n\nexport const TIMELINE_LINKS: TimelineLink[] = " + ts(links) + ';\n')
with open(os.path.join(repo, 'src/modes/environments/traditions/timelineData.ts'), 'w') as fh:
    fh.write(HEAD + "export interface TimelineRecord { id: string; label: string; start: number; end: number; dateNote: string; region: string; place: string | null; recordType: 'archaeological' | 'textual' | 'institutional' | 'scholarly-interpretation'; theme: string; summary: string; sources: string[] }\n\nexport const TIMELINE: TimelineRecord[] = " + ts(recs) + ';\n')
for sid, fix in overrides.get('sources', {}).items():
    if not sid.startswith('_') and sid in new_sources: new_sources[sid] = {**new_sources[sid], **fix}
# sources
srcs_out = []
for sid in sorted(used_sources):
    if sid in EXIST_SRC: continue
    s = new_sources.get(sid)
    if not s: continue
    usedFor = list(s.get('usedFor') or [])
    if s.get('caveats'): usedFor.append('Caveat: ' + s['caveats'])
    rec = {'id': sid, 'kind': s.get('kind') if s.get('kind') in KINDS else 'report', 'verifiedOn': VERIFIED_ON,
           'title': s['title'], 'authors': s.get('authors') or s.get('institution', ''), 'year': s.get('year') or 'n.d.',
           'institution': s.get('institution', ''), 'url': s['url'], 'authorBio': None,
           'citation': s.get('citation') or f"{s.get('authors','')} ({s.get('year','n.d.')}). {s['title']}. {s['url']}", 'usedFor': usedFor}
    if s.get('doi'): rec['doi'] = s['doi']
    if s.get('license'): rec['license'] = s['license']
    srcs_out.append(rec)
with open(os.path.join(repo, 'src/shared/knowledge/sources/p31.ts'), 'w') as fh:
    fh.write(HEAD + "import type { Source } from '@/shared/sources/sources';\n\n/** Every URL was fetched by a research agent and fetched again, independently, by the orchestrator (verify31.py, fresh cache); every quote that supports kept text was found on its page. authorBio is null: affiliations were not checked. */\nexport const SOURCES: (Source & { verifiedOn: string })[] = " + ts(srcs_out) + ';\n')
for env in ['time', 'dimensions', 'perception', 'traditions']:
    cs = [ {k: v for k, v in c.items() if k != '_env'} for c in kept_concepts.values() if c['_env'] == env]
    with open(os.path.join(repo, f'src/shared/knowledge/concepts/p31-{env}.ts'), 'w') as fh:
        fh.write(HEAD + "import type { Concept } from '../schema';\n\nexport const CONCEPTS: Concept[] = " + ts(cs) + ';\n')
with open(os.path.join(repo, 'src/shared/knowledge/glossary/p31.ts'), 'w') as fh:
    fh.write(HEAD + "import type { GlossaryTerm } from '../schema';\n\nexport const TERMS: GlossaryTerm[] = " + ts(kept_terms) + ';\n')
json.dump(dropped, open(os.path.join(OUT, '_dropped.json'), 'w'), indent=1, ensure_ascii=False)
print(f'concepts {len(kept_concepts)}, terms {len(kept_terms)}, new sources {len(srcs_out)}, dropped items {len(dropped)}')
print(f'records {len(recs)}, links {len(links)}')
for env in ['time', 'dimensions', 'perception', 'traditions']: print(' ', env, [c['slug'] for c in kept_concepts.values() if c['_env'] == env])
