/**
 * Storm cross-section model (Phase 32, Stage 8 — "From atmosphere to storm").
 *
 * An IDEALISED single-parcel model built only from relations the app already uses:
 *   - cloud base from the FAA/NWS spread rule (atmosphere.ts `cloudBase`), the NWS dry rate 9.8 °C/km below it and a
 *     constant moist rate above it (the same straight-line teaching model as #/meteorology/air?tab=stability);
 *   - the environment cools at a constant lapse rate up to the U.S. Standard Atmosphere 1976 tropopause (11 km
 *     geopotential) and is isothermal above it (the 1976 standard's 11–20 km layer has lapse rate 0);
 *   - buoyancy b = g (T_parcel − T_env) / T_env (temperatures in K), integrated with height:
 *     CIN below the level of free convection (LFC), CAPE from the LFC to the equilibrium level (EL);
 *   - parcel-theory updraft w(z) = √(2 E(z)), E = buoyant energy gained above the LFC; w_max = √(2 CAPE).
 *     This is the idealised upper bound of parcel theory: no mixing with surrounding air, no weight of water, no
 *     pressure forces. Real updrafts are weaker.
 *   - updraft tilt in a linear, one-direction wind profile u(z) = U z / H, a parcel rising at a steady mean speed
 *     w̄ = w_max / 2 drifts x(z) = U z² / (2 H w̄) downshear (kinematics of the stated profile only).
 *   - Bulk Richardson Number written as BRN = CAPE / (½ ΔU²) with ΔU = the shear slider (a simplification: the usual
 *     definition takes ΔU from layer-mean winds, which this model does not have).
 *
 * The life-cycle drawing rules (cloud-top growth, anvil length, downdraft and gust-front spread per stage) are
 * ILLUSTRATIVE choices for the drawing, not outputs of the parcel model. They are kept apart in `stageGeometry`.
 */
import { cloudBase, relHumidity, USSA } from './atmosphere';

export const DALR = 9.8;             // °C per km, NWS glossary
export const G0 = USSA.g0;           // m/s²
export const TROPOPAUSE_KM = USSA.layers[1][0] / 1000;  // 11 km (USSA 1976)
export const MODEL_TOP_KM = USSA.layers[2][0] / 1000;   // 20 km: top of the isothermal layer, top of this model
const DZ = 0.01;                     // km integration step

export interface CrossInputs {
  /** surface air temperature, °C */
  tC: number;
  /** surface dew point, °C (clamped to ≤ tC) */
  tdC: number;
  /** environmental lapse rate below the tropopause, °C/km */
  envLapse: number;
  /** moist (saturated) lapse rate above cloud base, °C/km */
  moistLapse: number;
  /** bulk vertical wind shear (difference in wind speed between the surface and the cloud top), m/s */
  shear: number;
}

export const BASELINE: CrossInputs = { tC: 30, tdC: 20, envLapse: 7.5, moistLapse: 6, shear: 15 };

export const clampInputs = (i: CrossInputs): CrossInputs => ({
  tC: Math.min(40, Math.max(0, i.tC)),
  tdC: Math.min(Math.min(40, Math.max(0, i.tC)), Math.max(-10, i.tdC)),
  envLapse: Math.min(12, Math.max(3, i.envLapse)),
  moistLapse: Math.min(9.2, Math.max(3.6, i.moistLapse)),
  shear: Math.min(40, Math.max(0, i.shear)),
});

/** environment temperature (°C) at height z km */
export const envTemp = (i: CrossInputs, z: number) => i.tC - i.envLapse * Math.min(z, TROPOPAUSE_KM);
/** parcel temperature (°C) at height z km, lifted from the surface */
export function parcelTemp(i: CrossInputs, z: number) {
  const lcl = cloudBase(i.tC, Math.min(i.tC, i.tdC)) / 1000;
  return z <= lcl ? i.tC - DALR * z : i.tC - DALR * lcl - i.moistLapse * (z - lcl);
}
/** buoyancy (m/s²) of the parcel at height z km */
export const buoyancy = (i: CrossInputs, z: number) => (G0 * (parcelTemp(i, z) - envTemp(i, z))) / (envTemp(i, z) + 273.15);

export type StabilityClass = 'absUnstable' | 'absStable' | 'condUnstable' | 'neutral';
/** NWS glossary classes, comparing the environment rate with the dry and moist rates (same rule as the air view). */
export function stabilityClass(i: CrossInputs): StabilityClass {
  if (i.envLapse > DALR) return 'absUnstable';
  if (i.envLapse < i.moistLapse) return 'absStable';
  if (i.envLapse === DALR || i.envLapse === i.moistLapse) return 'neutral';
  return 'condUnstable';
}

