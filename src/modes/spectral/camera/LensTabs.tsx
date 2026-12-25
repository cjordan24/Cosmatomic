/** Camera tabs about the lens: pin-hole, aperture, aberrations, distortion, colour, long lenses. */
import { useMemo } from 'react';
import { setQuery } from '@/shared/router';
import { KV } from '@/ui/components';
import { LinePlot } from '@/ui/plots';
import { wavelengthToColor } from '@/modes/atomic/atoms/spectrum';
import { getMaterial, refractiveIndex } from '@/modes/atomic/materials/materials';
import {
  JENA, abbeNumber, achromatPair, airyDiameter, angleOfView, astigmaticFoci, atPlane, blurDiameter, cameraLens, cos4, depthLimits, distortion, distortionInner, exposureFactor,
  focalAtColour, hyperfocal, imageDistance, lensPair, paraxialFocus, pinholeHeight, pinholeRadius, pinholeSpot, rayThroughStop, spotDiagram, symmetricDoublet, traceSystem,
} from '@/core/physics/optics/camera';
import { S9Panel } from '../s9/S9Panel';
import { camAberrations, camAperture, camColour, camDistortion, camPinhole, camTele } from '../s9/cameraBuilders';
import { CYAN, DEG, Frame, GOLD, GREY, Note, PINK, Pick, Schematic, Slider, Svg, pts, useNum, useStr } from './shared';

const range = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
const DERR = 'derr-1906', MPL = 'southall-1918', MEES = 'mees-1921', DRUDE = 'drude-1902';
const metres = (mm: number) => (mm === Infinity ? 'infinity' : `${Number((mm / 1000).toPrecision(3))} m`);

// ------------------------------------------------------------------ pin-hole
export function PinholeTab() {
  const num = useNum(), d = num('depth', 150, 30, 500), D = num('hole', 0.5, 0.05, 5), wl = num('wl', 550, 380, 750), nW = refractiveIndex(getMaterial('water')!.refractiveIndex!, wl / 1000) ?? 1.333;
  const s = pinholeSpot(wl * 1e-6, D, d), best = 2 * pinholeRadius(wl * 1e-6, d), Ds = range(Math.log10(0.05), Math.log10(5), 70).map((e) => 10 ** e);
  const hole = 3 + 9 * Math.min(1, D / 2);
  return (
    <Frame id="pinhole" title="No glass at all: the pin-hole" how="Derr eq. 1; Rayleigh’s first dark ring; similar triangles"
      controls={<>
        <Slider k="hole" label="hole width" v={D} min={0.05} max={5} step={0.01} log unit="mm" aria="Pin-hole diameter" />
        <Slider k="depth" label="hole to film" v={d} min={30} max={500} step={5} unit="mm" aria="Distance from hole to film" />
        <Slider k="wl" label="wavelength" v={wl} min={380} max={750} step={1} unit="nm" aria="Wavelength" />
        <button className="chip" onClick={() => setQuery({ hole: best.toFixed(3) })}>Use the best hole</button>
        <p className="note">Make the hole smaller and the picture sharpens, until the light starts to spread.</p></>}
      stage={<>
        <Note src={[MPL]}>Light travels in straight lines, so a small hole is enough to make a picture. It is “completely inverted, since not only top and bottom but right and left are reversed”, and “entirely free from distortion” (Southall §3, p. 5).</Note>
        <Svg w={640} h={230} label="Pin-hole camera: rays from a tree cross at the hole and make an inverted picture">
          <rect x={300} y={25} width={260} height={180} fill="none" stroke="#c9d4e8" strokeWidth={3} /><line x1={300} y1={115 - hole / 2} x2={300} y2={115 + hole / 2} stroke="#03050c" strokeWidth={6} />
          {[[45, GOLD], [185, CYAN]].map(([y, c]) => [-1, 1].map((e) => { const yh = 115 + (e * hole) / 2, y2 = yh + ((yh - Number(y)) / 220) * 260; return <line key={`${y}${e}`} x1={80} y1={Number(y)} x2={560} y2={y2} stroke={String(c)} strokeOpacity={0.8} />; }))}
          <polygon points="80,45 62,120 98,120" fill="#3f9d6a" /><rect x={75} y={120} width={10} height={65} fill="#8a6242" />
          <g transform="translate(560 0) scale(1 -1) translate(0 -230)" opacity={0.75}><polygon points="0,32 -14,120 0,120" fill="#3f9d6a" /><rect x={-5} y={120} width={5} height={78} fill="#8a6242" /></g>
          <text x={52} y={215}>scene</text><text x={290} y={18}>hole</text><text x={520} y={18}>film or sensor</text>
        </Svg>
        <Schematic>The hole is drawn much too wide. Each point of the scene makes a patch at least as wide as the hole.</Schematic>
        <h2>Too wide blurs, too narrow blurs</h2>
        <LinePlot ariaLabel="Spot size against hole width" xLabel="hole width (mm)" yLabel="spot (mm)" xLog yLog width={600} height={230} yDomain={[0.03, 20]} vLines={[{ x: best, label: 'best (Derr)' }]} legend="tr"
          series={[{ points: Ds.map((x) => [x, x]), color: GOLD, label: 'patch the hole lets through' }, { points: Ds.map((x) => [x, pinholeSpot(wl * 1e-6, x, d).diffraction]), color: CYAN, label: 'diffraction disc' }]} markers={[{ x: D, y: Math.max(s.geometric, s.diffraction), label: 'your hole' }]} />
        <Note src={[DERR]}>Below a certain size “the phenomenon of diffraction causes a loss of definition which more than offsets the gain” (Derr p. 5). The brightest centre comes with a hole of radius √(λd).</Note>
        <h2>A camera full of water: the fish-eye view</h2>
        <LinePlot ariaLabel="Image height against direction for an empty and a water-filled pin-hole camera" xLabel="direction of the light from the axis (°)" yLabel="distance from the centre (× depth)" width={600} height={220} yDomain={[0, 4]}
          series={[{ points: range(0, 78, 60).map((a) => [a, pinholeHeight(a * DEG, 1)]), color: GOLD, label: 'empty' }, { points: range(0, 89.9, 60).map((a) => [a, pinholeHeight(a * DEG, 1, nW)]), color: CYAN, label: 'filled with water' }]} />
        <Note src={[MPL]}>Under water the whole sky is squeezed into a cone about 97° wide; Southall (pp. 80–81) describes R. W. Wood’s “fish-eye” pin-hole camera, which photographed it. Straight lines come out bent, but a half-circle of view fits on the film.</Note>
        <S9Panel route="camera" tab="pinhole" title="Light crossing at the hole" control={{ key: 'hole', label: 'Hole width', unit: 'mm', def: 0.5, value: D, min: 0.05, max: 5, log: true }} build={() => camPinhole(D, d, wl)} />
      </>}
      readout={<dl className="kv" aria-label="Pin-hole result">
        <KV k="patch through the hole" v={s.geometric} unit="mm" sig={3} /><KV k="diffraction disc (first dark ring)" v={s.diffraction} unit="mm" sig={3} title="2.44 λd/D" /><KV k="best hole width 2√(λd)" v={best} unit="mm" sig={3} />
        <KV k="equal to f-number" v={d / D} sig={3} title="depth ÷ hole width" /><KV k="exposure compared with f/8" v={exposureFactor(d / D, 8)} unit="×" sig={3} /></dl>} />
  );
}

