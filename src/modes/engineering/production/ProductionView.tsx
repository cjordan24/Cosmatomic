/**
 * Production science — #/engineering/production?tab=light|wireless|internet|storage|compute   (Phase 27)
 *
 * The science under video, film and broadcast production, from the photon at the lens to the file in the archive.
 *  light     photons → electrons in a sensor pixel (QE, full well, read noise, SNR, dynamic range, ADC), the Bayer mosaic,
 *            and film (silver halides in gelatin, dye layers, bases, 24 frames per second): med=digital|film
 *  wireless  where wireless microphones, wireless video links, AM/FM radio and television sit in the spectrum (47 CFR,
 *            FCC), how they modulate, and a free-space link budget: f (MHz), p (dBm), d (m), bw (MHz)
 *  internet  digital video data rates (ITU-R BT.709/BT.2020 parameters, chroma subsampling) and what a connection speed,
 *            latency and the TCP window mean for moving footage (FCC, RFC 6349, RFC 7323)
 *  storage   hard disks, flash and archives (NIST SP 800-88, NIST binary prefixes, Library of Congress, NARA)
 *  compute   clock, cores, instructions per cycle and Amdahl's law against the pixel rate video demands
 * Every value comes from datasets/engineering/production.json (fact id → quote, location, source); arithmetic is in
 * src/core/computing/production.ts. Readings: the quoted encyclopedia entries of category "production" for each tab.
 */
import { navigate, setQuery, useRoute } from '@/shared/router';
import { KV, Panel, ProvenanceBadge } from '@/ui/components';
import { SourceLinks } from '@/ui/SourcesView';
import { RelatedLinks } from '@/ui/RelatedLinks';
import { LinePlot } from '@/ui/plots';
import { DepthSwitch, AtDepth } from '@/ui/Depth';
import { EncyclopediaBio } from '@/ui/Encyclopedia';
import { formatSig } from '@/core/units/units';
import { ENTRIES, useEncyclopedia } from '@/shared/encyclopedia/encyclopedia';
import { shannonCapacity } from '@/core/computing/network';
import {
  adcCode, amdahl, bayerShares, bdpBits, bytesFor, decimalToBinary, dynamicRange, electrons, flashLevels, fsplDb, hoursThatFit, instructionsPerSecond,
  photonsOnPixel, pixelRate, pixelSnr, receivedDbm, rotationalLatencyS, shutterTime, tcpRate, thermalNoiseDbm, transferSeconds, uncompressedBitRate,
  wavelength, windowLimitedRate, type Chroma,
} from '@/core/computing/production';
import { BayerMosaic, DiskDrive, FilmLayers, FlashCell, PixelSection } from './illustrations';
import data from '@datasets/engineering/production.json';
import { EngS9 } from '../s9/EngS9';
import { sig } from '../s9/prims';
import { computeScene, internetScene, lightScene, storageScene, wirelessScene } from '../s9/scenes';

export interface Fact { value: number | string | number[] | null; unit: string | null; quote: string; where: string; source: string; note?: string }
const D = data as unknown as { facts: Record<string, Fact> };
/** A sourced fact by id; throws in development if the id is missing (the tests check every id used here). */
export const fact = (id: string): Fact => { const f = D.facts[id]; if (!f) throw new Error(`production fact missing: ${id}`); return f; };
const fv = (id: string) => Number(fact(id).value);

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const num = (q: URLSearchParams, k: string, d: number, a: number, b: number) => { const v = Number(q.get(k)); return q.has(k) && Number.isFinite(v) ? clamp(v, a, b) : d; };
const ON = '#ff8a65', CY = '#7df9ff', GO = '#f5c76b';
const rate = (r: number) => (r >= 1e9 ? `${formatSig(r / 1e9, 3)} Gb/s` : r >= 1e6 ? `${formatSig(r / 1e6, 3)} Mb/s` : r >= 1e3 ? `${formatSig(r / 1e3, 3)} kb/s` : `${formatSig(r, 3)} b/s`);
const bytes = (b: number) => (b >= 1e12 ? `${formatSig(b / 1e12, 3)} TB` : b >= 1e9 ? `${formatSig(b / 1e9, 3)} GB` : b >= 1e6 ? `${formatSig(b / 1e6, 3)} MB` : `${formatSig(b / 1e3, 3)} kB`);
const dur = (s: number) => (s >= 86400 ? `${formatSig(s / 86400, 3)} days` : s >= 3600 ? `${formatSig(s / 3600, 3)} h` : s >= 60 ? `${formatSig(s / 60, 3)} min` : s >= 1 ? `${formatSig(s, 3)} s` : `${formatSig(s * 1e3, 3)} ms`);

/** “quote” (where) [source] for one fact. */
function Q({ id }: { id: string }) {
  const f = fact(id);
  return <>“{f.quote}” <span className="note">({f.where}{f.note ? `; ${f.note}` : ''})</span> <SourceLinks ids={[f.source]} /></>;
}
/** Table of sourced values with their quotes, for the Research depth. */
function FactTable({ ids, label }: { ids: string[]; label: string }) {
  return (
    <table className="table-mini" aria-label={label} style={{ fontSize: 12 }}>
      <thead><tr><th>Value</th><th>Quoted from the source</th></tr></thead>
      <tbody>{ids.map((id) => { const f = fact(id); return <tr key={id}><td style={{ whiteSpace: 'nowrap' }}>{Array.isArray(f.value) ? f.value.join('–') : f.value ?? '—'} {f.unit ?? ''}</td><td>“{f.quote}” <span className="note">{f.where}</span> <SourceLinks ids={[f.source]} />{f.note && <div className="note">{f.note}</div>}</td></tr>; })}</tbody>
    </table>
  );
}
/** The quoted encyclopedia readings for a tab. */
function Readings({ tab, what }: { tab: string; what: string }) {
  const list = ENTRIES.filter((e) => e.category === 'production' && e.entity === `instrument:production-${tab}`);
  return list.length ? <EncyclopediaBio entries={list} what={what} /> : null;
}
function ReadingChips({ tab }: { tab: string }) {
  const list = ENTRIES.filter((e) => e.category === 'production' && e.entity === `instrument:production-${tab}`);
  return (
    <>
      <div className="section-title">Readings ({list.length})</div>
      <div className="chip-row" style={{ gap: 6, flexWrap: 'wrap' }}>{list.map((e) => <button key={e.id} className="chip" onClick={() => setQuery({ enc: e.id })}>{e.title}</button>)}</div>
    </>
  );
}