export interface Profile {
  inputs: CrossInputs;
  lclKm: number;
  /** level of free convection, km; null when the parcel never becomes warmer than its surroundings below the model top */
  lfcKm: number | null;
  /** equilibrium level (top of positive buoyancy), km; null when there is no LFC */
  elKm: number | null;
  /** true when the parcel is still buoyant at the model top (EL set to the top) */
  elCapped: boolean;
  cape: number;     // J/kg
  /** J/kg (positive number: energy needed to lift the parcel to its LFC); null when there is no LFC */
  cin: number | null;
  wMax: number;     // m/s, √(2 CAPE)
  rh: number;       // surface relative humidity 0–1
  stability: StabilityClass;
  /** heights (km) and buoyant energy above the LFC (J/kg), for w(z) */
  energy: { z: number; e: number }[];
}

/** Lift a parcel from the surface through the model column and integrate its buoyancy. */
export function liftParcel(raw: CrossInputs): Profile {
  const i = clampInputs(raw);
  const lclKm = cloudBase(i.tC, i.tdC) / 1000;
  const n = Math.round(MODEL_TOP_KM / DZ);
  let lfc: number | null = null, el: number | null = null, cape = 0, cin = 0, e = 0;
  const energy: { z: number; e: number }[] = [];
  for (let k = 0; k < n; k++) {
    const z0 = k * DZ, z1 = (k + 1) * DZ, zm = (z0 + z1) / 2;
    const b = buoyancy(i, zm), dE = b * DZ * 1000;
    if (lfc === null) {
      // the LFC is where a parcel above its cloud base first turns warmer than its surroundings
      if (zm > lclKm && b > 0) { lfc = z0; e = 0; }
      else if (b < 0) cin -= dE;
    }
    if (lfc !== null && el === null) {
      if (b <= 0) { el = z0; }
      else { cape += dE; e += dE; }
    }
    if (lfc !== null) energy.push({ z: z1, e: el === null ? e : Math.max(0, e) });
  }
  let elCapped = false;
  if (lfc !== null && el === null) { el = MODEL_TOP_KM; elCapped = true; }
  return {
    inputs: i, lclKm, lfcKm: lfc, elKm: el, elCapped,
    cape, cin: lfc === null ? null : cin, wMax: Math.sqrt(2 * cape),
    rh: relHumidity(i.tC, i.tdC), stability: stabilityClass(i), energy,
  };
}

/** Parcel-theory vertical speed (m/s) at height z km: √(2 E(z)), 0 outside the buoyant layer. */
export function parcelSpeedAt(p: Profile, z: number) {
  if (p.lfcKm === null || p.elKm === null || z <= p.lfcKm) return 0;
  const zz = Math.min(z, p.elKm);
  let e = 0;
  for (const s of p.energy) { if (s.z > zz + 1e-9) break; e = s.e; }
  return Math.sqrt(2 * Math.max(0, e));
}

/** Bulk Richardson Number CAPE / (½ ΔU²); Infinity with no shear, 0 with no CAPE. */
export const bulkRichardson = (cape: number, shear: number) => (shear > 0 ? cape / (0.5 * shear * shear) : cape > 0 ? Infinity : 0);
/** The NWS glossary's favourable range for supercells, 15–35 (quoted in the storms dataset). */
export const brnInSupercellRange = (brn: number) => brn >= 15 && brn <= 35;

/** Horizontal drift (km) of a rising parcel at height z km in the linear shear profile. */
export function updraftDriftKm(shear: number, wMax: number, topKm: number, z: number) {
  const wBar = wMax / 2;
  if (wBar <= 0 || topKm <= 0) return 0;
  const H = topKm * 1000, zz = Math.min(Math.max(0, z), topKm) * 1000;
  return (shear * zz * zz) / (2 * H * wBar) / 1000;
}
/** Tilt of the updraft from the vertical (degrees): atan(drift at the top / height). */
export function updraftTiltDeg(shear: number, wMax: number, topKm: number) {
  if (topKm <= 0) return 0;
  return (Math.atan(updraftDriftKm(shear, wMax, topKm, topKm) / topKm) * 180) / Math.PI;
}

/* ------------------------------------------------------------------ life cycle: ILLUSTRATIVE drawing rules */

export const STAGES = ['cumulus (developing)', 'mature', 'dissipating'] as const;
export const stageName = (s: number) => STAGES[Math.min(2, Math.max(0, Math.round(s)))];

