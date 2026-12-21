/**
 * Address form of the probe experiment (#/spectral/lab?do=probe&…). Shareable state only: source, medium, geometry
 * and the view. Values equal to the preset's default are left out, so the default state has a clean address.
 *
 *   src  sound | light        pm  medium id            pf  frequency (Hz, sound)   wl  vacuum wavelength (nm, light)
 *   ob   none | slit1 | slit2 | block                   ex, ey  emitter      ox, oy  obstacle centre     qx, qy  probe
 *   sw   slit width   sd  slit separation   bh  block height (cm for sound, nm for light)      fv  field | intensity
 */
import { DEFAULTS, sanitize, type ObstacleKind, type Preset, type ProbeConfig } from './probeModel';

export const PROBE_KEYS = ['src', 'pm', 'pf', 'wl', 'ob', 'ex', 'ey', 'ox', 'oy', 'sw', 'sd', 'bh', 'qx', 'qy', 'fv'] as const;

const NUM: [keyof ProbeConfig, string][] = [['f', 'pf'], ['wl', 'wl'], ['ex', 'ex'], ['ey', 'ey'], ['ox', 'ox'], ['oy', 'oy'], ['sw', 'sw'], ['sd', 'sd'], ['bh', 'bh'], ['qx', 'qx'], ['qy', 'qy']];
const OBSTACLES: ObstacleKind[] = ['none', 'slit1', 'slit2', 'block'];

export function decodeProbe(q: URLSearchParams): ProbeConfig {
  const preset: Preset = q.get('src') === 'light' ? 'light' : 'sound';
  const d = DEFAULTS[preset];
  const c: ProbeConfig = { ...d };
  const m = q.get('pm'); if (m) c.medium = m;
  const ob = q.get('ob'); if (ob && (OBSTACLES as string[]).includes(ob)) c.obstacle = ob as ObstacleKind;
  if (q.get('fv') === 'intensity') c.view = 'intensity';
  for (const [k, key] of NUM) {
    const raw = q.get(key);
    const v = raw === null || raw === '' ? NaN : Number(raw);
    if (Number.isFinite(v)) (c as unknown as Record<string, number>)[k] = v;
  }
  return sanitize(c);
}

const round = (k: keyof ProbeConfig, v: number) => (['ex', 'ey', 'ox', 'oy', 'qx', 'qy'].includes(k) ? Math.round(v * 1000) / 1000 : Math.round(v * 10) / 10);

/** A patch for setQuery / useSimQuery().write: null removes a key (default value). */
export function encodeProbe(c: ProbeConfig): Record<string, string | number | null> {
  const d = DEFAULTS[c.preset];
  const out: Record<string, string | number | null> = {
    src: c.preset === 'sound' ? null : c.preset,
    pm: c.medium === d.medium ? null : c.medium,
    ob: c.obstacle === d.obstacle ? null : c.obstacle,
    fv: c.view === d.view ? null : c.view,
  };
  for (const [k, key] of NUM) {
    const v = round(k, c[k] as number);
    out[key] = v === round(k, d[k] as number) ? null : v;
  }
  return out;
}

/** Address of the probe experiment for a configuration (for links). */
export function probeHref(c?: Partial<ProbeConfig>): string {
  const cfg = { ...DEFAULTS[c?.preset ?? 'sound'], ...c } as ProbeConfig;
  const q = new URLSearchParams({ do: 'probe' });
  for (const [k, v] of Object.entries(encodeProbe(cfg))) if (v !== null) q.set(k, String(v));
  return `#/spectral/lab?${q.toString()}`;
}
