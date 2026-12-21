/**
 * Atoms and molecules to the everyday object — #/atomic/scale?item=<Z29|molecule:water>&sel=<nucleus|atom|object>&z=<log10 view width, m>   (Phase 30)
 *
 * For one element or molecule: its nucleus, its atom (or bond), and the everyday object that embodies its dominant end use,
 * each drawn at its sourced size against one ruler, with the log-scaled view width of the universe map. Nucleus and atom
 * are derived (2 × a radius) and labelled so; where no allowed source states an object's size, none is drawn.
 */
import { useMemo } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { Panel, ProvenanceBadge } from '@/ui/components';
import { SourceLinks } from '@/ui/SourcesView';
import { LEVEL_COLOR, SCALE_FACTS, SCALE_ITEMS, fitZ, fmtM, formatScaleFact, scaleItem, type Rung, type ScaleFact, type ScaleItem } from './scaleChain';
import { RungGlyph, glyphNote, rungDims } from './scaleGlyphs';
import { ScaleS9 } from '../s9/S9Routes'; // Phase 32 Stage 9: nested sizes in 3D (do=3d) + Life link

const VB = 640, H = 360, LO = -15.5, HI = 1;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (n: number) => String(n).split('').map((c) => SUP[Number(c)] ?? c).join('');
/** How many times larger the next rung is (a ratio of the two drawn sizes, so derived). */
export function times(x: number): string {
  const e = Math.floor(Math.log10(x));
  return e < 3 ? `× ${Number(x.toPrecision(2))}` : `× ${(x / 10 ** e).toFixed(1)} × 10${sup(e)}`;
}
const big = (it: ScaleItem, r: Rung) => Math.max(...rungDims(it, r));

/** Every rung side by side, each framed on its own, with how many times larger the next one is. */
function RungRow({ item, sel }: { item: ScaleItem; sel: Rung | null }) {
  const BW = 138, BH = 112;
  return (
    <div role="list" aria-label="Each rung framed" style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'nowrap', marginTop: 10, maxWidth: VB }}>
      {item.rungs.map((r, i) => {
        const [w, h] = rungDims(item, r), k = Math.min((BW * 0.62) / w, (BH * 0.6) / h), on = r.level === sel?.level;
        return (
          <div key={r.level} role="listitem" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {i > 0 && <span className="note" data-ratio={r.level} style={{ minWidth: 52, textAlign: 'center', fontSize: 11 }}>{times(r.m / item.rungs[i - 1].m)} →</span>}
            <button className="chip" aria-label={`Frame ${r.label}`} aria-pressed={on} onClick={() => setQuery({ sel: r.level, z: fitZ(big(item, r)).toFixed(2) })} style={{ padding: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: 10 }}>
              <svg viewBox={`${-BW / 2} ${-BH / 2} ${BW} ${BH}`} width={BW} height={BH} aria-hidden="true">
                <g transform={`translate(0,${-8})`}><RungGlyph item={item} r={r} w={w * k} h={h * k} uid={`row-${item.id}-${r.level}`} on={on} /></g>
              </svg>
              <span style={{ fontSize: 11, color: LEVEL_COLOR[r.level] }}>{r.level === 'object' ? 'object' : item.kind === 'molecule' ? 'bond' : r.level}: {fmtM(r.m)}</span>
            </button>
          </div>
        );
      })}
    </div>
  );
}

function FactBlock({ f }: { f: ScaleFact }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div><strong>{f.quantity}</strong>: {formatScaleFact(f)}{f.specimen ? <span className="note"> · {f.specimen}</span> : null}</div>
      {f.quote ? <blockquote className="quote">“{f.quote}” <SourceLinks ids={[f.source]} /></blockquote> : <div className="note">Dataset value, no quotation stored. <SourceLinks ids={[f.source]} /></div>}
      <div className="note">{f.where}{f.basis ? ` · basis: ${f.basis}` : ''}{f.note ? ` — ${f.note}` : ''}</div>
    </div>
  );
}

