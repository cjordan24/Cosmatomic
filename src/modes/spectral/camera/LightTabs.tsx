/** Camera tabs about the rest of the camera: reflections, filters, prisms, shutters, sensor, film. */
import { useMemo } from 'react';
import { navigate, setQuery } from '@/shared/router';
import { KV } from '@/ui/components';
import { LinePlot } from '@/ui/plots';
import { wavelengthToColor } from '@/modes/atomic/atoms/spectrum';
import { getMaterial, refractiveIndex } from '@/modes/atomic/materials/materials';
import { brewsterAngle, fresnel } from '@/core/physics/optics/polarisation';
import { airyIntensityFast } from '@/core/physics/optics/telescopes';
import { aliasFrequency } from '@/core/physics/signals/dsp';
import type { Vec2 } from '@/core/physics/optics/geometric';
import {
  JENA, PENTA, airyDiameter, atPlane, coatedReflectance, cutoffWavelengthNm, density, filmDensity, ghostCount, halationRadius, nyquist, photonSnr, plateShift, quarterWave, recordedWheel,
  surfaceReflectance, throughSurfaces, tracePolygon, traceSystem, type Ray3,
} from '@/core/physics/optics/camera';
import { S9Panel } from '../s9/S9Panel';
import { camCoating, camFilm, camPolariser, camPrism, camSensor, camShutter } from '../s9/cameraBuilders';
import { CYAN, DEG, Frame, GOLD, GREY, Note, PINK, Pick, Schematic, Slider, Svg, pts, useNum, useStr } from './shared';

const range = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
const DERR = 'derr-1906', MPL = 'southall-1918', MEES = 'mees-1921', DRUDE = 'drude-1902', GOU = 'gounella-2024-optical-sensors-cmos', SIM = 'sim-jun-2026-wdr-cis', BAYER = 'bayer-us3971065', NOBEL = 'nobel-2009-physics-background';
const GLASS = JENA[1].nD;
const nOf = (id: string, nm = 589.3) => refractiveIndex(getMaterial(id)!.refractiveIndex!, nm / 1000)!;

