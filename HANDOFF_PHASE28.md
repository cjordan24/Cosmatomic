# Handoff — Phase 28: universe map, from the heliosphere to the cosmic web

## ▶ RESUME HERE
Paste into a fresh session (references only files on disk):

> Continue Phase 28 of Cosmatomic (universe map). Read `HANDOFF_PHASE28.md` in
> `/Users/astro-man/Desktop/voyager ventures/Cosmatomic`, run its **Verification block** first, and trust only
> claims tagged VERIFIED or ones you re-check. Then continue from the first stage not marked Done. Update this file's
> stage table and tags before starting each new stage. Do not push or deploy unless I ask.

**Parallel session warning:** a separate "expansion" session works in the worktree `../Cosmatomic-expansion` (branch
`expansion/knowledge-index-librarian`, from `b05166d`) and appends to the same shared files this phase edits:
`src/shared/sources/sources.ts`, `src/shared/scientific-relationships/registry.ts`,
`src/shared/encyclopedia/encyclopedia.ts`, `src/ui/Encyclopedia.tsx`. Never edit that worktree from here; expect a
merge of those four files later (both sides are append-only blocks).

## Verification block (run before trusting anything below)
```sh
cd "/Users/astro-man/Desktop/voyager ventures/Cosmatomic" && export PATH=~/.local/bin:$PATH
git log --oneline -1                     # expect 817c369 Handoff … (or later)
npx tsc -b                               # expect no output
npx vitest run --maxWorkers=4            # expect 96 files, 1234 tests passed
npm run data:validate                    # expect all OK
python3 -c "import json;d=json.load(open('datasets/astronomical/universe-map-facts.json'));print(len(d['facts']))"   # 208
python3 -c "import json;d=json.load(open('datasets/encyclopedia/cosmos.json'));print(len(d['entries']))"            # 22
npm run build && npx playwright test --config tests/e2e/playwright.config.ts phase28    # tests 148–150 pass
```

Tags: **VERIFIED** = command run and output seen in the session that wrote this; **REPORTED** = a research agent said
so, not re-checked by me; **UNKNOWN** = not yet checked.

Request (user, 2026-12-13): "continue work on the larger space map that should zoom out from our solar system to the
larger galaxy, and beyond." The map is `#/cosmic/map` (Gate 10.8, `src/modes/cosmic/universe-map/`).

Repo: `/Users/astro-man/Desktop/voyager ventures/Cosmatomic` (GitHub `cjordan24/Cosmatomic`, branch `main`).
Node: `export PATH=~/.local/bin:$PATH`. Last pushed commit before this phase: `b05166d` (Phase 27 fix). Phase 28 is
committed and pushed as `85829eb` and deployed to production.

## Stage status

| Stage | Status | Evidence |
|---|---|---|
| 1. Research (3 agents) | **Done** — REPORTED (agents verified quotes by script; I spot-read fact lists) | `research/phase28/{milkyway,structure,deep}.json` — 61 sources, 22 verbatim excerpts, 208 facts; each agent verified quotes by script. Rules: `research/phase28/RULES.md` |
| 2. Catalogue ingestion | **Done** — VERIFIED (script output counts) | `scripts/ingestion/universe-map-deep.ts` → `datasets/astronomical/universe-map-deep.json` (154 globular clusters, Baumgardt 2019; 27 named objects via SIMBAD/NED) and `universe-map-survey.json` (43,507 2MRS galaxies; 30,017 DR16Q quasars = every 25th, lazy) |
| 3. Curation | **Done** — VERIFIED | `scripts/ingestion/curated-cosmos.ts` → `datasets/encyclopedia/cosmos.json` (22 entries, category `cosmos`, entity `structure:cosmos-<group>`) and `datasets/astronomical/universe-map-facts.json` (208 facts). 60 new sources appended to `src/shared/sources/sources.ts` (generated list: `research/phase28/sources-new.txt`) |
| 4. Map code | **Done** — VERIFIED `tsc -b` clean; visuals checked in stage 7 | `mapDeep.ts` (new), `UniverseMapView.tsx` (rewritten), `mapData.ts` (Kind extended) |
| 5. Wiring | **Done** — VERIFIED by tsc + science tests | encyclopedia category + lazy load (`src/shared/encyclopedia/encyclopedia.ts`), "Show on the universe map →" route (`src/ui/Encyclopedia.tsx`, `COSMOS_Z`), 5 registry entities + 7 relationships (`registry.ts`, block "Phase 28") |
| 6. Tests | **Done** — VERIFIED | science 1,220/1,220; browser phase28 148–150 pass and phase10 test 93 (old map) passes, all on a fresh `npm run build` (Playwright serves `dist/` via `vite preview` — **always rebuild before browser tests**) |
| 7. Visual review | **Done** — VERIFIED by viewing 148a, 148c, 148f, 148g, 150 | fixes applied: 2MRS dimmed (k 0.4, size 1.3), cosmic-web stop z 24.8, distant objects show "comoving distance ÷ c" not "light-travel time", phone tour card moved under the top bar (`.map-tour` rule at end of `src/ui/theme.css`) |
| 8. Docs | **Done** — VERIFIED (files written) | KNOWN_LIMITATIONS (Phase 28 bullet under Gate 10.8), STATUS_REPORT (map line), DEVELOPMENT_ROADMAP (row 28 under 10.8), BUILD_LOG (Phase 28 section at end), `research/SOURCE_NOTES_PHASE28.md`; new science tests `tests/science/universeMapDeep.test.ts` (14) |
| 9. Full regression | **Done** — VERIFIED | `tsc -b` clean; vitest 96 files / 1,234 tests; `data:validate` OK; build OK; Playwright phase10 + phase27 + phase28 = 14 passed. Unrelated screenshot churn restored with `git checkout` |
| 10. Commit / push | **Done** — VERIFIED | commit `85829eb` pushed to `origin/main` (`b05166d..85829eb`) |
| 11. Deploy | **Done** — VERIFIED | `vercel deploy --prod` 2026-12-13; live bundle contains the Phase 28 map (tour text found in `UniverseMapView-*.js` on voyager-ventures.vercel.app) |
| 12. Post-deploy re-check | **Done** — VERIFIED (2026-12-13, at `817c369`) | Verification block re-run: tsc clean, vitest 96/1,234, data OK, 208 facts / 22 entries; fresh build + Playwright phase28 148–150 pass (3/3). Live bundle on voyager-ventures.vercel.app contains heliopause / Laniakea / MoM-z14. All 9 screenshots reviewed; re-run changed 148a/148g by a few bytes only (visually identical) → restored with `git checkout`. Findings below, none blocking |