// ------------------------------------------------------------------ aperture
const STOPS = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22];
export function ApertureTab() {
  const num = useNum(), f = num('f', 50, 10, 400), N = num('N', 2.8, 1.2, 32), s = num('s', 3, 0.5, 50) * 1000, c = num('c', 0.1, 0.005, 0.25), w = num('w', 36, 5, 60);
  const L = depthLimits(f, N, s, c), H = hyperfocal(f, N, c), D = f / N, vs = imageDistance(f, s), xs = range(Math.log10(0.3), 2.3, 160).map((e) => 10 ** e);
  const half = angleOfView(w, f) / 2, ap = 70 / Math.max(1, N / 1.4);
  // image side, magnified: cones of a near, the focused and a far point meeting before, on and behind the film
  const cone = (xf: number, col: string, py: number, y = 115) => { const X = 470; const e = (ap * (X - xf)) / (xf - 90); return <g key={col}><polyline points={pts([[90, y - ap], [xf, y], [X, y + e]])} fill="none" stroke={col} /><polyline points={pts([[90, y + ap], [xf, y], [X, y - e]])} fill="none" stroke={col} /><circle cx={X + 125} cy={py} r={Math.max(1.5, Math.abs(e))} fill={col} fillOpacity={0.7} /></g>; };
  return (
    <Frame id="aperture" title="The aperture: brightness and depth" how="Thin lens and similar triangles; Derr pp. 52, 76–79; Mees pp. 27–29"
      controls={<>
        <Slider k="N" label="f-number" v={N} min={1.2} max={32} step={0.1} log aria="f-number" />
        <Slider k="f" label="focal length" v={f} min={10} max={400} step={1} unit="mm" aria="Focal length" />
        <Slider k="s" label="focused at" v={s / 1000} min={0.5} max={50} step={0.1} log unit="m" aria="Focus distance" />
        <Slider k="c" label="blur allowed" v={c} min={0.005} max={0.25} step={0.005} unit="mm" aria="Largest blur circle that counts as sharp" />
        <Slider k="w" label="frame width" v={w} min={5} max={60} step={1} unit="mm" aria="Frame width" />
        <div className="chip-row">{STOPS.map((n) => <button key={n} className={`chip ${n === N ? 'active' : ''}`} onClick={() => setQuery({ N: n })}>f/{n}</button>)}</div></>}
      stage={<>
        <Note src={[MEES]}>The f-number is the focal length divided by the width of the opening. Lenses with the same f-number “give an image of the same brightness” (Mees p. 27), and the exposure needed varies “as the square” of it (p. 29).</Note>
        <Svg w={640} h={118} label="Openings of a lens at nine f-numbers, to scale">
          {STOPS.map((n, i) => <g key={n}><circle cx={40 + i * 70} cy={45} r={33} fill="#1a2236" /><circle cx={40 + i * 70} cy={45} r={(33 * 1.4) / n} fill={Math.abs(n - N) < 0.05 ? GOLD : '#c9d4e8'} /><text x={40 + i * 70} y={98} textAnchor="middle">f/{n}</text><text x={40 + i * 70} y={113} textAnchor="middle">{Math.round(exposureFactor(n, 1.4))}×</text></g>)}
        </Svg>
        <p className="note">Openings to scale for one focal length, with the exposure time each needs compared with f/1.4.</p>
        <h2>Why only one distance is truly sharp</h2>
        <Svg w={640} h={230} label="Cones of light from a far, a focused and a near point meeting before, on and behind the film">
          <ellipse cx={90} cy={115} rx={12} ry={95} fill={CYAN} fillOpacity={0.2} stroke={CYAN} />{[-1, 1].map((e) => <line key={e} x1={90} x2={90} y1={115 + e * ap} y2={115 + e * 105} stroke="#c9d4e8" strokeWidth={5} />)}
          <line x1={470} x2={470} y1={15} y2={215} stroke="#c9d4e8" strokeWidth={3} />{cone(400, CYAN, 60)}{cone(470, GOLD, 115)}{cone(560, PINK, 170)}
          <text x={360} y={222} style={{ fill: CYAN }}>far</text><text x={464} y={26} textAnchor="end">film</text><text x={530} y={222} style={{ fill: PINK }}>near</text><text x={595} y={22} textAnchor="middle">patches</text>
        </Svg>
        <Schematic>Move the f-number: a smaller opening makes narrower cones, so the patches on the film shrink. Distances along the axis are exaggerated.</Schematic>
        <Note src={[MPL, DERR]}>Points off the focused plane are drawn as “blur-circles”; the way to shrink them is to reduce “the diameter of the aperture-stop” (Southall §141, p. 416). How much blur is allowed is “wholly arbitrary”: Derr (p. 76) takes 0.01 inch, or 0.004 inch (0.1 mm) for pictures to be enlarged.</Note>
        <LinePlot ariaLabel="Blur circle against distance" xLabel="distance of the object (m)" yLabel="blur circle (mm)" xLog width={600} height={220} yDomain={[0, 6 * c]} hLines={[{ y: c, label: 'allowed' }]} vLines={[{ x: s / 1000, label: 'focus' }]} series={[{ points: xs.map((x) => [x, blurDiameter(f, N, s, x * 1000) ?? NaN] as [number, number]), color: GOLD }]} />
        <h2>Darker corners</h2>
        <Svg w={640} h={200} label="Brightness across the frame falling as the fourth power of the cosine">
          {range(0, 23, 24).flatMap((i) => range(0, 15, 16).map((j) => { const x = ((i + 0.5) / 24 - 0.5) * w, y = ((j + 0.5) / 16 - 0.5) * (w * 2) / 3, b = Math.round(255 * cos4(Math.atan(Math.hypot(x, y) / f)) ** (1 / 2.2)); return <rect className="tile" key={`${i}-${j}`} x={185 + i * 11.25} y={10 + j * 11.25} width={11.5} height={11.5} fill={`rgb(${b},${b},${b})`} />; }))}
          <text x={10} y={30}>corner: {(100 * cos4(Math.atan((w * Math.hypot(1, 2 / 3)) / 2 / f))).toFixed(0)} %</text><text x={10} y={48}>of the centre</text>
        </Svg>
        <Note src={[DERR]}>Slanting light has farther to go, meets a narrower-looking opening and lands at a slant, so the brightness falls as cos⁴ φ: “a necessary consequence of geometrical principles” (Derr p. 52). Try a short focal length.</Note>
        <S9Panel route="camera" tab="aperture" title="The valley of sharpness" control={{ key: 'N', label: 'f-number', def: 2.8, value: N, min: 1.2, max: 32, log: true }} build={() => camAperture(f, N, s, c)} />
      </>}
      readout={<dl className="kv" aria-label="Aperture result">
        <KV k="width of the opening" v={D} unit="mm" sig={3} /><KV k="exposure compared with f/1.4" v={exposureFactor(N, 1.4)} unit="×" sig={3} /><KV k="sharp from" v={L ? metres(L.near) : null} /><KV k="sharp to" v={L ? metres(L.far) : null} />
        <KV k="hyperfocal distance" v={metres(H)} title="Focus here and everything beyond is sharp (Derr p. 78)" /><KV k="lens to film" v={vs} unit="mm" sig={4} /><KV k="angle of view across the frame" v={(2 * half) / DEG} unit="°" sig={3} />
        <KV k="Airy disc at 550 nm" v={airyDiameter(0.55, N)} unit="µm" sig={3} title="Diffraction: 2 × 1.22 λN. Small openings blur everything a little." /></dl>} />
  );
}