// ------------------------------------------------------------------ reflections and coatings
export function FlareTab() {
  const num = useNum(), m = Math.round(num('m', 6, 2, 28) / 2) * 2, ng = num('ng', 1.52, 1.45, 1.96), nc = num('nc', 1.434, 1.2, 1.6), wl = num('wl0', 550, 400, 700), R = surfaceReflectance(ng), t = quarterWave(wl, nc), Rc = coatedReflectance(nc, ng, t, wl), nms = range(380, 750, 75);
  const shown = Math.min(4, m / 2), r1 = (nc - 1) / (nc + 1), r2 = (nc - ng) / (nc + ng), big = Math.max(r1, Math.abs(r2)), a1 = r1 / big, a2 = r2 / big; // the half wave of extra path turns the second wave over
  return (
    <Frame id="flare" title="Stray reflections and coatings" how="Fresnel at perpendicular incidence; Drude p. 282; thin-plate interference"
      controls={<>
        <Slider k="m" label="glass surfaces" v={m} min={2} max={28} step={2} aria="Number of air-to-glass surfaces" />
        <Slider k="ng" label="glass index" v={ng} min={1.45} max={1.96} step={0.01} aria="Refractive index of the glass" />
        <Slider k="nc" label="layer index" v={nc} min={1.2} max={1.6} step={0.001} aria="Refractive index of the coating" />
        <Slider k="wl0" label="made for" v={wl} min={400} max={700} step={5} unit="nm" aria="Wavelength the coating is made for" />
        <button className="chip" onClick={() => setQuery({ nc: Math.min(1.6, Math.sqrt(ng)).toFixed(3) })}>Ideal layer √n</button><p className="note">1.434 is fluorite. It serves as an example of a low-index layer.</p></>}
      stage={<>
        <Note src={[DERR]}>Every surface between air and glass turns back a little light. Reflected twice, it travels on to the film as a second, unwanted image: a ghost. Derr (p. 44) counts 6 of them for four surfaces, 15 for six and 28 for eight.</Note>
        <Svg w={640} h={220} label="Light reflected twice between lens surfaces making a ghost">
          {range(0, shown - 1, shown).map((i) => <rect key={i} x={130 + i * 105} y={25} width={34} height={160} rx={16} fill={CYAN} fillOpacity={0.18} stroke={CYAN} />)}
          <line x1={10} x2={600} y1={105} y2={105} stroke={GOLD} strokeWidth={3} /><line x1={600} x2={600} y1={20} y2={195} stroke="#fff" strokeWidth={3} />
          {range(0, shown - 1, shown).map((i) => { const x = 164 + i * 105, b = x - 34 - (i > 0 ? 71 : 0), y = 60 + i * 5; return <polyline key={i} fill="none" stroke={PINK} strokeDasharray="5 4" points={pts([[x, 105], [b, y + 22], [600, 42 + i * 34 + (i > 1 ? 14 : 0)]])} />; })}
          <text x={14} y={96}>light in</text><text x={500} y={98}>picture</text><text x={530} y={30} style={{ fill: PINK }}>ghosts</text>
        </Svg>
        <Schematic>{shown} of {m / 2} pieces of glass and {shown} of {ghostCount(m)} ghosts are drawn; the bends in the glass are left out.</Schematic>
        <LinePlot ariaLabel="Light passed against number of surfaces" xLabel="air-to-glass surfaces" yLabel="light passed straight through (%)" width={600} height={220} yDomain={[0, 100]} legend="bl" vLines={[{ x: m, label: 'now' }]} series={[{ points: range(0, 28, 29).map((k) => [k, 100 * throughSurfaces(R, k)]), color: PINK, label: 'bare glass' }, { points: range(0, 28, 29).map((k) => [k, 100 * throughSurfaces(Rc, k)]), color: CYAN, label: 'coated' }]} />
        <h2>A thin layer that cancels the reflection</h2>
        <Svg w={640} h={170} label="Two waves reflected from the top and bottom of a quarter-wave layer, half a wave apart">
          <rect x={300} y={10} width={60} height={150} fill={GOLD} fillOpacity={0.18} /><rect x={360} y={10} width={280} height={150} fill={CYAN} fillOpacity={0.14} /><text x={302} y={24}>layer</text><text x={372} y={24}>glass</text><text x={12} y={24}>air</text>
          {[[56, a1, GOLD, 'from the top'], [100, a2, CYAN, 'from the bottom'], [140, a1 + a2, '#fff', 'together']].map(([y, s, c, l]) => <g key={String(l)}><polyline fill="none" stroke={String(c)} strokeWidth={1.8} points={pts(range(40, 300, 131).map((x) => [x, Number(y) + 13 * Number(s) * Math.sin((x - 40) / 12)]))} /><text x={46} y={Number(y) - 18} style={{ fill: String(c) }}>{l}</text></g>)}
        </Svg>
        <LinePlot ariaLabel="Reflectance of coated and bare glass" xLabel="wavelength (nm)" yLabel="reflected (%)" width={600} height={220} yDomain={[0, Math.max(5, R * 115)]} hLines={[{ y: R * 100, label: 'bare' }]} series={[{ points: nms.map((n) => [n, 100 * coatedReflectance(nc, ng, t, n)]), color: CYAN }]} />
        <p className="note">The heights of the waves are to scale: {Math.abs(a1 / a2) > 99 ? 'the second is almost nothing' : `${Math.abs(a1 / a2).toFixed(1)} to 1`} here. Try the ideal layer.</p>
        <Note src={[DRUDE]}>Worked out from Drude’s reflected amplitudes (p. 282) and his thin plates (pp. 138–139). A layer a quarter of a wave thick sends back two waves half a wave apart. They cancel fully when the layer’s index is the square root of the glass’s. One layer does this for one colour only; at the ends of the spectrum more light comes back.</Note>
        <S9Panel route="camera" tab="flare" title="Reflection against colour and thickness" control={{ key: 'nc', label: 'Index of the layer', def: 1.434, value: nc, min: 1.2, max: 1.6, step: 0.001 }} build={() => camCoating(nc, ng, wl)} />
      </>}
      readout={<dl className="kv" aria-label="Reflection result"><KV k="reflected by one bare surface" v={R * 100} unit="%" sig={3} /><KV k="reflected by one coated surface" v={Rc * 100} unit="%" sig={3} /><KV k="layer thickness λ/4n" v={t} unit="nm" sig={4} /><KV k={`passed by ${m} bare surfaces`} v={100 * throughSurfaces(R, m)} unit="%" sig={3} /><KV k={`passed by ${m} coated surfaces`} v={100 * throughSurfaces(Rc, m)} unit="%" sig={3} /><KV k="ghosts (two reflections)" v={ghostCount(m)} /></dl>} />
  );
}

