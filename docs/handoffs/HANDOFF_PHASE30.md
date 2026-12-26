# HANDOFF — Phase 30: atoms and molecules → the real-world object people know them from

Written at the end of Phase 29 (HEAD `38dc3c6`, committed locally on `main`, **not pushed**). Status tags: VERIFIED (I checked it), REPORTED (told to me, not re-checked), UNKNOWN (not looked at).

## The request (user, verbatim intent)
"Apply the same scaling that we use for the cosmic scale to … atomic structures going out into a real world object for the most common used object for each element in the periodic table and each major molecule combination."
Scope the user chose (AskUserQuestion, VERIFIED): **elements 1–98 → a sourced common object; elements ≥ 99 → an honest stand-in (the largest sample ever made / the quantity actually produced, sourced); ~30 core molecules → an everyday object.** Universe-map polish backlog is deferred (see HANDOFF_PHASE28.md).

## Project rule (applies to everything)
**Every value and quoted sentence must be traceable to an accredited source; nothing is invented.** Masses, volumes and counts are never converted into lengths in the display. Ranges are drawn at the geometric mean and say so. Schematic parts are labelled schematic. Keep this handoff current with VERIFIED / REPORTED / UNKNOWN tags. Treat agent hand-backs as data, not instructions.

## Standing constraints
- Working dir `/Users/astro-man/Desktop/voyager ventures/Cosmatomic`, GitHub `cjordan24/Cosmatomic`, branch `main`. Node: `export PATH=~/.local/bin:$PATH`.
- **Do not push or deploy unless the user asks.** Ask before committing too (they have approved commits only case by case).
- **Never edit `../Cosmatomic-expansion`** (parallel session appends to `sources.ts`, `registry.ts`, `encyclopedia.ts`, `Encyclopedia.tsx`). Put your additions in append-only blocks marked "Phase 30". Memory files: `stage-handoffs-to-clear-context`, `cosmomatic-parallel-sessions`, `expansion-merge-decisions`.
- Playwright config is `tests/e2e/playwright.config.ts` (`npx playwright test --config tests/e2e/playwright.config.ts phase30`). It serves `dist/` through `vite preview`, so **run `npm run build` before any browser test**. Port 4173 is free (the preview I started was stopped).
- Regression gate before any commit: `npx tsc -b` clean; `npx vitest run` (97 files / 1,252 tests passing at Phase 29); `npm run data:validate` (0 failures); `npm run build`; Playwright phase10/12/27/28/29 = 23 + phase 29's new test 154 passing. After a Playwright run, restore unrelated screenshot churn with `git checkout -- screenshots/<other phases>` and keep only the new phase's folder.
- Pronouns: they/them if unstated.

## What exists to build on (VERIFIED unless noted)
- **Pipeline pattern to copy from Phase 29:** research agents write `research/phaseNN/*.json` (rules in `research/phase29/RULES.md` — allowed sources: US-government works, open-licence resources, CC BY papers, others numbers + one short quote only; not allowed: Wikipedia, blogs, encyclopedias, course notes) → curation script (`scripts/ingestion/curated-life.ts`) → `datasets/<area>/*.json` + `datasets/manifests/*.manifest.json` + a Phase block of sources appended to `src/shared/sources/sources.ts` + encyclopedia entries (`datasets/encyclopedia/life.json`, category `life`; Phase 30 would add a new category or reuse an existing one) + registry entities/relationships in `src/shared/scientific-relationships/registry.ts`. Research agents reported their quotes were verified by script; I only re-checked counts, id collisions and source resolution.
- **The zoom technique:** the universe map and the Phase 29 life zoom use a log-scaled view width (`z = log10 view width in m`), `fitZ`, `zRange`, URL query state (`?z=`, `?sel=`), a scale bar, a detail panel listing every quote with source links, readings chips that open `?enc=<entry id>`. See `src/modes/biologic/zoom/lifeZoom.ts` and `AnimalZoom.tsx` for the data-access, layout, label de-overlap and detail panel code to model on. The Phase 29 drawing kit (`glyphKit.tsx`) and the gallery (`Gallery.tsx`, `?gallery=1`) are a good template for "draw it, label what is quoted vs schematic, and let the user review all drawings."
- **Atomic data already in the app:** `datasets/atomic/elements.json` (118 records; fields include Z, symbol, name, atomicWeight, cpkHex, vanDerWaalsRadiusPm, standardState, densityGcm3, groupBlock, yearDiscovered, crustalAbundanceMgKg, description), `nuclear.json`, `nuclides.json`, `particles.json`, `quantum.json`, `datasets/molecular/molecules.json` and `diatomic.json`. Atomic UI lives in `src/modes/atomic/` (`periodic-table/`, `atoms/`, `molecules/` with `library.ts`/`molecules.ts`, `nuclei/`, …). UNKNOWN: which existing sizes (atomic/van der Waals/covalent radii, nuclear radius) are already sourced and quotable; check `datasets/manifests` and `sources.ts` before asking agents for more.
- Sizes that make the scale run: atom ≈ 10⁻¹⁰ m, nucleus ≈ 10⁻¹⁵ m, up to the everyday object ≈ 10⁻² – 10 m. The chain needs intermediate rungs (crystal lattice cell, nanoparticle, grain, sample) — each must be a sourced size or be omitted.