// ------------------------------------------------------------------ aberrations
const LENSES: [string, string][] = [['biconvex', 'double-convex'], ['plano-out', 'plano-convex, flat side to the scene'], ['plano-in', 'plano-convex, curved side to the scene'], ['meniscus', 'meniscus, hollow side to the scene']];
export function AberrationsTab() {
  const num = useNum(), str = useStr(), id = str('lens', LENSES.map((l) => l[0])), stop = num('stop', -12, -25, 0), D = num('D', 20, 2, 30), w = num('w1', 0, 0, 20), shift = num('df', 0, -15, 5);
  const L = useMemo(() => cameraLens(id, stop), [id, stop]), F = paraxialFocus(L.S)!, x1 = F.x + shift;
  const spot = useMemo(() => spotDiagram(L, w * DEG, D, x1), [L, w, D, x1]);
  const field = useMemo(() => range(0, 20, 11).map((a) => ({ a, f: astigmaticFoci(L, a * DEG) })), [L]);
  const edge = useMemo(() => { const r = rayThroughStop(L, 0, D / 2, 0), o = r && traceSystem(r, L.S).out; return o ? o.p[0] - (o.p[1] * o.u[0]) / o.u[1] - F.x : null; }, [L, D, F.x]);
  const X = (x: number) => 20 + ((x + 30) / (F.x + 38)) * 600, Y = (y: number) => 130 - y * 3.2;
  const ext = Math.max(0.02, ...spot.pts.map((p) => Math.abs(p[0]))), my = spot.pts.reduce((a, p) => a + p[1], 0) / (spot.pts.length || 1), sc = 95 / Math.max(ext, ...spot.pts.map((p) => Math.abs(p[1] - my)));
  const surf = (r: number, x: number, semi: number) => range(-semi, semi, 25).map((y) => [X(x + (Number.isFinite(r) ? r - Math.sign(r) * Math.sqrt(Math.max(0, r * r - y * y)) : 0)), Y(y)] as [number, number]);
  const now = field.length ? astigmaticFoci(L, w * DEG) : null, bar = 10 ** Math.floor(Math.log10(70 / sc));
  return (
    <Frame id="aberrations" title="How one lens gets it wrong" how="Exact skew rays through spherical surfaces; silicate crown n_D = 1.5191 (Southall p. 484)"
      controls={<>
        <Pick k="lens" value={id} options={LENSES} label="Lens shape" />
        <Slider k="D" label="opening" v={D} min={2} max={30} step={0.5} unit="mm" aria="Diameter of the stop" />
        <Slider k="w1" label="off to the side" v={w} min={0} max={20} step={0.5} unit="°" aria="Field angle" />
        <Slider k="df" label="move the film" v={shift} min={-15} max={5} step={0.05} unit="mm" aria="Film position from the paraxial focus" />
        <Slider k="stop" label="stop in front" v={stop} min={-25} max={0} step={0.5} unit="mm" aria="Position of the stop" />
        <div className="chip-row" style={{ flexWrap: 'wrap' }}>
          <button className="chip" onClick={() => setQuery({ w1: 0, D: 30, df: 0 })}>Spherical aberration</button><button className="chip" onClick={() => setQuery({ w1: 8, D: 30, df: now ? null : 0, lens: 'plano-in', stop: 0 })}>Coma</button>
          <button className="chip" onClick={() => { const q = astigmaticFoci(L, 18 * DEG); setQuery({ w1: 18, D: 6, df: q ? (q.t - F.x).toFixed(2) : 0 }); }}>Astigmatism: one line</button><button className="chip" onClick={() => { const q = astigmaticFoci(L, 18 * DEG); setQuery({ w1: 18, D: 6, df: q ? (q.s - F.x).toFixed(2) : 0 }); }}>…the other line</button></div></>}
      stage={<>
        <Note src={[DERR]}>A star should make a point. A lens with round surfaces spreads it, in several different ways. All lenses here have f = 100 mm.</Note>
        <div className="camera-pair camera-rays">
          <Svg w={640} h={260} label="Rays traced through the lens to the film">
            <line x1={0} x2={640} y1={130} y2={130} stroke="#555" strokeDasharray="3 4" />
            <polygon points={pts([...surf(L.S[0].r, L.S[0].x, 23), ...surf(L.S[1].r, L.S[1].x, 23).reverse()])} fill={CYAN} fillOpacity={0.2} stroke={CYAN} />
            {[-1, 1].map((e) => <line key={e} x1={X(stop)} x2={X(stop)} y1={Y((e * D) / 2)} y2={Y(e * 30)} stroke="#c9d4e8" strokeWidth={4} />)}
            {range(-1, 1, 11).map((k) => { const r = rayThroughStop(L, w * DEG, (k * D) / 2, 0), t = r && traceSystem(r, L.S); return r && t?.out ? <polyline key={k} fill="none" stroke={Math.abs(k) > 0.7 ? PINK : GOLD} points={pts([atPlane(r, -30), ...t.path.slice(1), atPlane(t.out, F.x + 6)].map((p) => [X(p[0]), Y(p[1])]))} /> : null; })}
            <line x1={X(x1)} x2={X(x1)} y1={10} y2={250} stroke="#fff" strokeWidth={2} /><text x={X(x1) - 6} y={22} textAnchor="end">film</text><text x={X(stop) - 4} y={252} textAnchor="middle">stop</text>
          </Svg>
          <Svg w={260} h={260} label="Spot made by one distant point">
            {spot.pts.map((p, i) => <circle key={i} cx={130 + p[0] * sc} cy={130 - (p[1] - my) * sc} r={2} fill={GOLD} fillOpacity={0.8} />)}
            <line x1={12} x2={12 + bar * sc} y1={248} y2={248} stroke="#fff" strokeWidth={2} /><text x={12} y={240}>{bar >= 1 ? `${bar} mm` : `${Number((bar * 1000).toPrecision(2))} µm`}</text><text x={8} y={16}>the spot, enlarged</text>
          </Svg>
        </div>
        <h2>Spherical aberration</h2>
        <Note src={[DERR]}>The outer rays “are brought to a focus nearer the lens than the focus of the central portion” (Derr p. 26). Turn the curved side to the scene and the same glass does better on the axis. Close the opening and it nearly goes.</Note>
        <h2>Coma</h2>
        <Note src={[MPL, DERR]}>Off the axis a wide beam draws a “balloon-shaped flare of light”; the name is from the Greek for hair, like “comet” (Southall §191, p. 542).</Note>
        <h2>Astigmatism and the curved field</h2>
        <LinePlot ariaLabel="Where the two foci lie across the field" xLabel="angle from the axis (°)" yLabel="focus from the film plane (mm)" width={600} height={220} legend="bl" vLines={[{ x: w, label: 'now' }]}
          series={[{ points: field.map((q) => [q.a, q.f ? q.f.t - F.x : NaN]), color: PINK, label: 'fan standing up (meridian)' }, { points: field.map((q) => [q.a, q.f ? q.f.s - F.x : NaN]), color: CYAN, label: 'fan lying flat (sagittal)' }]} />
        <Note src={[DERR]}>A slanting narrow beam does not meet in a point; its rays “are focused as two lines” (Derr p. 40), at two distances. Both curves bend towards the lens, so a flat film cannot be sharp from centre to edge. Try the meniscus: its curves stay flattest, one reason simple cameras used it with the hollow side to the scene (p. 55).</Note>
        <S9Panel route="camera" tab="aberrations" title="The whole beam" control={{ key: 'w1', label: 'Angle off the axis', unit: '°', def: 0, value: w, min: 0, max: 20, step: 0.5 }} build={() => camAberrations(id, stop, D, w, shift)} />
      </>}
      readout={<dl className="kv" aria-label="Aberration result">
        <KV k="f-number" v={100 / D} sig={3} /><KV k="spread of the spot (r.m.s.)" v={spot.rms * 1000} unit="µm" sig={3} /><KV k="edge ray focus from the near-axis focus" v={edge} unit="mm" sig={3} title="Longitudinal spherical aberration on the axis" />
        <KV k="meridian focus" v={now ? now.t - F.x : null} unit="mm" sig={3} /><KV k="sagittal focus" v={now ? now.s - F.x : null} unit="mm" sig={3} /><KV k="rays stopped by the rim" v={spot.lost} /></dl>} />
  );
}