// ------------------------------------------------------------------ filters
const SURF: [string, string][] = [['water', 'water'], ['glass', 'window glass (n 1.514)']];
export function FiltersTab() {
  const num = useNum(), str = useStr(), id = str('surf', SURF.map((s) => s[0])), phi = num('phi', 53, 0, 85), al = num('al', 45, 0, 90), tp = num('tp', 6, 0, 15), n = id === 'water' ? nOf('water') : GLASS, B = brewsterAngle(1, n) / DEG;
  const g = (p: number, a: number) => { const r = fresnel(1, n, p * DEG)!; return (r.Rs * Math.cos(a * DEG) ** 2 + r.Rp * Math.sin(a * DEG) ** 2) / 2; }, r = fresnel(1, n, phi * DEG)!, glare = g(phi, al), under = ((1 - r.Rs) * Math.cos(al * DEG) ** 2 + (1 - r.Rp) * Math.sin(al * DEG) ** 2) / 2;
  const a = phi * DEG, C = [280, 120], L = 150;
  // cone behind a lens, with and without a plate: exact refraction at two planes
  const cone = (h: number, plate: boolean) => { const l = Math.hypot(60, h), ray: Ray3 = { p: [0, h, 0], u: [60 / l, -h / l, 0] }, S = plate && tp > 0 ? [{ x: 25, r: Infinity, semi: 99, n: GLASS }, { x: 25 + tp, r: Infinity, semi: 99, n: 1 }] : []; const o = traceSystem(ray, S); return [...o.path, atPlane(o.out!, 74)]; };
  const X = (x: number) => 40 + x * 7.6, Y = (y: number) => 105 - y * 3.4;
  return (
    <Frame id="filters" title="Filters: glare, colour and flat glass" how="Fresnel’s equations; exact refraction at two planes"
      controls={<>
        <Pick k="surf" value={id} options={SURF} label="Shiny surface" />
        <Slider k="phi" label="sun angle" v={phi} min={0} max={85} step={1} unit="°" aria="Angle of incidence" />
        <Slider k="al" label="turn filter" v={al} min={0} max={90} step={1} unit="°" aria="Turn of the polarising filter" />
        <Slider k="tp" label="flat glass" v={tp} min={0} max={15} step={0.5} unit="mm" aria="Thickness of a flat glass plate" />
        <button className="chip" onClick={() => setQuery({ phi: B.toFixed(1), al: 90 })}>Remove the glare</button></>}
      stage={<>
        <Note src={[DRUDE]}>Light reflected from water or glass is partly polarised: it vibrates mostly along the surface. A polarising filter passes one direction of vibration, cos² α of the rest, so turning it can take the glare away and leave what lies beneath.</Note>
        <Svg w={640} h={230} label="Glare from a surface passing a turned polarising filter">
          <rect x={0} y={C[1]} width={420} height={110} fill="#123a55" fillOpacity={0.7} />{[70, 170, 330].map((x, i) => <ellipse key={x} cx={x} cy={185 + (i % 2) * 14} rx={26} ry={9} fill="#e2a14f" fillOpacity={Math.min(1, under * 2)} />)}
          <line x1={C[0] - L * Math.sin(a)} y1={C[1] - L * Math.cos(a) * 0.75} x2={C[0]} y2={C[1]} stroke={GOLD} strokeWidth={3} /><line x1={C[0]} y1={C[1]} x2={C[0] + L * Math.sin(a)} y2={C[1] - L * Math.cos(a) * 0.75} stroke={GOLD} strokeWidth={3} strokeOpacity={0.35 + 0.65 * Math.min(1, r.Rs)} />
          <g transform="translate(530 105)"><circle r={62} fill="#0b1020" stroke="#c9d4e8" strokeWidth={3} /><circle r={60} fill="#ffffff" fillOpacity={Math.min(0.9, glare * 6)} /><g transform={`rotate(${al})`}>{range(-48, 48, 9).map((y) => <line key={y} x1={-Math.sqrt(3400 - y * y)} x2={Math.sqrt(3400 - y * y)} y1={y} y2={y} stroke={CYAN} strokeOpacity={0.8} />)}</g><text y={84} textAnchor="middle">filter, seen from the camera</text></g>
        </Svg>
        <Schematic>The lines show the direction the filter passes. The brightness inside it follows the glare that is left, made six times brighter so that it can be seen.</Schematic>
        <LinePlot ariaLabel="Glare left against angle" xLabel="angle of the light from the vertical (°)" yLabel="glare left (%)" width={600} height={220} yDomain={[0, 25]} legend="tl" vLines={[{ x: B, label: 'polarising angle' }]} markers={[{ x: phi, y: Math.min(25, 100 * glare), label: 'now' }]} series={[[0, PINK], [45, GOLD], [90, CYAN]].map(([q, c]) => ({ points: range(0, 85, 60).map((p) => [p, 100 * g(p, Number(q))] as [number, number]), color: String(c), label: `filter turned ${q}°` }))} />
        <h2>Coloured filters</h2>
        <Svg w={640} h={120} label="Spectrum before and after a yellow filter">
          {range(400, 700, 100).map((nm, i) => <g key={nm}><rect className="tile" x={20 + i * 6} y={12} width={6.3} height={34} fill={wavelengthToColor(nm)} /><rect className="tile" x={20 + i * 6} y={70} width={6.3} height={34} fill={wavelengthToColor(nm)} opacity={1 / (1 + Math.exp((490 - nm) / 8))} /></g>)}
          <text x={20} y={62}>below: after a yellow filter (its edge is drawn, not measured)</text>
        </Svg>
        <Note src={[MEES]}>A yellow filter holds back blue, so a blue sky turns darker and white clouds stand out. Less light arrives, so the exposure must be longer; the number of times is the filter’s “multiplying factor”, which depends on the filter and on the film (Mees pp. 115–117).</Note>
        <h2>Even flat glass moves the focus</h2>
        <Svg w={640} h={210} label="A converging cone with and without a flat glass plate">
          {tp > 0 && <rect x={X(25)} y={20} width={tp * 7.6} height={170} fill={CYAN} fillOpacity={0.2} stroke={CYAN} />}
          {[-1, -0.5, 0.5, 1].map((k) => <g key={k}><polyline fill="none" stroke={GREY} strokeDasharray="4 4" points={pts(cone(k * 22, false).map((p) => [X(p[0]), Y(p[1])]))} /><polyline fill="none" stroke={GOLD} points={pts(cone(k * 22, true).map((p) => [X(p[0]), Y(p[1])]))} /></g>)}
          <line x1={X(60)} x2={X(60)} y1={40} y2={170} stroke="#fff" strokeWidth={2} /><text x={X(60) - 4} y={34} textAnchor="end">film</text>
        </Svg>
        <p className="note">A plate between lens and film, such as a filter, pushes the focus back by about a third of its thickness: t(n − 1)/n, derived from the law of refraction. Traced to scale along the axis; grey is the cone without the plate.</p>
        <S9Panel route="camera" tab="filters" title="Glare against angle and turn" control={{ key: 'al', label: 'Turn of the filter', unit: '°', def: 45, value: al, min: 0, max: 90, step: 1 }} build={() => camPolariser(n, phi, al)} />
      </>}
      readout={<dl className="kv" aria-label="Filter result"><KV k="glare without a filter" v={((r.Rs + r.Rp) / 2) * 100} unit="%" sig={3} /><KV k="glare through the filter" v={glare * 100} unit="%" sig={3} /><KV k="light from below through the filter" v={under * 100} unit="%" sig={3} title="Share of unpolarised light entering the surface that the filter would pass; colour and depth of the water left out" /><KV k="polarising angle" v={B} unit="°" sig={4} title="Brewster’s angle" /><KV k="focus moved by the flat glass" v={plateShift(tp, GLASS)} unit="mm" sig={3} /></dl>} />
  );
}

