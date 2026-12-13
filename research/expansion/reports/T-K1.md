# T-K1 report — knowledge core

**Files created**
- `src/shared/knowledge/taxonomy.ts` (415 lines): `TAXONOMY` has 8 discipline roots, 173 nodes, each 2 levels below its root. Node ids are kebab-case and unique across the whole tree. `views` point only at routes rendered by App.tsx. Also exports `DISCIPLINE_ORDER`.
- `src/shared/knowledge/index.ts` (104 lines) exports:
  - `CONCEPTS`, `GLOSSARY`, `SIMULATIONS`
  - `getConcept`, `getTerm`, `getSimulation`, `getNode`
  - `nodePath`, `conceptsUnder(nodeId, {direct?})`, `taxonomyPathResolves`
  - `registerKnowledgeEntities()`. It is idempotent. It adds explains edges only when the concept has a source.
  - It also re-exports `TAXONOMY` and `KNOWLEDGE_SOURCES`.
- `src/shared/knowledge/sources/index.ts` (14 lines): `KNOWLEDGE_SOURCES` and the `KnowledgeSource` type.
- `tests/science/knowledge.test.ts` (182 lines). Route checks parse `src/App.tsx`: the mode plus its `path[1]` views.

**Test:** `npx vitest run tests/science/knowledge.test.ts` printed 1 file passed, 18 tests passed (18).
- Caveat: when this ran, every `concepts/*.ts` and `glossary/*.ts` file and `src/modes/sim/registry.ts` was still an empty stub. The content checks therefore passed with nothing to check.
- Rerun the test after B1–B4 and C1 land.

**tsc:** `npx tsc -b` shows no errors in my files. The only errors are in `src/ui/Librarian.tsx:134`, which can't find `@/shared/librarian/engine` and `@/shared/librarian/corpus` (owned by T-E1/T-E4).

**Sources added:** none.

**Limitations**
- No `as never` cast was needed: the `EntityKind` union in `registry.ts` already includes `'concept' | 'simulation'`.
- I did not create `glossary.ts`. The manifest lists it under T-K1, but the brief does not ask for it.
- The route check rejects `#/index/...` and `#/sim/...` in `views` and `existingRoute` until App.tsx handles those modes. That is intended, since views should point at existing pages.
- Concept `taxonomy` must be an exact chain from the root, e.g. `['biology','cell-biology','cell-reproduction']`. Its first element must equal `discipline`.

**Requests to orchestrator**
- Call `registerKnowledgeEntities()` once at startup (App or registry hook).
- Merge `KNOWLEDGE_SOURCES` into `SOURCES` via the planned hook line. The test already checks for id collisions.
- Rerun `tests/science/knowledge.test.ts` once content lands. Failures name the file or slug at fault.