export default function ScaleView() {
  const { query } = useRoute();
  const item = scaleItem(query.get('item')) ?? scaleItem('Z29')!;
  const drawable = item.rungs.length > 0;
  const [zMin, zMax] = useMemo(() => (drawable ? [fitZ(Math.min(...item.rungs.map((r) => r.m))) - 0.3, fitZ(Math.max(...item.rungs.map((r) => big(item, r)))) + 0.3] : [-1, 0]), [item, drawable]);
  const rungs = item.rungs;
  const sel = rungs.find((r) => r.level === query.get('sel')) ?? rungs[rungs.length - 1] ?? null;
  const z0 = rungs.length ? fitZ(Math.max(...rungs.map((r) => big(item, r)))) : 0;
  const z = clamp(Number(query.get('z') ?? z0) || z0, zMin, zMax);
  const W = 10 ** z, px = (m: number) => (m / W) * VB * 0.5;
  const uses = item.uses.map((id) => SCALE_FACTS[id]);
  const others = item.facts.map((id) => SCALE_FACTS[id]).filter((f) => f && !item.uses.includes(f.id) && f.id !== sel?.fact);
  const pick = (id: string) => setQuery({ item: id, sel: null, z: null });
  const lx = (m: number) => ((Math.log10(m) - LO) / (HI - LO)) * (VB - 40) + 20;
  const detail = (r: Rung) => SCALE_FACTS[r.fact];
  return (
    <>
      <Panel id="scale-controls" className="left-panel" title="Atom to object">
        <div role="group" aria-label="Choose an element or molecule" style={{ display: 'flex', gap: 6, margin: '4px 0 8px' }}>
          <button className="chip" aria-pressed={item.kind === 'element'} onClick={() => pick('Z29')}>Elements</button>
          <button className="chip" aria-pressed={item.kind === 'molecule'} onClick={() => pick('molecule:water')}>Molecules</button>
        </div>
        <label className="slider-row"><span style={{ minWidth: 60 }}>item</span>
          <select aria-label="Element or molecule" value={item.id} onChange={(e) => pick(e.target.value)}>
            {SCALE_ITEMS.filter((i) => i.kind === item.kind).map((i) => <option key={i.id} value={i.id}>{i.kind === 'element' ? `${i.Z} ${i.name} (${i.symbol})` : i.name}</option>)}
          </select>
        </label>
        {drawable && <label className="slider-row"><span style={{ minWidth: 60 }}>view width</span><input type="range" min={zMin} max={zMax} step={0.01} value={z} aria-label="Zoom (log view width)" onChange={(e) => setQuery({ z: e.target.value })} /><span>{fmtM(W)}</span></label>}
        <ol className="life-list" aria-label="Rungs">
          {rungs.map((r) => <li key={r.level}><button className={`link-btn ${sel?.level === r.level ? 'active' : ''}`} onClick={() => setQuery({ sel: r.level, z: fitZ(big(item, r)).toFixed(2) })}>{r.label}</button> <span className="note">{fmtM(r.m)}{r.rangeMid ? ' (middle of range)' : ''}</span></li>)}
          {item.gaps.map((g) => <li key={g} className="note">— {g}</li>)}
        </ol>
      </Panel>
      <div className="center-stage hr-stage">
        <div className="stage-head">
          <h1>{item.name} <i style={{ fontWeight: 400 }}>{item.symbol}</i>: from {item.kind === 'element' ? 'the nucleus' : 'the bond'} to the everyday object <ProvenanceBadge cls="illustrative" title="Sizes to scale from their sources; nucleus and atom are 2 × a radius" /></h1>
          <p className="note">Each drawing’s outer size is its sourced size against one ruler (what is inside it is schematic); drag the zoom, or choose a rung in the row below to frame it on its own. Nucleus and atom are twice a radius (derived). The object is the one that embodies the element’s dominant end use where a source states its size; otherwise none is drawn.</p>
        </div>
        {drawable ? (
          <svg viewBox={`${-VB / 2} ${-H / 2} ${VB} ${H + 70}`} role="img" aria-label={`${item.name}: nested sizes on a log ruler`} style={{ width: '100%', maxWidth: VB, background: 'rgba(0,0,0,0.25)', borderRadius: 12 }}>
            {rungs.map((r, i) => {
              const [rw, rh] = rungDims(item, r), dw = px(rw), dh = px(rh), d = Math.max(dw, dh), on = r.level === sel?.level, c = LEVEL_COLOR[r.level];
              const vis = d > 1.5 && Math.min(dw, dh) < VB * 6;
              return (
                <g key={r.level} data-rung={r.level}>
                  {vis && (d >= 8 ? <RungGlyph item={item} r={r} w={dw} h={dh} uid={`main-${item.id}-${r.level}`} on={on} /> : <circle cx={0} cy={0} r={d / 2} fill={c} />)}
                  <text x={-VB / 2 + 10} y={-H / 2 + 18 + i * 15} fontSize={11} fill={c} opacity={vis ? 1 : 0.45}>{r.label}: {fmtM(r.m)}{vis ? '' : d <= 1.5 ? ' (too small at this zoom)' : ' (larger than the view)'}</text>
                </g>
              );
            })}
            <line x1={-VB / 2 + 20} x2={-VB / 2 + 20 + px(10 ** Math.floor(Math.log10(W / 4)))} y1={H / 2 - 20} y2={H / 2 - 20} stroke="var(--text)" strokeWidth={2} />
            <text x={-VB / 2 + 20} y={H / 2 - 28} fontSize={11} fill="var(--text)">{fmtM(10 ** Math.floor(Math.log10(W / 4)))}</text>
            {/* the whole chain on one log axis, 1 fm to 10 m; the bar is the current view */}
            <g transform={`translate(${-VB / 2},${H / 2 + 8})`}>
              <line x1={20} x2={VB - 20} y1={30} y2={30} stroke="var(--text)" opacity={0.5} />
              {[-15, -12, -9, -6, -3, 0].map((e) => <g key={e}><line x1={lx(10 ** e)} x2={lx(10 ** e)} y1={26} y2={34} stroke="var(--text)" opacity={0.5} /><text x={lx(10 ** e)} y={48} fontSize={9} textAnchor="middle" fill="var(--text)" opacity={0.7}>{fmtM(10 ** e)}</text></g>)}
              <rect x={lx(W * 0.5)} y={22} width={Math.max(2, lx(W * 1.0) - lx(W * 0.5))} height={16} fill="rgba(255,255,255,0.12)" stroke="var(--text)" opacity={0.6} />
              {rungs.map((r) => <circle key={r.level} cx={lx(r.m)} cy={30} r={5} fill={LEVEL_COLOR[r.level]} style={{ cursor: 'pointer' }} onClick={() => setQuery({ sel: r.level, z: fitZ(big(item, r)).toFixed(2) })}><title>{r.label}</title></circle>)}
              <text x={20} y={14} fontSize={10} fill="var(--text)" opacity={0.7}>log ruler, 1 fm to 10 m (the bar is the current view)</text>
            </g>
          </svg>
        ) : null}
        {drawable && <RungRow item={item} sel={sel} />}
        {drawable && <ScaleS9 name={item.name} rungs={rungs.map((r) => { const [w, h] = rungDims(item, r); return { level: r.level, w, h, color: LEVEL_COLOR[r.level] }; })} z={z} zMin={zMin} zMax={zMax} fmt={fmtM} />}
        {drawable ? null : (
          <p className="note" role="status">Nothing is drawn for {item.name}: {item.standIn.length ? 'only discovery counts are sourced (listed at right); the app never turns a count into a length.' : 'no allowed source gave a size.'}</p>
        )}
      </div>
      <Panel id="scale-detail" className="right-panel" title={sel ? sel.label : item.name}>
        {sel ? <>
          <p style={{ margin: '0 0 6px' }}><strong>drawn at {fmtM(sel.m)}</strong>{sel.rangeMid && <span className="note"> — middle of the quoted range</span>}{sel.derived && <span className="note"> — {sel.derived}</span>}</p>
          <p className="note" style={{ margin: '0 0 6px' }}><strong>What is drawn:</strong> {glyphNote(item, sel)}</p>
          <FactBlock f={detail(sel)} />
        </> : <p className="note">No rung has a sourced size.</p>}
        <h4 style={{ margin: '10px 0 4px' }}>What it is used for</h4>
        {uses.length ? uses.map((f) => <FactBlock key={f.id} f={f} />) : <p className="note">No allowed source gave a use for {item.name}.</p>}
        {item.standIn.length > 0 && <>
          <h4 style={{ margin: '10px 0 4px' }}>Stand-ins (no everyday object exists)</h4>
          {item.standIn.map((id) => <FactBlock key={id} f={SCALE_FACTS[id]} />)}
        </>}
        {others.length > 0 && <>
          <h4 style={{ margin: '10px 0 4px' }}>Other quoted facts</h4>
          {others.map((f) => <FactBlock key={f.id} f={f} />)}
        </>}
        {item.gaps.length > 0 && <p className="note">Gaps: {item.gaps.join('; ')}.</p>}
      </Panel>
    </>
  );
}
