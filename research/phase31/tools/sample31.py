#!/usr/bin/env python3
"""Print N random (sentence, quotes) pairs from an agent file for the orchestrator to read: python3 -I sample31.py <file> N seed"""
import json, random, sys
d = json.load(open(sys.argv[1])); random.seed(int(sys.argv[3]))
items = []
for c in d.get('concepts', []):
    for k in ['foundational', 'intermediate', 'evidence', 'history', 'misconceptions', 'openQuestions', 'equations']:
        for it in c.get(k, []) or []: items.append((c['slug'], k, it))
for it in d.get('terms', []): items.append(('term', it['slug'], it))
for slug, k, it in random.sample(items, min(int(sys.argv[2]), len(items))):
    print(f"## {slug} [{k}] {it.get('text') or it.get('definition') or it.get('claim','')+' → '+it.get('correction','') or it.get('expr')}")
    for c in it.get('cite', []): print(f"   > {c['src']}: {c['quote']}")
