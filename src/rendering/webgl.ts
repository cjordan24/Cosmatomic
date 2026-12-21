/**
 * WebGL availability (Phase 32). The 3D scenes need WebGL; when the browser has none (or the address carries
 * `gl=off`, used by the browser tests and by anyone who prefers the flat view) they show a 2D drawing instead.
 */
let cached: boolean | null = null;

/** true when a WebGL context can be created in this browser (probed once) */
export function hasWebGL(): boolean {
  if (cached !== null) return cached;
  if (typeof document === 'undefined') return (cached = false);
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') ?? c.getContext('webgl');
    cached = !!gl;
    // release the probe context straight away; browsers cap the number of live contexts
    (gl as WebGLRenderingContext | null)?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch { cached = false; }
  return cached;
}

/** `gl=off` in the route query turns 3D off for this page */
export const webglDisabledByQuery = (query: URLSearchParams): boolean => query.get('gl') === 'off';
