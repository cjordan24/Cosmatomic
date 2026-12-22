/** The hash router: query updates, and the gap between a link click and its hashchange event. */
import { beforeAll, describe, expect, it } from 'vitest';

let r: typeof import('@/shared/router'), fire: () => void;
const loc = { hash: '#/cosmic/map?sel=earth' };
beforeAll(async () => {
  const on: (() => void)[] = []; fire = () => on.forEach((f) => f());
  Object.assign(globalThis, { window: { location: loc, addEventListener: (_: string, f: () => void) => on.push(f) }, history: { replaceState: (_: unknown, __: string, h: string) => { loc.hash = h.replace(/ /g, '%20'); } } });
  const { vi } = await import('vitest'); vi.resetModules();
  r = await import('@/shared/router');
});
describe('router', () => {
  it('setQuery changes, adds and removes keys, also when the browser respells the address', () => {
    r.setQuery({ z: '1.00' }); expect(loc.hash).toBe('#/cosmic/map?sel=earth&z=1.00');
    r.navigate('/cosmic/map?q=a b', { replace: true }); r.setQuery({ z: 2 }); expect(loc.hash).toBe('#/cosmic/map?q=a+b&z=2');
    r.setQuery({ q: null }); expect(loc.hash).toBe('#/cosmic/map?z=2');
  });
  it('a late update from the page being left does not undo a link click', () => {
    loc.hash = '#/cosmic/sandbox?do=compare'; // the click; hashchange has not fired yet
    r.setQuery({ z: '12.90' }); expect(loc.hash).toBe('#/cosmic/sandbox?do=compare');
    fire(); r.setQuery({ scenario: 'earth' }); expect(loc.hash).toBe('#/cosmic/sandbox?do=compare&scenario=earth');
  });
});
