/**
 * Librarian — query engine (pure, deterministic; no network, no model). Implements contract.ts:
 *   normalise → intent phrases → level words → type words → stop words → fuzzy correction →
 *   synonym expansion → weighted field scoring (title > aliases > keywords > text, IDF-weighted) →
 *   phrase bonus → intent/type boosts → hits.
 * Invariant: every LibHit.doc is an element of `corpus` and every LibHit.route is that doc's route,
 * optionally with `level=` appended. Nothing is invented.
 */
import type { Intent, LibDoc, LibDocType, LibHit, LibResult } from './contract';
import { STOP_WORDS, contentTokens, normalizeText, stem, tokenize } from './normalize';
import { fuzzyCandidates } from './fuzzy';
import { SYNONYM_WORDS, containsPhrase, expandSynonyms } from './synonyms';

type Level = NonNullable<LibResult['level']>;

// ───────────────────────────────────────────── query parsing

/** Ordered: the first pattern that matches sets the intent and its words are removed from the query. */
const INTENT_PATTERNS: [RegExp, Intent][] = [
  [/\b(what (should|do|must|would) i (need to )?(learn|know|study|read|understand) (before|first)( learning| studying| reading)?|what to learn before|before (learning|studying) about|before (learning|studying)|prerequisites? (for|of|to)|prerequisites?|learn before|need to know before)\b/, 'learn-before'],
  [/\b(differences? between|compare|comparing|comparison (of|between)|contrast)\b/, 'compare'],
  [/\b(equations? (for|of)|formula[es]? (for|of)|equations?|formula[es]?)\b/, 'equation'],
  [/\b(browse|index of|table of contents)\b/, 'browse-index'],
  [/\b(show me|show|visualize|display)\b/, 'show'],
  [/\b(simulate|simulation of|run a simulation of)\b/, 'simulate'],
  [/\b(open|go to|take me to|launch|navigate to|jump to)\b/, 'open'],
  [/\b(research|sources (for|on|about)|papers (on|about)|studies (on|about)|literature (on|about))\b/, 'research'],
  [/\b(find|search for|search|look up|lookup|where is|where can i find|explore)\b/, 'find'],
  [/\b(define|definition of|definition|meaning of|what does (\w+ )+mean|what (is|are)( a| an| the)?)\b/, 'define'],
  [/\b(explain|explanation of|explanation|how does|how do|why does|why do|why is|tell me about|describe|learn about|learn|teach me|introduction to|overview of)\b/, 'explain'],
];
const NAVIGATIONAL = new Set<Intent>(['open', 'show', 'simulate', 'browse-index', 'find']);

const LEVEL_PATTERNS: [RegExp, Level][] = [
  [/\b(beginners?|simple(?! (harmonic|machine|pendulum|sugar|cell))|simply|simplest|basics?(?! (solution|salt|oxide))|easy|intro|introductory|for kids|eli5|plain english|layman)\b/, 'foundational'],
  [/\b(intermediate|detailed|in more detail|more detail)\b/, 'intermediate'],
  [/\b(advanced|technical|in depth|rigorous|mathematical|expert|deep dive)\b/, 'advanced'],
];
const TYPE_PATTERNS: [RegExp, LibDocType][] = [
  [/\b(simulations?|sims?|simulator|interactive|(an? |the )?model of)\b/, 'simulation'],
  [/\b(index|contents|sections?|topics?)\b/, 'index-section'],
  [/\b(glossary)\b/, 'glossary'],
];

/** Requests outside a science library: answered with a notice and no hits. */
const OUT_OF_SCOPE: RegExp[] = [
  /\b(write|draft|compose|rewrite|proofread|do|finish|solve)\b.*\b(essay|letter|story|poem|email|homework|assignment|report|article|exam|coursework)\b/,
  /\b(stocks?|share price|stock price|price of|crypto(currency)?|bitcoin|nasdaq|ticker|exchange rate|invest(ment|ing)?)\b/,
  /\b(translate|recipe|horoscope|lottery|book a|buy|sell|weather (for|in) (today|tomorrow|tonight)|forecast for (today|tomorrow|tonight))\b/,
];
const OUT_OF_SCOPE_NOTICE = 'The Librarian only finds pages inside Voyager Ventures. It cannot write text, look up prices or answer questions outside the app.';

function firstMatch<T>(s: string, patterns: [RegExp, T][]): { value: T; rest: string } | null {
  for (const [re, value] of patterns) {
    const m = re.exec(s);
    if (m) return { value, rest: (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).replace(/\s+/g, ' ').trim() };
  }
  return null;
}

