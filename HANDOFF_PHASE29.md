# Handoff — Phase 29: the life zoom, from 8 whole animals to their organs and cells

## ▶ RESUME HERE
Paste into a fresh session (references only files on disk):

> Continue Phase 29 of Cosmatomic (life zoom). Read `HANDOFF_PHASE29.md` in
> `/Users/astro-man/Desktop/voyager ventures/Cosmatomic`, run its **Verification block** first, and trust only
> claims tagged VERIFIED or ones you re-check. Then continue from the first stage not marked Done. Update this file's
> stage table and tags before starting each new stage. Do not push or deploy unless I ask.

**Parallel session warning:** the "expansion" session works in `../Cosmatomic-expansion` (branch
`expansion/knowledge-index-librarian`) and appends to `src/shared/sources/sources.ts`,
`src/shared/scientific-relationships/registry.ts`, `src/shared/encyclopedia/encyclopedia.ts`,
`src/ui/Encyclopedia.tsx`. Never edit that worktree; keep additions here in append-only blocks marked "Phase 29".

## Request and decisions (user, 2026-12-13)
"apply the same scaling that we use for the cosmic scale to biology and every individual organ of a body to a
cellular level for many different animals, and for atomic structures going out into a real world object for the
most common used object for each element in the periodic table and each major molecule combination"

Scoping answers (AskUserQuestion, 2026-12-13):
- Animals: **8** — human, mouse, zebrafish, chicken, *Xenopus* frog, *Drosophila*, *C. elegans*, octopus.
- Order: **biology first (this phase, 29)**; atomic is Phase 30.
- Phase 30 scope (recorded here until its own handoff exists): elements 1–98 → a sourced common real-world object;
  ≥ 99 → **honest stand-in** (largest sample ever made, sourced); **~30 core molecules** → everyday object
  (water → glass of water, NaCl → table salt, sucrose → sugar cube, …).
- Universe-map polish backlog (HANDOFF_PHASE28 "Post-deploy review findings") is deferred, not dropped.

## Design (built — see stage table)
- Extend `#/biologic/zoom` (Phase 12, `src/modes/biologic/zoom/ZoomView.tsx`, 8-stop human path) into a
  multi-path zoom: `?animal=<id>&organ=<id>&z=<log10 view width m>`. Default stays the human kidney path, so
  Playwright test 106 (`tests/e2e/phase12.spec.ts`) keeps passing.
- Per animal: body → organs (side by side at true relative size; positions schematic) → chosen organ → its tissue
  / cell type → the existing shared chain (nucleus, mitochondrion, ribosome, DNA, water).
- Data: `research/phase29/*.json` → curation script → `datasets/biology/life-zoom.json` (facts) +
  `datasets/encyclopedia/life.json` (verbatim entries) + manifest; sources appended to `sources.ts` in a
  "Phase 29" block. Every drawn size = a quoted fact; shapes/positions are schematic and labelled so.
- Human organs: reuse `datasets/biology/body.json` (11 organs, BodyParts3D) and SEER quotes; add missing ones.

## Stage status