// ======================================================================== light → image
const QE_PRESETS = ['qe-cmos-photodiode-570nm', 'qe-cmos-photodiode-470nm', 'qe-cmos-photodiode-640nm', 'qe-xray-cmos-detector-540nm'];
function LightTab() {
  const { query } = useRoute();
  const med = query.get('med') === 'film' ? 'film' : 'digital';
  const wl = num(query, 'wl', 550, 400, 700), lE = num(query, 'e', -2, -6, 1), E = 10 ** lE;
  const pitch = num(query, 'px', 4, 1, 12), angle = num(query, 'ang', 180, 11.25, 360), fps = num(query, 'fps', 24, 1, 240);
  const qe = num(query, 'qe', fv('qe-cmos-photodiode-640nm') / 100, 0.05, 1);
  const gain = query.get('g') === 'high' ? 'high' : 'low';
  const fw = gain === 'high' ? fv('fwc-high-gain') : fv('fwc-low-gain'), rn = gain === 'high' ? fv('read-noise-high-gain') : fv('read-noise-low-gain');
  const bits = Math.round(num(query, 'bits', fv('adc-bits-example-14'), 8, 16));
  const t = shutterTime(angle, fps), ph = photonsOnPixel(E, pitch * 1e-6, t, wl * 1e-9), el = electrons(ph, qe, fw);
  const snr = pixelSnr(el, rn), dr = dynamicRange(fw, rn), code = adcCode(el, fw, bits), sh = bayerShares(8, 8);
  // SNR across light levels for the plot
  const curve = Array.from({ length: 121 }, (_, i) => { const l = -6 + i * 0.06; const e2 = electrons(photonsOnPixel(10 ** l, pitch * 1e-6, t, wl * 1e-9), qe, fw); return [10 ** l, Math.max(pixelSnr(e2, rn), 1e-3)] as [number, number]; });
  const wlColour = `hsl(${clamp(270 - ((wl - 400) / 300) * 270, 0, 270)} 90% 60%)`;
  return (
    <>
      <Panel id="light-controls" className="left-panel" title={med === 'film' ? 'Film' : 'One pixel'}>
        <div className="view-switch" role="radiogroup" aria-label="Medium" style={{ position: 'static', transform: 'none', marginBottom: 8 }}>
          {(['digital', 'film'] as const).map((m) => <button key={m} role="radio" aria-checked={med === m} className={med === m ? 'active' : ''} onClick={() => setQuery({ med: m === 'digital' ? null : m })}>{m === 'digital' ? 'Digital sensor' : 'Film'}</button>)}
        </div>
        {med === 'digital' ? <>
          <label className="slider-row"><span style={{ minWidth: 84 }}>wavelength</span><input type="range" min={400} max={700} step={5} value={wl} aria-label="Wavelength in nm" onChange={(e) => setQuery({ wl: e.target.value })} /><span style={{ color: wlColour }}>{wl} nm</span></label>
          <label className="slider-row"><span style={{ minWidth: 84 }}>light on sensor</span><input type="range" min={-6} max={1} step={0.05} value={lE} aria-label="Irradiance on the sensor (log)" onChange={(e) => setQuery({ e: e.target.value })} /><span>{formatSig(E, 2)} W/m²</span></label>
          <label className="slider-row"><span style={{ minWidth: 84 }}>pixel pitch</span><input type="range" min={1} max={12} step={0.1} value={pitch} aria-label="Pixel pitch in micrometres" onChange={(e) => setQuery({ px: e.target.value })} /><span>{pitch} µm</span></label>
          <label className="slider-row"><span style={{ minWidth: 84 }}>shutter angle</span><input type="range" min={11.25} max={360} step={11.25} value={angle} aria-label="Shutter angle in degrees" onChange={(e) => setQuery({ ang: e.target.value })} /><span>{angle}°</span></label>
          <label className="slider-row"><span style={{ minWidth: 84 }}>frame rate</span><input type="range" min={1} max={240} step={1} value={fps} aria-label="Frames per second" onChange={(e) => setQuery({ fps: e.target.value })} /><span>{fps} fps</span></label>
          <div className="section-title">Quantum efficiency (measured photodiodes)</div>
          <div className="chip-row" style={{ gap: 6, flexWrap: 'wrap' }}>{QE_PRESETS.map((id) => <button key={id} className={`chip ${Math.abs(qe * 100 - fv(id)) < 0.01 ? 'active' : ''}`} title={fact(id).quote} onClick={() => setQuery({ qe: String(fv(id) / 100) })}>{fv(id)} %</button>)}</div>
          <div className="section-title">Readout (one published sensor)</div>
          <div className="chip-row" style={{ gap: 6 }}>
            <button className={`chip ${gain === 'low' ? 'active' : ''}`} onClick={() => setQuery({ g: null })}>low gain: {fv('fwc-low-gain').toLocaleString()} e⁻, {fv('read-noise-low-gain')} e⁻</button>
            <button className={`chip ${gain === 'high' ? 'active' : ''}`} onClick={() => setQuery({ g: 'high' })}>high gain: {fv('fwc-high-gain').toLocaleString()} e⁻, {fv('read-noise-high-gain')} e⁻</button>
          </div>
          <label className="slider-row"><span style={{ minWidth: 84 }}>ADC</span><input type="range" min={8} max={16} step={1} value={bits} aria-label="ADC bits" onChange={(e) => setQuery({ bits: e.target.value })} /><span>{bits} bits</span></label>
          <dl className="kv" aria-label="Pixel values">
            <KV k="Exposure time" v={`1/${formatSig(1 / t, 4)} s`} title="(shutter angle / 360°) / frame rate" />
            <KV k="Photons on the pixel" v={ph} sig={3} />
            <KV k="Electrons collected" v={el} sig={3} title="QE × photons, capped at the full well" />
            <KV k="Signal / noise" v={snr} sig={3} title="S / √(S + read noise²)" />
            <KV k="Dynamic range" v={`${formatSig(dr.dB, 3)} dB · ${formatSig(dr.stops, 3)} stops`} title="20 log₁₀(full well / read noise)" />
            <KV k={`${bits}-bit code`} v={`${code} of ${2 ** bits - 1}`} />
          </dl>
        </> : <>
          <p className="note">Motion-picture film: <Q id="film-projection-24fps" /></p>
          <p className="note"><Q id="35mm-perfs-per-frame" /></p>
          <div className="chip-row" style={{ gap: 6 }}>
            <button className={`chip ${query.get('dev') ? '' : 'active'}`} onClick={() => setQuery({ dev: null })}>Exposed</button>
            <button className={`chip ${query.get('dev') ? 'active' : ''}`} onClick={() => setQuery({ dev: '1' })}>Developed</button>
          </div>
        </>}
      </Panel>
      <div className="center-stage hr-stage">
        {med === 'digital' ? <>
          <div className="stage-head"><h1>From light to a digital image <ProvenanceBadge cls="derived" title="Photon counting and noise computed from published sensor values" /> <DepthSwitch /></h1>
            <p className="note">NASA: “An image sensor contains an array of photodetectors called pixels that collect single particles of light, or photons. […] The photons entering the pixel are converted to electrons, forming an electrical signal a processor then assembles into a picture.” <SourceLinks ids={['nasa-spinoff-2010-image-sensors']} /></p></div>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <div style={{ flex: '1 1 300px' }}><PixelSection photons={ph} electrons={el} full={fw} cfa="G" /><p className="note"><ProvenanceBadge cls="illustrative" title="Schematic cross-section, not to scale" /> One pixel: lens, filter, wiring and photodiode drawn schematically; the well fills with the computed electrons.</p></div>
            <div style={{ flex: '1 1 200px' }}><BayerMosaic /><p className="note"><ProvenanceBadge cls="illustrative" title="Layout from US 3,971,065" /> Bayer mosaic: green {sh.G * 100} %, red {sh.R * 100} %, blue {sh.B * 100} % (counted from the layout). <Q id="bayer-green-fraction" /></p></div>
          </div>
          <LinePlot ariaLabel="Signal to noise against light level" width={620} height={240} xLog yLog xLabel="irradiance on the sensor (W/m²)" yLabel="signal / noise" series={[{ points: curve, color: ON, label: `${gain} gain, QE ${formatSig(qe * 100, 3)} %` }]} markers={[{ x: E, y: Math.max(snr, 1e-3), color: GO }]} />
          <p className="note">At low light the read noise ({rn} e⁻) dominates; with more light the photon shot noise (√S) takes over and SNR grows as the square root of the signal, until the well is full at {fw.toLocaleString()} e⁻. The irradiance values are illustrative inputs, not measurements of a scene.</p>
          <AtDepth level="understand">
            <p className="note"><Q id="qe-definition" /></p>
            <p className="note"><Q id="shot-noise-poisson" /></p>
            <p className="note"><Q id="rolling-shutter-definition" /></p>
          </AtDepth>
          <AtDepth level="research"><FactTable label="Sensor values" ids={['silicon-bandgap', 'qe-cmos-photodiode-570nm', 'qe-cmos-photodiode-470nm', 'qe-cmos-photodiode-640nm', 'fwc-low-gain', 'read-noise-low-gain', 'fwc-high-gain', 'read-noise-high-gain', 'dr-formula', 'dr-conventional-3t-4t', 'dr-dual-conversion-gain', 'dr-lofic', 'adc-bits-example-14', 'cmos-power-vs-ccd', 'cmos-sensors-per-year-2013']} /></AtDepth>
        </> : <>
          <div className="stage-head"><h1>From light to a film image <ProvenanceBadge cls="illustrative" title="Schematic, following NARA's description" /> <DepthSwitch /></h1>
            <p className="note">National Archives: <Q id="silver-gelatin-dop-introduced" /></p></div>
          <FilmLayers developed={!!query.get('dev')} />
          <p className="note">National Archives: “As a subtractive color process, it is based on dye couplers (chemical compounds) reacting with an oxidized developing agent to form cyan, magenta, or yellow dyes where silver is present.” <SourceLinks ids={['nara-photographic-prints']} /></p>
          <AtDepth level="understand">
            <p className="note"><Q id="nitrate-self-ignition" /></p>
            <p className="note"><Q id="nitrate-deterioration-doubling" /></p>
          </AtDepth>
          <AtDepth level="research"><FactTable label="Film values" ids={['film-projection-24fps', 'sound-standard-24fps-late-1920s', 'phonofilm-coolidge-21fps', '35mm-perfs-per-frame', '35mm-introduced', '16mm-perfs-per-frame', '16mm-introduced', '8mm-introduced', 'super8-introduced', 'imax-width', 'nitrate-era-start', 'nitrate-end-year', 'nitrate-storage-temp', 'color-photo-cold-storage']} /></AtDepth>
        </>}
        <Readings tab="light" what="light and images" />
        <EngS9 id="production-light" title="Pixel wells in a Bayer patch" scene={lightScene(el, fw, code, bits)} control={{ kind: 'range', key: 'e', label: 'light level (log₁₀ W/m²)', min: -6, max: 1, step: 0.01, value: lE }} />
      </div>
      <Panel id="light-detail" className="right-panel" title="Related">
        <ReadingChips tab="light" />
        <button className="chip" onClick={() => navigate('/spectral/optics?tab=lens')}>Lenses (ray tracing) →</button>
        <button className="chip" onClick={() => navigate('/engineering/semiconductors')}>Silicon and the p-n junction →</button>
        <button className="chip" onClick={() => navigate('/spectral?lambda=5.5e-7')}>Visible light in the atlas →</button>
        <RelatedLinks id="instrument:production-light" limit={4} />
      </Panel>
    </>
  );
}

