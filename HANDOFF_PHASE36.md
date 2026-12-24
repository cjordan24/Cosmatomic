# Phase 36: living models open the eleven primary tabs (2026-12-23)

State: **RELEASED 2026-12-24** at the owner's request: PR #9, merged to `main` as `7d242c9`. Built on branch `phase36/ca-heroes` (worktree `Cosmatomic-phase36`).

| Site | Production deployment | Roll back to |
|---|---|---|
| voyager-ventures | `voyager-ventures-rj9vhvehb` (manual) | `voyager-ventures-38rqtj3pk` |
| cosmatomic | `cosmatomic-f9h0fxc19` (built from the merge; later pushes to `main` build again) | `cosmatomic-f1f5keteg` |

Live suite against voyager-ventures: 313 of 314 passed. The failure (test 77, "commit unknown" in notebook exports) came from the first deploy, `voyager-ventures-8iemj937f`, which was made from a linked git worktree; do not roll back to it. After a redeploy of the same code from a normal clone, `phase8.spec.ts` (7) and `phase36-heroes.spec.ts` (18) passed; the other 289 were not repeated. Notebook snapshots saved during that window may say "commit unknown". On cosmatomic, all eleven openings were looked at live at 390 px; the suite was not run there.

**Deploy only from a normal checkout or a fresh clone, never a linked worktree:** there `.git` is a file, Vercel gets no commit, and `vite.config.ts` records "unknown".

**One codebase, two sites.** `voyager-ventures.vercel.app` and `cosmatomic.vercel.app` are two Vercel projects built from this repository, so there is one implementation. `src/ui/heroes/site.ts` gives a `cosmatomic*` host other seeds, the opposite viewpoint and turn, and cooler, more matte light. `VITE_SITE=cosmatomic` shows that variant locally.

## Reused
`core/simulation/life.ts` (B3/S23 engine, edges, patterns; unchanged), `random.ts`, `rendering/Viewport` (WebGL guard, flat view, adaptive resolution; new optional `maxDpr`), the reduced-motion setting, mode colours, landing taglines, environment headings and lead actions. No new dependency.

## New
| Layer | Files |
|---|---|
| Simulation | `src/core/simulation/life3d.ts` (6 / 18 / 26 neighbours, any birth/survival counts, fading states, open or joined edges, shape masks), `colony.ts` (one interface for both modes; seeds; notices death, freezing and repetition, then sows again) |
| Drawing and input | `src/rendering/automata/`: `embed.ts` (surfaces), `look.ts` (preset type, colour), `CellField.tsx` (instanced 3D), `FlatField.tsx` (no WebGL), `orbit.ts`, `useOrbitInput.ts`, `AutomatonStage.tsx` |
| Pages | `src/ui/heroes/`: `presets.ts`, `copy.ts`, `site.ts`, `TabHero.tsx`, `HeroShell.tsx` |

Changed: `src/App.tsx`, `src/modes/environments/EnvironmentView.tsx`, `src/rendering/Viewport.tsx`.

## Tabs
| Tab | Mode | Model | Rule |
|---|---|---|---|
| Home | Conway | sphere, left and right edges joined | B3/S23 |
| Atomic | volumetric | crystal growing from a nucleus | B1,3/S0–6, 6 neighbours |
| Cosmic | volumetric | two spiral arms and a bulge | B4,5/S3,4,5/4, 26 |
| Spectral | Conway | ribbon on a wave that shortens, red to violet | B3/S23 |
| Biologic | volumetric | rounded colony | B6,7/S5,6,7, 26 |
| Engineering | volumetric | mirrored structures | B4/S3,4,5/6, 18 |
| Meteorology | Conway | four stacked sheets | B3/S23 |
| Time | Conway | last 84 generations wound into a spiral | B3/S23 |
| Dimensions | Conway | flat torus turning in 4D, both pairs of edges joined | B3/S23 |
| Perception | volumetric | folded two-part shell with links | B2/S–/5, 18 |
| Traditions | Conway | dome, one motif twelve times | B3/S23 |

## Behaviour worth knowing
- Only a tab's front page has an opening. An address with a state (`?sel=…`) opens at the page below it, and so does returning from an inner page.
- A plain scroll always scrolls the page. Pinch or ctrl/⌘ + wheel zooms. On touch, one finger sideways turns, up or down scrolls, two fingers zoom; tilting is on the buttons.
- Models stop off screen and in hidden tabs. With reduced motion they start still. Below about 16 fps they fall back to one frame per generation for 8 s, then try again.

## Checks
Type-check, build and data validation clean (the repository has no linter). Unit 2,335/2,335. Browser: the existing 296 passed, plus 18 new. After that 296 run only the colour of the divider strip changed; the 18 were run again on the final build. The leak test makes four rounds of all tabs: one model, at most 2 canvases, steady heap.
Speed (`scripts/review/hero-perf.mjs`, this Mac): 60 fps on all tabs, main thread 1–6% busy; with the processor slowed 4x at phone size, 60 fps and 1–21%.

## Open
- Not tried on a physical phone, in Safari or in Firefox. The two-finger pinch and Safari's trackpad pinch are written but untested; the wheel zoom is tested.
- `feature/time-expansion` was merged and released on 2026-12-24 (PR #10); see `HANDOFF_PHASE32.md`.
- Pictures by eye: `node scripts/review/heroes.mjs <out-dir> <width> [url] [--no-webgl]`.