## What the map now draws (by scale, log₁₀ R in metres)
- 12–15: Voyager trajectories + 4 boundary markers (termination shock, heliopause; NASA dates evaluated on JPL Horizons
  trajectories), Kuiper Belt sample (30–50 AU), Oort Cloud sample (2,000–100,000 AU, log-uniform shell; illustrative).
- 19–22: Reid et al. 2019 arm fits (7 arms, only over fitted β ranges, R₀ = 8.15 kpc), box/peanut bulge sample (27°,
  0.70:0.44:0.18 kpc) + long bar line (30.5°, middle of 28–33°, half-length 5.0 kpc), 154 globular clusters, dark halo
  wireframe at virial radius 282 kpc.
- 22.4–26: 14 groups/clusters (SBF/TRGB/FP distances; Perseus and Shapley by redshift), Laniakea circle (160 Mpc,
  centred on the Norma Cluster as the Great Attractor region — labelled illustrative), CMB-dipole arrow (369.82 km/s,
  l 264.021°, b 48.253°), 2MRS in redshift space (comoving distance, Planck 2018).
- 25–27.2: DR16Q quasars, 10 distant objects (MoM-z14 z = 14.44 is the record; JADES, GN-z11, EGSY8p7, J0313, J1342,
  3C 273, SMACS 0723), a line toward the Hubble Ultra Deep Field.
- Tour: 13 stops, `?tour=<0–12>`, Play/Pause/Back/Next; readings chips per scale group open `?enc=<entry>`.

## Known gaps / decisions (REPORTED by agents unless noted; keep honest in docs)
- GHZ2 and MACS0647-JD: no SIMBAD/NED position → not drawn.
- No supergalactic→Galactic transform is sourced, so the Great Attractor centroid (SGX,SGY,SGZ) is not placed; the
  Laniakea circle uses Norma as stated convergence region.
- Arm widths are drawn constant (Table 2 width at R_kink). Arms use R₀ = 8.15 kpc, disc model 8.2, Sgr A* 8.277.
- NASA's Oort Cloud figures disagree across pages (2,000–5,000 / 5,000–100,000 / 1,000–100,000 AU); all recorded.
- Voyager 2 heliopause distance 119 AU is from Strauss 2019 (no NASA page states it in AU).
- 5 JPL quotes were verified against cached copies (jpl.nasa.gov began returning empty 202 responses).
- `universe-map-deep.ts` resolver tag (SIMBAD vs NED) is inferred from the Sesame XML; double-check if positions look off.

## Post-deploy review findings (VERIFIED by viewing `screenshots/phase-28/*.png`, 2026-12-13) — polish backlog, not started
1. **Scale panel "light-travel time across it" at cosmological zoom** (148g): shows 5.94 × 10¹⁰ years for a
   59.4 Gly radius, which is longer than the age of the Universe. Stage 7 fixed this for *objects* ("comoving distance ÷ c")
   but not for the scale panel. Suggest the same relabel once view radius passes ~1 Gpc.
2. **MoM-z14 label unreadable** (148g): the tour's final focus object sits on the quasar cloud; its label and
   "Sun — you are here" are drowned by DR16Q points. Consider a label backdrop/halo or drawing labels above points.
3. **Label collisions**: 148c (Perseus arm / Cygnus X / Sun / Galactic Centre stacked at centre), 148d (Omega Centauri
   over the Perseus arm label), 148f (Perseus Cluster over Fornax Cluster). 148a: "Voyager 1 crosses the heliopause"
   is cut off by the info panel.
4. **Phone** (150): the selected "Norma Cluster" label runs off the right edge, and a second "Norma Cluster (Abell 3627)"
   chip floats just above the scale panel (probably the selection tooltip). Check whether that's intended.
5. Carried over from Known gaps: GHZ2 / MACS0647-JD positions, Great Attractor centroid, arm widths, resolver-tag check.

## How to resume
Phase 28 is committed, pushed and deployed. To continue: run the Verification block, then pick items from the review
findings above (ask the user which). After any map change: `npm run build` before Playwright (it serves `dist/`), view
`screenshots/phase-28/*.png`, re-run phase10 test 93 (old map), and restore unrelated screenshot churn with
`git checkout -- screenshots/` for phases you didn't touch. Update the stage table as stages finish.
