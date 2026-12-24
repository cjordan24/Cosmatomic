/** Words of the openings (Phase 36). Lines are the ones the landing page already uses. The four environments keep their own
 *  heading, line and action, drawn inside the opening by EnvironmentView. */
export type ShellTab = 'home' | 'atomic' | 'cosmic' | 'spectral' | 'biologic' | 'engineering' | 'meteorology';
export const HERO_COPY: Record<ShellTab, { title: string; line: string; action: string }> = {
  home: { title: 'Voyager Ventures', line: 'A scientific sandbox from atoms to galaxies, living cells and the machines we build.', action: 'Choose a world' },
  atomic: { title: 'Atomic', line: 'Explore the building blocks of existence.', action: 'To the elements' },
  cosmic: { title: 'Cosmic', line: 'Explore the structure of the universe.', action: 'To the planets' },
  spectral: { title: 'Spectral', line: 'Waves, frequencies, radiation and energy.', action: 'To the spectrum' },
  biologic: { title: 'Biologic', line: 'Molecules, cells and the machinery of life.', action: 'To the sizes of life' },
  engineering: { title: 'Engineering', line: 'Logic, computers and the machines built on science.', action: 'To bits and logic' },
  meteorology: { title: 'Meteorology', line: 'Air, weather and the climates of worlds.', action: 'To the atmosphere' },
};
const TABS = Object.keys(HERO_COPY).filter((t) => t !== 'home') as ShellTab[];
/** the opening for a route: only the front page of a tab has one */
export const shellTab = (path: string[]): ShellTab | null => (path.length === 0 || path[0] === 'landing' ? 'home' : path.length === 1 && TABS.includes(path[0] as ShellTab) ? (path[0] as ShellTab) : null);
