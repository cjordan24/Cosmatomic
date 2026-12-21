/**
 * Shareable simulation state in the address (Phase 32).
 *
 *   const q = useSimQuery();
 *   const [n, setN] = useState(() => q.num('n', 4));     // read once, when the view mounts
 *   useEffect(() => q.write({ n, c }), [n, c]);          // keep the address in step (no history entries)
 *
 * Reading at mount covers a fresh load, a reload, and Back/Forward across another page, because each of those mounts
 * the view with the address already set. It does NOT cover an address change while the view stays mounted (a pasted
 * or hand-edited address in the same tab, or Back/Forward between two such addresses): a view that must follow those
 * has to remount itself, as the Traditions pages do with useAddressEpoch. Only state that is safe to share goes here. Personal trial results (reaction times, memory
 * scores, estimates) must never be written to the address: keep them in React state.
 */
import { useMemo } from 'react';
import { setQuery, useRoute } from '@/shared/router';

export interface SimQuery {
  str(key: string, fallback: string, allowed?: readonly string[]): string;
  num(key: string, fallback: number, min?: number, max?: number): number;
  flag(key: string, fallback?: boolean): boolean;
  /** "xw30.zw-20" → { xw: 30, zw: -20 } (characters an address keeps as they are) */
  map(key: string): Record<string, number>;
  /** null or a value equal to `omit[key]` removes the key, so default states give clean addresses */
  write(patch: Record<string, string | number | boolean | null>, omit?: Record<string, string | number | boolean>): void;
}

export const encodeMap = (m: Record<string, number>): string | null => {
  const parts = Object.entries(m).filter(([k, v]) => /^[a-z]{1,4}$/.test(k) && Math.round(v) !== 0).map(([k, v]) => `${k}${Math.round(v)}`);
  return parts.length ? parts.join('.') : null;
};
export const decodeMap = (s: string | null): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const part of (s ?? '').split('.')) { const m = /^([a-z]{1,4})(-?\d{1,4})$/.exec(part); if (m) out[m[1]] = Number(m[2]); }
  return out;
};

export function readQuery(query: URLSearchParams): Omit<SimQuery, 'write'> {
  return {
    str: (key, fallback, allowed) => { const v = query.get(key); return v !== null && (!allowed || allowed.includes(v)) ? v : fallback; },
    num: (key, fallback, min = -Infinity, max = Infinity) => { const raw = query.get(key); const v = raw === null || raw === '' ? NaN : Number(raw); return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback; },
    flag: (key, fallback = false) => { const v = query.get(key); return v === null ? fallback : v === '1'; },
    map: (key) => decodeMap(query.get(key)),
  };
}

export function useSimQuery(): SimQuery {
  const { query } = useRoute();
  return useMemo(() => ({
    ...readQuery(query),
    write: (patch, omit = {}) => {
      const out: Record<string, string | number | null> = {};
      let changed = false;
      for (const [k, v] of Object.entries(patch)) {
        const val = v === null || v === omit[k] ? null : typeof v === 'boolean' ? (v ? '1' : '0') : v;
        out[k] = val;
        if ((val === null ? null : String(val)) !== query.get(k)) changed = true;
      }
      if (changed) setQuery(out);
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [query.toString()]);
}
