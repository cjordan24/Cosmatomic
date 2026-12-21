/** Phase 32, Stage 9 (biologic): every route/tab that has a 3D view, keyed by '<route>' or '<route>?tab=<tab>'. */
import type { RouteSpec } from './scene';
import * as A from './routesA';
import * as B from './routesB';

export const S9_SPECS: RouteSpec[] = [
  A.atlas, A.moleculesAmino, A.moleculesNucleic, A.moleculesCarbs, A.moleculesLipids, A.moleculesCode, A.proteins,
  A.cellsCompare, A.cellsScaling, A.membranesPotential, A.membranesBilayer, A.transportDiffusion, A.transportOsmosis, A.transportEnzymes,
  A.plantsPhotosynthesis, A.plantsMicrobes, A.bodyBoxes, B.movementBones, B.movementMuscle,
  B.circulationHeart, B.circulationFlow, B.circulationBlood, B.circulationLungs, B.nervesSpike, B.nervesConduction,
  B.systemsUrinary, B.systemsDigestive, B.systemsSkin, B.systemsReproductive, A.zoom,
  B.sensesEye, B.sensesColour, B.sensesHearing, B.sensesEcg,
  B.imagingTissue, B.imagingMicroscope, B.imagingXray, B.imagingUltrasound, B.imagingMri, B.imagingCompare,
];

export const specFor = (route: string, tab: string | null): RouteSpec | null => S9_SPECS.find((s) => s.route === route && (s.tab ?? null) === (tab ?? null)) ?? null;

/** the address of a spec's 3D view (only the keys it needs) */
export const entryOf = (s: RouteSpec) => `#/biologic/${s.route === 'atlas' ? '' : s.route}?${s.tab ? `tab=${s.tab}&` : ''}do=3d`;