// ======================================================================== wireless & broadcast
interface Band { name: string; lo: number; hi: number; kind: 'broadcast' | 'mic' | 'unlicensed' | 'reserved'; fact: string }
const MHz = (x: number) => x * 1e6;
function bands(): Band[] {
  const r = (id: string) => fact(id).value as number[];
  return [
    { name: 'AM radio', lo: fv('am-band-lower-edge') * 1e3, hi: fv('am-band-upper-edge') * 1e3, kind: 'broadcast', fact: 'am-band-lower-edge' },
    { name: 'TV ch 2', lo: MHz(r('tv-ch2')[0]), hi: MHz(r('tv-ch2')[1]), kind: 'broadcast', fact: 'tv-ch2' },
    { name: 'FM radio', lo: MHz(fv('fm-band-lower-edge')), hi: MHz(fv('fm-band-upper-edge')), kind: 'broadcast', fact: 'fm-band-lower-edge' },
    { name: 'TV VHF', lo: MHz(174), hi: MHz(216), kind: 'broadcast', fact: 'part15-mic-bands' },
    { name: 'TV UHF 470–608', lo: MHz(470), hi: MHz(608), kind: 'broadcast', fact: 'part15-mic-bands' },
    { name: 'ch 37', lo: MHz(r('tv-ch37-radio-astronomy')[0]), hi: MHz(r('tv-ch37-radio-astronomy')[1]), kind: 'reserved', fact: 'tv-ch37-radio-astronomy' },
    { name: 'duplex gap', lo: MHz(r('duplex-gap')[0]), hi: MHz(r('duplex-gap')[1]), kind: 'mic', fact: 'duplex-gap' },
    { name: 'mics 941', lo: MHz(941.5), hi: MHz(960), kind: 'mic', fact: 'lpas-other-bands-list' },
    { name: 'mics 1435', lo: MHz(1435), hi: MHz(1525), kind: 'mic', fact: 'lpas-other-bands-list' },
    { name: '2.4 GHz', lo: MHz(r('ism-2400-band')[0]), hi: MHz(r('ism-2400-band')[1]), kind: 'unlicensed', fact: 'ism-2400-band' },
    { name: '5.15–5.35', lo: MHz(5150), hi: MHz(5350), kind: 'unlicensed', fact: 'unii1-indoor-ap-power' },
    { name: '5.47–5.725', lo: MHz(5470), hi: MHz(5725), kind: 'unlicensed', fact: 'unii2-power' },
    { name: '5.8 GHz', lo: MHz(r('ism-5725-band')[0]), hi: MHz(r('ism-5725-band')[1]), kind: 'unlicensed', fact: 'ism-5725-band' },
    { name: '6 GHz', lo: MHz(5925), hi: MHz(7125), kind: 'unlicensed', fact: '6ghz-unlicensed-total' },
    { name: 'mics 6.9 GHz', lo: MHz(6875), hi: MHz(6900), kind: 'mic', fact: 'lpas-other-bands-list' },
  ];
}
const KIND_COL: Record<Band['kind'], string> = { broadcast: GO, mic: '#e05cc4', unlicensed: CY, reserved: '#9aa6c8' };

function SpectrumStrip({ f }: { f: number }) {
  const W = 900, H = 196, lo = Math.log10(3e5), hi = Math.log10(1e10), x = (v: number) => 20 + ((Math.log10(v) - lo) / (hi - lo)) * (W - 40);
  const B = bands(), AXIS = 118;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Spectrum strip of broadcast, microphone and unlicensed bands" style={{ width: '100%' }}>
      {B.map((b, i) => {
        const cx = (x(b.lo) + x(b.hi)) / 2, row = i % 5, ly = 14 + row * 12;
        return <g key={b.name}>
          <rect x={x(b.lo)} y={78} width={Math.max(3, x(b.hi) - x(b.lo))} height={26} fill={KIND_COL[b.kind]} opacity={0.65}><title>{`${b.name}: ${formatSig(b.lo / 1e6, 5)}–${formatSig(b.hi / 1e6, 5)} MHz — “${fact(b.fact).quote}”`}</title></rect>
          <line x1={cx} x2={cx} y1={ly + 3} y2={78} stroke={KIND_COL[b.kind]} strokeWidth={0.6} opacity={0.6} />
          <text x={cx} y={ly} textAnchor={cx > W - 120 ? 'end' : cx < 80 ? 'start' : 'middle'} fontSize={10} fill={KIND_COL[b.kind]}>{b.name}</text>
        </g>;
      })}
      <line x1={20} x2={W - 20} y1={AXIS} y2={AXIS} stroke="var(--line)" />
      {[1e6, 1e7, 1e8, 1e9, 1e10].map((t) => <g key={t}><line x1={x(t)} x2={x(t)} y1={AXIS - 4} y2={AXIS + 4} stroke="var(--text-dim)" /><text x={x(t)} y={AXIS + 18} textAnchor="middle" fontSize={11} fill="var(--text-dim)">{t >= 1e9 ? `${t / 1e9} GHz` : `${t / 1e6} MHz`}</text></g>)}
      <line x1={x(f)} x2={x(f)} y1={72} y2={AXIS + 4} stroke={ON} strokeWidth={2.5} />
      <text x={x(f) + (x(f) > W - 200 ? -4 : 4)} y={AXIS + 34} textAnchor={x(f) > W - 200 ? 'end' : 'start'} fontSize={11} fill={ON}>▲ {formatSig(f / 1e6, 4)} MHz · λ = {formatSig(wavelength(f) * 100, 3)} cm</text>
      {(['broadcast', 'mic', 'unlicensed', 'reserved'] as const).map((k, i) => <g key={k}><rect x={20 + i * 215} y={H - 16} width={10} height={10} fill={KIND_COL[k]} opacity={0.75} /><text x={34 + i * 215} y={H - 7} fontSize={11} fill="var(--text-dim)">{k === 'mic' ? 'wireless microphones' : k === 'reserved' ? 'reserved (radio astronomy)' : k === 'broadcast' ? 'broadcast radio & TV' : 'unlicensed (Wi-Fi, video links)'}</text></g>)}
    </svg>
  );
}

