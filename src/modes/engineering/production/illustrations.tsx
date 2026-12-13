/**
 * Schematic illustrations for Production science (Phase 27). These are drawings, not data: each is labelled
 * Illustrative where it is shown, its parts follow the sourced descriptions quoted beside it, and nothing is to scale
 * unless a caption says so.
 */
import { bayerAt, type Cfa } from '@/core/computing/production';

const COL: Record<Cfa, string> = { R: '#ff6b6b', G: '#5cf2a6', B: '#6ba8ff' };
const T = { fontSize: 11, fill: 'var(--text-dim)' } as const;

/** Cross-section of one sensor pixel: microlens → colour filter → photodiode, with photons becoming electrons. */
export function PixelSection({ photons, electrons, full, cfa = 'G' }: { photons: number; electrons: number; full: number; cfa?: Cfa }) {
  const fill = Math.min(1, electrons / full);
  const shownPh = Math.min(14, Math.max(1, Math.round(Math.log2(photons + 1)))), shownE = Math.round(shownPh * Math.min(1, electrons / Math.max(photons, 1)));
  return (
    <svg viewBox="0 0 360 260" role="img" aria-label="Cross-section of one image-sensor pixel" style={{ width: '100%', maxWidth: 360 }}>
      {Array.from({ length: shownPh }, (_, i) => {
        const x = 120 + (i * 120) / Math.max(shownPh - 1, 1);
        const absorbed = i < shownE;
        return <g key={i}><line x1={x} y1={8} x2={180 + (x - 180) * 0.25} y2={absorbed ? 170 : 96} stroke="#f5c76b" strokeWidth={1.4} strokeDasharray="4 3" opacity={absorbed ? 0.95 : 0.4} />
          {absorbed && <circle cx={180 + (x - 180) * 0.25} cy={172} r={3} fill="#7df9ff" />}</g>;
      })}
      <path d="M100 70 Q180 20 260 70 Z" fill="rgba(200,220,255,0.18)" stroke="#9aa6c8" />
      <text x={270} y={58} {...T}>microlens</text>
      <rect x={100} y={74} width={160} height={22} fill={COL[cfa]} opacity={0.55} />
      <text x={270} y={89} {...T}>colour filter ({cfa})</text>
      <rect x={100} y={100} width={160} height={36} fill="rgba(255,255,255,0.05)" stroke="var(--line)" />
      <text x={270} y={122} {...T}>metal wiring</text>
      <rect x={100} y={140} width={160} height={80} fill="rgba(125,249,255,0.06)" stroke="#7df9ff" />
      <rect x={102} y={218 - 76 * fill} width={156} height={76 * fill} fill="#7df9ff" opacity={0.28} />
      <text x={270} y={170} {...T}>photodiode</text>
      <text x={270} y={184} {...T}>(silicon well)</text>
      <text x={180} y={238} textAnchor="middle" fontSize={11} fill="var(--text)">{Math.round(electrons).toLocaleString()} e⁻ of {full.toLocaleString()} full well</text>
      <text x={10} y={20} {...T}>photons</text>
      <text x={10} y={172} fontSize={11} fill="#7df9ff">● electron</text>
    </svg>
  );
}

/** An n × n Bayer mosaic (RGGB). */
export function BayerMosaic({ n = 8, size = 22 }: { n?: number; size?: number }) {
  return (
    <svg viewBox={`0 0 ${n * size} ${n * size}`} role="img" aria-label="Bayer colour filter mosaic" style={{ width: '100%', maxWidth: n * size * 1.4 }}>
      {Array.from({ length: n * n }, (_, i) => { const r = Math.floor(i / n), c = i % n, f = bayerAt(r, c); return <g key={i}><rect x={c * size} y={r * size} width={size - 1} height={size - 1} fill={COL[f]} opacity={0.7} /><text x={c * size + size / 2} y={r * size + size / 2 + 4} textAnchor="middle" fontSize={size * 0.45} fill="#0b0f1a">{f}</text></g>; })}
    </svg>
  );
}

/**
 * Colour film, schematically: dye-forming layers of silver halides in gelatin (NARA: dye couplers form cyan, magenta or
 * yellow dyes “where silver is present”, “usually in thin discrete layers”) on a film base (NPS COG 14/9: nitrate,
 * acetate or polyester). Layer order and thickness are not shown to scale and are not sourced.
 */