// ───────────────────────────────────────────── corpus index

interface DocIndex {
  doc: LibDoc;
  title: Set<string>;
  aliases: Set<string>;
  keywords: Set<string>;
  text: Map<string, number>;
  titleNorm: string;
  aliasNorms: string[];
}
interface CorpusIndex {
  docs: DocIndex[];
  df: Map<string, number>;
  /** normalised (unstemmed) words of the corpus → their stem */
  vocab: Map<string, string>;
  /** stem → one surface word, for highlighting and suggestions */
  surface: Map<string, string>;
  byId: Map<string, LibDoc>;
}
const CACHE = new WeakMap<LibDoc[], CorpusIndex>();

const stems = (s: string, vocab: Map<string, string>, surface: Map<string, string>) => {
  const out: string[] = [];
  for (const w of tokenize(normalizeText(s))) {
    const st = stem(w);
    if (!vocab.has(w)) vocab.set(w, st);
    if (!surface.has(st)) surface.set(st, w);
    if (!STOP_WORDS.has(w)) out.push(st);
  }
  return out;
};

function indexCorpus(corpus: LibDoc[]): CorpusIndex {
  const hit = CACHE.get(corpus);
  if (hit) return hit;
  const vocab = new Map<string, string>(), surface = new Map<string, string>(), df = new Map<string, number>();
  const docs = corpus.map((doc): DocIndex => {
    const text = new Map<string, number>();
    for (const s of stems(doc.text, vocab, surface)) text.set(s, (text.get(s) ?? 0) + 1);
    const d: DocIndex = {
      doc, text,
      title: new Set(stems(doc.title, vocab, surface)),
      aliases: new Set(doc.aliases.flatMap((a) => stems(a, vocab, surface))),
      keywords: new Set(doc.keywords.flatMap((k) => stems(k, vocab, surface))),
      titleNorm: normalizeText(doc.title),
      aliasNorms: doc.aliases.map(normalizeText),
    };
    for (const s of new Set([...d.title, ...d.aliases, ...d.keywords, ...text.keys()])) df.set(s, (df.get(s) ?? 0) + 1);
    return d;
  });
  const idx: CorpusIndex = { docs, df, vocab, surface, byId: new Map(corpus.map((d) => [d.id, d])) };
  CACHE.set(corpus, idx);
  return idx;
}

// ───────────────────────────────────────────── scoring

interface Alt { stems: string[]; phrase: string; weight: number; why?: string }
/** One content word of the query and the alternatives that satisfy it (itself, a fuzzy correction, synonyms). */
interface Group { word: string; alts: Alt[] }

interface Parsed { groups: Group[]; corePhrase: string; suggestions: string[] }

function parseCore(core: string, idx: CorpusIndex): Parsed {
  const words = contentTokens(core);
  const suggestions: string[] = [];
  const fuzzVocab = [...new Set([...idx.vocab.keys(), ...SYNONYM_WORDS])];
  const corrected: string[] = [];
  const groups: Group[] = words.map((w) => {
    const st = stem(w);
    const alts: Alt[] = [{ stems: [st], phrase: w, weight: 1 }];
    let fixed = w;
    if (!idx.df.has(st) && !SYNONYM_WORDS.includes(w)) {
      for (const c of fuzzyCandidates(w, fuzzVocab, 2)) {
        alts.push({ stems: [stem(c.word)], phrase: c.word, weight: c.distance === 1 ? 0.8 : 0.65, why: `fuzzy: "${w}" → "${c.word}"` });
        if (idx.vocab.has(c.word) && !suggestions.includes(c.word)) suggestions.push(c.word);
        if (fixed === w) fixed = c.word;
      }
    }
    corrected.push(fixed);
    return { word: w, alts };
  });
  // Synonyms run on the corrected phrase (so "hurricaine" still reaches "tropical cyclone").
  const correctedCore = tokenize(core).map((t) => { const i = words.indexOf(t); return i >= 0 ? corrected[i] : t; }).join(' ');
  for (const e of expandSynonyms(correctedCore)) {
    const toStems = contentTokens(e.to).map(stem);
    if (!toStems.length) continue;
    const fromWords = new Set(tokenize(e.from));
    for (let i = 0; i < groups.length; i++) {
      if (!fromWords.has(corrected[i])) continue;
      groups[i].alts.push({ stems: toStems, phrase: e.to, weight: e.kind === 'equivalent' ? 0.9 : 0.7, why: `${e.kind === 'equivalent' ? 'synonym' : 'related term'}: "${e.from}" → "${e.to}"` });
    }
  }
  return { groups, corePhrase: words.join(' '), suggestions };
}