// ------------------------------------------------------------------ distortion
const WARPS: [string, string][] = [['front', 'stop in front of the lens'], ['behind', 'stop behind the lens'], ['pair', 'two lenses, stop between'], ['water', 'pin-hole camera full of water']];
export function DistortionTab() {
  const num = useNum(), str = useStr(), id = str('warp', WARPS.map((l) => l[0])), max = num('w2', 22, 5, id === 'water' ? 80 : 24), gap = num('gap', 15, 2, 25), many = num('x', 1, 1, 8);
  const model = useMemo(() => {
    const L = cameraLens('biconvex', id === 'behind' ? gap : -gap), sd = symmetricDoublet(8), n = 1.3334;
    const at = (w: number): number | null => (id === 'water' ? (w === 0 ? 0 : (pinholeHeight(w, 1, n) * n) / Math.tan(w) - 1) : id === 'pair' ? distortionInner(sd.S, sd.stopX, w) : distortion(L, w));
    const t = Math.tan(max * DEG), T = range(0, 1, 41).map((r) => at(Math.atan(r * t)));
    let last = 0; const tab = T.map((v) => (v === null ? last : (last = v)));
    return { tab, cut: T.some((v) => v === null), curve: range(0, max, 30).map((a) => [a, (at(a * DEG) ?? NaN) * 100] as [number, number]) };
  }, [id, gap, max]);
  const ratio = (r: number) => { const x = Math.min(40, r * 40), i = Math.min(39, Math.floor(x)); return 1 + many * (model.tab[i] + (model.tab[i + 1] - model.tab[i]) * (x - i)); }, corner = ratio(1) - 1;
  const net = (warp: boolean, ox: number, col: string) => range(-1, 1, 9).flatMap((k) => [false, true].map((fl) => <polyline key={`${k}${fl}`} fill="none" stroke={col} strokeWidth={1.4} points={pts(range(-1, 1, 41).map((t) => { const x = fl ? k : t, y = fl ? t : k, m = warp ? ratio(Math.hypot(x, y) / Math.SQRT2) : 1; return [ox + 100 * x * m, 145 + 100 * y * m]; }))} />));
  return (
    <Frame id="distortion" title="Bent straight lines" how="Principal rays traced exactly to the focal plane"
      controls={<>
        <Pick k="warp" value={id} options={WARPS} label="Where the stop stands" />
        <Slider k="w2" label="corner of view" v={max} min={5} max={id === 'water' ? 80 : 24} step={0.5} unit="°" aria="Angle of the corner from the axis" />
        {(id === 'front' || id === 'behind') && <Slider k="gap" label="stop to lens" v={gap} min={2} max={25} step={0.5} unit="mm" aria="Distance from stop to lens" />}
        <Slider k="x" label="exaggerate" v={many} min={1} max={8} step={1} unit="×" aria="Exaggerate the distortion" /></>}
      stage={<>
        <Note src={[MPL]}>Here every point is sharp but in the wrong place. If the scale of the picture shrinks towards the edge, a square bulges: “barrel-shaped distortion”. If it grows, the corners are pulled out: “cushion-shaped” (Southall §192, p. 544).</Note>
        <Svg w={640} h={290} label="A square net and the picture the lens makes of it">{net(false, 160, GREY)}{net(true, 480, GOLD)}<text x={160} y={18} textAnchor="middle">the scene</text><text x={480} y={18} textAnchor="middle">the picture{many > 1 ? `, distortion × ${many}` : ''}</text></Svg>
        <LinePlot ariaLabel="Distortion against angle" xLabel="angle from the axis (°)" yLabel="displacement (%)" width={600} height={210} hLines={[{ y: 0, label: 'no distortion' }]} series={[{ points: model.curve, color: GOLD }]} />
        <h2>The place of the stop decides</h2>
        <Svg w={640} h={150} label="Principal ray with the stop in front, behind and between two lenses">
          {[['front', 0], ['behind', 213], ['between', 426]].map(([t, o]) => { const x = Number(o), l = (cx: number) => <ellipse key={cx} cx={x + cx} cy={75} rx={7} ry={48} fill={CYAN} fillOpacity={0.2} stroke={CYAN} />, st = t === 'front' ? 55 : t === 'behind' ? 125 : 90;
            return <g key={t}>{t === 'between' ? [l(60), l(120)] : l(90)}{[-1, 1].map((e) => <line key={e} x1={x + st} x2={x + st} y1={75 + e * 7} y2={75 + e * 50} stroke="#c9d4e8" strokeWidth={4} />)}<polyline fill="none" stroke={GOLD} points={pts(t === 'front' ? [[x + 5, 105], [x + 90, 55], [x + 200, 8]] : t === 'behind' ? [[x + 5, 140], [x + 90, 96], [x + 200, 30]] : [[x + 5, 130], [x + 60, 97], [x + 120, 53], [x + 200, 6]])} /><text x={x + 90} y={146} textAnchor="middle">{t}</text></g>; })}
        </Svg>
        <Schematic>The ray through the middle of the stop fixes where a point lands. In front it meets the lens above the axis, behind it meets it below; two lenses undo each other.</Schematic>
        <Note src={[DERR, DRUDE]}>“A diaphragm or stop in front of the lens accentuates the barrel distortion, and when placed behind it increases the pincushion distortion” (Derr p. 42). Put the stop between two like lenses facing opposite ways and the two errors cancel: Drude’s “symmetrical double objective” (p. 65).</Note>
        <S9Panel route="camera" tab="distortion" title="True net and pictured net" control={{ key: 'w2', label: 'Angle of the corner', unit: '°', def: 22, value: max, min: 5, max: id === 'water' ? 80 : 24, step: 0.5 }} build={() => camDistortion(ratio, corner)} />
      </>}
      readout={<><dl className="kv" aria-label="Distortion result"><KV k="corner moved by" v={(corner / many) * 100} unit="%" sig={3} /><KV k="kind" v={Math.abs(corner / many) < 0.01 ? 'under 1 %' : corner < 0 ? 'barrel' : 'cushion'} /></dl>
        <p className="note">Closing the aperture does not cure distortion: the rays through the middle of the stop stay where they are (Southall p. 543).{model.cut ? ' Beyond the last traced ray the rim of the lens blocks the light; the net keeps the last value there.' : ''}{id === 'water' ? ' Compared with the water-filled camera’s own scale at the centre.' : ''}</p></>} />
  );
}

