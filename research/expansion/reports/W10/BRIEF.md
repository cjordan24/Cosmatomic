# W10 brief: find readable sources for dropped sentences (2026-12-13)

Read `research/expansion/reports/W7-sources/BRIEF.md` first. All its rules apply: read pages only through `pagetext.py`
(robots.txt first), the off-limits hosts, what counts as a reputable source, the verdict definitions, the rules of judgement
and the output schema. What is different in W10:

**Goal.** Earlier audits dropped these sentences (or marked them DROP) because no readable page backed them. Your job is to look
again, harder, for a readable reputable page that does. If you find one, the sentence comes back (SUPPORTED) or comes back
corrected (FIX). If you don't, it stays dropped (DROP). The point is to recover good content, not to argue it back in: a
sentence passes only on what a page says.

**Tool** (quote the path, it has a space):
```
PAGETEXT_CACHE=/private/tmp/claude-501/s/709040115073/scratchpad/w10-agent-<GROUP> python3 -I "/Users/astro-man/Desktop/voyager ventures/Cosmatomic-expansion/research/expansion/tools/pagetext.py" fetch <url>
PAGETEXT_CACHE=... python3 -I ".../pagetext.py" has <url> "<quote>"
```
Any ERROR or non-200 response means the page is unread: do not cite it. You may use WebSearch to find candidate URLs.

**Input:** `research/expansion/reports/W10/in/<GROUP>.json`. Same shape as W7 inputs, plus per sentence:
- `state`: `"removed in W7"` (no longer in the app) or `"still in the concept"` (W6 marked it DROP but it was never removed).
- `previous_sentence_same_field`: the sentence it used to follow, for context.
- `prior`: the earlier verdict and why.
- Sources on the concept are its **current** sources (url, title, usedFor). `research/expansion/reports/W10/in/_existing-sources.json`
  is every source id in the app; you may cite any of them (put the id in `add_sources`).

**Also off-limits:** `bu-duffy-*` pages and anything on physics.bu.edu (robots `Disallow: /` over https). PDFs are unreadable.

**Equations.** `equations.expr` / `equations.variable` / `equations.validity` sids of one removed equation belong together.
SUPPORTED/FIX an expression only if a page states that equation (same symbols up to naming, same form); variables only if the
page defines the symbol the same way. If the expression stays DROP, its variables and validity are DROP too.

**Output:** `research/expansion/reports/W10/out/<GROUP>.json`, the W7 schema (`group`, `pages`, `new_sources`, `concepts`,
`verdicts`). Every sid in your input exactly once. `remove_sources` is not used in W10 (leave it empty). Write the file after
each concept. Edit nothing under `src/`.

When done, reply with only: counts per verdict, new source ids, pages that failed, and any sentence you were unsure about
(sid + one line).