function idf(idx: CorpusIndex, s: string) {
  const n = idx.docs.length, df = idx.df.get(s) ?? 0;
  return Math.log(1 + (n - df + 0.5) / (df + 0.5));
}

function fieldScore(d: DocIndex, s: string): number {
  if (d.title.has(s)) return 3;
  if (d.aliases.has(s)) return 2.5;
  if (d.keywords.has(s)) return 1.5;
  const tf = d.text.get(s) ?? 0;
  return tf ? tf / (tf + 0.8) : 0;
}

interface Scored { d: DocIndex; score: number; coverage: number; matched: string[]; why?: string; fuzzyOnly: boolean }

function scoreDoc(d: DocIndex, p: Parsed, idx: CorpusIndex): Scored {
  let raw = 0, covered = 0, fuzzyOnly = true;
  const matched: string[] = [];
  let why: string | undefined;
  for (const g of p.groups) {
    let best = 0, bestAlt: Alt | undefined;
    for (const a of g.alts) {
      const per = a.stems.map((s) => fieldScore(d, s) * idf(idx, s));
      if (per.some((v) => v === 0)) continue; // every word of an alternative must be present
      let v = (per.reduce((x, y) => x + y, 0) / per.length) * a.weight;
      if (a.stems.length > 1 && (containsPhrase(d.titleNorm, a.phrase) || d.aliasNorms.some((n) => containsPhrase(n, a.phrase)))) v *= 1.5;
      if (v > best) { best = v; bestAlt = a; }
    }
    if (bestAlt) {
      raw += best; covered++;
      if (!bestAlt.why?.startsWith('fuzzy')) fuzzyOnly = false;
      for (const s of bestAlt.stems) { const w = idx.surface.get(s) ?? s; if (!matched.includes(w)) matched.push(w); }
      if (bestAlt.why && !why) why = bestAlt.why;
    }
  }
  const coverage = p.groups.length ? covered / p.groups.length : 0;
  if (!covered) return { d, score: 0, coverage, matched, why, fuzzyOnly };
  // Phrase bonus: the whole content phrase in the title or an alias; full title match counts most.
  const ph = p.corePhrase;
  if (ph && p.groups.length > 0) {
    if (d.titleNorm === ph || d.aliasNorms.includes(ph)) raw *= 1.6;
    else if (p.groups.length > 1 && (containsPhrase(d.titleNorm, ph) || d.aliasNorms.some((n) => containsPhrase(n, ph)))) raw *= 1.3;
  }
  // Short titles fully covered by the query rank above long titles that merely contain a query word.
  if (d.title.size && [...d.title].every((s) => p.groups.some((g) => g.alts.some((a) => a.stems.includes(s))))) raw *= 1.2;
  return { d, score: raw * coverage, coverage, matched, why, fuzzyOnly };
}

function boost(doc: LibDoc, intent: Intent, typeFilter: LibDocType | undefined, level: Level | undefined): number {
  let m = 1;
  if (typeFilter) {
    if (doc.type === typeFilter) m *= 1.6;
    else if (typeFilter === 'simulation' && doc.type === 'view') m *= 1.2;
  }
  switch (intent) {
    case 'define': m *= doc.type === 'glossary' ? 1.5 : doc.type === 'concept' ? 1.2 : 1; break;
    case 'explain': case 'learn-before': case 'research': case 'compare': m *= doc.type === 'concept' ? 1.3 : 1; break;
    case 'equation': m *= doc.keywords.includes('equation') ? 1.4 : doc.type === 'concept' ? 1.1 : 1; break;
    case 'browse-index': m *= doc.type === 'index-section' ? 1.6 : 1; break;
    case 'open': m *= doc.type === 'view' ? 1.3 : 1; break;
    case 'show': case 'simulate': if (!typeFilter) m *= doc.type === 'simulation' ? 1.4 : doc.type === 'view' ? 1.2 : 1; break;
    default: break;
  }
  if (level && doc.type === 'concept' && doc.levels?.includes(level)) m *= 1.1;
  // Taxonomy headings and raw registry entities rank below pages that explain or demonstrate the topic.
  if (doc.type === 'index-section' && intent !== 'browse-index' && typeFilter !== 'index-section') m *= 0.8;
  if (doc.type === 'entity' || doc.type === 'encyclopedia') m *= 0.9;
  return m;
}

