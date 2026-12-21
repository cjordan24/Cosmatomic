/**
 * Phase 32 (Cosmic, Stage 8): the gravity-sandbox scenarios a Universe Map object can open.
 * Static data only (no physics), so the map can import it without loading the sandbox.
 *
 *   #/cosmic/sandbox?do=compare&scenario=<id>
 */
export interface ScenarioInfo {
  id: string;
  /** short name for pickers */
  name: string;
  /** the body whose orbit the comparison follows */
  subject: string;
  /** the body the subject's distance and period are measured from (null: the fixed starting barycentre) */
  centre: string | null;
  /** every body in the run, in order */
  bodies: string[];
  /** Universe Map object ids that open this scenario */
  mapIds: string[];
  provenance: 'derived' | 'hypothetical';
}

const PLANETS: [string, string][] = [
  ['mercury', 'Mercury'], ['venus', 'Venus'], ['earth', 'Earth'], ['mars', 'Mars'],
  ['jupiter', 'Jupiter'], ['saturn', 'Saturn'], ['uranus', 'Uranus'], ['neptune', 'Neptune'],
];

/** each planet with the Sun and one giant planet (Jupiter; Saturn for Jupiter itself) */
export const SCENARIOS: ScenarioInfo[] = [
  ...PLANETS.map(([id, name]): ScenarioInfo => {
    const partner = id === 'jupiter' ? 'saturn' : 'jupiter';
    return { id, name: `${name} around the Sun (with ${partner === 'jupiter' ? 'Jupiter' : 'Saturn'})`, subject: id, centre: 'sun', bodies: ['sun', id, partner], mapIds: [id], provenance: 'derived' };
  }),
  { id: 'binary', name: 'Binary star with a circumbinary planet (hypothetical)', subject: 'p', centre: null, bodies: ['a', 'b', 'p'], mapIds: [], provenance: 'hypothetical' },
];

export const DEFAULT_SCENARIO = 'earth';
export const getScenario = (id: string | null | undefined): ScenarioInfo => SCENARIOS.find((s) => s.id === id) ?? SCENARIOS.find((s) => s.id === DEFAULT_SCENARIO)!;
/** the scenario a Universe Map object can open, or null */
export const scenarioForMapObject = (mapId: string): ScenarioInfo | null => SCENARIOS.find((s) => s.mapIds.includes(mapId)) ?? null;
export const compareHref = (scenarioId: string) => `#/cosmic/sandbox?do=compare&scenario=${encodeURIComponent(scenarioId)}`;