export function FilmLayers({ developed = false }: { developed?: boolean }) {
  const layers: [string, string][] = [
    ['dye layer → cyan', '#38d6e0'],
    ['dye layer → magenta', '#e05cc4'],
    ['dye layer → yellow', '#f5d76b'],
  ];
  return (
    <svg viewBox="0 0 380 190" role="img" aria-label="Layers of colour film (schematic)" style={{ width: '100%', maxWidth: 380 }}>
      {layers.map(([label, fill], i) => {
        const y = 14 + i * 34;
        return <g key={label}><rect x={10} y={y} width={150} height={28} fill="rgba(255,255,255,0.06)" stroke="var(--line)" />
          {Array.from({ length: 10 }, (_, k) => developed && (k + i) % 3 !== 0
            ? <circle key={k} cx={20 + k * 14} cy={y + 14} r={6} fill={fill} opacity={0.6} />
            : <rect key={k} x={17 + k * 14} y={y + 10} width={6} height={6} fill="#d9d9d9" opacity={developed ? 0.15 : 0.85} transform={`rotate(45 ${20 + k * 14} ${y + 13})`} />)}
          <text x={170} y={y + 18} {...T}>{developed ? label : 'silver halide crystals in gelatin'}</text></g>;
      })}
      <rect x={10} y={120} width={150} height={40} fill="rgba(255,255,255,0.15)" stroke="var(--line)" />
      <text x={170} y={136} {...T}>film base</text>
      <text x={170} y={150} {...T}>(nitrate, acetate or polyester)</text>
      <text x={10} y={180} fontSize={10.5} fill="var(--text-faint)">{developed ? 'after development: dye clouds where silver formed' : 'before development: light-sensitive crystals'}</text>
    </svg>
  );
}

/** Top view of a hard-disk drive: platter, tracks, sectors, actuator arm and head. */
export function DiskDrive({ angleDeg, track }: { angleDeg: number; track: number }) {
  const cx = 150, cy = 140, R = 110, tr = 30 + track * 72;
  const ax = 300, ay = 230, hx = cx + tr * Math.cos(-0.9), hy = cy + tr * Math.sin(-0.9);
  return (
    <svg viewBox="0 0 360 280" role="img" aria-label="Hard-disk drive seen from above" style={{ width: '100%', maxWidth: 360 }}>
      <circle cx={cx} cy={cy} r={R} fill="rgba(200,210,230,0.12)" stroke="#9aa6c8" />
      {[0.3, 0.45, 0.6, 0.75, 0.9].map((k) => <circle key={k} cx={cx} cy={cy} r={R * k} fill="none" stroke="var(--line)" strokeDasharray="2 3" />)}
      <g transform={`rotate(${angleDeg} ${cx} ${cy})`}>
        {Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <line key={i} x1={cx + 30 * Math.cos(a)} y1={cy + 30 * Math.sin(a)} x2={cx + R * Math.cos(a)} y2={cy + R * Math.sin(a)} stroke="var(--line)" />; })}
        <path d={`M ${cx + R * 0.6} ${cy} A ${R * 0.6} ${R * 0.6} 0 0 1 ${cx + R * 0.6 * Math.cos(0.52)} ${cy + R * 0.6 * Math.sin(0.52)}`} stroke="#f5c76b" strokeWidth={6} fill="none" />
      </g>
      <circle cx={cx} cy={cy} r={22} fill="#1a2236" stroke="#9aa6c8" />
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize={9} fill="var(--text-dim)">spindle</text>
      <circle cx={cx} cy={cy} r={tr} fill="none" stroke="#7df9ff" strokeWidth={1.5} />
      <line x1={ax} y1={ay} x2={hx} y2={hy} stroke="#c8d0e0" strokeWidth={5} strokeLinecap="round" />
      <circle cx={ax} cy={ay} r={10} fill="#2a3350" stroke="#9aa6c8" />
      <rect x={hx - 5} y={hy - 4} width={10} height={8} fill="#ff8a65" />
      <text x={ax - 14} y={ay + 26} {...T}>actuator</text>
      <text x={hx + 8} y={hy - 8} fontSize={11} fill="#ff8a65">read/write head</text>
      <text x={12} y={20} {...T}>platter (spinning)</text>
      <text x={12} y={272} fontSize={11} fill="#f5c76b">■ a sector</text>
      <text x={110} y={272} fontSize={11} fill="#7df9ff">○ the track under the head</text>
    </svg>
  );
}

