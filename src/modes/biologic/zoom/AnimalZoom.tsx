/**
 * The life zoom for one animal — #/biologic/zoom?animal=<id>&sel=<structure>&z=<log10 view width, m>   (Phase 29)
 *
 * Body → organs → tissues → cells for eight animals, every drawn size a quoted fact (datasets/biology/life-zoom.json).
 * Positions and shapes are schematic (lifeZoom.ts explains the layout); structures quoted only by mass, volume or count are
 * listed with their quotes but not drawn. The log-scaled view width is the universe map's technique (Gate 10.8).
 */
import { useMemo } from 'react';
import { navigate, setQuery, useRoute } from '@/shared/router';
import { Panel, ProvenanceBadge } from '@/ui/components';
import { SourceLinks } from '@/ui/SourcesView';
import { ENTRIES, useEncyclopedia } from '@/shared/encyclopedia/encyclopedia';
import { formatLen } from '@/modes/biologic/atlas/lifeSizes';
import { glyphFor } from './glyphs';
import { CONTEXT_SPRITES, SPRITES, spritePlacement } from './lifeZoom';
import { ANIMALS, LIFE_FACTS, anchorOf, fitZ, formatFact, layout, lifeStructure, overview, structuresOf, zRange, type AnimalId, type LifeStructure } from './lifeZoom';

const COLOR: Record<string, string> = { body: '#e8e2d0', organ: '#b18cff', tissue: '#5cf2a6', cell: '#7df9ff' };
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const fmtLen = (m: number) => (m >= 0.01 ? (m >= 1 ? `${Number(m.toPrecision(3))} m` : `${Number((m * 100).toPrecision(3))} cm`) : formatLen(m));

const IMG = `${import.meta.env.BASE_URL}models/sprites/`;

/** Chips to choose the classic human path or one of the eight animals. */
export function AnimalPicker({ animal }: { animal: AnimalId | null }) {
  return (
    <div role="group" aria-label="Choose an animal" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '4px 0 8px' }}>
      <button className="chip" aria-pressed={!animal} onClick={() => setQuery({ animal: null, sel: null, z: null, c: null })}>Body → molecule (classic)</button>
      {ANIMALS.map((a) => <button key={a.id} className="chip" aria-pressed={animal === a.id} title={a.latin} onClick={() => setQuery({ animal: a.id, sel: null, z: null, c: null })}>{a.label}</button>)}
    </div>
  );
}

function StructureList({ animal, sel }: { animal: AnimalId; sel: string | null }) {
  const all = structuresOf(animal);
  const body = all.find((s) => s.level === 'body')!;
  const kids = (p: LifeStructure) => all.filter((s) => s !== body && s.level !== 'organ' && anchorOf(s) === p);
  const item = (s: LifeStructure, depth: number) => (
    <li key={s.id} style={{ paddingLeft: depth * 12 }}>
      <button className={`link-btn ${s.id === sel ? 'active' : ''}`} onClick={() => setQuery({ sel: s.id, z: s.draw ? fitZ(s.draw).toFixed(2) : null })}>{s.label}</button>{' '}
      <span className="note">{s.draw ? fmtLen(Math.max(s.draw.w, s.draw.h)) : 'not drawn'}</span>
    </li>
  );
  const organs = all.filter((s) => s.level === 'organ');
  return (
    <ol className="life-list" aria-label="Zoom path">
      {item(body, 0)}
      {kids(body).map((k) => item(k, 1))}
      {organs.flatMap((o) => [item(o, 1), ...kids(o).flatMap((k) => [item(k, 2), ...kids(k).map((c) => item(c, 3))])])}
    </ol>
  );
}