// ------------------------------------------------------------------ colour
const GLASS: [string, string][] = [['fluorite', 'fluorite'], ['fused-silica', 'fused silica'], ['alpha-quartz', 'quartz (ordinary ray)'], ['sapphire', 'sapphire (ordinary ray)']];
export function ColourTab() {
  const num = useNum(), str = useStr(), f = num('fc', 100, 20, 500), a = str('g1', ['fluorite', 'alpha-quartz', 'sapphire', 'fused-silica'] as const), b = str('g2', ['fused-silica', 'alpha-quartz', 'sapphire', 'fluorite'] as const);
  const ix = (id: string, nm: number) => refractiveIndex(getMaterial(id)!.refractiveIndex!, nm / 1000)!, nu = (id: string) => abbeNumber(ix(id, 589.3), ix(id, 486.1), ix(id, 656.3));
  const va = nu(a), vb = nu(b), pair = a === b ? null : achromatPair(f, va, vb);
  const single = (nm: number) => focalAtColour([{ f, nD: ix(a, 589.3), n: ix(a, nm) }]), both = (nm: number) => (pair ? focalAtColour([{ f: pair.f1, nD: ix(a, 589.3), n: ix(a, nm) }, { f: pair.f2, nD: ix(b, 589.3), n: ix(b, nm) }]) : single(nm));
  const rows = [420, 486.1, 550, 600, 656.3].map((nm) => ({ nm, single: single(nm), pair: both(nm) })), nms = range(400, 700, 61), zoom = 220 / (0.04 * f);
  const jena = JENA.filter((g) => g.nu < 45).map((g) => ({ g, p: achromatPair(100, JENA[2].nu, g.nu)! }));
  const names = Object.fromEntries(GLASS);
  return (
    <Frame id="colour" title="Every colour has its own focus" how="Drude eqs. 54–55; n(λ) from the materials dataset"
      controls={<>
        <div className="section-title">First lens</div><Pick k="g1" value={a} options={(['fluorite', 'alpha-quartz', 'sapphire', 'fused-silica'] as const).map((g) => [g, names[g]])} label="First glass" />
        <div className="section-title">Second lens</div><Pick k="g2" value={b} options={(['fused-silica', 'alpha-quartz', 'sapphire', 'fluorite'] as const).map((g) => [g, names[g]])} label="Second glass" />
        <Slider k="fc" label="focal length" v={f} min={20} max={500} step={5} unit="mm" aria="Focal length" /></>}
      stage={<>
        <Note src={[DERR]}>Glass bends blue more than red, so “there is thus no single focus for all the spectrum rays, and the image will show a colored border” (Derr p. 30).</Note>
        <Svg w={640} h={300} label="Foci of five colours for one lens and for a pair">
          {[['one lens', 'single', 80], ['a pair of two materials', 'pair', 225]].map(([t, k, y0]) => { const y = Number(y0); return <g key={k}><line x1={0} x2={640} y1={y} y2={y} stroke="#444" /><ellipse cx={70} cy={y} rx={9} ry={56} fill={CYAN} fillOpacity={0.2} stroke={CYAN} />{k === 'pair' && <path d={`M80 ${y - 56} Q90 ${y} 80 ${y + 56} L96 ${y + 56} Q86 ${y} 96 ${y - 56} Z`} fill={PINK} fillOpacity={0.25} stroke={PINK} />}
            {rows.map((r) => { const x = 430 + (r[k as 'single' | 'pair'] - f) * zoom; return [-1, 1].map((e) => <line key={`${r.nm}${e}`} x1={k === 'pair' ? 90 : 70} y1={y + e * 50} x2={x + (x - 70) * 0.12} y2={y - e * 6} stroke={wavelengthToColor(r.nm)} strokeWidth={1.4} />); })}<text x={8} y={y - 62}>{t}</text></g>; })}
        </Svg>
        <Schematic>The spaces between the foci are enlarged about {(zoom / (360 / f)).toFixed(0)} times; their order and proportions are computed.</Schematic>
        <LinePlot ariaLabel="Focal length against wavelength" xLabel="wavelength (nm)" yLabel="focal length (mm)" width={600} height={230} legend="br" vLines={[{ x: 486.1, label: 'F' }, { x: 656.3, label: 'C' }]} series={[{ points: nms.map((n) => [n, single(n)]), color: PINK, label: `${names[a]} alone` }, { points: nms.map((n) => [n, both(n)]), color: CYAN, label: 'pair' }]} />
        <Note src={[DRUDE]}>Add a weaker lens of opposite kind, in a material that spreads colour more, and two colours can be brought together: φ₁/ν₁ + φ₂/ν₂ = 0. The lens “with the smaller dispersive power has the positive” focal length (Drude p. 70). The rest of the spectrum still misses a little; this remainder is the secondary spectrum (p. 68).</Note>
        <p className="note">Pairs of clear crystals are used here because the site has their index measured at every colour. For the classic crown and flint glasses only the values below are at hand.</p>
        <table className="table-mini" aria-label="Crown and flint pairs"><thead><tr><th>silicate crown (ν 60.4) with</th><th>ν</th><th>f₁ (mm)</th><th>f₂ (mm)</th></tr></thead><tbody>{jena.map(({ g, p }) => <tr key={g.id}><td>{g.name}</td><td>{g.nu}</td><td>{p.f1.toFixed(1)}</td><td>{p.f2.toFixed(1)}</td></tr>)}</tbody></table>
        <Note src={[MPL]}>For a pair of f = 100 mm, from the Jena glasses in Southall’s table (p. 484). The wider apart the two ν, the weaker the lenses can be.</Note>
        <S9Panel route="camera" tab="colour" title="Foci of five colours" control={{ key: 'fc', label: 'Focal length', unit: 'mm', def: 100, value: f, min: 20, max: 500, step: 5 }} build={() => camColour(rows, f, wavelengthToColor)} />
      </>}
      readout={<><dl className="kv" aria-label="Colour result"><KV k={`ν of ${names[a]}`} v={va} sig={4} title="(n_D − 1)/(n_F − n_C)" /><KV k={`ν of ${names[b]}`} v={vb} sig={4} /><KV k="first lens f₁" v={pair?.f1 ?? null} unit="mm" sig={4} /><KV k="second lens f₂" v={pair?.f2 ?? null} unit="mm" sig={4} />
        <KV k="C to F, one lens" v={single(656.3) - single(486.1)} unit="mm" sig={3} /><KV k="C to F, pair" v={(both(656.3) - both(486.1)).toFixed(4)} unit="mm" /></dl>
        <table className="table-mini" aria-label="Focus of each colour"><thead><tr><th>λ (nm)</th><th>one lens</th><th>pair</th></tr></thead><tbody>{rows.map((r) => <tr key={r.nm}><td style={{ color: wavelengthToColor(r.nm) }}>{r.nm}</td><td>{r.single.toFixed(3)}</td><td>{r.pair.toFixed(3)}</td></tr>)}</tbody></table>{!pair && <p className="note">Choose two different materials.</p>}</>} />
  );
}

