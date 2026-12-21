/**
 * 2D fallback for the comoving grid (Phase 32, Stage 7): an oblique drawing of the same lattice at proper positions a·χ,
 * with today's box (a = 1) dashed. Clicking a point picks it (the selects beside the scene do the same by keyboard).
 */
export interface FlatGridProps {
  points: [number, number, number][];
  a: number;
  unit: number;
  A?: number | null;
  B?: number | null;
  label: string;
  onPick?: (i: number) => void;
  testId?: string;
}

export function FlatGrid({ points, a, unit, A = null, B = null, label, onPick, testId }: FlatGridProps) {
  const W = 420, Hh = 360, S = 52;
  const proj = (p: [number, number, number], k: number): [number, number] => [W / 2 + ((p[0] + 0.45 * p[2]) / unit) * S * k, Hh / 2 - ((p[1] + 0.3 * p[2]) / unit) * S * k];
  const ext = Math.max(...points.map((p) => Math.abs(p[0])));
  const box = (k: number) => {
    const c: [number, number, number][] = [[-ext, -ext, -ext], [ext, -ext, -ext], [ext, ext, -ext], [-ext, ext, -ext], [-ext, -ext, ext], [ext, -ext, ext], [ext, ext, ext], [-ext, ext, ext]];
    const e = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    return e.map(([i, j], n) => { const [x1, y1] = proj(c[i], k), [x2, y2] = proj(c[j], k); return <line key={n} x1={x1} y1={y1} x2={x2} y2={y2} />; });
  };
  const order = points.map((_, i) => i).sort((i, j) => points[i][2] - points[j][2]);
  return (
    <svg className="csim-flat" viewBox={`0 0 ${W} ${Hh}`} role="img" aria-label={label} data-testid={testId}>
      <rect x={0} y={0} width={W} height={Hh} fill="#141a28" />
      <g stroke="#3a4566" strokeDasharray="4 4" fill="none">{box(1)}</g>
      <g stroke="#6fd3ff" strokeOpacity={0.5} fill="none">{box(a)}</g>
      {A !== null && B !== null && A !== B && (() => { const [x1, y1] = proj(points[A], a), [x2, y2] = proj(points[B], a); return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeWidth={2} />; })()}
      {order.map((i) => {
        const [x, y] = proj(points[i], a), isA = i === A, isB = i === B;
        return <circle key={i} cx={x} cy={y} r={isA || isB ? 6 : 3.2} fill={isA ? '#ffd34d' : isB ? '#ff7a9a' : '#b9c6ff'} fillOpacity={isA || isB ? 1 : 0.75} onClick={onPick ? () => onPick(i) : undefined} style={onPick ? { cursor: 'pointer' } : undefined} />;
      })}
      <text x={10} y={Hh - 10} fontSize={12} fill="#c9d3f0">scale factor a = {a.toFixed(3)} (dashed: a = 1)</text>
    </svg>
  );
}
