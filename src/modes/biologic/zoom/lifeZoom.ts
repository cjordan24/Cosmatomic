/**
 * The life zoom (Phase 29): eight animals from the whole body to organs, tissues and cells, every drawn size a quoted fact.
 *
 * Data: datasets/biology/life-zoom.json, built by scripts/ingestion/curated-life.ts from research/phase29. Each structure
 * carries the fact it is drawn from (or `derived` when its outline comes from a model extent or a schematic width) and the
 * ids of every quoted fact about it, including masses, volumes and counts that are listed but never turned into lengths.
 *
 * Layout (schematic; only the sizes are real): the body sits at the origin; compact organs stand in a row to its right,
 * largest first; long structures (unrolled guts, tubules, slabs, the metre-long neuron) are bars stacked below the body;
 * tissues and cells are nested at the centre of the nearest drawn structure that contains them, side by side.
 */
import data from '@datasets/biology/life-zoom.json';
import spriteData from '@datasets/biology/body-sprites.json';

export type AnimalId = 'human' | 'mouse' | 'chicken' | 'xenopus' | 'zebrafish' | 'octopus' | 'drosophila' | 'celegans';
export interface LifeFact {
  id: string; animal: string; level: string; structure: string; parent: string | null; quantity: string;
  value: number | null; range: [number, number] | null; unit: string; uncertainty: string | number | null;
  quote: string; where: string; source: string; specimen: string | null; note: string | null; m?: number;
}
export interface LifeDraw { w: number; h: number; shape: 'ellipse' | 'bar'; fact: string | null; rangeMid: boolean; derived: string | null }
export interface LifeStructure { id: string; animal: AnimalId; structure: string; level: 'body' | 'organ' | 'tissue' | 'cell'; parent: string | null; label: string; draw: LifeDraw | null; facts: string[]; sprites?: string[] }
export interface Sprite { file: string; bounds: [number, number, number, number]; pad: number; px: [number, number] }
export const SPRITES = (spriteData as unknown as { sprites: Record<string, Sprite> }).sprites;
/** Organs that sit inside the body picture without being a structure of their own (their model is shown for context). */
export const CONTEXT_SPRITES = ['large-intestine', 'small-intestine'];
const SKEL = SPRITES.skeleton.bounds, SKEL_C = [(SKEL[0] + SKEL[2]) / 2, (SKEL[1] + SKEL[3]) / 2];
/** Where a structure's pictures sit: centre of their union (metres from the body centre) and the uniform scale to its quoted size. */
export function spritePlacement(s: LifeStructure): { x: number; y: number; scale: number } | null {
  if (!s.sprites || !s.draw) return null;
  const b = s.sprites.map((n) => SPRITES[n].bounds), x0 = Math.min(...b.map((v) => v[0])), y0 = Math.min(...b.map((v) => v[1])), x1 = Math.max(...b.map((v) => v[2])), y1 = Math.max(...b.map((v) => v[3]));
  const scale = s.level === 'body' ? 1 : Math.max(s.draw.w, s.draw.h) / Math.max(x1 - x0, y1 - y0);
  return { x: (x0 + x1) / 2 - SKEL_C[0], y: (y0 + y1) / 2 - SKEL_C[1], scale };
}
export interface Placed { s: LifeStructure; x: number; y: number; w: number; h: number }

const D = data as unknown as { animals: { id: AnimalId; label: string; latin: string }[]; structures: LifeStructure[]; facts: Record<string, LifeFact> };
export const ANIMALS = D.animals;
export const LIFE_STRUCTURES = D.structures;
export const LIFE_FACTS = D.facts;
export const isAnimal = (a: string | null): a is AnimalId => !!a && ANIMALS.some((x) => x.id === a);
export const structuresOf = (a: AnimalId) => LIFE_STRUCTURES.filter((s) => s.animal === a);
export const lifeStructure = (id: string) => LIFE_STRUCTURES.find((s) => s.id === id) ?? null;

/** The nearest drawn structure that contains `s` (following quoted parents), or the body. */
export function anchorOf(s: LifeStructure): LifeStructure {
  const all = structuresOf(s.animal);
  let p = s.parent, guard = 0;
  while (p && p !== 'body' && guard++ < 10) {
    const hit = all.find((o) => o.structure === p);
    if (!hit) break;
    if (hit.draw) return hit;
    p = hit.parent;
  }
  return all.find((o) => o.structure === 'body')!;
}