export interface StageGeometry {
  stage: number;            // 0..2, continuous
  baseKm: number;           // cloud base
  topKm: number;            // cloud top
  /** relative strength used to draw the updraft (0–1); illustrative */
  updraft: number;
  /** relative strength used to draw the downdraft and rain (0–1); illustrative */
  downdraft: number;
  anvil: number;            // 0–1, how far the anvil has formed
  anvilKm: number;          // anvil height = EL
  anvilLengthKm: number;    // downshear length of the anvil
  driftKm: number;          // updraft top drift downshear (model kinematics)
  tiltDeg: number;
  precipXKm: number;        // centre of the rain shaft
  gustFrontKm: number;      // distance of the gust front from the rain shaft
  /** true when the model column has no free convection: a shallow cloud at most */
  shallow: boolean;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export function stageGeometry(p: Profile, rawStage: number): StageGeometry {
  const s = Math.min(2, Math.max(0, rawStage));
  const base = p.lclKm;
  const shallow = p.lfcKm === null || p.elKm === null || p.cape <= 0;
  const el = shallow ? base : (p.elKm as number);
  const growth = clamp01(s);                                  // the tower grows during stage 0 → 1
  const topKm = shallow ? base + 0.8 * growth : base + (el - base) * (0.35 + 0.65 * growth);
  const updraft = shallow ? 0.2 * (s <= 1 ? 1 : 2 - s) : s <= 1 ? 0.4 + 0.6 * s : Math.max(0.1, 1 - 0.9 * (s - 1));
  const downdraft = shallow ? 0 : s < 0.7 ? 0 : s <= 1 ? (s - 0.7) / 0.3 * 0.8 : 0.8 + 0.2 * (s - 1);
  const anvil = shallow ? 0 : clamp01((s - 0.6) / 0.4);
  const shear = p.inputs.shear;
  const driftKm = shallow ? 0 : updraftDriftKm(shear, p.wMax, topKm, topKm);
  const anvilLengthKm = anvil * (6 + 0.5 * shear) * (s > 1 ? 1 + 0.6 * (s - 1) : 1);
  return {
    stage: s, baseKm: base, topKm, updraft, downdraft, anvil, anvilKm: el, anvilLengthKm,
    driftKm, tiltDeg: shallow ? 0 : updraftTiltDeg(shear, p.wMax, topKm),
    precipXKm: driftKm * 0.6 + 4,
    gustFrontKm: downdraft > 0 ? 1 + 12 * Math.max(0, s - 0.8) : 0,
    shallow,
  };
}

/* ------------------------------------------------------------------ flow lines (x downshear km, z km) */

export type FlowId = 'inflow' | 'updraft' | 'anvil' | 'downdraft' | 'outflow';
export const FLOW_IDS: FlowId[] = ['inflow', 'updraft', 'anvil', 'downdraft', 'outflow'];
export interface FlowLine { id: FlowId; name: string; points: [number, number][]; present: boolean; basis: 'model' | 'schematic' }

export function flowLines(p: Profile, g: StageGeometry): FlowLine[] {
  const up: [number, number][] = [];
  for (let k = 0; k <= 24; k++) { const z = (g.topKm * k) / 24; up.push([g.shallow ? 0 : updraftDriftKm(p.inputs.shear, p.wMax, g.topKm, z), z]); }
  const topX = up[up.length - 1][0];
  const cut = g.stage > 1 ? Math.min(1, g.stage - 1) : 0;        // the gust front undercuts the inflow
  const inflowStart = -18 + 12 * cut;
  const inflow: [number, number][] = [[inflowStart, 0.3], [inflowStart / 2, 0.35], [-1.5, Math.min(0.6, g.baseKm * 0.5)], [0, Math.min(1, g.baseKm * 0.8)]];
  const anvil: [number, number][] = [[topX, g.topKm], [topX + g.anvilLengthKm * 0.35, g.anvilKm - 0.2], [topX + g.anvilLengthKm, g.anvilKm - 0.6]];
  const px = g.precipXKm, dTop = Math.max(g.baseKm + 1, g.topKm * 0.55);
  const down: [number, number][] = [[px - 0.5, dTop], [px, dTop * 0.55], [px + 0.3, g.baseKm * 0.5], [px + 0.6, 0.15]];
  const out: [number, number][] = [[px + 0.6, 0.15], [px + 0.6 + g.gustFrontKm * 0.5, 0.25], [px + 0.6 + g.gustFrontKm, 0.35]];
  const outBack: [number, number][] = [[px, 0.15], [px - g.gustFrontKm * 0.7, 0.3]];
  return [
    { id: 'inflow', name: 'Inflow (warm, moist air near the ground)', points: inflow, present: g.updraft > 0.15, basis: 'schematic' },
    { id: 'updraft', name: 'Updraft (rising parcel)', points: up, present: true, basis: 'model' },
    { id: 'anvil', name: 'Anvil outflow (at the equilibrium level)', points: anvil, present: g.anvil > 0, basis: 'schematic' },
    { id: 'downdraft', name: 'Downdraft and precipitation core', points: down, present: g.downdraft > 0, basis: 'schematic' },
    { id: 'outflow', name: 'Outflow and gust front', points: [...outBack.reverse(), ...out], present: g.gustFrontKm > 0, basis: 'schematic' },
  ];
}

/* ------------------------------------------------------------------ illustrative region tile */

/** Smooth procedural terrain height (km) on a 200 km tile, x and y in km from the centre. Illustrative, not a place. */
export function terrainKm(x: number, y: number) {
  const h = 0.25 + 0.18 * Math.sin(x / 23 + 0.7) * Math.cos(y / 31 - 0.4) + 0.12 * Math.sin((x + y) / 17) + 0.5 * Math.exp(-(((x + 60) / 25) ** 2) - (((y - 40) / 35) ** 2));
  return Math.max(0, h);
}
