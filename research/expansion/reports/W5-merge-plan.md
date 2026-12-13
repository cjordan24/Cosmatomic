# W5-M — Merge plan: `expansion/knowledge-index-librarian` → `main` (plan only, nothing merged)

Written 2026-12-13 by agent W5-M. Labels: **VERIFIED** = I ran it (read-only git or file reads); **REPORTED** = taken from a doc.
Nothing in either tree was written, staged, stashed or checked out. The only command that wrote anything was
`git merge-tree --write-tree` (loose objects only, no refs, no worktree changes).

## 1. State of both lines

| | Main line (`Cosmatomic`, owned by the Phase 28/29 session) | Expansion (`Cosmatomic-expansion`) |
|---|---|---|
| Branch / HEAD | `main` @ `817c369` "Handoff: Phase 28 deployed" (2026-12-13 10:42) — VERIFIED | `expansion/knowledge-index-librarian` @ `2386d8b` (W4) — VERIFIED |
| Commits since `b05166d` | 3: `85829eb` Phase 28 universe map, `b4e43ff`, `817c369` (handoffs) — VERIFIED. Pushed to `origin/main` and deployed — REPORTED (HANDOFF_PHASE28) | 3: `765b90e` W1, `025b825` W3, `2386d8b` W4 — VERIFIED. Branch has no upstream (local only) — VERIFIED |
| Diff vs `b05166d` | 44 files, +6,082/−47 (datasets, `universe-map/*`, `encyclopedia.ts`, `Encyclopedia.tsx`, `registry.ts`, `sources.ts` (+60 source ids), `theme.css`, 2 tests) — VERIFIED | 141 files, +19,104/−4; almost all new files under `src/shared/{knowledge,librarian,simulation}`, `src/modes/{index,sim}`, `tests/science/`; edits to only 4 existing files: `App.tsx`, `TopBar.tsx`, `sources.ts`, `registry.ts` — VERIFIED |
| Uncommitted | `M HANDOFF_PHASE28.md`, `?? HANDOFF_PHASE29.md`, `?? research/phase29/` — **no `src/` edits yet** — VERIFIED | W5 work by other agents (RelationsView.tsx, graph.ts, knowledge/sources/index.ts, w5-*.ts, knowledge-w5.test.ts) — ignored here, but it must be committed before merging |
| Test baseline | 96 files / 1,234 tests — REPORTED (HANDOFF_PHASE28/29) | 105 files / 1,461 tests — REPORTED (HANDOFF_EXPANSION_W4) |

**What Phase 29 is doing** (REPORTED, HANDOFF_PHASE29.md): "life zoom" — extend `#/biologic/zoom` to 8 animals → organs → cells.
Stage 1 (research) in progress; stages 2–9 not started. It plans to **append "Phase 29" blocks to `sources.ts`, `registry.ts`,
`encyclopedia.ts`, `Encyclopedia.tsx`**, add `datasets/biology/life-zoom.json`, `datasets/encyclopedia/life.json`, and edit
`src/modes/biologic/zoom/ZoomView.tsx`. Its handoff already warns about this expansion and says to keep additions append-only.
Phase 30 (atomic → everyday objects) follows.

## 2. Overlap and conflicts (VERIFIED)

