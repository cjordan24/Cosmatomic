/**
 * Production science (Phase 27): the arithmetic behind cameras, wireless links, connection speed, storage and
 * computing as they are used in video, film and broadcast production. Pure functions, SI units unless named.
 * Every formula here is either a definition (bits = width × height × …) or a published law cited at its function;
 * the numbers fed into them come from the sourced dataset datasets/engineering/production.json.
 */
import { CONSTANTS } from '@/core/constants/constants';

const c = CONSTANTS.c.value, h = CONSTANTS.h.value;

// ------------------------------------------------------------------ light → electrons (camera sensor)
/** Photon energy E = hc/λ (J). */
export const photonEnergyJ = (lambdaM: number) => (h * c) / lambdaM;
/** Photons arriving on one pixel: irradiance (W/m²) × pixel area (m²) × exposure time (s) / photon energy. */
export const photonsOnPixel = (irradianceWm2: number, pitchM: number, exposureS: number, lambdaM: number) =>
  (irradianceWm2 * pitchM * pitchM * exposureS) / photonEnergyJ(lambdaM);
/** Photoelectrons collected: quantum efficiency × photons, clipped at the full-well capacity. */
export const electrons = (photons: number, qe: number, fullWell: number) => Math.min(fullWell, Math.max(0, qe * photons));
/**
 * Signal-to-noise ratio of one pixel: shot noise √S (photon arrivals are Poisson), read noise σ_r and, optionally,
 * dark-current electrons D. SNR = S / √(S + D + σ_r²).
 */
export const pixelSnr = (signalE: number, readNoiseE: number, darkE = 0) => (signalE <= 0 ? 0 : signalE / Math.sqrt(signalE + darkE + readNoiseE * readNoiseE));
/** Dynamic range of a pixel: full well / read noise, as a ratio, in dB (20 log₁₀) and in photographic stops (log₂). */
export function dynamicRange(fullWellE: number, readNoiseE: number) {
  const ratio = fullWellE / readNoiseE;
  return { ratio, dB: 20 * Math.log10(ratio), stops: Math.log2(ratio) };
}
/** Digital number from an n-bit ADC with gain chosen so the full well just reaches the top code. */
export const adcCode = (signalE: number, fullWellE: number, bits: number) => Math.min(2 ** bits - 1, Math.round((signalE / fullWellE) * (2 ** bits - 1)));

/** Bayer colour-filter array (US 3,971,065): which filter sits over pixel (row, col) in an RGGB tile. */
export type Cfa = 'R' | 'G' | 'B';
export const bayerAt = (row: number, col: number): Cfa => (row % 2 === 0 ? (col % 2 === 0 ? 'R' : 'G') : col % 2 === 0 ? 'G' : 'B');
/** Share of each colour in an n × m Bayer mosaic. */
export function bayerShares(rows: number, cols: number) {
  const n = { R: 0, G: 0, B: 0 };
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) n[bayerAt(r, k)]++;
  const t = rows * cols;
  return { R: n.R / t, G: n.G / t, B: n.B / t };
}

// ------------------------------------------------------------------ exposure
/** Exposure value at ISO 100 reference: EV = log₂(N²/t) (N = f-number, t = shutter time in s). */
export const exposureValue = (fNumber: number, shutterS: number) => Math.log2((fNumber * fNumber) / shutterS);
/** Shutter angle (degrees) ↔ exposure time for a rotary-shutter motion-picture camera: t = (angle/360) / fps. */
export const shutterTime = (angleDeg: number, fps: number) => angleDeg / 360 / fps;
/** Relative light reaching the sensor between two f-numbers (∝ 1/N²). */
export const lightRatio = (fromN: number, toN: number) => (fromN * fromN) / (toN * toN);

// ------------------------------------------------------------------ digital video data rate
export type Chroma = '4:4:4' | '4:2:2' | '4:2:0';
/** Samples per pixel averaged over the picture: one luma sample plus the chroma samples the scheme keeps. */
export const SAMPLES_PER_PIXEL: Record<Chroma, number> = { '4:4:4': 3, '4:2:2': 2, '4:2:0': 1.5 };
/** Uncompressed active-picture bit rate (bit/s) = width × height × samples per pixel × bit depth × frames per second. */
export const uncompressedBitRate = (width: number, height: number, fps: number, bitDepth: number, chroma: Chroma) =>
  width * height * SAMPLES_PER_PIXEL[chroma] * bitDepth * fps;