const LINK_PRESETS: { label: string; f: number; p: number; bw: number; id: string }[] = [
  { label: 'UHF wireless mic', f: 560, p: 10 * Math.log10(250), bw: 0.2, id: 'lpas-tv-uhf-power' },
  { label: 'Unlicensed mic (TV band)', f: 500, p: 10 * Math.log10(50), bw: 0.2, id: 'part15-mic-tv-band-power' },
  { label: '2.4 GHz link', f: 2440, p: 30, bw: 20, id: 'ism-digital-mod-power' },
  { label: '5.8 GHz link', f: 5800, p: 30, bw: 20, id: 'unii3-power' },
  { label: '6 GHz indoor', f: 6500, p: 30, bw: 20, id: '6ghz-lpi-ap-eirp' },
];
function WirelessTab() {
  const { query } = useRoute();
  const fM = num(query, 'f', 560, 0.5, 9000), f = fM * 1e6, p = num(query, 'p', 10 * Math.log10(250), -10, 40), d = num(query, 'd', 100, 1, 50000), bw = num(query, 'bw', 0.2, 0.01, 160);
  const loss = fsplDb(d, f), rx = receivedDbm(p, 0, loss), noise = thermalNoiseDbm(bw * 1e6), snrDb = rx - noise;
  const cap = shannonCapacity(bw * 1e6, 10 ** (snrDb / 10));
  return (
    <>
      <Panel id="wl-controls" className="left-panel" title="A radio link">
        <div className="chip-row" style={{ gap: 6, flexWrap: 'wrap' }}>{LINK_PRESETS.map((l) => <button key={l.label} className="chip" title={fact(l.id).quote} onClick={() => setQuery({ f: String(l.f), p: l.p.toFixed(2), bw: String(l.bw) })}>{l.label}</button>)}</div>
        <label className="slider-row"><span style={{ minWidth: 78 }}>frequency</span><input type="range" min={Math.log10(0.5)} max={Math.log10(9000)} step={0.005} value={Math.log10(fM)} aria-label="Frequency (log MHz)" onChange={(e) => setQuery({ f: (10 ** Number(e.target.value)).toPrecision(4) })} /><span>{formatSig(fM, 4)} MHz</span></label>
        <label className="slider-row"><span style={{ minWidth: 78 }}>power</span><input type="range" min={-10} max={40} step={0.5} value={p} aria-label="Transmit power in dBm" onChange={(e) => setQuery({ p: e.target.value })} /><span>{formatSig(p, 3)} dBm ({formatSig(10 ** (p / 10), 3)} mW)</span></label>
        <label className="slider-row"><span style={{ minWidth: 78 }}>distance</span><input type="range" min={0} max={Math.log10(50000)} step={0.01} value={Math.log10(d)} aria-label="Distance (log m)" onChange={(e) => setQuery({ d: (10 ** Number(e.target.value)).toPrecision(3) })} /><span>{formatSig(d, 3)} m</span></label>
        <label className="slider-row"><span style={{ minWidth: 78 }}>channel</span><input type="range" min={Math.log10(0.01)} max={Math.log10(160)} step={0.01} value={Math.log10(bw)} aria-label="Channel bandwidth (log MHz)" onChange={(e) => setQuery({ bw: (10 ** Number(e.target.value)).toPrecision(3) })} /><span>{formatSig(bw, 3)} MHz</span></label>
        <dl className="kv" aria-label="Link values">
          <KV k="Wavelength" v={`${formatSig(wavelength(f) * 100, 3)} cm`} />
          <KV k="Free-space path loss" v={`${formatSig(loss, 4)} dB`} title="20 log₁₀(4π d f / c)" />
          <KV k="Received power" v={`${formatSig(rx, 4)} dBm`} title="isotropic antennas (0 dBi)" />
          <KV k="Thermal noise in channel" v={`${formatSig(noise, 4)} dBm`} title="kTB at 290 K" />
          <KV k="Best-case SNR" v={`${formatSig(snrDb, 3)} dB`} />
          <KV k="Shannon limit" v={rate(cap)} />
        </dl>
        <p className="note">An ideal, unobstructed path with isotropic antennas and a perfect receiver: real links lose more to walls, bodies, multipath and receiver noise. Preset powers are the regulatory limits quoted from 47 CFR (hover a preset), not typical products.</p>
      </Panel>
      <div className="center-stage hr-stage">
        <div className="stage-head"><h1>Wireless, radio and television <ProvenanceBadge cls="observed" title="Band edges and limits quoted from 47 CFR and FCC orders" /> <DepthSwitch /></h1>
          <p className="note">NASA: “In general, signals sent using the higher frequencies have lower propagation distances but a higher data-carrying capacity […]” <SourceLinks ids={['nasa-spectrum-101']} /> NTIA: <Q id="us-frequency-bands-count" /></p></div>
        <SpectrumStrip f={f} />
        <table className="table-mini" aria-label="How the systems differ">
          <thead><tr><th></th><th>Band</th><th>Channel</th><th>Modulation</th><th>Rule</th></tr></thead>
          <tbody>
            <tr><td>AM radio</td><td>{fv('am-band-lower-edge')}–{fv('am-band-upper-edge')} kHz</td><td>{fv('am-channel-step')} kHz steps</td><td>amplitude (analog)</td><td>§73.14</td></tr>
            <tr><td>FM radio</td><td>{fv('fm-band-lower-edge')}–{fv('fm-band-upper-edge')} MHz</td><td>{fv('fm-channel-width')} kHz</td><td>frequency, ±{fv('fm-deviation-100pct')} kHz = 100 %</td><td>§73.201, §73.310</td></tr>
            <tr><td>TV, ATSC 1.0</td><td>VHF/UHF ch 2–36</td><td>{fv('tv-channel-width')} MHz</td><td>8-VSB, {fv('atsc1-8vsb-data-rate')} Mb/s payload</td><td>FCC OET 99-2</td></tr>
            <tr><td>TV, ATSC 3.0</td><td>same channels</td><td>{fv('tv-channel-width')} MHz</td><td>OFDM (replaces 8-VSB)</td><td>FCC 17-158</td></tr>
            <tr><td>Wireless mic (licensed)</td><td>TV bands, 941–960, 1435–1525, 6875–6900, 7100–7125 MHz</td><td>≤ {fv('wireless-mic-max-bandwidth')} kHz</td><td>FM, ±{fv('wireless-mic-fm-deviation')} kHz</td><td>§74.861</td></tr>
            <tr><td>Wireless video / Wi-Fi</td><td>2.4, 5 and 6 GHz unlicensed</td><td>≥ {fv('ism-digital-min-bw')} kHz (digital)</td><td>digital (e.g. OFDM)</td><td>§15.247, §15.407</td></tr>
          </tbody>
        </table>
        <p className="note">Broadcasting sends one signal from a licensed high-power tower to everyone in a fixed channel. A production wireless link is one transmitter to one nearby receiver: microphones in narrow channels at milliwatt powers between TV stations, video links in wide unlicensed channels shared with Wi-Fi. Analog FM mics send the waveform itself; digital links send compressed bits, which costs encoding time.</p>
        <AtDepth level="understand">
          <p className="note">The echoes a digital TV receiver has to cope with (FCC OET 99-2): <Q id="multipath-echo-delay" /> 8-VSB cancels them with an adaptive equalizer; COFDM spreads the data over thousands of slow subcarriers ({fv('dvbt-8k-subcarriers')} in DVB-T 8k mode) so each symbol outlasts the echo.</p>
          <p className="note"><Q id="duplex-gap" /></p>
          <p className="note"><Q id="6ghz-unlicensed-total" /></p>
        </AtDepth>
        <AtDepth level="research"><FactTable label="Spectrum values" ids={['am-band-lower-edge', 'am-carrier-count', 'fm-first-channel-centre', 'fm-stereo-subchannel', 'tv-ch14', 'tv-ch36', 'atsc1-8vsb-data-rate', 'dvbt-cofdm-demo-data-rate', '8vsb-occupied-bandwidth', 'cofdm-demo-occupied-bandwidth', 'dvbt-8k-subcarriers', 'lpas-tv-vhf-power', 'lpas-tv-uhf-power', 'lpas-duplex-gap-power', 'lpas-non-tv-band-power', 'part15-mic-tv-band-power', 'part15-mic-co-channel-distance', 'unii1-indoor-ap-power', 'unii2-power', 'unii3-power', '6ghz-lpi-ap-eirp', '6ghz-standard-power-eirp', 'rf-spectrum-range']} /></AtDepth>
        <Readings tab="wireless" what="wireless and broadcast" />
        <EngS9 id="production-wireless" title="A link budget in height" scene={wirelessScene(fM, p, d, bw)} control={{ kind: 'range', key: 'd', label: 'link distance (log₁₀ m)', min: 0, max: Math.log10(50000), step: 0.01, value: Math.log10(d), show: `${sig(d)} m`, map: (v: number) => (10 ** v).toPrecision(3) }} />
      </div>
      <Panel id="wl-detail" className="right-panel" title="Related">
        <ReadingChips tab="wireless" />
        <button className="chip" onClick={() => navigate('/spectral/modulation')}>AM, FM and digital modulation →</button>
        <button className="chip" onClick={() => navigate('/spectral/antennas')}>Antennas →</button>
        <button className="chip" onClick={() => navigate('/spectral/rf')}>Radio propagation →</button>
        <RelatedLinks id="instrument:production-wireless" limit={4} />
      </Panel>
    </>
  );
}