| Stage | Status | Evidence |
|---|---|---|
| 1. Research (3 agents + 2 gap-fills) | **Done** — VERIFIED totals: 6 files, 163 sources, 293 facts, 15 entries; no duplicate source/fact ids, none collide with the app, every cited id resolves. Per animal: human 74, zebrafish 43, drosophila 35, xenopus 32, mouse 29, celegans 28, chicken 27, octopus 25 | Rules `research/phase29/RULES.md`. Outputs `research/phase29/{human,vertebrates,invertebrates}.json` — A: human — **done**: 46 sources, 6 SEER entries, 74 facts (VERIFIED counts, no source-id collisions, all cited ids resolve; agent REPORTS 74/74 quotes + 16/16 excerpt pieces verified by script). Gaps REPORTED: brain/heart/lungs/spleen mass only; stomach/gallbladder volume only; no size for bladder, adrenal, uterus, femur, muscle fibre, neuron soma, keratinocyte, villus, liver lobule. Disagreements kept as separate facts (small intestine 600 vs 291 cm; hepatocyte 15 µm vs 50–100 µm). B: vertebrates — **done**: 52 sources, 4 entries, 105 facts (VERIFIED counts; no id collisions with existing or human.json; all cited ids resolve; agent REPORTS 105/105 quotes verified, 2 against session cache). Organ coverage REPORTED: mouse 11, chicken 12, zebrafish 5, **Xenopus 2 (thin — candidate for a gap-fill agent)**. Caveats to carry into curation: mouse 'hepatocyte' 9.8 µm is the *nucleus*; mouse lung 39.6 µm is mean linear intercept, not alveolar diameter; chicken = 35–42-day Ross 308 broilers (trunk+neck length 29.5 cm, no head-to-tail); zebrafish/Xenopus RBC sources don't state 'nucleated' (need a source); some range-only facts have value null; C: invertebrates — **done**: 34 sources, 5 entries, 60 facts (VERIFIED counts; no id collisions with existing/human/vertebrates; all cited ids resolve; agent REPORTS 60/60 quotes verified). Coverage REPORTED: worm good (body 1 mm, pharynx 100×20 µm, 959 nuclei, 302 neurons, muscle cell 100 µm); fly mostly counts (body 2.5 mm, midgut 6 mm, Malpighian tubule 35 µm wide; no wing length); octopus thin (mantle 250 mm, eye 20 mm, neuron counts; no arm/heart/gill/sucker size). WormAtlas and GSA-Genetics = numbers only. E: invertebrate gap-fill — **done**: 16 sources, 28 facts (`invertebrates-gapfill.json`; agent REPORTS 28/28 verified). Adds octopus sucker 1.3 cm (mean), L2 arm 405 mm, chromatophore 10/300 µm, haemocytes 11.6/8.1 µm, sperm 215 µm; fly ommatidium lens 16–17 µm, rhabdomere 1.7 µm, heart diameter 81/49 µm, plasmatocyte 10 vs 20–35 µm (disagree), flight-muscle fibre ~1 mm long; worm diameter 40 µm (young adult) / 80 µm (review). Still missing REPORTED: octopus hearts/gills/digestive gland/ink sac/beak; fly wing & thorax length, ovary/testis, salivary cell; worm nerve ring, neuron soma, intestinal cell, gonad arm. D: vertebrate gap-fill — **done**: 15 sources, 26 facts, 0 entries (`vertebrates-gapfill.json`; agent REPORTS 26/26 quotes verified). Adds Xenopus SVL definition (lab ♀ 12.1 cm, ♂ 7.7 cm), eye 2.93–3.86 mm, skin 622/523 µm, testis 5–10 mm (secondary, dimension unstated); zebrafish kidney 5–7 mm, gill filament 1545 µm, intestine 2.36–2.55 cm, lens 710 µm; **nucleated-RBC quotes for both** (+ fish/amphibian general). Still missing REPORTED: Xenopus brain/liver/kidney/gut/heart/ovary; zebrafish ovary, absolute swim bladder & testis (testis GSI 13.6 % flagged as odd) |
| 2. Curation + dataset | **Done** — VERIFIED (script output; tsc clean; vitest 96/1,234; data:validate OK incl. `life-zoom` 293, `encyclopedia-life` 15) | `scripts/ingestion/curated-life.ts` → `datasets/biology/life-zoom.json` (8 animals, 178 structures, 130 drawable, 293 facts) + `datasets/encyclopedia/life.json` (15 entries, entity `structure:life-<animal>`, category `life` — category not yet wired). 163 new sources appended to `sources.ts` block "Phase 29" (from `research/phase29/sources-new.txt`). Rules in the script: draw fact = PREFER override, else length > diameter > width > thickness; ranges drawn at geometric middle (`rangeMid`); mass/volume/count never converted (listed, not drawn); bars only for length-measured tubes; thickness → slab spanning parent; human brain/heart/lungs/stomach fall back to BodyParts3D extents (`derived`). Bodies: human = BodyParts3D 1.71 m; others per `BODY` table (width schematic except C. elegans 80 µm). Labels fixed for misleading ids (mouse hepatocyte = nucleus, mouse alveolus = mean linear intercept, etc.) | |
| 3. Zoom code (multi-animal) | **Done** — VERIFIED tsc clean; visuals not yet checked (stage 6) | `src/modes/biologic/zoom/lifeZoom.ts` (data access, deterministic `layout()`, `zRange`, `formatFact`), `AnimalZoom.tsx` (view: animal picker, structure tree, SVG, detail panel with every quote), `ZoomView.tsx` (old component renamed `ClassicZoom`; default export dispatches on `?animal=`; classic path unchanged + picker added). URL: `#/biologic/zoom?animal=<id>&sel=<animal:structure>&z=<log10 m>` | |
| 4. Wiring (encyclopedia, registry, routes) | **Done** — VERIFIED by tsc + tests | category `life` + lazy `life.json` (`encyclopedia.ts`), "Show in the life zoom →" route (`Encyclopedia.tsx`), registry block "Phase 29": 8 entities `structure:life-<animal>` + 10 relationships. `tests/science/encyclopedia.test.ts` updated to seven categories | |
| 5. Tests (science + Playwright phase29) | **Done** — VERIFIED | science `tests/science/lifeZoom.test.ts` (16) → vitest 97 files / 1,250 tests; browser `tests/e2e/phase29.spec.ts` tests 151–153 pass (fresh build). Bug caught: numeric `uncertainty` crashed `formatFact` (fixed) |
| 6. Visual review | **Done** — VERIFIED by viewing all 8 `screenshots/phase-29/*.png` + `phase-12/106a` | fixes: default view framed only the body (organs off-screen) → `overview()` frames the whole layout; labels overlapped → greedy de-overlap (max 16); human body lay sideways → standing (`curated-life.ts`). Accepted: human overview dominated by the 6 m small intestine/epididymis (true proportions); labels can overlap shapes; phone drawing is small but no overflow | |
| 7. Docs | **Done** — VERIFIED (files written; cited paper names checked against `sources.ts`) | KNOWN_LIMITATIONS (Phase 29 bullet after Gate 12.7), STATUS_REPORT (`#/biologic/zoom` row), DEVELOPMENT_ROADMAP (row 29 after 12.7, Phase 30 plan), BUILD_LOG (Phase 29 section at end), `research/SOURCE_NOTES_PHASE29.md` | |
| 8. Full regression | **Done** — VERIFIED | `tsc -b` clean; vitest 97 / 1,250; `data:validate` 90 ✔; build OK; Playwright phase10 + phase12 + phase27 + phase28 + phase29 = 23 passed. Unrelated screenshot churn restored with `git checkout`; kept `phase-12/106a,106b` (classic zoom now shows the animal picker) | |
| 10. Real shapes | **Done** | VERIFIED (tsc -b clean; vitest 97 files / 1,252 tests; data:validate OK; build + Playwright phase10/12/27/28/29 = 23 passed; screenshots regenerated and the human heart, hepatocyte, sarcomere, osteocyte, pharynx, ommatidium, Xenopus oocyte, octopus views were looked at): human heart/liver/stomach/lungs/kidney/brain/skeleton drawn as BodyParts3D front-view pictures (`public/models/sprites/`, scaled uniformly to the quoted outline size, at true model position); ~90 cell/tissue/organ drawings (`glyphKit/cellGlyphs/tissueGlyphs/glyphs.tsx`) shown when a structure is ≥40 px, each with a note in the detail panel saying what is quoted vs schematic; aspect overrides and "(cell body)" labels. `#/biologic/zoom?gallery=1[&animal=<id>]` gallery added (116 drawings, test 154; human and mouse sheets viewed, others not). Known visual nits: neuron stump lines clip at the gallery box edge, testis/eye pictograms are crude. NOT done / UNKNOWN: most drawings other than those listed were not individually viewed (only compiled) — expect visual flaws; intestine pictures are context only; the default overview is dominated by the 6 m unrolled intestine so the body looks small; large organ images are skipped when zoomed far in. |
| 9. Commit (push/deploy only when asked) | **Not done — waiting for the user** | nothing committed; files listed by `git status` (new: HANDOFF_PHASE29.md, research/phase29/, research/SOURCE_NOTES_PHASE29.md, datasets life-zoom + encyclopedia life + 2 manifests, curated-life.ts, AnimalZoom.tsx, lifeZoom.ts, lifeZoom.test.ts, phase29.spec.ts, screenshots/phase-29/; modified: sources.ts, registry.ts, encyclopedia.ts, Encyclopedia.tsx, ZoomView.tsx, encyclopedia.test.ts, 4 docs, phase-12/106a+b, HANDOFF_PHASE28.md) | |

## Verification block (run before trusting anything below)
```sh
cd "/Users/astro-man/Desktop/voyager ventures/Cosmatomic" && export PATH=~/.local/bin:$PATH
git log --oneline -1 && git status --short
ls -la research/phase29/
npx tsc -b && npx vitest run --maxWorkers=4 2>&1 | grep -E "Test Files|Tests "   # expect 97 files / 1,250 tests
npm run data:validate | grep -E "life"                                           # life-zoom 293, encyclopedia-life 15
npm run build && npx playwright test --config tests/e2e/playwright.config.ts phase29 phase12   # 151–153 + 101–106 pass
```
Tags: **VERIFIED** = command run and output seen by the session that wrote this; **REPORTED** = an agent said so,
not re-checked; **UNKNOWN** = not checked.