/** Bytes produced in a recording of `seconds` at `bitRate` bit/s. */
export const bytesFor = (bitRate: number, seconds: number) => (bitRate * seconds) / 8;
/** Compression ratio implied by a codec's bit rate against the uncompressed rate. */
export const compressionRatio = (uncompressed: number, coded: number) => uncompressed / coded;

// ------------------------------------------------------------------ connection speed
/** Time to move `bytes` over a link of `bitRate` bit/s (ideal, no protocol overhead). */
export const transferSeconds = (bytes: number, bitRate: number) => (bytes * 8) / bitRate;
/** Bandwidth-delay product (bits in flight): bottleneck rate (bit/s) × round-trip time (s) — RFC 6349 §2. */
export const bdpBits = (bitRate: number, rttS: number) => bitRate * rttS;
/** Most a single TCP connection can carry with receive window W bytes over round-trip time RTT: W·8 / RTT. */
export const windowLimitedRate = (windowBytes: number, rttS: number) => (windowBytes * 8) / rttS;
/** Achievable rate: the lesser of the link and the window limit. */
export const tcpRate = (linkBitRate: number, windowBytes: number, rttS: number) => Math.min(linkBitRate, windowLimitedRate(windowBytes, rttS));
/** One-way propagation delay through a medium of refractive index n (fibre ≈ 1.47 is a dataset value, not assumed here). */
export const propagationS = (distanceM: number, n = 1) => (distanceM * n) / c;

// ------------------------------------------------------------------ radio link
/** Wavelength of a radio frequency, λ = c/f (m). */
export const wavelength = (fHz: number) => c / fHz;
/** Free-space path loss between isotropic antennas (Friis): FSPL = 20 log₁₀(4π d f / c) dB. */
export const fsplDb = (distanceM: number, fHz: number) => 20 * Math.log10((4 * Math.PI * distanceM * fHz) / c);
/** Received power (dBm) = transmit power (dBm) + antenna gains (dBi) − path loss (dB). */
export const receivedDbm = (txDbm: number, gainsDbi: number, lossDb: number) => txDbm + gainsDbi - lossDb;
export const mwToDbm = (mW: number) => 10 * Math.log10(mW);
export const dbmToMw = (dBm: number) => 10 ** (dBm / 10);
/** Thermal noise power in bandwidth B at 290 K: kTB, in dBm. */
export const thermalNoiseDbm = (bandwidthHz: number, T = 290) => 10 * Math.log10((CONSTANTS.kB.value * T * bandwidthHz) / 1e-3);
/** FM channel number ↔ carrier (47 CFR §73.201: channel 201 = 88.1 MHz, 200 kHz steps). */
export const fmChannelMHz = (ch: number) => 88.1 + (ch - 201) * 0.2;

// ------------------------------------------------------------------ storage
/** Average rotational latency of a disk: half a revolution, 0.5 × 60 / rpm (s). */
export const rotationalLatencyS = (rpm: number) => 0.5 * (60 / rpm);
/** Distinct charge levels a flash cell must hold to store n bits: 2ⁿ. */
export const flashLevels = (bitsPerCell: number) => 2 ** bitsPerCell;
/** A capacity in decimal bytes (as drives are sold, 1 TB = 10¹² B) shown in binary units (1 TiB = 2⁴⁰ B, IEC/NIST). */
export const decimalToBinary = (bytes: number, power: number) => bytes / 2 ** (10 * power);
/** Hours of footage that fit in `bytes` at `bitRate` bit/s. */
export const hoursThatFit = (bytes: number, bitRate: number) => (bytes * 8) / bitRate / 3600;

// ------------------------------------------------------------------ computing speed
/** Instruction throughput = cores × clock (Hz) × instructions per cycle. */
export const instructionsPerSecond = (cores: number, clockHz: number, ipc: number) => cores * clockHz * ipc;
/** Amdahl (1967): speed-up on n processors when a fraction p of the work runs in parallel, 1 / ((1 − p) + p/n). */
export const amdahl = (p: number, n: number) => 1 / (1 - p + p / n);
/** Pixels a system must process each second to keep up with video: width × height × fps. */
export const pixelRate = (width: number, height: number, fps: number) => width * height * fps;
/** Real-time factor: frames processed per second divided by the footage frame rate (≥ 1 keeps up). */
export const realTimeFactor = (framesPerSecondProcessed: number, footageFps: number) => framesPerSecondProcessed / footageFps;
