/**
 * Atoms and molecules → the everyday object (Phase 30). Data: datasets/atomic/scale-chain.json, built by
 * scripts/ingestion/curated-scale.ts from research/phase30. Every drawn rung names the fact it is drawn from;
 * nucleus and atom rungs are derived (2 × a radius) and say so; items without a sourced size are listed, not drawn.
 */
import data from '@datasets/atomic/scale-chain.json';

export interface ScaleFact {
  id: string; item: string; level: string; structure: string; quantity: string; value: number | null; range: [number | null, number | null] | null;
  unit: string | null; uncertainty: string | number | null; quote: string | null; where: string; source: string; specimen?: string | null; basis?: string; note?: string | null;
}
export interface Rung { level: 'nucleus' | 'atom' | 'object'; label: string; m: number; fact: string; rangeMid: boolean; derived: string | null }
export interface ScaleItem { id: string; kind: 'element' | 'molecule'; Z: number | null; symbol: string; name: string; rungs: Rung[]; facts: string[]; uses: string[]; standIn: string[]; gaps: string[] }
const D = data as unknown as { items: ScaleItem[]; facts: Record<string, ScaleFact> };
export const SCALE_ITEMS = D.items;
export const SCALE_FACTS = D.facts;
export const scaleItem = (id: string | null) => SCALE_ITEMS.find((i) => i.id === id) ?? null;

/** Length with the unit that fits (fm … m). */
export function fmtM(m: number): string {
  const units: [number, string][] = [[1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm'], [1e-15, 'fm']];
  for (const [f, u] of units) if (m >= f * 0.9999) return `${Number((m / f).toPrecision(3))} ${u}`;
  return `${m.toExponential(2)} m`;
}
export function formatScaleFact(f: ScaleFact): string {
  if (f.unit === 'rank') return f.value != null ? `rank ${f.value}` : 'ranked statement; see the quotation';
  if (f.value == null && !f.range) return 'figure is in the quotation';
  const v = f.value != null ? String(f.value) : `${f.range![0] ?? '…'}–${f.range![1] ?? '…'}`;
  return `${v}${f.unit ? ` ${f.unit}` : ''}${typeof f.uncertainty === 'number' ? ` ± ${f.uncertainty}` : ''}`;
}
/** log10 view width that frames a length at 60% of the view (the universe map's technique, as in lifeZoom.fitZ). */
export const fitZ = (m: number) => Math.log10(m / 0.6);
/** Zoom limits for one item: from framing its smallest rung to framing its largest. */
export function zRange(it: ScaleItem): [number, number] {
  const ms = it.rungs.map((r) => r.m);
  return [fitZ(Math.min(...ms)) - 0.3, fitZ(Math.max(...ms)) + 0.3];
}
export const LEVEL_COLOR: Record<Rung['level'], string> = { nucleus: '#ff9d6e', atom: '#7df9ff', object: '#e8e2d0' };
