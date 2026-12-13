/** #/biologic/zoom?gallery=1 — every cell, tissue and organ drawing at one fixed size for review. NOT to scale (the zoom view is). */
import { LIFE_STRUCTURES, structuresOf, ANIMALS, type AnimalId } from './lifeZoom';
import { glyphFor } from './glyphs';
import { setQuery, useRoute } from '@/shared/router';

const BOX = 220, CARD = 200;
export default function Gallery() {
  const { query } = useRoute();
  const only = query.get('animal');
  const list = (only ? structuresOf(only as AnimalId) : LIFE_STRUCTURES).filter((s) => s.draw && s.level !== 'body' && !s.sprites);
  const items = list.map((s) => ({ s, g: glyphFor(s) })).filter((x) => x.g);
  return (
    <div className="center-stage" style={{ gridColumn: '1 / -1', padding: 16, overflow: 'auto' }}>
      <h1>Drawing gallery <span className="note">— {items.length} drawings, each scaled to fit a box: <strong>not to scale</strong> (thin tubes are also widened to at least a tenth of their length); the zoom view is true to size.</span></h1>
      <div role="group" aria-label="Filter by animal" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '6px 0 12px' }}>
        <button className="chip" aria-pressed={!only} onClick={() => setQuery({ animal: null })}>All</button>
        {ANIMALS.map((a) => <button key={a.id} className="chip" aria-pressed={only === a.id} onClick={() => setQuery({ animal: a.id })}>{a.label}</button>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${CARD}px, 1fr))`, gap: 12 }}>
        {items.map(({ s, g }) => {
          const d = s.draw!, k = Math.min((BOX * 0.84) / d.w, (BOX * 0.84) / d.h);
          return (
            <figure key={s.id} data-gallery={s.id} style={{ margin: 0, background: 'rgba(0,0,0,0.3)', borderRadius: 10, padding: 8 }}>
              <svg viewBox={`${-BOX / 2} ${-BOX / 2} ${BOX} ${BOX}`} width={CARD - 16} height={CARD - 16} style={{ display: 'block', margin: '0 auto' }} role="img" aria-label={s.label}>
                <g>{g!.draw({ w: d.w * k, h: Math.max(d.h * k, d.w * k * 0.1, 1), u: k, id: s.id, color: '#fff' })}</g>
              </svg>
              <figcaption><strong>{s.label}</strong> <span className="note">{s.id}</span><div className="note" style={{ fontSize: 11 }}>{g!.note}</div></figcaption>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