// ======================================================================== internet & video data
const FORMATS: { label: string; w: number; h: number; id: string }[] = [
  { label: 'HD 1920 × 1080 (BT.709)', w: 1920, h: 1080, id: 'bt709-samples-per-active-line' },
  { label: 'UHD 3840 × 2160 (BT.2020)', w: 3840, h: 2160, id: 'bt2020-pixel-count-4k' },
  { label: '8K 7680 × 4320 (BT.2020)', w: 7680, h: 4320, id: 'bt2020-pixel-count-8k' },
];
const FPS = [24 / 1.001, 24, 25, 30 / 1.001, 30, 50, 60 / 1.001, 60, 120];
const fpsLabel = (r: number) => (Math.abs(r - Math.round(r)) > 1e-6 ? `${Math.round(r * 1.001)}/1.001` : String(r));
const CONNECTIONS: { label: string; down: number; up: number; ids: string[] }[] = [
  { label: 'FCC former benchmark', down: 25, up: 3, ids: ['fcc-previous-benchmark-download'] },
  { label: 'FCC 2024 benchmark', down: 100, up: 20, ids: ['fcc-fixed-benchmark-download'] },
  { label: 'FCC long-term goal', down: 1000, up: 500, ids: ['fcc-long-term-goal-download'] },
];
const LATENCY: { label: string; id: string }[] = [{ label: 'fiber', id: 'mba-idle-latency-fiber-range' }, { label: 'cable', id: 'mba-idle-latency-cable-range' }, { label: 'DSL', id: 'mba-idle-latency-dsl-range' }];
const rangeOf = (id: string) => String(fact(id).value).split(/[–-]/).map(Number);