// ------------------------------------------------------------------ mirrors and prisms
const KINDS: [string, string][] = [['penta', 'five-sided prism'], ['right', 'right-angled prism'], ['mirror', 'one plane mirror at 45°']];
const RIGHT: Vec2[] = [[0, 0], [1, 0], [0, 1]];
export function PrismsTab() {
  const num = useNum(), str = useStr(), kind = str('prism', KINDS.map((k) => k[0])), tilt = num('tilt', 0, -12, 12), n = GLASS, P = kind === 'penta' ? PENTA : kind === 'right' ? RIGHT : null, mir = kind === 'penta' ? [4, 2] : [];
  const u: Vec2 = [Math.sin(tilt * DEG), Math.cos(tilt * DEG)], X = (x: number) => 200 + x * 125, Y = (y: number) => 225 - y * 125;
  const rays = range(0.3, 0.7, 5).map((x) => {
    const s: Vec2 = [x - 0.6 * u[0], -0.6 * u[1]];
    if (P) { const t = tracePolygon(P, n, s, u, mir), e = t.path[t.path.length - 1]; return { path: t.done ? [...t.path, [e[0] + 1.1 * t.u[0], e[1] + 1.1 * t.u[1]] as Vec2] : t.path, u: t.u, k: t.reflections, done: t.done }; }
    const k = (1 - s[0] - s[1]) / (u[0] + u[1]), h: Vec2 = [s[0] + k * u[0], s[1] + k * u[1]], v: Vec2 = [-u[1], -u[0]]; return { path: [s, h, [h[0] + 1.3 * v[0], h[1] + 1.3 * v[1]] as Vec2], u: v, k: 1, done: true };
  });
  const ok = rays.filter((r) => r.done), out = ok[0]?.u, turn = out ? Math.acos(Math.max(-1, Math.min(1, u[0] * out[0] + u[1] * out[1]))) / DEG : null, crit = Math.asin(1 / n) / DEG, k = ok[0]?.k ?? 0;
  const F = ({ x, flip, label }: { x: number; flip: boolean; label: string }) => <g><g transform={`translate(${x} 60) scale(${flip ? -1 : 1} 1)`}><path d="M-20 34 V-34 H20 M-20 0 H12" fill="none" stroke={GOLD} strokeWidth={8} /></g><text x={x} y={122} textAnchor="middle">{label}</text></g>;
  return (
    <Frame id="prisms" title="Mirrors and prisms that turn the picture" how="Rays traced by refraction and reflection through the prism’s section"
      controls={<><Pick k="prism" value={kind} options={KINDS} label="Mirror or prism" /><Slider k="tilt" label="tilt the light" v={tilt} min={-12} max={12} step={0.5} unit="°" aria="Tilt of the incoming light" /><p className="note">Tilt the light and watch the way it leaves. One mirror swings it; the five-sided prism does not.</p></>}
      stage={<>
        <Note src={[MPL, DERR]}>Mirrors and prisms fold the path of the light inside a camera. Derr (p. 92) already describes cameras with “mirror mechanisms showing the view in full size”.</Note>
        <Svg w={640} h={330} label="Rays through the chosen prism">
          {P ? <polygon points={pts(P.map((p) => [X(p[0]), Y(p[1])]))} fill={CYAN} fillOpacity={0.18} stroke={CYAN} strokeWidth={1.5} /> : null}
          {(P ? mir.map((i) => [P[i], P[(i + 1) % 5]]) : [[[1, 0], [0, 1]] as Vec2[]]).map((e, i) => <line key={i} x1={X(e[0][0])} y1={Y(e[0][1])} x2={X(e[1][0])} y2={Y(e[1][1])} stroke="#ffffff" strokeWidth={4} />)}
          {rays.map((r, i) => <polyline key={i} fill="none" stroke={wavelengthToColor(460 + i * 45)} strokeWidth={1.8} points={pts(r.path.map((p) => [X(p[0]), Y(p[1])]))} />)}
          <text x={X(0.75)} y={318}>light in</text>{kind === 'right' && <text x={X(0.6)} y={Y(0.6)}>total reflection</text>}
        </Svg>
        <p className="note">{kind === 'penta' ? 'The white faces are silvered: the light meets them too steeply for total reflection.' : kind === 'right' ? `The slanted face needs no silver as long as the light meets it beyond the critical angle of ${crit.toFixed(1)}°.` : 'The two directions change by twice the tilt with respect to each other.'}</p>
        <h2>Which way round?</h2>
        <Svg w={640} h={135} label="A letter F seen directly, and after the chosen prism"><F x={180} flip={false} label="the thing itself" /><F x={420} flip={k % 2 === 1} label={`after ${k} reflection${k === 1 ? '' : 's'}`} /></Svg>
        <Note src={[MPL]}>One reflection swaps the hands of the picture, two put them back. A right-angled prism in front of the lens was used just so, to turn a picture that would come out reversed the right way round (Southall pp. 85–86).</Note>
        <Note src={[MPL]}>In the five-sided prism, light entering one short face leaves the other at right angles after two reflections (p. 148, problem 43). The two mirrors stand at a fixed 45°, and two mirrors turn a ray by twice the angle between them however it arrives.</Note>
        <S9Panel route="camera" tab="prisms" title="A beam through the prism" control={{ key: 'tilt', label: 'Tilt of the light', unit: '°', def: 0, value: tilt, min: -12, max: 12, step: 0.5 }} build={() => camPrism(P, n, tilt, mir)} />
      </>}
      readout={<><dl className="kv" aria-label="Prism result"><KV k="light turned by" v={turn} unit="°" sig={4} /><KV k="reflections" v={k} /><KV k="picture" v={k % 2 ? 'left and right swapped' : 'right way round'} /><KV k="critical angle of the glass" v={crit} unit="°" sig={4} /><KV k="index of the glass" v={n} sig={5} title="Boro-silicate crown, Southall p. 484" /></dl>
        {ok.length < rays.length && <p className="note">{rays.length - ok.length} of {rays.length} rays do not leave by the expected way and are cut off.</p>}
        {kind === 'right' && turn !== null && Math.abs(turn - 90) > 45 && <p className="note">Here the light meets the slanted face too steeply and goes straight out through it.</p>}</>} />
  );
}

