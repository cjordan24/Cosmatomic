/**
 * Data explorer — #/explore?d=<dataset>&x=&y=&z=&lx=&ly=&lz=&c=&sel=
 *
 * Any bundled catalogue (elements, nearby stars, exoplanets, gravitational-wave events, globular clusters, SPARC
 * galaxies) as an interactive 3D scatter: pick three numeric fields as axes (linear or log), colour by a category or
 * a fourth field, hide categories from the legend, search, and click a point for its full record and a link to the
 * view it comes from. Records missing a chosen value are counted and left out, never filled in.
 */
import { Suspense, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { navigate, setQuery, useRoute } from '@/shared/router';
import { KV, Loading, Panel, ProvenanceBadge } from '@/ui/components';
import { SourceLinks } from '@/ui/SourcesView';
import { Viewport } from '@/rendering/Viewport';
import { TextSprite } from '@/rendering/labels';
import { ScatterFlat } from './ScatterFlat';
import { formatSig } from '@/core/units/units';
import { DATASETS, PALETTE, correlation, datasetById, plotPoints, type FieldDef, type Row } from './datasets';

const fmt = (v: number) => (Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-2 && v !== 0) ? v.toExponential(1) : formatSig(v, 3));
const lerpColor = (t: number) => new THREE.Color().setHSL(0.66 - 0.66 * Math.min(1, Math.max(0, t)), 0.85, 0.58);

function Axes({ labels, ticks }: { labels: [string, string, string]; ticks: { v: number; p: number }[][] }) {
  const edges = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const c = [-1, 1], pts: number[] = [];
    for (const a of c) for (const b of c) { pts.push(-1, a, b, 1, a, b, a, -1, b, a, 1, b, a, b, -1, a, b, 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  useEffect(() => () => edges.dispose(), [edges]);
  return (
    <group>
      <lineSegments geometry={edges}><lineBasicMaterial color="#3a4a72" transparent opacity={0.55} /></lineSegments>
      <TextSprite text={labels[0]} position={[0, -1.32, 1.12]} height={0.075} color="#7df9ff" />
      <TextSprite text={labels[1]} position={[-1.2, 0, 1.15]} height={0.075} color="#ff7ab6" />
      <TextSprite text={labels[2]} position={[1.2, -1.2, 0]} height={0.075} color="#f5c76b" />
      {ticks[0].map((t) => <TextSprite key={`x${t.v}`} text={fmt(t.v)} position={[t.p, -1.13, 1.06]} height={0.055} color="#9fb3e0" />)}
      {ticks[1].map((t) => <TextSprite key={`y${t.v}`} text={fmt(t.v)} position={[-1.12, t.p, 1.06]} height={0.055} color="#9fb3e0" />)}
      {ticks[2].map((t) => <TextSprite key={`z${t.v}`} text={fmt(t.v)} position={[1.1, -1.08, t.p]} height={0.055} color="#9fb3e0" />)}
    </group>
  );
}

function Scatter({ pts, colors, sel, onPick }: { pts: { row: Row; p: [number, number, number] }[]; colors: THREE.Color[]; sel: string | null; onPick: (id: string) => void }) {
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap((q) => [q.p[0], q.p[1], q.p[2]]), 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors.flatMap((c) => [c.r, c.g, c.b]), 3));
    return g;
  }, [pts, colors]);
  useEffect(() => () => geom.dispose(), [geom]);
  const [hover, setHover] = useState<number | null>(null);
  const selIdx = pts.findIndex((q) => q.row.id === sel);
  const size = pts.length > 2000 ? 0.022 : pts.length > 300 ? 0.035 : 0.055;
  return (
    <group>
      <points geometry={geom}
        onPointerMove={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(e.index ?? null); }}
        onPointerOut={() => setHover(null)}
        onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (e.index !== undefined) onPick(pts[e.index].row.id); }}>
        <pointsMaterial size={size} vertexColors sizeAttenuation transparent opacity={0.9} depthWrite={false} />
      </points>
      {selIdx >= 0 ? (
        <mesh position={pts[selIdx].p}><sphereGeometry args={[size * 0.9, 16, 16]} /><meshBasicMaterial color="#ffffff" wireframe /></mesh>
      ) : null}
      {hover !== null && pts[hover] ? <TextSprite text={pts[hover].row.name} position={[pts[hover].p[0], pts[hover].p[1] + 0.09, pts[hover].p[2]]} height={0.06} /> : null}
    </group>
  );
}

function Picker({ label, value, fields, onChange, log, onLog, axis }: { label: string; value: string; fields: FieldDef[]; onChange: (k: string) => void; log: boolean; onLog: (v: boolean) => void; axis: string }) {
  return (
    <label className="slider-row" style={{ gap: 6 }}>
      <span style={{ minWidth: 18, fontWeight: 600 }}>{label}</span>
      <select aria-label={`${axis} axis`} value={value} onChange={(e) => onChange(e.target.value)} style={{ flex: 1, minWidth: 0 }}>
        {fields.map((f) => <option key={f.key} value={f.key}>{f.label}{f.unit ? ` (${f.unit})` : ''}</option>)}
      </select>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontSize: 12 }}><input type="checkbox" aria-label={`${axis} axis logarithmic`} checked={log} onChange={(e) => onLog(e.target.checked)} />log</span>
    </label>
  );
}

