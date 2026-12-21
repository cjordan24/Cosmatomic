/**
 * Heart → vessel → blood cell (Phase 32, Stage 8, biologic): one journey with honest scale steps. Pure; no React.
 *
 * Sizes, each from data already in the app:
 *  - heart: the largest extent of the BodyParts3D heart model (datasets/biology/body.json, model measurement);
 *  - vessel: the ascending aorta's mean diameter, 3.09 cm (Hager et al. 2002, life-zoom fact `human-aorta-diameter`);
 *  - blood cell: a red blood cell, 7–8 µm (DOE "Scale of Things" chart, life-sizes.json), drawn at the geometric middle.
 * The view width at each step frames the object at 60 % of the width (the life zoom's `fitZ` rule).
 *
 * The heart's parts and the order blood passes through them are NHLBI's (physiology.json `path`); the split of that
 * path into a pulmonary and a systemic loop is this page's grouping of NHLBI's path. Chamber shapes and positions in
 * the 3D scene are schematic.
 */
import bodyData from '@datasets/biology/body.json';
import physiology from '@datasets/biology/physiology.json';
import { LIFE_FACTS } from '../zoom/lifeZoom';
import { lifeSize, reportCentre, formatLen } from '../atlas/lifeSizes';

export type StepId = 'heart' | 'vessel' | 'cell';
export interface JourneyStep { id: StepId; label: string; sizeM: number; sizeText: string; quantity: string; quote: string; source: string; provenance: 'observed' | 'derived' }

const heartModel = (bodyData as unknown as { organs: { id: string; model: { extentMm: number[] } }[] }).organs.find((o) => o.id === 'heart')!.model;
const aorta = LIFE_FACTS['human-aorta-diameter'];
const rbc = lifeSize('red-blood-cell')!.reports[0];
const heartM = Math.max(...heartModel.extentMm) / 1000;

export const JOURNEY: JourneyStep[] = [
  { id: 'heart', label: 'The heart', sizeM: heartM, sizeText: `${(heartM * 100).toFixed(1)} cm`, quantity: 'largest extent of the BodyParts3D heart model',
    quote: `BodyParts3D heart model: ${heartModel.extentMm.map((x) => (x / 10).toFixed(1)).join(' × ')} cm (model measurement, one adult model)`, source: 'bodyparts3d', provenance: 'derived' },
  { id: 'vessel', label: 'A vessel: the aorta', sizeM: aorta.m ?? aorta.value! / 100, sizeText: `${aorta.value} ${aorta.unit} (SD ${String(aorta.uncertainty).replace(/^SD /, '')})`, quantity: 'mean diameter of the ascending aorta',
    quote: aorta.quote, source: aorta.source, provenance: 'observed' },
  { id: 'cell', label: 'A red blood cell', sizeM: reportCentre(rbc), sizeText: '7–8 µm', quantity: 'diameter (drawn at the geometric middle of the range)',
    quote: rbc.quote, source: rbc.source, provenance: 'observed' },
];
export const STEP_IDS = JOURNEY.map((s) => s.id);
export const stepOf = (id: string | null): JourneyStep => JOURNEY.find((s) => s.id === id) ?? JOURNEY[0];

/** the view frames the object at 60 % of its width (same rule as the life zoom) */
export const FILL = 0.6;
export const viewWidth = (sizeM: number) => sizeM / FILL;
export const zOf = (s: JourneyStep) => Math.log10(viewWidth(s.sizeM));
export const Z_RANGE: [number, number] = [zOf(JOURNEY[JOURNEY.length - 1]), zOf(JOURNEY[0])];
/** the step whose framing is nearest a log10 view width (the continuous slider picks the scene this way) */
export function stepAtZ(z: number): JourneyStep {
  return JOURNEY.reduce((best, s) => (Math.abs(zOf(s) - z) < Math.abs(zOf(best) - z) ? s : best), JOURNEY[0]);
}