- Files changed on **both** sides (committed): `src/shared/sources/sources.ts`, `src/shared/scientific-relationships/registry.ts`. Nothing else.
- `git merge-tree --write-tree --name-only main 2386d8b` → tree `03bc088…`, **exit 0, no conflicts**.
- Files the expansion touches that main has uncommitted edits to: **none** (main's uncommitted work is docs + `research/phase29/` only).
- `App.tsx`, `TopBar.tsx`, `package.json`, `package-lock.json`, `vite.config.ts`, `tsconfig*.json`: untouched by main. CSS: main edits only `theme.css`; expansion adds its own `librarian.css`, `index.css`, `sim.css`.

| File | Main | Expansion | Result / proposed resolution |
|---|---|---|---|
| `sources.ts` | +60 entries appended inside `SOURCES = [ … ]` | import line at top + 3-line hook after `];` (`SOURCES.push(...KNOWLEDGE_SOURCES)`, `USED_FOR_EXTENSIONS`) | Auto-merged; checked the merged file: hook sits after `];`, before `BY_ID`. Keep both. If Phase 29 later conflicts at the `];` line, keep main's new entries **inside** the array and the expansion hook **after** it. |
| `registry.ts` | Phase 28 block (`structure:cosmos-*` entities + 7 relationships) before `getEntity` | `EntityKind` union + `'concept' \| 'simulation'` (line 22) | Auto-merged, far apart. If Phase 29 widens `EntityKind` too, take the union of both lists. |
| `encyclopedia.ts` | new category `'cosmos'` + 4th lazy chunk | untouched; but `librarian/corpus.ts` reads `ENTRIES` and `allEntities()` | No textual conflict. Librarian will index the new `structure:cosmos-*` entities and cosmos entries once loaded; no exhaustive `Record<EncyclopediaCategory|EntityKind,…>` in either line (VERIFIED grep). |

**Source-id collisions — VERIFIED none:** main HEAD has 659 ids (599 at base + 60 Phase 28); the expansion's knowledge source
files yield 124 id-like literals; intersections with main-new, base, and the 386 `"id"` strings in `research/phase29/*.json`
are all empty. Both `USED_FOR_EXTENSIONS` targets (`johnson-fundamentals-ee`, `ellingson-2018-vol1`) still exist on main.
Caveat: Phase 29's own collision check uses `research/phase29/existing-source-ids.txt` built from main only, so it **cannot see
expansion ids** — the W5 `w5-*.ts` sources (uncommitted) were not checked either.

**Routes:** expansion adds `#/index…`, `#/sim…`, Librarian overlay; main adds no routes (`#/cosmic/map` existed). No collision.

**Other risks:** (a) Playwright phase28 test 150 (phone) and screenshot baselines may shift because TopBar gains 2 buttons;
(b) the bundle baseline in HANDOFF_EXPANSION_W4 (`index-*.js` 848,899 B) is pre-Phase-28 — re-baseline from main's build;
(c) the expected merged test count is ≈106 files / ≈1,475 tests (+ W5 tests) — inferred, not run.

## 3. Recommended order

1. **This session (expansion):** finish and commit W5 in the expansion worktree. Re-run the source-id check including `w5-*.ts`.
2. **This session:** in the expansion worktree, `git merge main` (brings `85829eb..817c369` in; expected clean). Do it here, not in
   the main tree, so the live Phase 29 session is never disturbed. (Rebase is not recommended: the branch is shared with
   handoff docs that cite commit ids.)
3. **This session — full verification** in the expansion worktree:
   ```sh
   npx tsc -p tsconfig.app.json --noEmit --incremental false; echo $?    # expect 0 (never tsc -b here)
   npx tsc -p tsconfig.node.json --noEmit --incremental false; echo $?   # expect 0
   npx vitest run 2>&1 | grep -E "Test Files|Tests "                     # expect ≈106+ files, all passed
   npm run data:validate                                                 # expect all OK
   npx vite build --outDir <scratchpad>/dist-merge                        # then: main index-*.js holds no concept text;
                                                                          # knowledge-*.js lazy; universe-map chunk present
   npx playwright test --config tests/e2e/playwright.config.ts phase28 phase10   # serves dist/: build to dist only with care
   ```
   Then commit the merge and write a handoff with the merged commit id.
4. **Main-tree session:** at a moment it chooses (ideally **after committing Phase 29**, or before Phase 29 stage 4 "wiring"
   starts if it wants the smallest surface), run `git merge --ff-only expansion/knowledge-index-librarian` if main has not
   moved, otherwise `git merge expansion/knowledge-index-librarian` and resolve per the table above (append-only: keep both).
   Then its own Verification block (`tsc -b`, vitest, `data:validate`, build, Playwright), update BUILD_LOG/STATUS_REPORT/
   KNOWN_LIMITATIONS for the expansion, push/deploy only on the user's word.
5. If main gets new commits after step 2, repeat step 2–3 (merge main into expansion again) before step 4.

## 4. Who does what

- **Expansion session (this one):** commit W5; merge `main` into the expansion branch; run all checks; hand off the commit id.
  Never touch the main tree.
- **Main-tree session (Phase 29):** keep Phase 29 edits to shared files append-only in marked blocks; before stage 2 curation,
  add expansion source ids (`src/shared/knowledge/sources/*.ts` on the expansion branch) to its collision list; perform the
  final merge into `main` and push/deploy.

## 5. Open questions for the user

1. When should the expansion land on `main`: now (before Phase 29 touches `src/`), or after Phase 29 is committed?
2. Which session performs the final merge into `main` and the push/deploy — the Phase 29 session (it owns `main`)?
3. Merge commit vs squash? (A merge commit keeps W1/W3/W4 ids that the handoff docs cite.)
4. Should the new TopBar buttons (Librarian, Index) be checked against Phase 28's phone screenshot (test 150) before deploy?
5. Do the expansion handoffs/briefs (`EXPANSION_*.md`, `HANDOFF_EXPANSION_W*.md`) go to `main` as-is, or move under `research/expansion/`?
