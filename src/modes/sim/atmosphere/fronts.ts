/**
 * Weather-front cross-section (T-C4). QUALITATIVE, pure model, no React.
 *
 * A vertical slice through a mid-latitude low, moving left → right over a fixed observer:
 *   [cold air] —cold front→ [warm sector] —warm front→ [cool air]
 * Relationships kept (NOAA JetStream “Air Masses” and “How to read Surface Weather Maps”; NWS Glossary):
 *  - at both fronts the denser cold/cool air stays underneath and the warm air is lifted over it;
 *  - the warm-front surface has a gentle slope → broad stratiform cloud and precipitation ahead of it;
 *  - the cold-front surface is much steeper → a narrow band of showers/thunderstorms along or just ahead of it;
 *  - cold fronts typically move faster than warm fronts and can catch up, lifting the warm air off the ground
 *    (an occlusion; the cold occlusion, where the cold air undercuts the cool air, is the common type).
 * Everything else is schematic: positions are in arbitrary “section units”, the vertical scale is exaggerated, and
 * slopes, speeds and band widths are chosen to show the contrast, not measured values.
 */

export type AirMass = 'cold' | 'warm' | 'cool';

export interface FrontParams {
  /** cold-front start position (section units) */
  xc0: number;
  /** warm-front start position (section units) */
  xw0: number;
  /** cold-front speed (section units per model second) */
  vc: number;
  /** warm-front speed (section units per model second); vc > vw lets the cold front catch up */
  vw: number;
  /** frontal-surface slopes (height per unit distance, schematic): cold steeper than warm */
  slopeCold: number;
  slopeWarm: number;
}

/** Schematic defaults: the cold-front slope is steeper and its speed higher than the warm front's. */
export const DEFAULT_FRONTS: FrontParams = { xc0: 10, xw0: 45, vc: 2.4, vw: 1.2, slopeCold: 0.5, slopeWarm: 0.12 };

/** width of the cumuliform band along/just ahead of the cold front, and extent of stratiform cloud ahead of the warm front */
export const CUMULIFORM_BAND = { behind: 1.5, ahead: 4 };
export const STRATIFORM_EXTENT = 30;
/** the part of the stratiform shield nearest the warm front where rain reaches the ground (schematic) */
export const WARM_RAIN_EXTENT = 12;

export interface FrontState {
  xc: number;
  xw: number;
  occluded: boolean;
  /** where the cold front met the warm front (only when occluded) */
  xo: number | null;
}

/** Front positions at model time t. After the cold front reaches the warm front, both move together at vc. */
export function frontsAt(t: number, p: FrontParams = DEFAULT_FRONTS): FrontState {
  const xcFree = p.xc0 + p.vc * t, xwFree = p.xw0 + p.vw * t;
  if (xcFree < xwFree) return { xc: xcFree, xw: xwFree, occluded: false, xo: null };
  const tMeet = (p.xw0 - p.xc0) / (p.vc - p.vw);
  const xo = p.xw0 + p.vw * tMeet;
  // cold occlusion: the cold air keeps pushing and undercuts the cool air; the surface boundary moves with it
  return { xc: xcFree, xw: xcFree, occluded: true, xo };
}

/** Time at which the cold front catches the warm front (Infinity if it never does). */
export const occlusionTime = (p: FrontParams = DEFAULT_FRONTS) => (p.vc > p.vw ? (p.xw0 - p.xc0) / (p.vc - p.vw) : Infinity);

/** Air mass at the ground at x. */
export function surfaceAirMass(x: number, s: FrontState): AirMass {
  if (x < s.xc) return 'cold';
  if (!s.occluded && x < s.xw) return 'warm';
  return 'cool';
}

/** Height of the cold-air (behind the cold front) and cool-air (ahead of the warm front) surfaces above x. */
export function frontSurfaceHeight(x: number, s: FrontState, p: FrontParams = DEFAULT_FRONTS): { cold: number; cool: number } {
  const cold = x < s.xc ? p.slopeCold * (s.xc - x) : 0;
  // ahead of the warm front the cool air deepens gently with distance
  const cool = x > s.xw ? p.slopeWarm * (x - s.xw) : 0;
  return { cold, cool };
}

/**
 * Height of the base of the warm air above x: zero in the warm sector, on top of the cold/cool wedges elsewhere.
 * Once occluded the warm air is lifted off the ground everywhere; the lift grows schematically with the distance
 * the cold front has travelled since the occlusion began.
 */