function excerptOf(doc: LibDoc, matched: string[]): string {
  const text = doc.text.trim();
  if (!text) return doc.title;
  const sentences = text.split(/(?<=[.!?])\s+/);
  const hit = sentences.find((s) => { const n = normalizeText(s); return matched.some((m) => containsPhrase(n, m)); }) ?? sentences[0];
  return hit.length > 200 ? hit.slice(0, 199).trimEnd() + '…' : hit;
}

function routeFor(doc: LibDoc, level: Level | undefined): string {
  if (!level || doc.type !== 'concept' || !doc.levels?.includes(level)) return doc.route;
  return doc.route + (doc.route.includes('?') ? '&' : '?') + `level=${level}`;
}

const MAX_HITS = 12;
/** Tie-break order when two docs score the same. */
const TYPE_RANK: Record<LibDocType, number> = { concept: 0, simulation: 1, view: 2, glossary: 3, 'index-section': 4, entity: 5, encyclopedia: 6 };

function rank(p: Parsed, idx: CorpusIndex, intent: Intent, typeFilter: LibDocType | undefined, level: Level | undefined): LibHit[] {
  if (!p.groups.length) return [];
  const scored = idx.docs
    .map((d) => scoreDoc(d, p, idx))
    .filter((s) => s.score > 0 && !(s.fuzzyOnly && s.coverage < 1));
  let kept = scored.filter((s) => s.coverage >= 0.5);
  if (!kept.length) kept = scored.filter((s) => !s.fuzzyOnly);
  const sorted = kept
    .map((s) => ({ s, score: s.score * boost(s.d.doc, intent, typeFilter, level) }))
    .sort((a, b) => b.score - a.score || TYPE_RANK[a.s.d.doc.type] - TYPE_RANK[b.s.d.doc.type] || a.s.d.doc.title.localeCompare(b.s.d.doc.title));
  if (!sorted.length) return [];
  const top = sorted[0].score;
  // One hit per route (a simulation with existingRoute and its view are the same page); keep the best.
  const routes = new Set<string>();
  let hits = sorted.filter((h) => h.score >= top * 0.2 && !routes.has(h.s.d.doc.route) && (routes.add(h.s.d.doc.route), true));
  // An explicit type word ("simulation", "index") lists docs of that type first, then the rest.
  if (typeFilter && hits.some((h) => h.s.d.doc.type === typeFilter)) {
    hits = [...hits.filter((h) => h.s.d.doc.type === typeFilter), ...hits.filter((h) => h.s.d.doc.type !== typeFilter)];
  }
  return hits
    .slice(0, MAX_HITS)
    .map(({ s, score }): LibHit => ({
      doc: s.d.doc, score: Math.round(score * 1000) / 1000, matched: s.matched, excerpt: excerptOf(s.d.doc, s.matched),
      ...(s.why ? { why: s.why } : {}), route: routeFor(s.d.doc, level),
    }));
}

function hitFor(doc: LibDoc, level: Level | undefined, why: string, score = 0): LibHit {
  return { doc, score, matched: [], excerpt: excerptOf(doc, []), why, route: routeFor(doc, level) };
}

/** Best hit for one side of a comparison: a concept when one scores at least half the top hit. */
function bestSide(hits: LibHit[]): LibHit | undefined {
  if (!hits.length) return undefined;
  const c = hits.find((h) => h.doc.type === 'concept');
  return c && c.score >= hits[0].score * 0.5 ? c : hits[0];
}

// ───────────────────────────────────────────── public API

