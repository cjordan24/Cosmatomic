/** Simple arithmetic behind the data-centre, cloud and language-model-hardware tabs. Pure functions. */
import { HOURS_PER_YEAR } from './datacentre';

/** Water withdrawn in a year (litres) by a constant IT load: MW → kWh × WUE (L per kWh of IT load). */
export const waterLitresPerYear = (itMW: number, wue: number) => itMW * 1000 * HOURS_PER_YEAR * wue;

/** Extra capacity (fraction) that lets n equal zones carry the full load after one is lost: n/(n − 1) − 1. */
export const spareForOneZone = (zones: number) => zones / (zones - 1) - 1;
/** Load on each working zone, as a fraction of what it can carry, when each zone can carry 1/(n − 1) of the total. */
export const zoneLoad = (zones: number, failed: number) => (failed >= zones ? 0 : (zones - 1) / (zones - failed));

/** Number of ways to choose k of n (shuffle shards). */
export const combinations = (n: number, k: number) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); };

/** Bytes per parameter; the 4-bit value uses NVIDIA's “approximately 3.5x” saving over FP16, which includes its scale factors. */
export const BYTES = { fp16: 2, fp8: 1, nvfp4: 2 / 3.5 } as const;
export type Format = keyof typeof BYTES;
/** Size of the weights in GB for `billions` of parameters. */
export const weightsGB = (billions: number, f: Format) => billions * BYTES[f];
/** Fewest chips whose memory holds the weights alone. */
export const chipsForWeights = (gb: number, chipGB: number) => Math.max(1, Math.ceil(gb / chipGB - 1e-9));
/**
 * Upper limit on tokens per second for ONE answer from a dense model, if each token reads every weight once and memory
 * is the only limit: total bandwidth ÷ size of the weights. Real systems are slower, and serve many answers at once.
 */
export const tokenCeiling = (chips: number, tbPerS: number, gb: number) => (chips * tbPerS * 1000) / gb;
