/**
 * Phase 27 — production-science arithmetic (src/core/computing/production.ts) against hand-checked values.
 */
import { describe, expect, it } from 'vitest';
import {
  adcCode, amdahl, bayerAt, bayerShares, bdpBits, bytesFor, decimalToBinary, dynamicRange, electrons, exposureValue, flashLevels, fmChannelMHz, fsplDb,
  hoursThatFit, instructionsPerSecond, lightRatio, photonEnergyJ, photonsOnPixel, pixelRate, pixelSnr, propagationS, receivedDbm, rotationalLatencyS,
  shutterTime, tcpRate, thermalNoiseDbm, transferSeconds, uncompressedBitRate, wavelength, windowLimitedRate,
} from '@/core/computing/production';

describe('light → electrons', () => {
  it('a 550 nm photon carries 3.612 × 10⁻¹⁹ J (2.254 eV)', () => {
    expect(photonEnergyJ(550e-9)).toBeCloseTo(3.6118e-19, 22);
    expect(photonEnergyJ(550e-9) / 1.602176634e-19).toBeCloseTo(2.2543, 3);
  });
  it('photons on a 4 µm pixel: 1 mW/m² for 1/50 s at 550 nm ≈ 885 photons', () => {
    expect(photonsOnPixel(1e-3, 4e-6, 1 / 50, 550e-9)).toBeCloseTo(886.0, 0);
  });
  it('quantum efficiency and full-well clipping', () => {
    expect(electrons(1000, 0.6, 30000)).toBe(600);
    expect(electrons(1e6, 0.6, 30000)).toBe(30000);
  });
  it('SNR: shot-noise limited → √S; read noise dominates at low light', () => {
    expect(pixelSnr(10000, 0)).toBeCloseTo(100, 10);
    expect(pixelSnr(4, 3)).toBeCloseTo(4 / Math.sqrt(13), 12);
    expect(pixelSnr(0, 3)).toBe(0);
  });
  it('dynamic range of 30 000 e⁻ / 3 e⁻ = 10 000:1 = 80 dB = 13.29 stops', () => {
    const d = dynamicRange(30000, 3);
    expect(d.ratio).toBe(10000);
    expect(d.dB).toBeCloseTo(80, 10);
    expect(d.stops).toBeCloseTo(13.2877, 4);
  });
  it('ADC codes span 0 … 2ⁿ − 1', () => {
    expect(adcCode(30000, 30000, 12)).toBe(4095);
    expect(adcCode(0, 30000, 12)).toBe(0);
    expect(adcCode(15000, 30000, 8)).toBe(128);
  });
  it('Bayer RGGB: half green, a quarter red and a quarter blue', () => {
    expect([bayerAt(0, 0), bayerAt(0, 1), bayerAt(1, 0), bayerAt(1, 1)]).toEqual(['R', 'G', 'G', 'B']);
    expect(bayerShares(8, 8)).toEqual({ R: 0.25, G: 0.5, B: 0.25 });
  });
});

describe('exposure', () => {
  it('EV: f/1 at 1 s = 0; f/16 at 1/125 ≈ 15', () => {
    expect(exposureValue(1, 1)).toBe(0);
    expect(exposureValue(16, 1 / 125)).toBeCloseTo(14.97, 2);
  });
  it('a 180° shutter at 24 fps exposes each frame for 1/48 s', () => {
    expect(shutterTime(180, 24)).toBeCloseTo(1 / 48, 12);
  });
  it('one stop: f/2.8 → f/4 halves the light (≈ 0.49)', () => {
    expect(lightRatio(2.8, 4)).toBeCloseTo(0.49, 2);
    expect(lightRatio(4, 2.8)).toBeCloseTo(2.04, 2);
  });
});

describe('video data rate', () => {
  it('1920 × 1080, 4:2:2, 10-bit, 30000/1001 fps active picture ≈ 1.243 Gb/s', () => {
    expect(uncompressedBitRate(1920, 1080, 30000 / 1001, 10, '4:2:2')).toBeCloseTo(1.2429e9, -6);
  });
  it('3840 × 2160 4:2:0 8-bit 24 fps ≈ 2.389 Gb/s; 4:4:4 doubles 4:2:0', () => {
    expect(uncompressedBitRate(3840, 2160, 24, 8, '4:2:0')).toBeCloseTo(2.38879e9, -5);
    expect(uncompressedBitRate(100, 100, 1, 8, '4:4:4') / uncompressedBitRate(100, 100, 1, 8, '4:2:0')).toBe(2);
  });
  it('an hour at 100 Mb/s is 45 GB', () => {
    expect(bytesFor(100e6, 3600)).toBe(45e9);
  });
  it('pixel rate of UHD at 60 fps is 497.7 million per second', () => {
    expect(pixelRate(3840, 2160, 60)).toBe(497_664_000);
  });
});