export default function ExploreView() {
  const { query } = useRoute();
  const ds = datasetById(query.get('d'));
  const [rows, setRows] = useState<Row[] | null>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  useEffect(() => { let live = true; setRows(null); setHidden(new Set()); ds.load().then((r) => { if (live) setRows(r); }); return () => { live = false; }; }, [ds]);

  const pick = (k: string, d: string) => ds.fields.find((f) => f.key === (query.get(k) ?? d)) ?? ds.fields.find((f) => f.key === d)!;
  const fx = pick('x', ds.axes[0]), fy = pick('y', ds.axes[1]), fz = pick('z', ds.axes[2]);
  const logOf = (k: string, f: FieldDef) => (query.has(k) ? query.get(k) === '1' : !!f.log);
  const logs: [boolean, boolean, boolean] = [logOf('lx', fx), logOf('ly', fy), logOf('lz', fz)];
  const colorKey = query.get('c') ?? ds.color;
  const colorCat = ds.categories.find((c) => c.key === colorKey) ?? null;
  const colorNum = colorCat ? null : ds.fields.find((f) => f.key === colorKey) ?? null;
  const sel = query.get('sel');

  const view = useMemo(() => {
    if (!rows) return null;
    const term = search.trim().toLowerCase();
    const shown = rows.filter((r) => !(colorCat && hidden.has(colorCat.get(r) ?? 'unknown')) && (!term || r.name.toLowerCase().includes(term)));
    const { pts, missing, scales } = plotPoints(shown, fx, fy, fz, logs);
    const counts = new Map<string, number>();
    if (colorCat) for (const r of rows) { const k = colorCat.get(r) ?? 'unknown'; counts.set(k, (counts.get(k) ?? 0) + 1); }
    const order = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
    const catColor = (k: string) => (k === 'unknown' ? '#6b7280' : PALETTE[order.indexOf(k) % PALETTE.length]);
    let colors: THREE.Color[];
    let range: [number, number] | null = null;
    if (colorCat) colors = pts.map((q) => new THREE.Color(catColor(colorCat.get(q.row) ?? 'unknown')));
    else if (colorNum) {
      const lg = !!colorNum.log;
      const vals = pts.map((q) => colorNum.get(q.row)).map((v) => (v === null || (lg && v <= 0) ? null : lg ? Math.log10(v) : v));
      const ok = vals.filter((v): v is number => v !== null);
      const lo = Math.min(...ok), hi = Math.max(...ok);
      range = ok.length ? [lg ? 10 ** lo : lo, lg ? 10 ** hi : hi] : null;
      colors = vals.map((v) => (v === null ? new THREE.Color('#6b7280') : lerpColor(hi > lo ? (v - lo) / (hi - lo) : 0.5)));
    } else colors = pts.map(() => new THREE.Color('#7df9ff'));
    const ticks = scales.map((s) => s.ticks.map((v) => ({ v, p: s.map(v) ?? NaN })).filter((t) => Number.isFinite(t.p) && Math.abs(t.p) <= 1.0001).slice(0, 7)) as { v: number; p: number }[][];
    return { shown, pts, missing, colors, counts, order, catColor, range, ticks };
  }, [rows, search, hidden, colorCat, colorNum, fx, fy, fz, logs[0], logs[1], logs[2]]); // eslint-disable-line react-hooks/exhaustive-deps
  const axisLabel = (f: FieldDef, lg: boolean) => `${f.label}${f.unit ? ` (${f.unit})` : ''}${lg ? ' · log' : ''}`;
  const flat = useMemo(() => view && {
    pts: view.pts.map((q) => ({ id: q.row.id, name: q.row.name, p: q.p })), colors: view.colors.map((c) => `#${c.getHexString()}`),
    labels: [axisLabel(fx, logs[0]), axisLabel(fy, logs[1]), axisLabel(fz, logs[2])] as [string, string, string], ticks: view.ticks.map((a) => a.map((t) => ({ text: fmt(t.v), p: t.p }))),
  }, [view]); // eslint-disable-line react-hooks/exhaustive-deps

  const selected = rows?.find((r) => r.id === sel) ?? null;
  const corr = rows ? correlation(view?.shown ?? rows, fx, fy, logs[0], logs[1]) : null;

  return (
    <>
      <Panel id="ex-controls" className="left-panel" title="Data explorer">
        <label className="slider-row" style={{ gap: 6 }}><span style={{ minWidth: 52 }}>Data</span>
          <select aria-label="Dataset" value={ds.id} onChange={(e) => setQuery({ d: e.target.value, x: null, y: null, z: null, lx: null, ly: null, lz: null, c: null, sel: null })} style={{ flex: 1, minWidth: 0 }}>
            {DATASETS.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select></label>
        <p className="note">{ds.blurb} <SourceLinks ids={ds.sources} /></p>
        <Picker label="X" axis="X" value={fx.key} fields={ds.fields} onChange={(k) => setQuery({ x: k, lx: null })} log={logs[0]} onLog={(v) => setQuery({ lx: v ? '1' : '0' })} />
        <Picker label="Y" axis="Y" value={fy.key} fields={ds.fields} onChange={(k) => setQuery({ y: k, ly: null })} log={logs[1]} onLog={(v) => setQuery({ ly: v ? '1' : '0' })} />
        <Picker label="Z" axis="Z" value={fz.key} fields={ds.fields} onChange={(k) => setQuery({ z: k, lz: null })} log={logs[2]} onLog={(v) => setQuery({ lz: v ? '1' : '0' })} />
        <label className="slider-row" style={{ gap: 6 }}><span style={{ minWidth: 52 }}>Colour</span>
          <select aria-label="Colour by" value={colorKey} onChange={(e) => { setHidden(new Set()); setQuery({ c: e.target.value }); }} style={{ flex: 1, minWidth: 0 }}>
            <optgroup label="Category">{ds.categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</optgroup>
            <optgroup label="Number">{ds.fields.map((f) => <option key={f.key} value={f.key}>{f.label}</option>)}</optgroup>
          </select></label>
        <label className="slider-row" style={{ gap: 6 }}><span style={{ minWidth: 52 }}>Find</span>
          <input type="search" aria-label="Find by name" placeholder="name contains…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ flex: 1, minWidth: 0 }} /></label>
        {view && colorCat ? (
          <div role="group" aria-label="Legend" style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
            {view.order.map((k) => (
              <button key={k} className={`chip ${hidden.has(k) ? '' : 'active'}`} aria-pressed={!hidden.has(k)} title="Show or hide" onClick={() => setHidden((h) => { const n = new Set(h); if (n.has(k)) n.delete(k); else n.add(k); return n; })}>
                <span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: 5, background: view.catColor(k), marginRight: 5 }} />{k} ({view.counts.get(k)})
              </button>
            ))}
          </div>
        ) : null}
        {view && colorNum && view.range ? <p className="note">Colour: {colorNum.label}, blue {fmt(view.range[0])} → red {fmt(view.range[1])} {colorNum.unit}{colorNum.log ? ' (log)' : ''}; grey = unknown.</p> : null}
      </Panel>
      <div className="center-stage">
        <div className="stage-head"><h1>{ds.label} <ProvenanceBadge cls="observed" title="Catalogue values as bundled; derived fields say how they were computed" /></h1>
          {view ? <p className="note" data-testid="explore-count">{view.pts.length.toLocaleString('en-US')} of {rows!.length.toLocaleString('en-US')} records drawn{view.missing ? `; ${view.missing.toLocaleString('en-US')} lack a value on a chosen axis (or are ≤ 0 on a log axis) and are not drawn` : ''}.{corr ? ` X–Y correlation r = ${formatSig(corr.r, 2)} over ${corr.n} records${logs[0] || logs[1] ? ' (on the log axes)' : ''} — a description of this sample, not a cause.` : ''}</p> : null}
        </div>
        {!view ? <Loading label="Loading catalogue" /> : (
          <Viewport className="viewport explore-viewport" camera={{ position: [2.7, 1.9, 3.1], fov: 42, near: 0.01, far: 50 }} raycaster={{ params: { Points: { threshold: 0.03 }, Mesh: {}, Line: { threshold: 1 }, LOD: {}, Sprite: {} } }}
            flatView={flat && <ScatterFlat {...flat} sel={sel} onPick={(id) => setQuery({ sel: id })} label={`${ds.label}: ${flat.pts.length} records by ${flat.labels.join(', ')}`} />}>
            <ambientLight intensity={1} />
            <Suspense fallback={null}>
              <Axes labels={[axisLabel(fx, logs[0]), axisLabel(fy, logs[1]), axisLabel(fz, logs[2])]} ticks={view.ticks} />
              <Scatter pts={view.pts} colors={view.colors} sel={sel} onPick={(id) => setQuery({ sel: id })} />
            </Suspense>
            <OrbitControls makeDefault enableDamping minDistance={1.2} maxDistance={10} />
          </Viewport>
        )}
        <p className="note">Drag to turn the cube, scroll to zoom, click a point for its record. Derived fields: {ds.fields.filter((f) => f.derived).map((f) => `${f.label} = ${f.derived}`).join('; ') || 'none'}.</p>
      </div>
      <Panel id="ex-detail" className="right-panel" title={selected ? selected.name : 'Record'}>
        {!selected ? <p className="note">Click a point to see every value in its record.</p> : (
          <>
            <dl className="kv" aria-label="Record values">
              {ds.fields.map((f) => <KV key={f.key} k={`${f.label}${f.derived ? ' (derived)' : ''}`} v={f.get(selected)} unit={f.unit} />)}
              {ds.categories.map((c) => <KV key={c.key} k={c.label} v={c.get(selected)} />)}
            </dl>
            {selected.route ? <button className="chip" onClick={() => navigate(selected.route!)}>Open in its own view →</button> : null}
            <button className="chip" onClick={() => setQuery({ sel: null })}>Clear</button>
          </>
        )}
      </Panel>
    </>
  );
}
