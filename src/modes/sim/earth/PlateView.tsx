/**
 * plate-tectonics (conceptual): staged, labelled cross-sections of the five boundary types.
 * Not to scale; nothing here is computed except the kinematic displacement readout d = v·t.
 */
import { useState } from 'react';
import { SimShell } from '@/shared/simulation/SimShell';
import type { ControlDef, Readout } from '@/shared/simulation/contract';
import { SPECS } from './specs';
import { BOUNDARIES, boundary, plateDisplacementKm, type BoundaryKind } from './plateModel';

const spec = SPECS.find((s) => s.slug === 'plate-tectonics')!;
const W = 640, H = 300;
const SEA = 110; // sea level y
const OCEAN = '#4a6f8a', CONT = '#b49a6c', MANTLE = '#6b3a2e', MAGMA = '#ff7043', WATER = 'rgba(90,160,220,0.25)';

function Arrow({ x, y, dir, label, show }: { x: number; y: number; dir: -1 | 1; label: string; show: boolean }) {
  return (
    <g>
      <line x1={x} x2={x + dir * 40} y1={y} y2={y} stroke="var(--text)" strokeWidth={2} />
      <polygon points={`${x + dir * 40},${y - 5} ${x + dir * 40},${y + 5} ${x + dir * 50},${y}`} fill="var(--text)" />
      {show && <text x={x + dir * 25} y={y - 8} fontSize={10} textAnchor="middle" fill="var(--text-dim)">{label}</text>}
    </g>
  );
}
const Label = ({ x, y, t, show }: { x: number; y: number; t: string; show: boolean }) => (show ? <text x={x} y={y} fontSize={11} textAnchor="middle" fill="var(--text)">{t}</text> : null);

function Section({ kind, stage, labels }: { kind: BoundaryKind; stage: number; labels: boolean }) {
  const base = <rect x={0} y={200} width={W} height={H - 200} fill={MANTLE} opacity={0.55} />;
  if (kind === 'divergent') {
    const gap = 10 + stage * 25;
    return (
      <g>
        <rect x={0} y={0} width={W} height={SEA} fill="none" />
        <rect x={0} y={SEA} width={W} height={60} fill={WATER} />
        {base}
        <rect x={0} y={170} width={W / 2 - gap} height={30 - stage * 4} fill={OCEAN} />
        <rect x={W / 2 + gap} y={170} width={W / 2 - gap} height={30 - stage * 4} fill={OCEAN} />
        {stage >= 1 && <path d={`M${W / 2 - 30},${H} Q${W / 2},230 ${W / 2},${175}`} stroke={MAGMA} strokeWidth={stage === 1 ? 6 : 10} fill="none" opacity={0.85} />}
        {stage >= 2 && <rect x={W / 2 - gap} y={168} width={2 * gap} height={14} fill={MAGMA} opacity={0.9} />}
        <Arrow x={W / 2 - 80} y={150} dir={-1} label="plate" show={labels} />
        <Arrow x={W / 2 + 80} y={150} dir={1} label="plate" show={labels} />
        <Label x={W / 2} y={100} t={stage >= 2 ? 'ridge: new oceanic crust' : stage === 1 ? 'mantle rises, partly melts' : 'plates pull apart'} show={labels} />
        <Label x={90} y={260} t="mantle" show={labels} />
      </g>
    );
  }
  if (kind === 'transform') {
    const off = stage * 25;
    return (
      <g>
        <text x={10} y={20} fontSize={11} fill="var(--text-dim)">map view (from above)</text>
        <rect x={40} y={40} width={W / 2 - 40} height={220} fill={OCEAN} opacity={0.6} />
        <rect x={W / 2} y={40} width={W / 2 - 40} height={220} fill={CONT} opacity={0.6} />
        <line x1={W / 2} x2={W / 2} y1={40} y2={260} stroke="var(--text)" strokeWidth={2} strokeDasharray={stage === 1 ? '4 3' : undefined} />
        {/* a road crossing the fault, bending elastically then offset */}
        <path d={stage === 0 ? `M60,150 L${W - 60},150` : stage === 1 ? `M60,${150 + off} Q${W / 2 - 40},${150 + off} ${W / 2},150 Q${W / 2 + 40},${150 - off} ${W - 60},${150 - off}` : `M60,${150 + off} L${W / 2},${150 + off} M${W / 2},${150 - off} L${W - 60},${150 - off}`}
          stroke="var(--text)" strokeWidth={3} fill="none" />
        {stage === 2 && <circle cx={W / 2} cy={150} r={14} fill="none" stroke={MAGMA} strokeWidth={2} />}
        <Arrow x={W / 4} y={70} dir={-1} label="" show={false} />
        <Arrow x={(3 * W) / 4} y={230} dir={1} label="" show={false} />
        <Label x={W / 2} y={34} t="fault" show={labels} />
        <Label x={W / 2} y={285} t={stage === 0 ? 'plates slide past each other' : stage === 1 ? 'locked fault: rocks bend' : 'slip releases energy: earthquake'} show={labels} />
      </g>
    );
  }
  // convergent variants
  const overriding = kind === 'convergent-oc' || kind === 'convergent-cc' ? CONT : OCEAN;
  const left = kind === 'convergent-cc' ? CONT : OCEAN;
  if (kind === 'convergent-cc') {
    const h = stage === 0 ? 0 : stage === 1 ? 30 : 70;
    return (
      <g>
        <rect x={0} y={SEA} width={W} height={50} fill={WATER} opacity={stage === 0 ? 1 : 0.3} />
        {base}
        <rect x={0} y={150} width={W / 2 - (stage === 0 ? 40 : 0)} height={50} fill={left} />
        <rect x={W / 2 + (stage === 0 ? 40 : 0)} y={150} width={W / 2} height={50} fill={overriding} />
        {stage === 0 && <path d={`M${W / 2 - 40},175 L${W / 2 + 40},190 L${W / 2 + 40},200 L${W / 2 - 40},200 Z`} fill={OCEAN} />}
        {stage >= 1 && <path d={`M${W / 2 - 120},150 Q${W / 2},${150 - h * 1.6} ${W / 2 + 120},150 Z`} fill={CONT} />}
        {stage >= 2 && <path d={`M${W / 2 - 80},200 Q${W / 2},${200 + h} ${W / 2 + 80},200 Z`} fill={CONT} />}
        <Arrow x={W / 2 - 150} y={130} dir={1} label="continent" show={labels} />
        <Arrow x={W / 2 + 150} y={130} dir={-1} label="continent" show={labels} />
        <Label x={W / 2} y={60} t={stage === 0 ? 'ocean basin closing' : stage === 1 ? 'collision: crust crumples' : 'thickened crust, mountain belt'} show={labels} />
      </g>
    );
  }
  const depth = 30 + stage * 45;
  const trenchX = W / 2;
  return (
    <g>
      <rect x={0} y={SEA} width={W} height={60} fill={WATER} />
      {base}
      {/* subducting oceanic plate */}
      <path d={`M0,170 L${trenchX},170 Q${trenchX + 40},175 ${trenchX + 40 + depth},${200 + depth} L${trenchX + 20 + depth},${210 + depth} Q${trenchX + 20},190 ${trenchX - 10},200 L0,200 Z`} fill={left} />
      {/* overriding plate */}
      <rect x={trenchX + 10} y={kind === 'convergent-oc' ? 130 : 165} width={W - trenchX - 10} height={kind === 'convergent-oc' ? 70 : 35} fill={overriding} />
      {stage >= 2 && <>
        <path d={`M${trenchX + 70 + depth / 2},${200 + depth / 2} L${trenchX + 110},${kind === 'convergent-oc' ? 120 : 155}`} stroke={MAGMA} strokeWidth={4} />
        <polygon points={`${trenchX + 90},${kind === 'convergent-oc' ? 130 : 165} ${trenchX + 110},${kind === 'convergent-oc' ? 95 : 125} ${trenchX + 130},${kind === 'convergent-oc' ? 130 : 165}`} fill={kind === 'convergent-oc' ? CONT : '#7d7d7d'} stroke={MAGMA} />
      </>}
      <Arrow x={trenchX - 160} y={150} dir={1} label="oceanic plate" show={labels} />
      <Arrow x={trenchX + 220} y={kind === 'convergent-oc' ? 115 : 150} dir={-1} label={kind === 'convergent-oc' ? 'continent' : 'oceanic plate'} show={labels} />
      <Label x={trenchX} y={stage >= 1 ? 185 : 100} t={stage >= 1 ? 'trench' : 'plates converge'} show={labels} />
      {stage >= 2 && <Label x={trenchX + 110} y={kind === 'convergent-oc' ? 88 : 118} t={kind === 'convergent-oc' ? 'volcanic arc' : 'island arc'} show={labels} />}
      <Label x={90} y={260} t="mantle" show={labels} />
    </g>
  );
}