// ------------------------------------------------------------------ shutters
export function ShutterTab() {
  const num = useNum(), k = num('k', 1, 0, 3), spin = num('spin', 1, 0, 2), slit = num('slit', 0.2, 0.02, 1);
  const net = useMemo(() => recordedWheel(k, spin), [k, spin]), still = useMemo(() => recordedWheel(0, 0), []);
  const draw = (w: Vec2[][], ox: number, c: string) => w.map((l, i) => <polyline key={i} fill="none" stroke={c} strokeWidth={i < 2 ? 4 : 2} points={pts(l.map((p) => [ox + 78 * p[0], 120 + 78 * p[1]]))} />);
  return (
    <Frame id="shutter" title="Shutters: one line at a time" how="Each line of the picture is placed at the time it was exposed"
      controls={<>
        <Slider k="k" label="motion" v={k} min={0} max={3} step={0.05} unit="radii" aria="Motion of the wheel during the exposure of the whole frame, in wheel radii" />
        <Slider k="spin" label="spin" v={spin} min={0} max={2} step={0.1} unit="× rolling" aria="Spin of the wheel compared with rolling" />
        <Slider k="slit" label="slit height" v={slit} min={0.02} max={1} step={0.02} unit="frame" aria="Height of the slit as a part of the frame" /></>}
      stage={<>
        <Note src={[DERR]}>A focal-plane shutter is a curtain with a slit that runs across the film. The picture is not taken “as a whole, but as it were in sections, each portion being uncovered successively by the moving slit” (Derr p. 223). Something fast has moved on by the time the last line is taken.</Note>
        <Svg w={640} h={240} label="A wheel as it is, and as recorded line by line">{draw(still, 110, GREY)}{draw(net, 300, GOLD)}<text x={110} y={228} textAnchor="middle">the wheel at the start</text><text x={300 + 39 * k} y={228} textAnchor="middle">the picture</text></Svg>
        <p className="note">The top line is taken first. With no motion both are alike; at one radius of motion and normal rolling the spokes bend.</p>
        <Note src={[DERR, SIM]}>Derr saw it in 1906: wheels are “sometimes amusingly distorted, as if bent out of shape by some tremendous propelling force”. Many camera chips do the same today: a rolling shutter “exposes and reads each row of pixels sequentially”, while a global shutter takes all rows at once (Sim and Jun 2026, §2.2).</Note>
        <h2>When each line sees the light</h2>
        <div className="camera-pair">{[['slit or rolling shutter', true], ['global shutter', false]].map(([t, roll]) => <Svg key={String(t)} w={300} h={190} label={`Timing of the rows: ${t}`}>
          {range(0, 11, 12).map((i) => <rect key={i} x={30 + (roll ? (i / 11) * 240 * (1 - slit / (1 + slit)) : 0)} y={28 + i * 11} width={Math.max(3, (240 * slit) / (1 + slit))} height={8} fill={roll ? GOLD : CYAN} />)}<text x={30} y={18}>{t}</text><text x={30} y={180}>time →</text><text x={4} y={95}>row</text></Svg>)}</div>
        <Schematic>Bars show when each of twelve lines is exposed. A lower slit makes each line’s time shorter, but the whole frame still takes as long.</Schematic>
        <S9Panel route="camera" tab="shutter" title="True wheel and recorded wheel" control={{ key: 'k', label: 'Motion during the frame', unit: 'radii', def: 1, value: k, min: 0, max: 3, step: 0.05 }} build={() => camShutter(k, spin, recordedWheel)} />
      </>}
      readout={<dl className="kv" aria-label="Shutter result"><KV k="top and bottom apart by" v={k} unit="wheel radii" sig={3} /><KV k="wheel turned meanwhile" v={(k * spin) / DEG} unit="°" sig={3} /><KV k="blur of one line" v={k * slit} unit="wheel radii" sig={3} title="Motion during the time one line is open" /></dl>} />
  );
}