describe('connection speed', () => {
  it('45 GB at 20 Mb/s upload takes 5 hours; at 1 Gb/s, 6 minutes', () => {
    expect(transferSeconds(45e9, 20e6) / 3600).toBeCloseTo(5, 12);
    expect(transferSeconds(45e9, 1e9) / 60).toBeCloseTo(6, 12);
  });
  it('bandwidth-delay product: 100 Mb/s × 50 ms = 5 Mbit (625 kB) in flight', () => {
    expect(bdpBits(100e6, 0.05)).toBeCloseTo(5e6, 6);
  });
  it('a 65 535-byte window over 100 ms caps TCP at 5.24 Mb/s whatever the link', () => {
    expect(windowLimitedRate(65535, 0.1)).toBeCloseTo(5.2428e6, -1);
    expect(tcpRate(1e9, 65535, 0.1)).toBeCloseTo(5.2428e6, -1);
    expect(tcpRate(1e6, 65535, 0.1)).toBe(1e6);
  });
  it('light needs 3.34 ms to cross 1000 km of vacuum', () => {
    expect(propagationS(1e6) * 1e3).toBeCloseTo(3.3356, 4);
  });
});

describe('radio link', () => {
  it('2.4 GHz has a 12.5 cm wavelength; FSPL over 1 km is 100.05 dB', () => {
    expect(wavelength(2.4e9)).toBeCloseTo(0.12491, 5);
    expect(fsplDb(1000, 2.4e9)).toBeCloseTo(100.05, 2);
  });
  it('doubling distance adds 6.02 dB of path loss', () => {
    expect(fsplDb(200, 5.8e9) - fsplDb(100, 5.8e9)).toBeCloseTo(6.0206, 4);
  });
  it('kTB at 290 K: −173.98 dBm in 1 Hz, −100.98 dBm in 20 MHz', () => {
    expect(thermalNoiseDbm(1)).toBeCloseTo(-173.98, 2);
    expect(thermalNoiseDbm(20e6)).toBeCloseTo(-100.97, 1);
  });
  it('link budget: 20 dBm + 4 dBi − 100 dB = −76 dBm', () => {
    expect(receivedDbm(20, 4, 100)).toBe(-76);
  });
  it('FM channels 201 … 300 run from 88.1 to 107.9 MHz', () => {
    expect(fmChannelMHz(201)).toBeCloseTo(88.1, 10);
    expect(fmChannelMHz(300)).toBeCloseTo(107.9, 10);
  });
});

describe('storage and computing', () => {
  it('average rotational latency: 7200 rpm → 4.17 ms; 5400 → 5.56 ms; 15000 → 2 ms', () => {
    expect(rotationalLatencyS(7200) * 1e3).toBeCloseTo(4.1667, 4);
    expect(rotationalLatencyS(5400) * 1e3).toBeCloseTo(5.5556, 4);
    expect(rotationalLatencyS(15000) * 1e3).toBeCloseTo(2, 10);
  });
  it('flash levels: SLC 2, MLC 4, TLC 8, QLC 16', () => {
    expect([1, 2, 3, 4].map(flashLevels)).toEqual([2, 4, 8, 16]);
  });
  it('a 1 TB drive holds 0.909 TiB (931.3 GiB)', () => {
    expect(decimalToBinary(1e12, 4)).toBeCloseTo(0.90949, 5);
    expect(decimalToBinary(1e12, 3)).toBeCloseTo(931.32, 2);
  });
  it('2 TB holds 44.4 hours at 100 Mb/s', () => {
    expect(hoursThatFit(2e12, 100e6)).toBeCloseTo(44.44, 2);
  });
  it('Amdahl: 95 % parallel → 20× at most; 16 cores give 9.14×', () => {
    expect(amdahl(0.95, 1e12)).toBeCloseTo(20, 6);
    expect(amdahl(0.95, 16)).toBeCloseTo(9.1429, 4);
    expect(amdahl(0, 64)).toBe(1);
  });
  it('8 cores × 3 GHz × 4 IPC = 96 billion instructions per second', () => {
    expect(instructionsPerSecond(8, 3e9, 4)).toBe(96e9);
  });
});
