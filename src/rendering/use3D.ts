/** true when this page should draw in 3D (WebGL exists and the address does not say `gl=off`) */
import { useRoute } from '@/shared/router';
import { hasWebGL, webglDisabledByQuery } from './webgl';

export function use3DAvailable(): boolean {
  const { query } = useRoute();
  return !webglDisabledByQuery(query) && hasWebGL();
}
