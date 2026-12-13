# T-E1 Librarian engine — report

**Files** (all new)
- `src/shared/librarian/engine.ts` 368 — `interpret(query, corpus): LibResult`
- `src/shared/librarian/corpus.ts` 114 — `buildCorpus(): LibDoc[]`
- `src/shared/librarian/normalize.ts` 85 · `synonyms.ts` 83 · `fuzzy.ts` 52
- `tests/science/librarian.test.ts` 238

**Test:** `npx vitest run tests/science/librarian.test.ts` → `Test Files 1 passed (1)`, `Tests 59 passed (59)`.

**tsc:** `npx tsc -b` stops on syntax errors in `src/modes/sim/atmosphere/jetstream.ts` (7, not mine). An isolated `tsc -p` on my files plus their imports reports 0 errors in librarian files. The only errors are missing view modules in `src/modes/sim/{earth,electricity,physics}/specs.ts` (in progress).

**Sources added:** none. The engine holds no facts.

**Limitations**
- The 15 "§8 commands" are the orchestrator's stand-in list. The directive text is not on disk.
- Fixture tests check exact top hits. Real-corpus tests check only invariants: routes come from the corpus, unsupported requests get a notice, nothing crashes. On today's partial corpus (950 docs, 42 concepts), "explain mitosis" and "mitosys" return no hits because biology concepts have not landed.
- Out-of-scope detection is a short pattern list. Other off-topic queries fall through to ordinary search.
- Taxonomy headings use the route `#/index?node=<id>`. D6 defines no node route.
- The corpus includes only the eagerly loaded encyclopedia entries (radiation, celestial), each routed through its registry entity. Lazy categories are excluded.
- `typeFilter` is soft: docs of that type come first.

**Requests to orchestrator**
1. T-D2: either handle `#/index?node=<id>` or tell me the node route to use.
2. T-D2: confirm that `?level=` is read on concept routes. The engine appends `level=` only to concepts that have that level.
3. Owner of `jetstream.ts`: line 19 has invalid characters, which blocks `tsc -b`.
4. T-E4: `interpret` and `buildCorpus` are exported with the contract signatures. `buildCorpus()` is synchronous; call it once and reuse the array, because the index is cached per array.