// ------------------------------------------------------------------ long lenses and zoom
export function TeleTab() {
  const num = useNum(), f1 = num('f1', 100, 40, 200), f2 = -num('f2', 50, 20, 200), d = num('sep', 63.5, 0, 150), p = lensPair(f1, f2, d), ok = !!p && p.f > 0 && p.back > 0 && d < f1;
  const L = ok ? Math.max(p.f, p.length) : f1 * 1.5, X = (x: number) => 60 + ((x + (ok ? Math.max(0, p.f - p.length) : 0)) / L) * 540, h1 = 45 * (1 - d / f1);
  return (
    <Frame id="tele" title="Long lens, short camera" how="Derr eq. 10; Drude pp. 94–95; thin lenses"
      controls={<>
        <Slider k="f1" label="front lens" v={f1} min={40} max={200} step={1} unit="mm" aria="Focal length of the front lens" />
        <Slider k="f2" label="rear lens −" v={-f2} min={20} max={200} step={1} unit="mm" aria="Focal length of the rear lens, negative" />
        <Slider k="sep" label="apart" v={d} min={0} max={150} step={0.5} unit="mm" aria="Distance between the lenses" />
        <button className="chip" onClick={() => setQuery({ f1: 100, f2: 50, sep: 63.5 })}>Drude’s example</button><p className="note">Slide the lenses apart or together: the picture grows or shrinks. That is a zoom.</p></>}
      stage={<>
        <Note src={[DRUDE]}>A long focal length makes a large picture of a distant thing, but with a plain lens the camera must be as long. A converging lens followed by a diverging one gives a focal length greater than the distance from the front lens to the picture; Drude calls it a teleobjective (p. 94).</Note>
        <Svg w={660} h={280} label="Telephoto pair above, a plain lens of the same focal length below">
          {ok ? <><line x1={0} x2={660} y1={75} y2={75} stroke="#444" />
            {[-1, 1].map((e) => <g key={e}><polyline fill="none" stroke={GOLD} strokeWidth={1.6} points={pts([[0, 75 + e * 45], [X(0), 75 + e * 45], [X(d), 75 + e * h1], [X(p.length), 75]])} /><line x1={X(d)} y1={75 + e * h1} x2={X(p.length - p.f)} y2={75 + e * 45} stroke={GREY} strokeDasharray="4 4" /></g>)}
            <ellipse cx={X(0)} cy={75} rx={8} ry={54} fill={CYAN} fillOpacity={0.25} stroke={CYAN} /><path d={`M${X(d) - 8} 35 Q${X(d)} 75 ${X(d) - 8} 115 L${X(d) + 8} 115 Q${X(d)} 75 ${X(d) + 8} 35 Z`} fill={PINK} fillOpacity={0.3} stroke={PINK} />
            <line x1={X(p.length)} x2={X(p.length)} y1={25} y2={125} stroke="#fff" strokeWidth={3} /><text x={X(0)} y={144}>camera {p.length.toFixed(0)} mm</text>
            <line x1={0} x2={660} y1={210} y2={210} stroke="#444" />{[-1, 1].map((e) => <polyline key={e} fill="none" stroke={GOLD} points={pts([[0, 210 + e * 45], [X(p.length - p.f), 210 + e * 45], [X(p.length), 210]])} />)}<ellipse cx={X(p.length - p.f)} cy={210} rx={8} ry={54} fill={CYAN} fillOpacity={0.25} stroke={CYAN} /><line x1={X(p.length)} x2={X(p.length)} y1={160} y2={260} stroke="#fff" strokeWidth={3} /><text x={X(p.length - p.f)} y={276}>plain lens of the same focal length: {p.f.toFixed(0)} mm</text></>
            : <text x={330} y={140} textAnchor="middle">No real focus here: move the lenses a little farther apart, but not past the front focus.</text>}
        </Svg>
        <p className="note">Lengths along the axis are to scale. Grey: the last cone carried back to the height at which the light came in.</p>
        <LinePlot ariaLabel="Focal length against separation" xLabel="distance between the lenses (mm)" yLabel="focal length (mm)" width={600} height={220} yDomain={[0, 800]} markers={ok ? [{ x: d, y: Math.min(800, p.f), label: 'now' }] : []} series={[{ points: range(Math.max(0, f1 + f2 + 0.5), f1 - 0.5, 90).map((x) => [x, Math.min(2000, lensPair(f1, f2, x)?.f ?? NaN)]), color: GOLD }]} />
        <Note src={[DERR]}>“A single pair of lenses may be used to obtain any desired focal length by the simple turning of a screw” (Derr p. 65). The price is light: the opening stays the same while the focal length grows, so the f-number rises.</Note>
        <S9Panel route="camera" tab="tele" title="The cone carried back" control={{ key: 'sep', label: 'Distance between the lenses', unit: 'mm', def: 63.5, value: d, min: 0, max: 150, step: 0.5 }} build={() => camTele(f1, f2, d)} />
      </>}
      readout={<dl className="kv" aria-label="Long lens result"><KV k="focal length" v={ok ? p.f : 'no real focus'} unit={ok ? 'mm' : undefined} sig={4} /><KV k="front lens to film" v={ok ? p.length : null} unit="mm" sig={4} /><KV k="rear lens to film" v={ok ? p.back : null} unit="mm" sig={4} /><KV k="focal length ÷ camera length" v={ok ? p.f / p.length : null} sig={3} /><KV k="f-number with a 25 mm front opening" v={ok ? p.f / 25 : null} sig={3} /></dl>} />
  );
}