function InternetTab() {
  const { query } = useRoute();
  const fi = Math.round(num(query, 'fmt', 1, 0, FORMATS.length - 1)), F = FORMATS[fi];
  const ri = Math.round(num(query, 'r', 1, 0, FPS.length - 1)), fps = FPS[ri];
  const depth = Math.round(num(query, 'bd', 10, 8, 12)), chroma = (['4:4:4', '4:2:2', '4:2:0'].includes(query.get('cs') ?? '') ? query.get('cs') : '4:2:2') as Chroma;
  const coded = num(query, 'br', 25, 0.5, 2000) * 1e6, mins = num(query, 'min', 10, 0.5, 600);
  const down = num(query, 'dn', 100, 1, 10000) * 1e6, up = num(query, 'up', 20, 0.5, 10000) * 1e6, rtt = num(query, 'rtt', 20, 1, 700) / 1e3;
  const raw = uncompressedBitRate(F.w, F.h, fps, depth, chroma), secs = mins * 60;
  const rawB = bytesFor(raw, secs), codedB = bytesFor(coded, secs);
  const win = fv('rfc7323-unscaled-window') - 1;
  const single = tcpRate(up, win, rtt);
  const rows: [string, number, string][] = [
    ['Upload the coded file', transferSeconds(codedB, up), ON],
    ['Upload the coded file, one connection without window scaling', transferSeconds(codedB, single), '#ff7a90'],
    ['Download the coded file', transferSeconds(codedB, down), CY],
    ['Upload the uncompressed file', transferSeconds(rawB, up), GO],
  ];
  const maxT = Math.max(...rows.map((r) => r[1]));
  return (
    <>
      <Panel id="net-controls" className="left-panel" title="Footage and a connection">
        <div className="section-title">Picture (ITU-R parameters)</div>
        <div className="chip-row" style={{ gap: 6, flexWrap: 'wrap' }}>{FORMATS.map((x, i) => <button key={x.label} className={`chip ${i === fi ? 'active' : ''}`} onClick={() => setQuery({ fmt: String(i) })}>{x.label}</button>)}</div>
        <label className="slider-row"><span style={{ minWidth: 70 }}>frame rate</span><input type="range" min={0} max={FPS.length - 1} step={1} value={ri} aria-label="Frame rate" onChange={(e) => setQuery({ r: e.target.value })} /><span>{fpsLabel(fps)} Hz</span></label>
        <label className="slider-row"><span style={{ minWidth: 70 }}>bit depth</span><input type="range" min={8} max={12} step={2} value={depth} aria-label="Bits per sample" onChange={(e) => setQuery({ bd: e.target.value })} /><span>{depth} bits</span></label>
        <div className="chip-row" style={{ gap: 6 }}>{(['4:4:4', '4:2:2', '4:2:0'] as Chroma[]).map((c) => <button key={c} className={`chip ${c === chroma ? 'active' : ''}`} onClick={() => setQuery({ cs: c })}>{c}</button>)}</div>
        <label className="slider-row"><span style={{ minWidth: 70 }}>codec rate</span><input type="range" min={Math.log10(0.5)} max={Math.log10(2000)} step={0.01} value={Math.log10(coded / 1e6)} aria-label="Coded bit rate (log Mb/s)" onChange={(e) => setQuery({ br: (10 ** Number(e.target.value)).toPrecision(3) })} /><span>{rate(coded)}</span></label>
        <div className="chip-row" style={{ gap: 6 }}><button className="chip" title={fact('fcc-4k-stream').quote} onClick={() => setQuery({ br: String(fv('fcc-4k-stream')) })}>FCC: 4K stream {fv('fcc-4k-stream')} Mb/s</button><button className="chip" title={fact('fcc-720p-call-upload').quote} onClick={() => setQuery({ br: String(fv('fcc-720p-call-upload')) })}>720p call {fv('fcc-720p-call-upload')} Mb/s</button></div>
        <label className="slider-row"><span style={{ minWidth: 70 }}>clip length</span><input type="range" min={0.5} max={600} step={0.5} value={mins} aria-label="Clip length in minutes" onChange={(e) => setQuery({ min: e.target.value })} /><span>{mins} min</span></label>
        <div className="section-title">Connection</div>
        <div className="chip-row" style={{ gap: 6, flexWrap: 'wrap' }}>{CONNECTIONS.map((c) => <button key={c.label} className={`chip ${down === c.down * 1e6 && up === c.up * 1e6 ? 'active' : ''}`} title={fact(c.ids[0]).quote} onClick={() => setQuery({ dn: String(c.down), up: String(c.up) })}>{c.label} {c.down}/{c.up}</button>)}</div>
        <label className="slider-row"><span style={{ minWidth: 70 }}>download</span><input type="range" min={0} max={4} step={0.01} value={Math.log10(down / 1e6)} aria-label="Download (log Mb/s)" onChange={(e) => setQuery({ dn: (10 ** Number(e.target.value)).toPrecision(3) })} /><span>{rate(down)}</span></label>
        <label className="slider-row"><span style={{ minWidth: 70 }}>upload</span><input type="range" min={Math.log10(0.5)} max={4} step={0.01} value={Math.log10(up / 1e6)} aria-label="Upload (log Mb/s)" onChange={(e) => setQuery({ up: (10 ** Number(e.target.value)).toPrecision(3) })} /><span>{rate(up)}</span></label>
        <label className="slider-row"><span style={{ minWidth: 70 }}>round trip</span><input type="range" min={1} max={700} step={1} value={rtt * 1e3} aria-label="Round-trip time in ms" onChange={(e) => setQuery({ rtt: e.target.value })} /><span>{formatSig(rtt * 1e3, 3)} ms</span></label>
        <div className="chip-row" style={{ gap: 6 }}>{LATENCY.map((l) => <button key={l.id} className="chip" title={fact(l.id).quote} onClick={() => setQuery({ rtt: String(rangeOf(l.id)[1]) })}>{l.label} ≤ {rangeOf(l.id)[1]} ms</button>)}</div>
      </Panel>
      <div className="center-stage hr-stage">
        <div className="stage-head"><h1>Video data and connection speed <ProvenanceBadge cls="derived" title="Computed from ITU-R picture parameters, FCC speeds and RFC formulas" /> <DepthSwitch /></h1>
          <p className="note">FCC (2024): <Q id="fcc-fixed-benchmark-download" /></p></div>
        <dl className="kv" aria-label="Video values" style={{ maxWidth: 560 }}>
          <KV k="Uncompressed picture" v={rate(raw)} title="width × height × samples per pixel × bit depth × frame rate (active picture only)" />
          <KV k="Coded" v={`${rate(coded)} (${formatSig(raw / coded, 3)} : 1 compression)`} />
          <KV k={`${mins} min uncompressed`} v={bytes(rawB)} />
          <KV k={`${mins} min coded`} v={bytes(codedB)} />
          <KV k="Bandwidth-delay product" v={`${formatSig(bdpBits(up, rtt) / 8 / 1e3, 3)} kB in flight`} title="RFC 6349: BDP (bits) = RTT × bottleneck bandwidth" />
          <KV k="One TCP connection, 64 KiB window" v={rate(windowLimitedRate(win, rtt))} title="window / RTT (RFC 7323 unscaled window)" />
        </dl>
        <svg viewBox="0 0 640 150" role="img" aria-label="Transfer times" style={{ width: '100%', maxWidth: 640 }}>
          {rows.map(([l, s, c], i) => <g key={l}><rect x={0} y={8 + i * 34} width={Math.max(2, (Math.log10(s + 1) / Math.log10(maxT + 1)) * 380)} height={22} fill={c} opacity={0.6} /><text x={Math.max(2, (Math.log10(s + 1) / Math.log10(maxT + 1)) * 380) + 6} y={24 + i * 34} fontSize={12} fill="var(--text)">{dur(s)} — {l}</text></g>)}
        </svg>
        <p className="note">Bars on a log scale. Times assume the full line rate with no protocol overhead or congestion: real transfers are slower. Chroma: 4:4:4 keeps every colour sample; 4:2:2 halves colour horizontally; 4:2:0 halves it both ways — <Q id="loc-422-bandwidth-saving" /></p>
        <AtDepth level="understand">
          <p className="note">RFC 6349: <Q id="rfc6349-bdp-definition" /></p>
          <p className="note"><Q id="fcc-latency-standard" /></p>
          <p className="note"><Q id="loc-hevc-subjective-saving" /></p>
        </AtDepth>
        <AtDepth level="research"><FactTable label="Network and video values" ids={['fcc-fixed-benchmark-upload', 'fcc-long-term-goal-download', 'fcc-4k-live-upload-min', 'fcc-4k-live-upload-max', 'fcc-graphics-telework', 'mba-idle-latency-fiber-range', 'mba-idle-latency-cable-range', 'mba-idle-latency-dsl-range', 'mba-weighted-avg-advertised-download', 'rfc6349-bdp-formula', 'rfc6349-min-rwnd-formula', 'rfc6349-100mb-file-100mbps', 'rfc7323-unscaled-window', 'rfc7323-max-scaled-window', 'bt709-active-lines', 'bt709-bit-depth', 'bt709-picture-rates', 'bt709-luma-sampling-60p', 'bt2020-frame-frequencies', 'bt2020-bit-depth', 'bt2020-422-definition', 'bt2020-420-definition', 'loc-422-samples-per-8-pixels', 'loc-prores-hq-vs-proxy']} /></AtDepth>
        <Readings tab="internet" what="internet and video formats" />
        <EngS9 id="production-internet" title="Video and connection rates" scene={internetScene(raw, coded, up, down)} control={{ kind: 'options', key: 'fmt', label: 'picture format', value: String(fi), options: FORMATS.map((x, i) => [String(i), x.label]) }} />
      </div>
      <Panel id="net-detail" className="right-panel" title="Related">
        <ReadingChips tab="internet" />
        <button className="chip" onClick={() => setQuery({ tab: 'storage' })}>How long it fits on a drive →</button>
        <button className="chip" onClick={() => navigate('/engineering/network')}>Packets and TCP's handshake →</button>
        <button className="chip" onClick={() => navigate('/engineering/network?tab=capacity')}>Shannon capacity →</button>
        <RelatedLinks id="instrument:production-internet" limit={4} />
      </Panel>
    </>
  );
}