export function warmAirBase(x: number, s: FrontState, p: FrontParams = DEFAULT_FRONTS): number {
  const h = frontSurfaceHeight(x, s, p);
  if (!s.occluded) return Math.max(h.cold, h.cool);
  const lift = 0.5 + 0.5 * p.slopeWarm * Math.max(0, s.xc - (s.xo ?? s.xc));
  return Math.max(h.cold, h.cool, lift);
}

export type Cloud = 'none' | 'stratiform' | 'cumuliform';

/** Cloud type over x (schematic regions from the NOAA descriptions). Cumuliform wins where both overlap. */
export function cloudAt(x: number, s: FrontState): Cloud {
  if (x >= s.xc - CUMULIFORM_BAND.behind && x <= s.xc + CUMULIFORM_BAND.ahead) return 'cumuliform';
  if (x >= s.xw && x <= s.xw + STRATIFORM_EXTENT) return 'stratiform';
  return 'none';
}

export type ObserverPhase = 'ahead-of-warm-front' | 'warm-sector' | 'cold-front-passage' | 'behind-cold-front' | 'occlusion-passage';

/** What an observer standing at xObs experiences at this moment. */
export function observerPhase(xObs: number, s: FrontState): ObserverPhase {
  if (xObs >= s.xc - CUMULIFORM_BAND.behind && xObs <= s.xc + CUMULIFORM_BAND.ahead) return s.occluded ? 'occlusion-passage' : 'cold-front-passage';
  if (xObs < s.xc) return 'behind-cold-front';
  if (!s.occluded && xObs < s.xw) return 'warm-sector';
  return 'ahead-of-warm-front';
}

/**
 * The textbook sequence for an observer in the Northern Hemisphere, following NOAA JetStream's worked example
 * (“How to read Surface Weather Maps”). Wind directions are that example's, not a rule.
 */
export const PHASE_TEXT: Record<ObserverPhase, { label: string; weather: string; wind: string; air: string }> = {
  'ahead-of-warm-front': { label: 'Ahead of the warm front', weather: 'Clouds lower and thicken as the warm front approaches; hours of light to moderate rain.', wind: 'from the east (example)', air: 'cool air at the ground; warm air gliding up over it' },
  'warm-sector': { label: 'Warm sector', weather: 'Rain ends, skies become partly cloudy, temperatures rise.', wind: 'gusty from the south (example)', air: 'warm air at the ground' },
  'cold-front-passage': { label: 'Cold front passing', weather: 'A narrow line of showers or thunderstorms along or just ahead of the cold front.', wind: 'shifting', air: 'cold air undercutting the warm air and forcing it up abruptly' },
  'behind-cold-front': { label: 'Behind the cold front', weather: 'Rain ends, skies clear, temperatures fall.', wind: 'shifts to the northwest (example)', air: 'cold air at the ground' },
  'occlusion-passage': { label: 'Occluded front passing', weather: 'The cold front has caught the warm front; the warm air is lifted off the ground.', wind: 'shifting', air: 'cold air undercutting the cool air; warm air aloft only' },
};

/** Observer phases in the order a fixed observer meets them while the system moves past (no occlusion). */
export const PHASE_ORDER: ObserverPhase[] = ['ahead-of-warm-front', 'warm-sector', 'cold-front-passage', 'behind-cold-front'];

/**
 * A model time at which an observer at xObs is in `phase` (midpoint of that phase), or null if it never happens
 * before the occlusion. Used by the stage stepper.
 */
export function timeForPhase(phase: ObserverPhase, xObs: number, p: FrontParams = DEFAULT_FRONTS): number | null {
  const tOcc = occlusionTime(p);
  const ok = (t: number) => (t >= 0 && t < tOcc ? t : null);
  switch (phase) {
    case 'ahead-of-warm-front': {
      // warm front is between xObs − STRATIFORM_EXTENT and xObs; use the rainy part near the front
      const xw = xObs - WARM_RAIN_EXTENT / 2;
      return ok((xw - p.xw0) / p.vw);
    }
    case 'warm-sector': {
      // midway between the warm front passing and the cold-front band arriving
      const t1 = (xObs - p.xw0) / p.vw, t2 = (xObs - CUMULIFORM_BAND.ahead - p.xc0) / p.vc;
      return t2 > t1 ? ok((t1 + t2) / 2) : null;
    }
    case 'cold-front-passage': return ok((xObs - p.xc0) / p.vc);
    case 'behind-cold-front': return ok((xObs + CUMULIFORM_BAND.behind + 6 - p.xc0) / p.vc);
    case 'occlusion-passage': return Number.isFinite(tOcc) ? tOcc + 1 : null;
  }
}