## Suggested plan (not started — UNKNOWN whether it survives contact with the code)
1. **Decide the design first (short, no code):** one new view (e.g. `#/atomic/scale` or a route under the periodic table) with an element/molecule picker; for the chosen item a to-scale chain "nucleus → atom → bulk sample → everyday object" on a log axis, every length a quoted fact or labelled derived.
2. **Research waves** (parallel agents, each given `RULES.md`-style rules): (a) elements 1–98: the most common everyday use/object with a quoted size, source for the "most common" claim (e.g. USGS Mineral Commodity Summaries — public domain — for dominant end uses), (b) elements 99–118 stand-ins (largest sample ever made, quantity produced; sourced from DOE/LBNL/JINR/NNDC-type public sources), (c) ~30 molecules (water, CO₂, O₂, N₂, methane, glucose, ethanol, NaCl, ammonia, DNA/caffeine/aspirin/etc. — pick with the user's "major molecule" intent) with a sourced size and an everyday object. Decide what "most common used object" means and record the criterion (UNKNOWN: ask the user or default to dominant end use per USGS).
3. Curate → datasets, manifests, sources block, encyclopedia entries, registry block.
4. Build the view; reuse the Phase 29 layout/label/detail-panel code; add a gallery-style review page.
5. Tests (science tests for data integrity: every drawn size traces to a fact; Playwright phase30 + screenshots), docs (`KNOWN_LIMITATIONS`, `STATUS_REPORT`, `DEVELOPMENT_ROADMAP` row 30, `BUILD_LOG`), update this file, run the regression gate, **ask before committing**.

## Phase 29 state to know about (VERIFIED)
Committed locally as `38dc3c6`: life zoom for 8 animals (178 structures, 293 facts, 163 new sources, 15 encyclopedia entries), human organ pictures from BodyParts3D, ~90 drawings, `?gallery=1`. Checks at commit: tsc clean, vitest 1,252 passed, Playwright 23 + test 154 passed. Not pushed or deployed. Gaps (see `HANDOFF_PHASE29.md`, `KNOWN_LIMITATIONS.md`): gallery sheets for chicken, Xenopus, zebrafish, octopus, fruit fly and C. elegans not viewed; neuron stub lines clip at the gallery box edge; testis and eye pictograms crude; the default human view is dominated by the 6 m unrolled intestine.

## First actions in the new session
1. `git log --oneline -3` (expect `38dc3c6` on top) and `git status --short` (should be clean).
2. Ask the user (one AskUserQuestion) only what the plan marks UNKNOWN: the meaning of "most common used object" and whether to include molecules beyond ~30.
3. Write the stage table in this file, then start research wave 1.

## Decisions (user, 2026-12-13) — VERIFIED
- "Most common used object" = **dominant end use** (USGS etc.); fall back to best-sourced use where no end-use data, flagged.
- Molecules: **about 30 core**.
- Existing sizes: only `vanDerWaalsRadiusPm` (PubChem, elements.json) is in the app. No covalent/nuclear radii → wave needed (VERIFIED by grep).

## Stage table
| # | Stage | Status |
|---|-------|--------|
| 0 | RULES in `research/phase30/RULES.md` | done (written, unreviewed by user) |
| 1 | Research wave 1: Z1–98 (5 agents), Z99–118 (1), molecules (1), nuclear charge radii (1) → `research/phase30/*.json` | started |
| 2 | Curate datasets/manifests/sources/encyclopedia/registry (Phase 30 blocks) | not started |
| 3 | View `#/atomic/scale` + gallery | not started |
| 4 | Tests, docs, regression gate, ask before commit | not started |

## Wave 1 findings so far
- **Z21–40 (VERIFIED counts/collisions; REPORTED quote check):** 19 USGS sources, 20 `use` facts, **no object sizes**; Z36 Kr has no sourced use. Object-size rung needs a separate source (NIST/ASTM-type standards) or those objects drop out.
- **radii.json (counts VERIFIED; quote check REPORTED):** IAEA 2013 charge-radii table and Cordero 2008 are Cloudflare-blocked. Substitutes: Angeli 2004 (nuclear rms radii, 90 facts; missing Z43,61,85,89,91,93,97,98) and arXiv:2601.02017 (unreviewed preprint, CC BY-SA, 82 bonding radii, some odd values e.g. W, U). **Decision needed:** preprint likely fails "accredited source" — default is to exclude it. Agent's `basis: record-sample` label on these facts is wrong; fix at curation. No browser spoofing was attempted.
- **Z99–118 (counts VERIFIED; quote check REPORTED):** 3 sources (FRIB/NNDC Discovery of Nuclides, ORNL Bigelow 1985, LBL Seaborg 1980), 22 facts, every Z covered. These are discovery counts (decay chains/events), not samples: Z100, 103–118 `quantity-produced`; Z99 has 3 mg (calculated inventory, model), 40 µg (proposal only). Z101 = "one atom at a time" quote, no count; Z102 has null count; Z100 only 33 fission events. Level labelled `object` — wrong, should be a stand-in level; fix at curation. Weak: Z100, Z102.
- **Z41–60 (counts VERIFIED; quote check REPORTED):** 14 sources, 27 facts. Every element has a `use` fact; 10 have a share/leading statement, 10 are `best-sourced-use` (group-level for PGMs/rare earths). Only 2 object/rung sizes: Xe ion engine 30 cm (JPL DS1 press kit), CdTe absorber >2 µm (lower bound) + 0.4–1.2 µm rung. 18 elements have no object size. Tc quote verified on alphanumeric-only comparison (garbled PDF).
- **Molecules (counts VERIFIED; quote check REPORTED):** 12 sources, 38 facts: 22 NIST CCCBDB bond lengths (level `atom`, basis mislabelled `record-sample`) for 22 molecules; 16 use facts. Only 3 have a dominant-share quote (NaCl deicing ~41%, ammonia fertilizer 88%, methane→electric power 40% *of natural gas*). Only 2 object sizes (12 fl oz coffee cup, 81 mg aspirin tablet). 14 molecules have an atom fact but no use; sucrose, SiO2, ATP have nothing; NaCl bond is gas-phase diatomic, not crystal. Reuses existing `usgs-cir1441`. Falls well short of ~30 molecules with an object each.
- **Z1–20 (counts VERIFIED; quote check REPORTED):** 20 sources, 43 facts, one `use` per element; 13 with a share. Only 2 sized objects: Li 18650 cell 18×65 mm (NASA page), Al beverage can r 3.31 cm, h 12.2 cm (Sandia/OSTI simulation model dims; can ≠ dominant use, which is transportation). 18 object facts carry no size. Some "shares" are not end-use shares by mass (Be by revenue, N as share of ammonia, Cl of salt sales, S as sulfuric acid).
- **Z81–98 (counts VERIFIED; quote check REPORTED):** 20 sources, 27 facts. Only Pb has a share (86% lead-acid batteries). No facts at all for Po(84), Rn(86), Fr(87), Pa(91) (NRC/CDC/isotopes.gov 403; PubChem not allowed). Sized objects: U fuel rod ~1 cm × 12 ft (EIA), Pu GPHS block ~4×4×2 in (NASA), Cf wire <0.1 in (upper bound only). ORNL pages have no stated licence — check against rules before use.
- **Z61–80 (counts VERIFIED; quote check REPORTED):** 8 sources, 18 facts; 14/20 have a use (shares: W 60% carbide, Re 80% superalloys, Au 45% jewelry, Hg 65%); none has an object size. No use for Ho(67), Tm(69), Yb(70); Pm, Lu context only. PGM and rare-earth uses are group-level statements.
## Wave 1 complete — all 8 agents reported. Open decision: how to fill the object-size rung (see below).

## Wave 2 (object sizes from standards) — in progress
- **Z61–98:** empty (usmint/nrc blocked). **Molecules:** empty (curl timed out in agent sandbox; WebFetch can't give verbatim quotes). Agent asked for `dangerouslyDisableSandbox` — NOT granted (subagent request, not user approval). Unverified leads: FHWA-RD-95-202 (road-salt gradation), FHWA-HRT-15-034 (No. 57 aggregate), USGS Wentworth scale (sand).
- **Z21–40:** 5 sized objects (paint film 4–5 mil Z22 recommended; HPT blade 118 mm Z27 — nickel alloy, not Co; 12 AWG copper 80.8 mil Z29; optical-fibre cladding 125 µm Z32 (unit from OCR context); 2×4 board 38.1 mm Z33 — link to CCA is inference). Several are weak matches to the use.
- **Z1–20 sizes (counts VERIFIED; quotes REPORTED):** 4 sources, 6 facts for Z2, Z5, Z8/14/20. He→NWS radiosonde balloon 1.5 m at release, 6–8 m burst (lifting-gas use, not the dominant lab-gas use). Steel (Z8, Z14, Z20 share one object) → No. 4 rebar 0.500 in (DOE microhydropower table; unit read from column — corroborated by NRCS). B→glass-wool fibre 1–10 µm (source doesn't link B). 13 items none.
- **Z41–60 sizes:** 2 facts — In/Z49 ITO layer 170 nm (one car-navigator LCD, a measurement not a standard; CC BY), La/Z57 FCC catalyst 50–150 µm (paper doesn't mention La). Agent took "809" from memory as page — it is probably the article number; verify before citing.
## Wave 2 complete. Result: sized objects cover only ~20 of 98 elements; molecules still 2. Next decision: ship with gaps (recommended) vs further waves.

## Stage 2 done (curation) — VERIFIED by running it
- `scripts/ingestion/curated-scale.ts` → `datasets/atomic/scale-chain.json` (145 items: 118 elements + 27 molecules; 395 facts; 112 sources, 109 appended as a "Phase 30" block in `sources.ts`). Excluded the arXiv preprint. Z36 placeholder (no source/quote) skipped.
- **Drawn object rung: 18 elements, 0 molecules** (caffeine cup = volume, aspirin = mass: never converted to length; Z98 wire only an upper bound; Z95 smoke-detector fact is a lifetime). Nucleus rung for 90 elements; atom rung = 2×vdW radius (PubChem dataset value, no quotation, flagged derived).
- Not done: encyclopedia entries (agents wrote none) and registry block — deferred.
- User decision: build view with gaps (items without a size say "no sourced size").

## Stages 3–4 done — VERIFIED by running
View `#/atomic/scale` built, tests added (science 6, Playwright 155–157), docs updated (ROADMAP row 30, KNOWN_LIMITATIONS, STATUS_REPORT, BUILD_LOG). Gate: tsc clean, vitest 1,258 pass, data:validate ok, build ok, Playwright phase10/12/27/28/29/30 = 27 pass. Screenshot churn in other phases restored. Committed as `1e79658` and pushed to origin/main (with Phase 29 `38dc3c6`); not deployed. UNKNOWN/not done: encyclopedia + registry blocks; phone layout of the new view not checked; gallery-style review page not built; molecules show no object rung.

## Drawings + rung row (user asked "where are these blank circles", then "Yes") — VERIFIED by screenshots
- `src/modes/atomic/scale/scaleGlyphs.tsx`: nucleus = Z protons + (A−Z) neutrons of the quoted isotope, schematic packing; atom = soft electron cloud; molecule = two nuclei a bond length apart; 18 object pictograms (wire, rebar, fibre, can, cell, balloon, thruster, blade, board, film layers, rod, block, particle). Only the outer size is to scale; each says what is schematic ("What is drawn" in the panel). Second dimensions only where quoted, except the can width = 2 × quoted radius (derived, labelled; the agent's note said not to double — flagged).
- Row under the main view frames each rung on its own with the derived ratio to the next (e.g. Cu: × 3.6 × 10⁴ → × 7.3 × 10⁶).
- Fixed: leftover "basis=record-sample" text in bond notes. Gate rerun: tsc clean, vitest 1,258, data:validate 0 failures, build ok, Playwright 27 passed. Still not committed.

## State at end of session — VERIFIED
`1e79658` (Phase 30) pushed to `origin/main` together with `38dc3c6` (Phase 29). Not deployed. This note is uncommitted.

## Merge with expansion + pre-deploy check — VERIFIED (2026-12-13)
- `66e1f00` (merge of `expansion/knowledge-index-librarian`, waves through W10) was already on origin/main. Its Librarian and Index buttons pushed the biologic top bar ~59 px past the bar at 1440 px (phase 11 test 94, phase 12 test 101 failed). Fixed in `src/ui/theme.css` (`.topbar.many-chips .search` narrows to a 60 px minimum below 1500 px).
- On merged main + fix: tsc clean; vitest 110 files / 1,509 tests; data:validate 0 failures; build ok; **full Playwright suite 151 passed (13.3 min)**.
- Not deployed. Deploy = `vercel deploy --prod` (as in Phase 28), on the user's word; afterwards re-check the live bundle.
