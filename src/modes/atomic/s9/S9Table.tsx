/**
 * Phase 32, Stage 9 (atomic): the periodic table's 3D view (#/atomic/?do=3d). Kept apart from S9Routes so the table,
 * the first page of the mode, loads only what it needs (the 3D renderer itself is lazy).
 */
import { useMemo } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { ELEMENTS, getElement } from '../atoms/elements';
import { SCHEMES } from '../periodic-table/schemes';
import { CONTINUOUS_SCHEMES, trendColumns, trendRead, type S9Spec } from './s9model';
import { S9Panel } from './S9Panel';

const clampInt = (v: string | null, d: number, a: number, b: number) => { const n = Number(v); return v !== null && Number.isFinite(n) ? Math.min(b, Math.max(a, Math.round(n))) : d; };

export function TableS9() {
  const { query } = useRoute();
  const scheme = SCHEMES.find((s) => s.id === query.get('color')) ?? SCHEMES[0];
  const Z = clampInt(query.get('sel'), 9, 1, 118);
  const e = getElement(Z)!;
  const spec: S9Spec = useMemo(() => ({ columns: trendColumns(scheme), selected: String(Z), extent: 5.2 }), [scheme, Z]);
  const r = trendRead(scheme, Z);
  return (
    <S9Panel route="table" title="Trend landscape" view="top" spec={spec} onPick={(k) => setQuery({ sel: k })}
      note={<>Each column stands at its element’s place in the table; its height is the chosen property from the same dataset as the table colours (scaled to fit{scheme.log ? ', log scale' : ''}). Elements with no value are flat and dark. A data view, not a model.</>}
      description={`Periodic table as columns, height = ${scheme.label}. Selected: ${e.name}, ${r.value}.`}
      controls={<>
        <label>Height by <select value={scheme.kind === 'continuous' ? scheme.id : ''} onChange={(ev) => setQuery({ color: ev.target.value || null })} data-testid="atomic-s9-table-scheme" aria-label="Column height property">
          {scheme.kind !== 'continuous' && <option value="">{scheme.label} (categories: flat)</option>}
          {CONTINUOUS_SCHEMES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select></label>
        <label>Element <select value={Z} onChange={(ev) => setQuery({ sel: ev.target.value })} aria-label="Selected element" data-testid="atomic-s9-table-element">
          {ELEMENTS.map((x) => <option key={x.Z} value={x.Z}>{x.Z} {x.name}</option>)}
        </select></label>
      </>}
      readout={<><strong>{e.name}</strong> ({e.symbol}): {scheme.label} = <span className="mono">{r.value}</span>{r.rank !== null ? <> · rank {r.rank} of {r.ranked} elements with a value</> : scheme.kind === 'continuous' ? ' · no value in the dataset' : ' · choose a measured property to raise the columns'}. Source: {scheme.source}.</>}
    />
  );
}

