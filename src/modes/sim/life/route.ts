/** Where a Game of Life experiment opens (kept apart from the heavy view so hubs can link without loading it). */
export const LIFE_SLUG = 'game-of-life';
/** `#/<environment>/game-of-life?p=<preset>`: in place, so the environment's top bar stays */
export const lifeRoute = (env: string, preset: string) => `#/${env}/${LIFE_SLUG}?p=${preset}`;