// ======================================================================== storage
function StorageTab() {
  const { query } = useRoute();
  const rpm = num(query, 'rpm', fv('hdd-platter-rpm-max'), fv('hdd-platter-rpm-min'), fv('hdd-platter-rpm-max')), track = num(query, 'trk', 0.5, 0, 1), bits = Math.round(num(query, 'bpc', 3, 1, 4));
  const level = Math.round(num(query, 'lvl', 5, 0, 2 ** bits - 1)) % 2 ** bits;
  const tb = num(query, 'tb', 2, 0.064, 30), br = num(query, 'br', 25, 0.5, 2000) * 1e6;
  const lat = rotationalLatencyS(rpm);
  return (
    <>
      <Panel id="st-controls" className="left-panel" title="Drives">
        <div className="section-title">Hard disk</div>
        <label className="slider-row"><span style={{ minWidth: 70 }}>spindle</span><input type="range" min={fv('hdd-platter-rpm-min')} max={fv('hdd-platter-rpm-max')} step={100} value={rpm} aria-label="Spindle speed in rpm" onChange={(e) => setQuery({ rpm: e.target.value })} /><span>{rpm} rpm</span></label>
        <label className="slider-row"><span style={{ minWidth: 70 }}>head track</span><input type="range" min={0} max={1} step={0.01} value={track} aria-label="Head position" onChange={(e) => setQuery({ trk: e.target.value })} /><span>{track < 0.34 ? 'inner' : track > 0.66 ? 'outer' : 'middle'}</span></label>
        <div className="section-title">Flash cell</div>
        <div className="chip-row" style={{ gap: 6 }}>{[[1, 'SLC'], [2, 'MLC'], [3, 'TLC'], [4, 'QLC']].map(([b, l]) => <button key={l} className={`chip ${b === bits ? 'active' : ''}`} onClick={() => setQuery({ bpc: String(b), lvl: null })}>{l} · {b} bit{b === 1 ? '' : 's'}</button>)}</div>
        <label className="slider-row"><span style={{ minWidth: 70 }}>stored value</span><input type="range" min={0} max={2 ** bits - 1} step={1} value={level} aria-label="Stored level" onChange={(e) => setQuery({ lvl: e.target.value })} /><span>{level.toString(2).padStart(bits, '0')}</span></label>
        <div className="section-title">Capacity</div>
        <label className="slider-row"><span style={{ minWidth: 70 }}>drive</span><input type="range" min={Math.log10(0.064)} max={Math.log10(30)} step={0.01} value={Math.log10(tb)} aria-label="Drive capacity (log TB)" onChange={(e) => setQuery({ tb: (10 ** Number(e.target.value)).toPrecision(3) })} /><span>{formatSig(tb, 3)} TB</span></label>
        <label className="slider-row"><span style={{ minWidth: 70 }}>footage rate</span><input type="range" min={Math.log10(0.5)} max={Math.log10(2000)} step={0.01} value={Math.log10(br / 1e6)} aria-label="Footage bit rate (log Mb/s)" onChange={(e) => setQuery({ br: (10 ** Number(e.target.value)).toPrecision(3) })} /><span>{rate(br)}</span></label>
        <dl className="kv" aria-label="Storage values">
          <KV k="Average rotational latency" v={`${formatSig(lat * 1e3, 3)} ms`} title="half a revolution: 0.5 × 60 / rpm" />
          <KV k="Charge levels per cell" v={flashLevels(bits)} title="2ⁿ for n bits" />
          <KV k={`${formatSig(tb, 3)} TB in binary units`} v={`${formatSig(decimalToBinary(tb * 1e12, 4), 4)} TiB = ${formatSig(decimalToBinary(tb * 1e12, 3), 4)} GiB`} />
          <KV k="Footage that fits" v={`${formatSig(hoursThatFit(tb * 1e12, br), 3)} h`} />
        </dl>
      </Panel>
      <div className="center-stage hr-stage">
        <div className="stage-head"><h1>Where footage is kept <ProvenanceBadge cls="illustrative" title="Schematic drives; latency and levels computed" /> <DepthSwitch /></h1>
          <StorageIntro /></div>
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 320px' }}><DiskDrive angleDeg={(rpm / 60) * 360 * 0.004} track={track} /><p className="note"><ProvenanceBadge cls="illustrative" title="Schematic, not to scale" /> A disk must wait for the sector to come round under the head: on average half a turn, {formatSig(lat * 1e3, 3)} ms at {rpm} rpm, plus the time to move the arm.</p></div>
          <div style={{ flex: '1 1 320px' }}><FlashCell bits={bits} level={level} /><p className="note"><ProvenanceBadge cls="illustrative" title="Schematic, not to scale" /> Flash stores bits as trapped charge. Each extra bit per cell doubles the levels the cell must tell apart ({flashLevels(bits)} for {bits}), packing more data into the same silicon with narrower margins.</p></div>
        </div>
        <StorageQuotes />
        <Readings tab="storage" what="storage" />
        <EngS9 id="production-storage" title="A platter and a flash cell" scene={storageScene(rpm, track, bits, level)} control={[{ kind: 'range', key: 'bpc', label: 'bits per flash cell', min: 1, max: 4, step: 1, value: bits }, { kind: 'range', key: 'trk', label: 'head position', min: 0, max: 1, step: 0.01, value: track }]} />
      </div>
      <Panel id="st-detail" className="right-panel" title="Related">
        <ReadingChips tab="storage" />
        <button className="chip" onClick={() => setQuery({ tab: 'internet' })}>Footage data rates →</button>
        <button className="chip" onClick={() => navigate('/engineering/semiconductors')}>Semiconductors →</button>
        <RelatedLinks id="instrument:production-storage" limit={4} />
      </Panel>
    </>
  );
}

