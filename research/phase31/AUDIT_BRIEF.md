# Phase 31 support audit (auditors read this)

You audit research files `research/phase31/out/R<n>.json`. Every quote in them has ALREADY been verified to appear on its
web page. Your only job: decide whether each item's text is **fully supported by its own quotes** (taken together), as a
careful scientist or historian would read them. Do not fetch anything. Do not use outside knowledge to fill gaps: if a
name, date, number, causal claim, generalisation ("all", "always", "every", "first", "oldest", "proves") or qualifier is in
the text but not in the quotes, the item is not fully supported.

Items: every entry with `text` (summary, foundational, intermediate, evidence, history, openQuestions), every
misconception (`claim` + `correction`; judge the correction), every term (`definition`), every equation (`expr`).

Output `research/phase31/out/_audit-<your id>.json`:
```json
{ "auditor": "A1", "items": [
  { "file": "R1", "slug": "concept slug or term:slug", "field": "foundational|...|term|equation|misconception",
    "text": "EXACT original text (copy, do not retype)", "verdict": "OVERREACH|UNSUPPORTED",
    "why": "what is missing from the quotes",
    "rewrite": "a version that says only what the quotes support (plain English, own words), or \"\" if none is possible" } ] }
```
List ONLY items that are OVERREACH (partly supported; a rewrite fixes it) or UNSUPPORTED (drop). Supported items are not
listed. Status labels: also flag an evidence item whose `status` is stronger than its quotes allow (e.g. "established"
for a single unreplicated study) with verdict OVERREACH and why "status". Be strict but fair: paraphrase is fine; a
sentence that merely rewords its quote is supported. Final message: counts per file, and the output path.
