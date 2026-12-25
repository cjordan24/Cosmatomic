/** Small pieces shared by the camera tabs: the three-column frame, sliders and drawing helpers. */
import type { ReactNode } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { Panel, ProvenanceBadge } from '@/ui/components';
import { SourceLinks } from '@/ui/SourcesView';
import { RelatedLinks } from '@/ui/RelatedLinks';

export const DEG = Math.PI / 180;
export const GOLD = '#f5c76b', CYAN = '#7df9ff', PINK = '#ff7a90', GREY = '#5d6a8c';
export function useNum() {
  const { query } = useRoute();
  return (k: string, d: number, a: number, b: number) => { const v = Number(query.get(k)); return query.has(k) && query.get(k) !== '' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d; };
}
export function useStr() { const { query } = useRoute(); return <T extends string>(k: string, options: readonly T[]): T => options.find((o) => o === query.get(k)) ?? options[0]; }

export function Slider({ k, label, v, min, max, step, unit = '', log, aria }: { k: string; label: string; v: number; min: number; max: number; step: number; unit?: string; log?: boolean; aria: string }) {
  return (
    <label className="slider-row"><span style={{ minWidth: 88 }}>{label}</span>
      <input type="range" aria-label={aria} min={log ? Math.log10(min) : min} max={log ? Math.log10(max) : max} step={log ? 0.01 : step} value={log ? Math.log10(v) : v}
        onChange={(e) => { const x = Number(e.target.value); setQuery({ [k]: log ? Number((10 ** x).toPrecision(3)) : x }); }} />
      <span style={{ whiteSpace: 'nowrap' }}>{Number(v.toPrecision(4))} {unit}</span></label>
  );
}
export function Pick({ k, value, options, label }: { k: string; value: string; options: [string, string][]; label: string }) {
  return <select className="text-input" aria-label={label} value={value} style={{ width: '100%', marginBottom: 8 }} onChange={(e) => setQuery({ [k]: e.target.value === options[0][0] ? null : e.target.value })}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
}
export function Svg({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }) {
  return <svg className="camera-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>{children}</svg>;
}
/** a sentence quoted or closely followed from its source */
export function Note({ children, src }: { children: ReactNode; src: string[] }) { return <p className="note">{children} <SourceLinks ids={src} /></p>; }
export function Schematic({ children }: { children: ReactNode }) { return <p className="note" style={{ fontSize: 10.5 }}><ProvenanceBadge cls="illustrative" title="Drawing not to scale" /> {children}</p>; }

export function Frame({ id, title, how, controls, stage, readout }: { id: string; title: string; how: string; controls: ReactNode; stage: ReactNode; readout: ReactNode }) {
  return (
    <>
      <Panel id={`cam-${id}-controls`} className="left-panel" title="Try it">{controls}</Panel>
      <div className="center-stage hr-stage camera-stage"><div className="stage-head"><h1>{title} <ProvenanceBadge cls="derived" title={how} /></h1></div>{stage}</div>
      <Panel id={`cam-${id}-readout`} className="right-panel" title="Results">{readout}<RelatedLinks id="instrument:camera" /></Panel>
    </>
  );
}
export const pts = (p: [number, number][]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
