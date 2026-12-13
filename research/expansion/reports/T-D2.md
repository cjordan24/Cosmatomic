# T-D2 Index UI — report

**Files created** (`src/modes/index/`)
- IndexView.tsx 52 (default export `IndexView({ path })`)
- TocTree.tsx 155, ConceptPage.tsx 166, AZIndex.tsx 51, Glossary.tsx 53, SimDirectory.tsx 63
- parts.tsx 59, helpers.ts 150 (pure), data.ts 28 (the only import point for the knowledge layer), index.css 85
- tests/science/index-ui.test.ts 120

**Tests:** `npx vitest run tests/science/index-ui.test.ts` printed: Test Files 1 passed (1), Tests 12 passed (12).

**tsc:** `npx tsc -b` shows 0 errors in my files. 9 errors elsewhere, none mine:
- `src/modes/sim/{chemistry,earth,electricity,evolution,physics}/specs.ts`: view modules not created yet
- `src/ui/Librarian.tsx`: `@/shared/librarian/engine` missing

**Smoke render:** every subview SSR-renders with the live data (10 concepts, 71 terms, 23 sims), including a missing concept.

**Sources added:** none.

**T-K1 API check:** all names match. `nodePath` returns `TaxonomyNode[]` and includes the node itself. I use `conceptsUnder(id, { direct: true })`, plus `getNode` and `TAXONOMY` from index.ts.

**Behaviour**
- Tree uses `role=tree/treeitem/group`, `aria-expanded`, `aria-selected` and a roving tabindex. Keys: Up/Down/Left/Right/Home/End, Enter/Space. Concepts appear as leaf items. `?node=` opens the node's ancestors and shows a detail pane.
- A–Z lists concepts, their aliases, terms and views, with type filter chips. Letter jumps scroll with buttons, not hash anchors (those would fight the router), and scroll instantly under reduced motion.
- `?level=` falls back to the nearest lower level that has text and says so. Foundational clears the param.
- Concept pages render open questions under an "unresolved" label. Missing prerequisites, sims and terms show "not written yet" instead of breaking.

**Limitations**
- No canvas or SVG, so no `role="img"` was needed.
- There is no DOM test environment (vitest runs in node), so tree keyboard behaviour is tested only through the pure `treeKey`/`visibleRows` model.
- The level switch uses `aria-pressed` chips, not a radiogroup.

**Requests to orchestrator**
- In App.tsx: `const IndexView = lazy(() => import('@/modes/index/IndexView'));` and `else if (mode === 'index') view = <IndexView path={path} />;`. `path` may include the leading `'index'` or not.