// ------------------------------------------------------------------ sensor
export function SensorTab() {
  const num = useNum(), pitch = num('pitch', 4, 0.6, 12), N = num('Ns', 8, 1.2, 32), wl = num('wls', 550, 380, 1100), s = num('lp', 0.6, 0.05, 1.5), el = num('el', 100, 1, 50000), A = airyDiameter(wl / 1000, N), al = aliasFrequency(s, 1), cut = cutoffWavelengthNm(1.12);
  const cell = 26, cx = 160, cy = 118, colour = (i: number, j: number) => ((i + j) % 2 === 0 ? '#3fae63' : j % 2 === 0 ? '#d9544d' : '#4c78dd');
  const layers: [string, string, number][] = [['blue', '#4c78dd', 18], ['green', '#3fae63', 48], ['red', '#d9544d', 100]];
  return (
    <Frame id="sensor" title="On the sensor" how="Airy’s disc 2.44 λN; sampling; Poisson counting; hc/E"
      controls={<>
        <Slider k="pitch" label="pixel pitch" v={pitch} min={0.6} max={12} step={0.1} log unit="µm" aria="Pixel pitch" />
        <Slider k="Ns" label="f-number" v={N} min={1.2} max={32} step={0.1} log aria="f-number" />
        <Slider k="wls" label="wavelength" v={wl} min={380} max={1100} step={5} unit="nm" aria="Wavelength" />
        <Slider k="lp" label="fine stripes" v={s} min={0.05} max={1.5} step={0.01} unit="/pixel" aria="Line pairs per pixel" />
        <Slider k="el" label="light caught" v={el} min={1} max={50000} step={1} log unit="e⁻" aria="Photo-electrons in a pixel" /></>}
      stage={<>
        <Note src={[BAYER]}>A sensor is a net of tiny silicon wells. Each sits under one colour filter: half are green, a quarter red and a quarter blue (Bayer’s patent of 1976). The missing two colours are worked out from the neighbours.</Note>
        <div className="camera-pair">
          <Svg w={320} h={240} label="Airy disc of one point of light over the pixel mosaic">
            {range(0, 11, 12).flatMap((i) => range(0, 8, 9).map((j) => { const x = cx + (i - 6) * cell, y = cy + (j - 4.5) * cell, r = Math.hypot(i - 5.5, j - 4) * pitch; return <rect key={`${i}-${j}`} x={x} y={y} width={cell - 2} height={cell - 2} fill={colour(i, j)} fillOpacity={0.14 + 0.86 * Math.sqrt(Math.max(0, airyIntensityFast((3.8317 * r) / (A / 2))))} />; }))}
            <circle cx={cx} cy={cy} r={Math.min(400, ((A / 2) * cell) / pitch)} fill="none" stroke="#fff" strokeDasharray="4 3" /><text x={6} y={236}>ring: first dark ring, {A.toPrecision(3)} µm across</text>
          </Svg>
          <Svg w={320} h={240} label="How deep blue, green and red light goes into silicon">
            <rect x={20} y={64} width={280} height={150} fill="#3a4157" />{layers.map(([c, f, d], i) => <g key={c}><rect x={24 + i * 93} y={44} width={86} height={18} fill={f} fillOpacity={0.8} /><line x1={67 + i * 93} x2={67 + i * 93} y1={8} y2={64 + d} stroke={f} strokeWidth={4} /><circle cx={67 + i * 93} cy={64 + d} r={6} fill="#fff" /><text x={67 + i * 93} y={64 + d + 22} textAnchor="middle">{c}</text></g>)}<text x={24} y={232}>silicon; dots: an electron is set free</text>
          </Svg>
        </div>
        <Schematic>Left: brightness of each pixel, computed for one point of light centred between pixels. Right: only the order of the depths is meant.</Schematic>
        <Note src={[GOU]}>Light frees an electron only if its photon carries at least the band gap of silicon, about 1.12 eV. Longer waves are absorbed more weakly and go deeper before they are caught (Gounella and others 2024). At {cut.toFixed(0)} nm the sensor goes blind.</Note>
        <h2>Stripes finer than the pixels</h2>
        <Svg w={640} h={150} label="Fine stripes and the coarser stripes the pixels record">
          {range(0, 319, 320).map((i) => <rect key={i} x={i * 2} y={8} width={2.1} height={50} fill="#fff" fillOpacity={0.5 + 0.5 * Math.cos((2 * Math.PI * s * i * 2) / 16)} />)}
          {range(0, 39, 40).map((i) => <rect key={i} x={i * 16} y={82} width={16.2} height={50} fill="#fff" fillOpacity={0.5 + 0.5 * Math.cos(2 * Math.PI * s * (i + 0.5))} />)}<text x={6} y={73}>above: on the glass; below: 40 pixels, each read at its centre</text>
        </Svg>
        <p className="note">A net of pixels can record at most half a stripe pair per pixel. Finer stripes do not vanish: they come out as broad false ones ({al.toPrecision(2)} per pixel here). This is aliasing. Real pixels also average over their width, which weakens it.</p>
        <LinePlot ariaLabel="Recorded stripe frequency against true frequency" xLabel="stripe pairs per pixel on the sensor" yLabel="recorded" width={600} height={190} yDomain={[0, 0.6]} vLines={[{ x: nyquist(1), label: 'limit' }]} markers={[{ x: s, y: al, label: 'now' }]} series={[{ points: range(0, 1.5, 301).map((x) => [x, aliasFrequency(x, 1)]), color: GOLD }]} />
        <h2>Grain made of light itself</h2>
        <LinePlot ariaLabel="Signal to noise against electrons" xLabel="electrons caught in the pixel" yLabel="signal ÷ noise" xLog yLog width={600} height={200} markers={[{ x: el, y: photonSnr(el), label: 'now' }]} series={[{ points: range(0, 4.7, 60).map((e) => [10 ** e, photonSnr(10 ** e)]), color: CYAN }]} />
        <Note src={[GOU]}>Photons arrive at random, so even a perfect pixel has noise equal to the square root of the count. Shadows look grainy because few photons fell there. <button className="link-btn" onClick={() => navigate('/engineering/production')}>Read noise, dynamic range and the mosaic in detail →</button></Note>
        <S9Panel route="camera" tab="sensor" title="One point of light on the pixels" control={{ key: 'Ns', label: 'f-number', def: 8, value: N, min: 1.2, max: 32, log: true }} build={() => camSensor(wl, N, pitch, s)} />
      </>}
      readout={<dl className="kv" aria-label="Sensor result"><KV k="Airy disc across" v={A} unit="µm" sig={3} /><KV k="in pixels" v={A / pitch} sig={3} /><KV k="finest stripes the net records" v={500 * nyquist(pitch) * 2} unit="pairs/mm" sig={3} /><KV k="stripes recorded" v={al} unit="/pixel" sig={3} /><KV k="photon energy" v={1239.841984 / wl} unit="eV" sig={3} /><KV k="frees an electron in silicon" v={wl <= cut ? 'yes' : 'no'} /><KV k="signal ÷ noise" v={photonSnr(el)} sig={3} title="√N, photon noise only" /></dl>} />
  );
}