export default function AnimalZoom({ animal }: { animal: AnimalId }) {
  const { query } = useRoute();
  useEncyclopedia();
  const placed = layout(animal);
  const [zMin, zMax] = useMemo(() => zRange(animal), [animal]);
  const a = ANIMALS.find((x) => x.id === animal)!;
  const picked = lifeStructure(query.get('sel') ?? '');
  const sel = picked?.animal === animal ? picked : placed[0].s;
  // nothing chosen: frame the whole layout; otherwise centre on the structure (or, if it is not drawn, on what contains it)
  const all = useMemo(() => overview(animal), [animal]);
  const camera = sel === placed[0].s && !picked ? all : placed.find((p) => p.s.id === sel.id) ?? placed.find((p) => p.s.id === anchorOf(sel).id) ?? placed[0];
  const z0 = picked ? fitZ(camera) : fitZ(all);
  const z = clamp(Number(query.get('z') ?? z0) || z0, zMin, zMax);
  const W = 10 ** z, VB = 640, H = 480, px = (m: number) => (m / W) * VB * 0.8;
  const X = (m: number) => px(m - camera.x), Y = (m: number) => -px(m - camera.y);
  const visible = placed.filter((p) => px(Math.max(p.w, p.h)) > 1.5 && px(Math.min(p.w, p.h)) < VB * 8 && Math.abs(X(p.x)) - px(p.w) / 2 < VB / 2 && Math.abs(Y(p.y)) - px(p.h) / 2 < H / 2);
  // labels: the selected structure and anything big enough on screen, largest first, at most 14
  // labels: the selected structure first, then the largest on screen; a label that would overlap one already placed is skipped
  const labelAt = (p: (typeof placed)[number]) => ({ x: clamp(X(p.x) + Math.min(px(p.w) / 2, VB) + 5, -VB / 2 + 4, VB / 2 - 150), y: clamp(Y(p.y) - Math.max(px(p.h), 1) / 2 + 12, -H / 2 + 14, H / 2 - 30) });
  const boxes: { x: number; y: number; w: number }[] = [];
  const labelled = new Set<string>();
  for (const p of [...visible].sort((p, q) => (p.s.id === sel.id ? -1 : q.s.id === sel.id ? 1 : q.w - p.w))) {
    if (p.s.id !== sel.id && (px(Math.max(p.w, p.h)) < 10 || px(Math.max(p.w, p.h)) > VB * 1.6)) continue;
    const { x, y } = labelAt(p), w = p.s.label.length * 6.1;
    if (boxes.some((b) => x < b.x + b.w && b.x < x + w && Math.abs(y - b.y) < 13)) continue;
    boxes.push({ x, y, w }); labelled.add(p.s.id);
    if (labelled.size >= 16) break;
  }
  const bar = 10 ** Math.floor(Math.log10(W / 4));
  const facts = sel.facts.map((id) => LIFE_FACTS[id]);
  const readings = ENTRIES.filter((e) => e.entity === `structure:life-${animal}`);
  const d = sel.draw;
  return (
    <>
      <Panel id="zoom-controls" className="left-panel" title="Zoom">
        <AnimalPicker animal={animal} />
        <label className="slider-row"><span style={{ minWidth: 70 }}>view width</span><input type="range" min={zMin} max={zMax} step={0.01} value={z} aria-label="Zoom (log view width)" onChange={(e) => setQuery({ z: e.target.value })} /><span>{fmtLen(W)}</span></label>
        <StructureList animal={animal} sel={sel.id} />
      </Panel>
      <div className="center-stage hr-stage">
        <div className="stage-head">
          <h1>{a.label} <i style={{ fontWeight: 400 }}>{a.latin}</i>: from the body to its cells <ProvenanceBadge cls="illustrative" title="Sizes to scale from their quoted sources; positions and shapes schematic" /></h1>
          <p className="note">Every outline is drawn at its quoted size against one ruler. Organs stand beside the body and long ones are unrolled below it; tissues and cells sit at the centre of what contains them. Positions and shapes are schematic, not anatomy.</p>
        </div>
        <svg viewBox={`${-VB / 2} ${-H / 2} ${VB} ${H}`} role="img" aria-label={`${a.label}: nested sizes from the body to its cells`} style={{ width: '100%', maxWidth: VB, background: 'rgba(0,0,0,0.25)', borderRadius: 12 }}>
          {animal === 'human' && (() => {
            const pic = (name: string, sc: number, cx: number, cy: number, key: string, op: number) => {
              const sp = SPRITES[name], [x0, y0, x1, y1] = sp.bounds, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
              const wx0 = cx + (x0 - sp.pad - mx) * sc, wx1 = cx + (x1 + sp.pad - mx) * sc, wy0 = cy + (y0 - sp.pad - my) * sc, wy1 = cy + (y1 + sp.pad - my) * sc;
              if (px(wx1 - wx0) < 4 || px(wx1 - wx0) > VB * 6) return null;
              return <image key={key} href={`${IMG}${sp.file}`} x={X(wx0)} y={Y(wy1)} width={px(wx1 - wx0)} height={px(wy1 - wy0)} opacity={op} preserveAspectRatio="none" style={{ pointerEvents: 'none' }} />;
            };
            const skel = SPRITES.skeleton.bounds, sc0 = [(skel[0] + skel[2]) / 2, (skel[1] + skel[3]) / 2];
            const at = (name: string) => { const b = SPRITES[name].bounds; return [(b[0] + b[2]) / 2 - sc0[0], (b[1] + b[3]) / 2 - sc0[1]]; };
            const out = [pic('skeleton', 1, 0, 0, 'skeleton', 0.9)];
            for (const n of CONTEXT_SPRITES) { const [cx, cy] = at(n); out.push(pic(n, 1, cx, cy, n, 0.5)); }
            for (const q of placed) {
              if (!q.s.sprites || q.s.level === 'body') continue;
              const sp = spritePlacement(q.s)!;
              for (const n of q.s.sprites) { const [ox, oy] = at(n); out.push(pic(n, sp.scale, q.x + (ox - sp.x) * sp.scale, q.y + (oy - sp.y) * sp.scale, `${q.s.id}-${n}`, 0.95)); }
            }
            return out;
          })()}
          {visible.map((p) => {
            const w = px(p.w), h = Math.max(px(p.h), 1), op = Math.min(1, px(Math.max(p.w, p.h)) / 24), c = COLOR[p.s.level], on = p.s.id === sel.id;
            return (
              <g key={p.s.id} opacity={op} data-structure={p.s.id} style={{ cursor: 'pointer' }} onClick={() => setQuery({ sel: p.s.id })}>
                {(() => {
                  const g = !p.s.sprites && p.s.level !== 'body' && px(Math.max(p.w, p.h)) >= 40 && px(Math.min(p.w, p.h)) >= 3 && px(Math.max(p.w, p.h)) <= VB * 3 ? glyphFor(p.s) : null;
                  if (!g) return null;
                  return <g transform={`translate(${X(p.x)},${Y(p.y)})`}>{g.draw({ w, h, u: px(1), id: p.s.id, color: c })}</g>;
                })()}
                {p.s.sprites ? (on ? <rect x={X(p.x) - w / 2} y={Y(p.y) - h / 2} width={w} height={h} fill="none" stroke={c} strokeWidth={1.4} strokeDasharray="4 3" /> : <rect x={X(p.x) - w / 2} y={Y(p.y) - h / 2} width={w} height={h} fill="transparent" stroke="none" />) : null}
                {p.s.sprites ? null : p.s.draw!.shape === 'bar' ? <rect x={X(p.x) - w / 2} y={Y(p.y) - h / 2} width={w} height={h} rx={Math.min(w, h) * 0.4} fill="none" stroke={c} strokeWidth={on ? 2.6 : 1.4} /> : <ellipse cx={X(p.x)} cy={Y(p.y)} rx={w / 2} ry={h / 2} fill="none" stroke={c} strokeWidth={on ? 2.6 : 1.4} />}
                {labelled.has(p.s.id) && <text x={labelAt(p).x} y={labelAt(p).y} fontSize={11} fill={c} style={{ paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.7)', strokeWidth: 3 }}>{p.s.label}</text>}
              </g>
            );
          })}
          <line x1={-VB / 2 + 20} x2={-VB / 2 + 20 + px(bar)} y1={H / 2 - 20} y2={H / 2 - 20} stroke="var(--text)" strokeWidth={2} />
          <text x={-VB / 2 + 20} y={H / 2 - 28} fontSize={11} fill="var(--text)">{fmtLen(bar)}</text>
        </svg>
      </div>
      <Panel id="zoom-detail" className="right-panel" title={sel.label}>
        <p className="note" style={{ margin: '0 0 6px' }}>{a.label} · {sel.level}</p>
        {d ? (
          <p style={{ margin: '0 0 6px' }}><strong>drawn {d.shape === 'bar' ? `${fmtLen(d.w)} long × ${fmtLen(d.h)}` : d.w === d.h ? `${fmtLen(d.w)} across` : `${fmtLen(d.w)} × ${fmtLen(d.h)}`}</strong>
            {d.fact && <span className="note"> — from the first quote below{d.rangeMid ? ' (middle of the quoted range)' : ''}</span>}
            {d.derived && <span className="note"> — {d.derived}</span>}</p>
        ) : <p className="note" style={{ margin: '0 0 6px' }}>Not drawn: the sources quote it only as a mass, volume or count, and the app never converts those into a length.</p>}
        {(() => { const g = !sel.sprites && sel.level !== 'body' ? glyphFor(sel) : null; return g ? <p className="note" style={{ margin: '0 0 6px' }}><strong>What is drawn inside:</strong> {g.note}</p> : null; })()}
        {[...facts].sort((x, y) => (x.id === d?.fact ? -1 : y.id === d?.fact ? 1 : 0)).map((f) => (
          <div key={f.id} style={{ marginBottom: 8 }}>
            <div><strong>{f.quantity}</strong>: {formatFact(f)}{f.specimen ? <span className="note"> · {f.specimen}</span> : null}</div>
            <blockquote className="quote">“{f.quote}” <SourceLinks ids={[f.source]} /></blockquote>
            <div className="note">{f.where}{f.note ? ` — ${f.note}` : ''}</div>
          </div>
        ))}
        {readings.length > 0 && <>
          <h4 style={{ margin: '10px 0 4px' }}>Readings</h4>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{readings.map((e) => <button key={e.id} className="chip" onClick={() => setQuery({ enc: e.id })}>{e.title}</button>)}</div>
        </>}
        <button className="chip" style={{ marginTop: 8 }} onClick={() => navigate(`/scale?z=${z.toFixed(1)}`)}>Same width in the scale navigator →</button>
      </Panel>
    </>
  );
}