/** a scale bar: the largest 1, 2 or 5 × 10^k metres not longer than `maxFrac` of the view width */
export function scaleBar(viewW: number, maxFrac = 0.3): { metres: number; label: string; frac: number } {
  const target = viewW * maxFrac;
  const k = Math.floor(Math.log10(target));
  let metres = 10 ** k;
  for (const m of [5, 2, 1]) { if (m * 10 ** k <= target * (1 + 1e-9)) { metres = m * 10 ** k; break; } }
  return { metres, label: lengthLabel(metres), frac: metres / viewW };
}
/** a length in m, cm, or the life atlas's mm / µm / nm */
export function lengthLabel(m: number): string {
  if (m >= 1) return `${Number(m.toPrecision(3))} m`;
  if (m >= 0.01 * 0.9999) return `${Number((m * 100).toPrecision(3))} cm`;
  return formatLen(m, 3);
}
/** how many times smaller the next step's object is, and in powers of ten */
export function transition(from: JourneyStep, to: JourneyStep): { ratio: number; decades: number } {
  const ratio = from.sizeM / to.sizeM;
  return { ratio, decades: Math.log10(ratio) };
}
/** how many red blood cells, side by side, span the aorta's diameter (arithmetic of the two quoted sizes) */
export const cellsAcrossVessel = () => JOURNEY[1].sizeM / JOURNEY[2].sizeM;

// ---------------------------------------------------------------------------------------------------------------
// The heart's parts, NHLBI's path and the two loops

export interface HeartPart { id: string; label: string; kind: 'chamber' | 'vessel' | 'valve' | 'organ'; pathName: string | null }
export const HEART_PARTS: HeartPart[] = [
  { id: 'svc', label: 'Superior vena cava', kind: 'vessel', pathName: 'vena cava' },
  { id: 'ivc', label: 'Inferior vena cava', kind: 'vessel', pathName: 'vena cava' },
  { id: 'ra', label: 'Right atrium', kind: 'chamber', pathName: 'right atrium' },
  { id: 'tricuspid', label: 'Tricuspid valve', kind: 'valve', pathName: null },
  { id: 'rv', label: 'Right ventricle', kind: 'chamber', pathName: 'right ventricle' },
  { id: 'pa', label: 'Pulmonary artery', kind: 'vessel', pathName: 'pulmonary artery' },
  { id: 'lungs', label: 'Lungs (marker)', kind: 'organ', pathName: 'lungs' },
  { id: 'pv', label: 'Pulmonary veins', kind: 'vessel', pathName: 'pulmonary veins' },
  { id: 'la', label: 'Left atrium', kind: 'chamber', pathName: 'left atrium' },
  { id: 'mitral', label: 'Mitral valve', kind: 'valve', pathName: null },
  { id: 'lv', label: 'Left ventricle', kind: 'chamber', pathName: 'left ventricle' },
  { id: 'aorta', label: 'Aorta', kind: 'vessel', pathName: 'aorta' },
  { id: 'body', label: 'Rest of the body (marker)', kind: 'organ', pathName: null },
];
export const PART_IDS = HEART_PARTS.map((p) => p.id);
export const partOf = (id: string | null) => HEART_PARTS.find((p) => p.id === id) ?? null;

interface Quote { quote: string; source: string }
const H = (physiology as unknown as { heart: { path: string[]; pathQuotes: Quote[]; valves: Quote[]; output: Quote } }).heart;
/** NHLBI's path of blood through the heart, as stored in the app */
export const NHLBI_PATH: string[] = H.path;
export const PATH_QUOTES: Quote[] = H.pathQuotes;
export const VALVE_QUOTES: Quote[] = H.valves;

export type LoopId = 'none' | 'pulmonary' | 'systemic';
/** pulmonary: right ventricle → pulmonary artery → lungs → pulmonary veins → left atrium; systemic: the rest of the round trip */
export const LOOPS: Record<Exclude<LoopId, 'none'>, string[]> = {
  pulmonary: ['rv', 'pa', 'lungs', 'pv', 'la'],
  systemic: ['lv', 'aorta', 'body', 'svc', 'ivc', 'ra'],
};
export const loopOf = (id: string): Exclude<LoopId, 'none'> | null => (LOOPS.pulmonary.includes(id) ? 'pulmonary' : LOOPS.systemic.includes(id) ? 'systemic' : null);

/** a part's place in NHLBI's path (1-based), or null for parts the path does not name (valves, the body marker) */
export function pathIndex(id: string): number | null {
  const p = partOf(id);
  if (!p?.pathName) return null;
  const i = NHLBI_PATH.indexOf(p.pathName);
  return i < 0 ? null : i + 1;
}

export type Show = 'all' | 'isolate' | 'ghost';
export type PartState = 'solid' | 'ghost' | 'hidden';
/** how one part is drawn given the selection, the show mode and the hidden list */
export function partState(id: string, sel: string | null, show: Show, hidden: ReadonlySet<string>): PartState {
  if (hidden.has(id)) return 'hidden';
  if (!sel || id === sel || show === 'all') return 'solid';
  return show === 'isolate' ? 'hidden' : 'ghost';
}