/** A flash memory cell: charge on the storage layer shifts the threshold voltage; n bits need 2ⁿ levels. */
export function FlashCell({ bits, level }: { bits: number; level: number }) {
  const levels = 2 ** bits, q = level / Math.max(levels - 1, 1);
  return (
    <svg viewBox="0 0 470 230" role="img" aria-label="Flash memory cell and its charge levels" style={{ width: '100%', maxWidth: 470 }}>
      <rect x={20} y={160} width={200} height={50} fill="rgba(125,249,255,0.08)" stroke="#7df9ff" />
      <text x={120} y={200} textAnchor="middle" {...T}>silicon substrate</text>
      <rect x={30} y={150} width={40} height={14} fill="#9aa6c8" opacity={0.5} /><text x={50} y={146} textAnchor="middle" {...T}>source</text>
      <rect x={170} y={150} width={40} height={14} fill="#9aa6c8" opacity={0.5} /><text x={190} y={146} textAnchor="middle" {...T}>drain</text>
      <rect x={70} y={134} width={100} height={8} fill="rgba(255,255,255,0.15)" /><text x={176} y={145} {...T}>tunnel oxide</text>
      <rect x={70} y={106} width={100} height={26} fill="rgba(245,199,107,0.15)" stroke="#f5c76b" /><text x={176} y={116} {...T}>storage layer</text><text x={176} y={129} {...T}>(floating gate / charge trap)</text>
      {Array.from({ length: Math.round(q * 12) }, (_, i) => <circle key={i} cx={78 + (i % 6) * 17} cy={i < 6 ? 114 : 125} r={3.4} fill="#7df9ff" />)}
      <rect x={70} y={92} width={100} height={12} fill="rgba(255,255,255,0.15)" />
      <rect x={70} y={62} width={100} height={28} fill="#2a3350" stroke="#9aa6c8" /><text x={120} y={80} textAnchor="middle" fontSize={11} fill="var(--text)">control gate</text>
      <g transform="translate(345 10)">
        <text x={0} y={10} {...T}>threshold levels ({levels})</text>
        {Array.from({ length: levels }, (_, i) => <g key={i}><rect x={0} y={18 + i * (110 / levels)} width={90} height={Math.max(2, 110 / levels - 2)} fill={i === levels - 1 - level ? '#7df9ff' : 'rgba(255,255,255,0.08)'} />
          {levels <= 16 && <text x={96} y={18 + i * (110 / levels) + 110 / levels / 2 + 3} fontSize={9} fill="var(--text-dim)">{(levels - 1 - i).toString(2).padStart(bits, '0')}</text>}</g>)}
      </g>
    </svg>
  );
}

/** One signal path from camera to viewer, with the medium of each hop. */
export function SignalPath({ hops }: { hops: { label: string; medium: string; color: string }[] }) {
  const w = 120;
  return (
    <svg viewBox={`0 0 ${hops.length * w + 20} 110`} role="img" aria-label="Signal path" style={{ width: '100%' }}>
      {hops.map((h, i) => <g key={h.label}>
        <rect x={10 + i * w} y={30} width={w - 30} height={40} rx={8} fill="rgba(255,255,255,0.05)" stroke={h.color} />
        <text x={10 + i * w + (w - 30) / 2} y={54} textAnchor="middle" fontSize={11} fill="var(--text)">{h.label}</text>
        {i < hops.length - 1 && <><line x1={10 + i * w + w - 30} y1={50} x2={10 + (i + 1) * w} y2={50} stroke={hops[i + 1].color} strokeDasharray={hops[i + 1].medium.includes('radio') ? '4 3' : undefined} markerEnd="" />
          <text x={10 + i * w + w - 15} y={88} textAnchor="middle" fontSize={9.5} fill="var(--text-dim)">{hops[i + 1].medium}</text></>}
      </g>)}
    </svg>
  );
}