const cache = new Map<AnimalId, Placed[]>();
/** Positions (metres, y up) of every drawn structure of one animal. Deterministic. */
export function layout(a: AnimalId): Placed[] {
  const hit = cache.get(a);
  if (hit) return hit;
  const all = structuresOf(a).filter((s) => s.draw);
  const body = all.find((s) => s.level === 'body')!;
  const B = body.draw!;
  const out: Placed[] = [{ s: body, x: 0, y: 0, w: B.w, h: B.h }];
  const placed = new Map<string, Placed>([[body.id, out[0]]]);
  // which structures go in the top-level row / bar stack, which are nested in an anchor
  const top: LifeStructure[] = [], nested: LifeStructure[] = [];
  for (const s of all) {
    if (s === body) continue;
    if (s.sprites) continue;
    // organs stand on their own; a tissue or cell does too when it is nearly as large as what contains it (the metre-long neuron)
    if (s.level === 'organ' || s.draw!.w > anchorOf(s).draw!.w * 0.8) top.push(s); else nested.push(s);
  }
  // organs with a model picture sit at their true place inside the body
  for (const s of all) { const sp = s !== body && s.sprites ? spritePlacement(s) : null; if (sp) { const p = { s, x: sp.x, y: sp.y, w: s.draw!.w, h: s.draw!.h }; out.push(p); placed.set(s.id, p); } }
  const bars = top.filter((s) => s.draw!.shape === 'bar').sort((x, y) => y.draw!.w - x.draw!.w);
  const row = top.filter((s) => s.draw!.shape !== 'bar').sort((x, y) => y.draw!.w - x.draw!.w);
  let cx = B.w / 2 + B.w * 0.12;
  for (const s of row) {
    const p = { s, x: cx + s.draw!.w / 2, y: 0, w: s.draw!.w, h: s.draw!.h };
    out.push(p); placed.set(s.id, p);
    cx += s.draw!.w + Math.max(s.draw!.w * 0.35, B.w * 0.04);
  }
  let cy = -B.h / 2 - B.h * 0.25;
  for (const s of bars) {
    const p = { s, x: -B.w / 2 + s.draw!.w / 2, y: cy - s.draw!.h / 2, w: s.draw!.w, h: s.draw!.h };
    out.push(p); placed.set(s.id, p);
    cy -= s.draw!.h + B.h * 0.12;
  }
  // nested: tissues before cells, so a cell can sit inside a placed tissue; siblings side by side at the anchor's centre
  const byAnchor = new Map<string, LifeStructure[]>();
  for (const s of nested) { const k = anchorOf(s).id; byAnchor.set(k, [...(byAnchor.get(k) ?? []), s]); }
  const LV = { body: 0, organ: 1, tissue: 2, cell: 3 };
  const queue = [...byAnchor.keys()];
  for (let i = 0; i < queue.length; i++) {
    const anc = placed.get(queue[i]);
    if (!anc) { queue.push(queue[i]); if (i > 200) break; continue; }
    const kids = byAnchor.get(queue[i])!.sort((x, y) => LV[x.level] - LV[y.level] || y.draw!.w - x.draw!.w);
    const gap = (k: LifeStructure) => k.draw!.w * 0.4;
    const total = kids.reduce((t, k) => t + k.draw!.w + gap(k), 0);
    let x = anc.x - total / 2;
    for (const k of kids) {
      const p = { s: k, x: x + k.draw!.w / 2, y: anc.y, w: k.draw!.w, h: k.draw!.h };
      out.push(p); placed.set(k.id, p);
      x += k.draw!.w + gap(k);
    }
  }
  cache.set(a, out);
  return out;
}

/** log10 of the view width that frames a structure (same 0.6 fill as the Phase 12 zoom). */
export const fitZ = (p: { w: number; h: number }) => Math.log10(Math.max(p.w, p.h * 4 / 3) / 0.6);
/** The box (centre and size, metres) holding every drawn structure of one animal: the default view. */
export function overview(a: AnimalId): { x: number; y: number; w: number; h: number } {
  const ps = layout(a);
  const minX = Math.min(...ps.map((p) => p.x - p.w / 2)), maxX = Math.max(...ps.map((p) => p.x + p.w / 2));
  const minY = Math.min(...ps.map((p) => p.y - p.h / 2)), maxY = Math.max(...ps.map((p) => p.y + p.h / 2));
  return { x: (minX + maxX) / 2, y: (minY + maxY) / 2, w: (maxX - minX) * 1.05, h: (maxY - minY) * 1.05 };
}
/** Zoom limits for one animal: from the whole layout down to framing its smallest drawn structure. */
export function zRange(a: AnimalId): [number, number] {
  const small = Math.min(...layout(a).map((p) => Math.max(p.w, p.h)));
  return [Math.log10(small / 0.6) - 0.3, fitZ(overview(a)) + 0.3];
}

const TO_UNIT: Record<string, string> = { 'µm^3': 'µm³', 'µm3': 'µm³', mm3: 'mm³', 'µm2': 'µm²' };
/** A fact's value as the source gives it: "12.1 cm (range 8.44–13.97)". */
export function formatFact(f: LifeFact): string {
  const u = TO_UNIT[f.unit] ?? f.unit;
  const v = f.value != null ? `${f.value.toLocaleString('en-GB', { maximumSignificantDigits: 6 })}` : '';
  const r = f.range ? `${f.range[0]}–${f.range[1]}` : '';
  const main = v ? `${v} ${u}` : r ? `${r} ${u}` : '—';
  return [main, v && r ? `(range ${r})` : '', typeof f.uncertainty === 'number' ? `± ${f.uncertainty} ${u}` : f.uncertainty ? `(${f.uncertainty})` : ''].filter(Boolean).join(' ');
}