// ======================================================================== compute
function ComputeTab() {
  const { query } = useRoute();
  const cores = Math.round(num(query, 'n', 8, 1, 256)), ghz = num(query, 'ghz', 3, 0.5, 6), ipc = num(query, 'ipc', 4, 0.5, 8), p = num(query, 'par', 0.95, 0, 1);
  const fi = Math.round(num(query, 'fmt', 1, 0, FORMATS.length - 1)), F = FORMATS[fi], fps = num(query, 'fps', 24, 1, 120), ops = num(query, 'ops', 1000, 10, 100000);
  const ips = instructionsPerSecond(cores, ghz * 1e9, ipc), px = pixelRate(F.w, F.h, fps);
  const speedup = amdahl(p, cores), need = px * ops, have = instructionsPerSecond(1, ghz * 1e9, ipc) * speedup;
  const curve = Array.from({ length: 100 }, (_, i) => { const n = 2 ** (i / 99 * 10); return [n, amdahl(p, n)] as [number, number]; });
  return (
    <>
      <Panel id="cp-controls" className="left-panel" title="A processor">
        <label className="slider-row"><span style={{ minWidth: 80 }}>cores</span><input type="range" min={1} max={256} step={1} value={cores} aria-label="Cores" onChange={(e) => setQuery({ n: e.target.value })} /><span>{cores}</span></label>
        <label className="slider-row"><span style={{ minWidth: 80 }}>clock</span><input type="range" min={0.5} max={6} step={0.1} value={ghz} aria-label="Clock in GHz" onChange={(e) => setQuery({ ghz: e.target.value })} /><span>{ghz} GHz</span></label>
        <label className="slider-row"><span style={{ minWidth: 80 }}>instr./cycle</span><input type="range" min={0.5} max={8} step={0.5} value={ipc} aria-label="Instructions per cycle" onChange={(e) => setQuery({ ipc: e.target.value })} /><span>{ipc}</span></label>
        <label className="slider-row"><span style={{ minWidth: 80 }}>parallel part</span><input type="range" min={0} max={1} step={0.01} value={p} aria-label="Parallel fraction" onChange={(e) => setQuery({ par: e.target.value })} /><span>{Math.round(p * 100)} %</span></label>
        <div className="section-title">The job</div>
        <div className="chip-row" style={{ gap: 6, flexWrap: 'wrap' }}>{FORMATS.map((x, i) => <button key={x.label} className={`chip ${i === fi ? 'active' : ''}`} onClick={() => setQuery({ fmt: String(i) })}>{x.label.split(' (')[0]}</button>)}</div>
        <label className="slider-row"><span style={{ minWidth: 80 }}>frame rate</span><input type="range" min={1} max={120} step={1} value={fps} aria-label="Frames per second" onChange={(e) => setQuery({ fps: e.target.value })} /><span>{fps} fps</span></label>
        <label className="slider-row"><span style={{ minWidth: 80 }}>work / pixel</span><input type="range" min={1} max={5} step={0.01} value={Math.log10(ops)} aria-label="Instructions per pixel (log)" onChange={(e) => setQuery({ ops: (10 ** Number(e.target.value)).toPrecision(3) })} /><span>{formatSig(ops, 3)} instr.</span></label>
        <dl className="kv" aria-label="Compute values">
          <KV k="Peak instructions/s" v={ips} sig={3} title="cores × clock × instructions per cycle" />
          <KV k="Amdahl speed-up" v={`${formatSig(speedup, 3)}× (limit ${p < 1 ? formatSig(1 / (1 - p), 3) + '×' : '∞'})`} />
          <KV k="Pixels per second needed" v={px} sig={4} />
          <KV k="Real-time factor" v={`${formatSig(have / need, 3)}× ${have >= need ? '(keeps up)' : '(slower than real time)'}`} />
        </dl>
        <p className="note">“Work per pixel” is an illustrative input: real effects, codecs and renders differ by orders of magnitude and are often done by GPUs or dedicated encoders.</p>
      </Panel>
      <div className="center-stage hr-stage">
        <div className="stage-head"><h1>How fast a computer works <ProvenanceBadge cls="derived" title="Amdahl's law and instruction throughput evaluated" /> <DepthSwitch /></h1>
          <ComputeIntro /></div>
        <LinePlot ariaLabel="Amdahl speed-up against number of processors" width={620} height={260} xLog xLabel="processors" yLabel="speed-up" series={[{ points: curve, color: ON, label: `${Math.round(p * 100)} % parallel` }, { points: curve.map(([n]) => [n, n] as [number, number]), color: 'rgba(255,255,255,0.3)', label: 'perfectly parallel' }]} yDomain={[1, Math.min(1024, Math.max(4, 1 / Math.max(1 - p, 1e-3)) * 1.2)]} markers={[{ x: cores, y: speedup, color: GO }]} />
        <p className="note">The serial part of a job caps the speed-up however many processors are added: with {Math.round(p * 100)} % parallel work the limit is {p < 1 ? formatSig(1 / (1 - p), 3) + '×' : 'unbounded'}.</p>
        <ComputeQuotes />
        <Readings tab="compute" what="computing speed" />
        <EngS9 id="production-compute" title="Amdahl's law in columns" scene={computeScene(p, cores)} control={{ kind: 'range', key: 'n', label: 'number of cores', min: 1, max: 256, step: 1, value: cores }} />
      </div>
      <Panel id="cp-detail" className="right-panel" title="Related">
        <ReadingChips tab="compute" />
        <button className="chip" onClick={() => navigate('/engineering/architecture')}>A stored-program computer, step by step →</button>
        <button className="chip" onClick={() => navigate('/engineering/logic')}>Logic gates →</button>
        <button className="chip" onClick={() => navigate('/engineering/datacentres')}>Data centres →</button>
        <RelatedLinks id="instrument:production-compute" limit={4} />
      </Panel>
    </>
  );
}

// storage / compute quotes: filled from the storage research (see STORAGE_FACTS / COMPUTE_FACTS)
function StorageIntro() { return <p className="note">{STORAGE_LEAD.map((id) => <span key={id}><Q id={id} /> </span>)}</p>; }
function StorageQuotes() {
  return <>
    <AtDepth level="understand">{STORAGE_UNDERSTAND.map((id) => <p key={id} className="note"><Q id={id} /></p>)}</AtDepth>
    <AtDepth level="research"><FactTable label="Storage values" ids={STORAGE_FACTS} /></AtDepth>
  </>;
}
function ComputeIntro() { return <p className="note">{COMPUTE_LEAD.map((id) => <span key={id}><Q id={id} /> </span>)}</p>; }
function ComputeQuotes() {
  return <>
    <AtDepth level="understand">{COMPUTE_UNDERSTAND.map((id) => <p key={id} className="note"><Q id={id} /></p>)}</AtDepth>
    <AtDepth level="research"><FactTable label="Compute values" ids={COMPUTE_FACTS} /></AtDepth>
  </>;
}
export const STORAGE_LEAD: string[] = ['hdd-platter-rpm-max', 'nand-qlc-bits'];
export const STORAGE_UNDERSTAND: string[] = ['hdd-flying-height', 'nand-qlc-levels', 'nand-write-bandwidth-formula', 'flash-page-write-time', 'nara-video-reformat-age', 'loc-cd-life-expectancy'];
export const STORAGE_FACTS: string[] = ['byte-bits', 'megabyte-bytes', 'mebibyte-bytes', 'gigabyte-bytes', 'gibibyte-bytes', 'iec-binary-prefix-year', 'hdd-platter-rpm-min', 'hdd-capacity-22tb', 'hdd-tpc-positioning-accuracy', 'hamr-areal-density-max-sim', 'hamr-grain-size-sim', 'nand-tlc-bits', 'nand-plc-bits', 'nand-hlc-bits', 'nand-tlc-programmed-states', 'nand-first-3d-layers', 'nand-layers-176', 'nand-areal-density', 'nand-2d-scaling-limit', 'nand-tlc-tprog', 'nand-qlc-tprog', 'flash-erase-block-time', 'flash-page-read-time', 'masuoka-patent-priority-date', 'nara-tape-rh', 'nara-tape-temp', 'nara-media-acclimate', 'loc-le-test-temp'];
export const COMPUTE_LEAD: string[] = ['pc-gigaflops', 'amdahl-95pct-limit'];
export const COMPUTE_UNDERSTAND: string[] = ['amdahl-formula-n', 'zen5-instructions-per-cycle', 'dennard-end-year', 'cpu-time-8-processors'];
export const COMPUTE_FACTS: string[] = ['human-flop-rate', 'colossus-flops', 'cdc6600-megaflops', 'cray2-gigaflop', 'asci-red-teraflops', 'roadrunner-petaflop', 'exaflop', 'amdahl-formula-basic', 'amdahl-p90-n10', 'amdahl-p95-n100000', 'zen5-ipc-uplift'];

// ======================================================================== shell
export const TABS: [string, string][] = [['light', 'Light → image'], ['wireless', 'Wireless & broadcast'], ['internet', 'Video data & internet'], ['storage', 'Storage'], ['compute', 'Computing speed']];
export default function ProductionView() {
  const { query } = useRoute();
  useEncyclopedia(); // the readings are a lazy chunk
  const tab = TABS.find(([t]) => t === query.get('tab'))?.[0] ?? 'light';
  return (
    <>
      <nav className="view-switch" aria-label="Production science sections">
        {TABS.map(([t, l]) => <button key={t} className={tab === t ? 'active' : ''} onClick={() => setQuery({ tab: t === 'light' ? null : t })}>{l}</button>)}
      </nav>
      {tab === 'wireless' ? <WirelessTab /> : tab === 'internet' ? <InternetTab /> : tab === 'storage' ? <StorageTab /> : tab === 'compute' ? <ComputeTab /> : <LightTab />}
    </>
  );
}