// ------------------------------------------------------------------ film
const BASES: [string, string][] = [['bare', 'glass plate, no backing'], ['backed', 'glass plate, dark backing']];
export function FilmTab() {
  const num = useNum(), str = useStr(), base = str('base', BASES.map((b) => b[0])), t = num('t', 1.5, 0.1, 4), E = num('E', 20, 1, 1000), gamma = num('gamma', 0.8, 0.3, 1.6), R = halationRadius(t, GLASS), Dn = filmDensity(E, gamma), backed = base === 'backed', th = Math.asin(1 / GLASS), sc = 26;
  const film: [string, number, number][] = [['ordinary: blue end', 400, 500], ['orthochromatic: to green', 400, 580], ['panchromatic: all', 400, 700]];
  return (
    <Frame id="film" title="On the film" how="Total reflection in the base; schematic exposure curve through Mees’s regions"
      controls={<>
        <Pick k="base" value={base} options={BASES} label="Plate and backing" />
        <Slider k="t" label="glass thickness" v={t} min={0.1} max={4} step={0.05} unit="mm" aria="Thickness of the glass plate" />
        <Slider k="E" label="exposure" v={E} min={1} max={1000} step={1} log unit="units" aria="Exposure in Mees’s units" />
        <Slider k="gamma" label="contrast" v={gamma} min={0.3} max={1.6} step={0.05} aria="Slope of the straight part" /></>}
      stage={<>
        <Note src={[MEES]}>Film answers light with silver. Its darkness is measured as density: a density of 1 lets one tenth of the light through (Mees p. 53). Double the light and the density rises by a fixed step, but only on the straight part of the curve.</Note>
        <LinePlot ariaLabel="Film density against exposure" xLabel="exposure (Mees’s units)" yLabel="density" xLog width={600} height={240} vLines={[{ x: 3.5, label: 'straight from' }, { x: 128, label: 'to' }]} markers={[{ x: E, y: Dn, label: 'now' }]} series={[{ points: range(0, 3, 90).map((e) => [10 ** e, filmDensity(10 ** e, gamma)]), color: GOLD }]} />
        <Schematic>Mees gives the bounds 3.5, 128 and about 500 units for one emulsion; the smooth shape between them and the slope are drawn here.</Schematic>
        <Svg w={640} h={90} label="A grey scale and the negative made of it">{range(0, 8, 9).map((i) => { const e = 2 ** (i + 1), v = Math.round(255 * (e / 512) ** (1 / 2.2)), q = Math.round(255 * (10 ** -filmDensity(e, gamma)) ** (1 / 2.2)); return <g key={i}><rect x={90 + i * 60} y={6} width={60} height={34} fill={`rgb(${v},${v},${v})`} /><rect x={90 + i * 60} y={48} width={60} height={34} fill={`rgb(${q},${q},${q})`} /></g>; })}<text x={6} y={28}>scene</text><text x={6} y={70}>negative</text></Svg>
        <p className="note">Each step has twice the light of the one before. A sensor counts in proportion until its wells are full, then stops at once; film bends over slowly at both ends.</p>
        <h2>Halation: a ring round every lamp</h2>
        <Svg w={640} h={112 + t * sc} label="Light scattered in the emulsion reflected from the back of the plate">
          <rect x={20} y={40} width={600} height={12} fill={GOLD} fillOpacity={0.5} /><rect x={20} y={52} width={600} height={t * sc} fill={CYAN} fillOpacity={0.15} stroke={CYAN} />{backed && <rect x={20} y={52 + t * sc} width={600} height={9} fill="#241a12" stroke="#8a6242" />}
          <line x1={320} x2={320} y1={2} y2={46} stroke="#fff" strokeWidth={5} />
          {[-1, 1].flatMap((sg) => [0.25, 0.55, 0.85, 1, 1.18].map((q) => { const a = th * q, w = t * sc * Math.tan(a), tot = q >= 1; return <polyline key={`${sg}${q}`} fill="none" stroke={tot ? PINK : GREY} strokeWidth={tot ? 2 : 1.2} points={pts(tot && !backed ? [[320, 50], [320 + sg * w, 52 + t * sc], [320 + sg * 2 * w, 50]] : !backed && !tot ? [[320, 50], [320 + sg * w, 52 + t * sc], [320 + sg * (w + 26 * Math.tan(Math.asin(GLASS * Math.sin(a) * 0.999))), 78 + t * sc]] : [[320, 50], [320 + sg * w, 52 + t * sc]])} />; }))}
          <text x={26} y={34}>emulsion</text><text x={26} y={70}>glass</text>{!backed && <text x={320 + 2 * t * sc * Math.tan(th)} y={32} textAnchor="middle" style={{ fill: PINK }}>ring</text>}
        </Svg>
        <Note src={[DERR, MEES]}>Bright light scatters in the emulsion, crosses the glass and is thrown back from its rear face. Beyond the critical angle all of it returns, so a lamp is “surrounded by a luminous ring or halo” with a dark gap between (Derr p. 172). Coat the back with a dark layer of like index and the light never returns.</Note>
        <h2>Which colours the film can see</h2>
        <Svg w={640} h={150} label="Colours seen by ordinary, orthochromatic and panchromatic film">
          {film.map(([l, a, b], j) => <g key={l}>{range(400, 700, 60).map((nm, i) => <rect className="tile" key={nm} x={250 + i * 6.2} y={10 + j * 46} width={6.5} height={30} fill={wavelengthToColor(nm)} opacity={nm >= a && nm <= b ? 1 : 0.1} />)}<text x={6} y={30 + j * 46}>{l}</text></g>)}
        </Svg>
        <Schematic>The limits are drawn by the colour names in Mees, not by measured wavelengths.</Schematic>
        <Note src={[MEES]}>Silver salts alone see only the blue end, so red things come out too dark. Dyes in the emulsion open it to other colours. Orthochromatic film is still blind to red and “can be developed in a red light” (Mees p. 114); panchromatic film needs near darkness.</Note>
        <h2>Colour: stacked in film, side by side on a sensor</h2>
        <Svg w={640} h={150} label="Three stacked layers of colour film beside the mosaic of a sensor">
          {[['blue', '#4c78dd'], ['green', '#3fae63'], ['red', '#d9544d']].map(([n, c], i) => <g key={n}><rect x={30} y={34 + i * 28} width={240} height={26} fill={c} fillOpacity={0.6} /><text x={40} y={52 + i * 28}>{n}-sensitive layer</text><line x1={190 + i * 25} x2={190 + i * 25} y1={8} y2={46 + i * 28} stroke={c} strokeWidth={4} /></g>)}
          {range(0, 9, 10).map((i) => <rect key={i} x={360 + i * 25} y={34} width={24} height={26} fill={i % 2 ? '#3fae63' : '#d9544d'} fillOpacity={0.7} />)}<rect x={360} y={62} width={250} height={54} fill="#3a4157" /><text x={30} y={140}>colour film</text><text x={360} y={140}>one row of a sensor, filters on top</text>
        </Svg>
        <Note src={[NOBEL]}>Colour film records all three colours at every spot, one layer below another: blue on top, then green, then red. A sensor has one colour per pixel.</Note>
        <S9Panel route="camera" tab="film" title="The ring of returned light" control={{ key: 't', label: 'Thickness of the glass', unit: 'mm', def: 1.5, value: t, min: 0.1, max: 4, step: 0.05 }} build={() => camFilm(t, GLASS, backed, gamma)} />
      </>}
      readout={<dl className="kv" aria-label="Film result"><KV k="density" v={Dn} sig={3} /><KV k="light the negative passes" v={100 * 10 ** -Dn} unit="%" sig={3} /><KV k="density of a film that passes half" v={density(0.5)} sig={3} /><KV k="halation ring radius" v={backed ? 'none' : R} unit={backed ? undefined : 'mm'} sig={3} title="2t tan θ_c, derived" /><KV k="critical angle" v={th / DEG} unit="°" sig={4} /></dl>} />
  );
}
