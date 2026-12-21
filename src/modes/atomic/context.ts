/**
 * Phase 32 (atomic): context hand-off between the periodic table, the atom viewer (element page) and the 3D lab.
 *
 * Every hand-off is an ordinary address, so it survives reload, Back and sharing:
 *   table   #/atomic?sel=26[&color=electronegativity]             the table with Fe selected (and its colour scheme)
 *   element #/atomic/element/26[?back=<return address>]            the atom viewer; `back` is where "Back to …" goes
 *   lab     #/atomic/lab?el=26&back=<return address>               the lab opens with Fe picked in the element palette
 *
 * `back` is only ever an address inside Atomic mode (checked by `safeBack`, also for nested return addresses), so a
 * crafted link cannot send the reader elsewhere. Pure functions: no DOM, no storage.
 */
export const MAX_Z = 118;

export const validZ = (z: unknown): number | null => {
  const n = typeof z === 'string' ? (z.trim() === '' ? NaN : Number(z)) : typeof z === 'number' ? z : NaN;
  return Number.isInteger(n) && n >= 1 && n <= MAX_Z ? n : null;
};

const withQuery = (path: string, q: Record<string, string | number | null | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== null && v !== undefined && v !== '') p.set(k, String(v));
  const s = p.toString();
  return s ? `${path}?${s}` : path;
};

/** The periodic table with an element selected; `color` keeps the table's colour scheme (omit for the default). */
export function tableHref(Z: number | null, color?: string | null): string {
  return withQuery('/atomic', { color: color ?? null, sel: Z !== null && validZ(Z) ? Z : null });
}

/** The atom viewer for Z. `back` (an Atomic address) is where its "Back to …" link returns. */
export function elementHref(Z: number, back?: string | null): string {
  return withQuery(`/atomic/element/${Z}`, { back: back ? safeBack(back, null) : null });
}

/** The 3D lab with Z picked in the element palette; `back` is where its "Back to …" link returns. */
export function labHref(Z: number, back: string): string {
  return withQuery('/atomic/lab', { el: Z, back: safeBack(back, `/atomic/element/${Z}`) });
}

/** The chamber with a curated reaction. */
export function chamberHref(rx?: string | null): string {
  return withQuery('/atomic/reactions', { do: 'chamber', rx: rx ?? null });
}

/**
 * A return address is accepted only if it is an Atomic-mode path (`/atomic`, `/atomic?…`, `/atomic/…`) without a
 * scheme, a second slash or a nested `back` (the chain stays one step long). Anything else gives `fallback`.
 */
export function safeBack(raw: string | null | undefined, fallback: string | null, depth = 0): string | null {
  if (!raw) return fallback;
  const s = raw.replace(/^#/, '');
  if (s.length > 800 || !/^\/atomic(?:[/?]|$)/.test(s)) return fallback;
  if (s.includes('//') || /[\s\\]/.test(s) || s.includes(':')) return fallback;
  const qi = s.indexOf('?');
  if (qi < 0) return s;
  const p = new URLSearchParams(s.slice(qi + 1));
  const inner = p.get('back');
  if (inner === null) return s;
  // a nested return address (element → lab → element → table) is kept if it is itself safe, up to three levels
  const ok = depth < 2 ? safeBack(inner, null, depth + 1) : null;
  if (ok) p.set('back', ok); else p.delete('back');
  const rest = p.toString();
  return s.slice(0, qi) + (rest ? `?${rest}` : '');
}

/** The current address as a path (for `back`), keeping its own return address so the chain can be walked back. */
export function currentPath(path: string[], query: URLSearchParams): string {
  const s = new URLSearchParams(query).toString();
  return `/${path.join('/')}${s ? `?${s}` : ''}`;
}

/** What a return address points at, for the link text: "Back to Iron", "Back to the periodic table". */
export function backLabel(back: string, nameOf: (Z: number) => string | undefined): string {
  const m = /^\/atomic\/element\/(\d+)/.exec(back);
  if (m) { const n = nameOf(Number(m[1])); return n ? `Back to ${n}` : 'Back to the element'; }
  if (/^\/atomic\/lab/.test(back)) return 'Back to the 3D lab';
  if (/^\/atomic(?:\?|$)/.test(back)) {
    const sel = validZ(new URLSearchParams(back.split('?')[1] ?? '').get('sel'));
    const n = sel ? nameOf(sel) : undefined;
    return n ? `Back to ${n} in the periodic table` : 'Back to the periodic table';
  }
  return 'Back';
}

/** The Game of Life experiment for Atomic mode (preset id = mode name, created by the integrator). */
export const ATOMIC_LIFE_HREF = '#/sim/game-of-life?p=atomic';