export default function PlateView() {
  const [kind, setKind] = useState<BoundaryKind>('divergent');
  const [stage, setStage] = useState(0);
  const [labels, setLabels] = useState(true);
  const [v, setV] = useState(5); // cm/yr, user input
  const [t, setT] = useState(1); // Myr
  const b = boundary(kind);
  const st = b.stages[stage];

  const controls: ControlDef[] = [
    { kind: 'select', id: 'kind', label: 'Boundary type', value: kind, options: BOUNDARIES.map((x) => ({ value: x.kind, label: x.label })), onChange: (val) => { setKind(val as BoundaryKind); setStage(0); } },
    { kind: 'slider', id: 'v', label: 'Relative plate speed', min: 0.5, max: 15, step: 0.5, value: v, unit: 'cm/yr', hint: 'Your input, used only for the displacement readout.', onChange: setV },
    { kind: 'slider', id: 't', label: 'Elapsed time', min: 0.1, max: 100, step: 0.1, value: t, unit: 'Myr', onChange: setT },
  ];
  const readouts: Readout[] = [
    { label: 'Relative motion', value: b.motion },
    { label: 'Crust', value: b.crust },
    { label: 'Typical features', value: b.features.join('; ') },
    { label: `Displacement after ${t} Myr`, value: plateDisplacementKm(v, t).toFixed(0), unit: 'km', hint: 'd = v·t at constant speed' },
  ];
  const aria = `${b.label} boundary, stage ${stage + 1} of ${b.stages.length}: ${st.label}. ${st.description}`;

  return (
    <SimShell spec={spec} controls={controls} readouts={readouts} labels={{ value: labels, onChange: setLabels }}
      stages={{ list: b.stages, current: stage, onSelect: setStage }}
      annotations={['Cross-sections are cartoons: not to scale, vertical relief exaggerated.', 'Speeds of a few centimetres per year add up: the readout shows the displacement over millions of years at the speed you choose.']}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria}>
        <Section kind={kind} stage={stage} labels={labels} />
      </svg>
    </SimShell>
  );
}