export function interpret(query: string, corpus: LibDoc[]): LibResult {
  const normalized = normalizeText(query ?? '');
  const base: LibResult = { query, normalized, intent: 'unknown', hits: [], suggestions: [], related: [] };
  if (!normalized) return { ...base, notice: 'Type a topic, a question or a command, for example "explain mitosis".' };
  if (OUT_OF_SCOPE.some((re) => re.test(normalized))) return { ...base, notice: OUT_OF_SCOPE_NOTICE };

  const idx = indexCorpus(corpus);
  let rest = normalized;
  const im = firstMatch(rest, INTENT_PATTERNS);
  const intent: Intent = im?.value ?? 'unknown';
  if (im) rest = im.rest;
  const lm = firstMatch(rest, LEVEL_PATTERNS);
  const level = lm?.value;
  if (lm) rest = lm.rest;
  const tm = firstMatch(rest, TYPE_PATTERNS);
  let typeFilter = tm?.value;
  if (tm) rest = tm.rest;
  if (!typeFilter && intent === 'simulate') typeFilter = 'simulation';
  if (!typeFilter && intent === 'browse-index') typeFilter = 'index-section';

  const out: LibResult = { ...base, intent, ...(level ? { level } : {}), ...(typeFilter ? { typeFilter } : {}) };

  // A bare type word ("simulations", "index") with no topic opens the matching Index section.
  if (!contentTokens(rest).length && typeFilter) {
    const sections: Partial<Record<LibDocType, string>> = { simulation: 'index:sims', glossary: 'index:glossary', 'index-section': 'index:toc' };
    const section = sections[typeFilter];
    const doc = section ? idx.byId.get(section) : undefined;
    if (doc) { const h = hitFor(doc, undefined, 'section', 1); return { ...out, hits: [h], ...(NAVIGATIONAL.has(intent) ? { direct: h } : {}) }; }
  }

  // Comparisons: resolve each side on its own.
  if (intent === 'compare') {
    const sides = rest.split(/\b(?:and|vs|versus|or|with|from|to)\b/).map((s) => s.trim()).filter((s) => contentTokens(s).length);
    if (sides.length >= 2) {
      const pa = parseCore(sides[0], idx), pb = parseCore(sides[1], idx);
      const a = bestSide(rank(pa, idx, intent, typeFilter, level)), b = bestSide(rank(pb, idx, intent, typeFilter, level));
      const all = rank(parseCore(rest, idx), idx, intent, typeFilter, level);
      const suggestions = [...new Set([...pa.suggestions, ...pb.suggestions])];
      if (a && b && a.doc.id !== b.doc.id) {
        const hits = [a, b, ...all.filter((h) => h.doc.id !== a.doc.id && h.doc.id !== b.doc.id)].slice(0, MAX_HITS);
        return { ...out, hits, compare: [a, b], suggestions, related: [] };
      }
      const hits = all.length ? all : [a, b].filter((h): h is LibHit => !!h);
      return finish({ ...out, hits, suggestions, notice: 'Could not find two different topics to compare.' }, idx);
    }
  }

  const parsed = parseCore(rest, idx);
  let hits = rank(parsed, idx, intent, typeFilter, level);

  if (intent === 'learn-before' && hits.length) {
    const target = hits.find((h) => h.doc.type === 'concept') ?? hits[0];
    const pre = (target.doc.prerequisites ?? []).map((s) => idx.byId.get(`concept:${s}`)).filter((d): d is LibDoc => !!d);
    if (pre.length) {
      hits = [...pre.map((d) => hitFor(d, level, `read before "${target.doc.title}"`, target.score)), target];
      return finish({ ...out, hits, suggestions: parsed.suggestions }, idx);
    }
    return finish({ ...out, hits: [target], suggestions: parsed.suggestions, notice: `No prerequisites are listed for "${target.doc.title}".` }, idx);
  }

  const res: LibResult = { ...out, hits, suggestions: parsed.suggestions };
  // With a type word, the margin is measured among docs of that type (they are listed first).
  const pool = typeFilter && hits[0]?.doc.type === typeFilter ? hits.filter((h) => h.doc.type === typeFilter) : hits;
  if (NAVIGATIONAL.has(intent) && pool.length && (pool.length === 1 || pool[0].score >= 1.5 * pool[1].score)) res.direct = pool[0];
  return finish(res, idx);
}

/** Adds related concepts when hits are few, and the no-result notice. */
function finish(res: LibResult, idx: CorpusIndex): LibResult {
  if (!res.hits.length) {
    return { ...res, notice: res.notice ?? `Nothing in Voyager matches "${res.query.trim()}".` };
  }
  if (res.hits.length < 3) {
    const top = res.hits[0].doc;
    const have = new Set(res.hits.map((h) => h.doc.id));
    const related: LibHit[] = [];
    for (const slug of [...(top.related ?? []), ...(top.prerequisites ?? [])]) {
      const d = idx.byId.get(`concept:${slug}`);
      if (d && !have.has(d.id)) { have.add(d.id); related.push(hitFor(d, undefined, `related to "${top.title}"`)); }
    }
    res.related = related;
  }
  return res;
}
