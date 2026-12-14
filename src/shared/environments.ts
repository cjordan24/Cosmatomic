/**
 * Phase 31 (Gate 31A): the four interdisciplinary exploration environments. One list, read by the router (App.tsx),
 * the landing portals, the top bar, the relationship explorer's colours and the Librarian's navigation corpus, so
 * adding or renaming an environment happens in one place. Their content (sections, concept links, simulations,
 * reused views) lives in src/modes/environments/<id>.ts and is lazy-loaded with the environment.
 *
 * These are environments, not disciplines: TIME, for example, draws on physics, biology, psychology, history and
 * philosophy concepts from the one knowledge registry (src/shared/knowledge).
 */
export type EnvironmentId = 'time' | 'dimensions' | 'perception' | 'traditions';

export interface EnvironmentMeta {
  id: EnvironmentId;
  /** top-bar / portal name */
  label: string;
  /** full title */
  title: string;
  tagline: string;
  colour: string;
}

export const ENVIRONMENTS: EnvironmentMeta[] = [
  { id: 'time', label: 'TIME', title: 'Time', tagline: 'Clocks, spacetime, entropy, body clocks and felt time.', colour: '#d4e157' },
  { id: 'dimensions', label: 'DIMENSIONS', title: 'Alternate Dimensions', tagline: 'Higher geometry, quantum puzzles and what lies beyond the senses.', colour: '#ea80fc' },
  { id: 'perception', label: 'PERCEPTION', title: 'Psychology & Perception', tagline: 'How brains build experience, memory and belief.', colour: '#ff8a80' },
  { id: 'traditions', label: 'TRADITIONS', title: 'Magic, Religion, Sorcery & Mysticism', tagline: 'Ritual, myth and belief, studied through the historical record.', colour: '#d2b48c' },
];

export const ENVIRONMENT_IDS: EnvironmentId[] = ENVIRONMENTS.map((e) => e.id);
export const isEnvironment = (mode: string | undefined): mode is EnvironmentId => !!mode && (ENVIRONMENT_IDS as string[]).includes(mode);
export const environmentMeta = (id: EnvironmentId): EnvironmentMeta => ENVIRONMENTS.find((e) => e.id === id)!;
