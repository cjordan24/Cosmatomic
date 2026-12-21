/**
 * Cell division in 3D — #/biologic/cells?do=division   (Phase 32, Stage 8, biologic)
 *
 * A stage scrubber over the seven mitosis stages of the existing model (`mitosisStages` in
 * src/modes/sim/biology/divisionModel.ts, imported unchanged); each stage changes the chromosome geometry
 * (./divisionGeometry.ts) and the counts. Pick a chromosome to follow its two sister chromatids.
 *
 * Healthy vs affected (non-clinical illustration): follows the app's sourced concept text `cell-cycle-control`
 * (Kimball): with DNA damage a healthy cell stops at a checkpoint (repair, or apoptosis); when the brake genes are
 * damaged it can keep dividing despite the damage. No rates, risks, diagnoses or predictions.
 *
 * Address (shareable): do=division, stage, pairs, chr, human, tissue (healthy | affected), dmg, labels.
 */
import { lazy, Suspense, useMemo } from 'react';
import { setQuery, useRoute } from '@/shared/router';
import { use3DAvailable } from '@/rendering/Scene3D';
import { ProvenanceBadge } from '@/ui/components';
import { SourceLinks } from '@/ui/SourcesView';
import { CONCEPTS } from '@/shared/knowledge/concepts/biology';
import { ORIGIN_COLOR, ORIGIN_LABEL } from '@/modes/sim/biology/glyphs';
import { STAGE_IDS, cellGeometry, checkpointOutcome, drawnChromosomeCount, maxStageIndex, stagesFor, tissueStrip, type CellGeom, type MitosisStageId, type Tissue } from './divisionGeometry';
import './p32bio.css';

const Division3D = lazy(() => import('./Division3D'));
const CONTROL = CONCEPTS.find((c) => c.slug === 'cell-cycle-control');
const QUOTE_FAIL = CONTROL?.levels.foundational?.body[1] ?? '';
const QUOTE_CHECK = CONTROL?.levels.intermediate?.body[0] ?? '';
const CONTROL_SOURCES = CONTROL?.sources ?? [];
const MITOSIS_SOURCES = ['nigms-inside-the-cell', 'nickle-barrette-ng-dna-content', 'nhgri-glossary-cell-division'];

function DivisionFlat({ geom, selected, damagedChrom, label, onPick }: { geom: CellGeom; selected: number | null; damagedChrom: number | null; label: string; onPick: (i: number) => void }) {
  const S = 70, X = (x: number) => 300 + x * S, Y = (y: number) => 200 - y * S;
  return (
    <svg className="bio32-flat" viewBox="0 0 600 400" role="img" aria-label={label} data-testid="biologic-p32-division-flat">
      {geom.cells.map((c, i) => <ellipse key={i} cx={X(c.x)} cy={Y(0)} rx={c.rx * S} ry={c.ry * S} fill="rgba(125,249,255,0.06)" stroke="var(--line-strong, #556)" strokeWidth={2} />)}
      {geom.nuclei.map((n, i) => <circle key={i} cx={X(n.x)} cy={Y(0)} r={n.r * S} fill="none" stroke="#c9b4ff" strokeDasharray="5 4" />)}
      {geom.plate && <line x1={X(0)} x2={X(0)} y1={Y(1.6)} y2={Y(-1.6)} stroke="#5cf2a6" strokeDasharray="3 5" />}
      {geom.poles.map((p) => <circle key={p} cx={X(p)} cy={Y(0)} r={5} fill="#f5c76b" />)}
      {geom.chromatids.map((c) => (
        <g key={`${c.chrom}-${c.sister}`} onClick={() => onPick(c.chrom)} data-chrom={c.chrom}>
          <line x1={X(c.x)} x2={X(c.x)} y1={Y(c.y + c.length / 2)} y2={Y(c.y - c.length / 2)} stroke={ORIGIN_COLOR[c.origin]} strokeWidth={Math.max(2, c.radius * S * 2)} strokeLinecap="round" />
          {selected === c.chrom && <line x1={X(c.x)} x2={X(c.x)} y1={Y(c.y + c.length / 2)} y2={Y(c.y - c.length / 2)} stroke="#5cf2a6" strokeWidth={1.5} />}
          {damagedChrom === c.chrom && <rect x={X(c.x) - 6} y={Y(c.y + c.length * 0.25)} width={12} height={5} fill="#ff3344" />}
        </g>
      ))}
    </svg>
  );
}

export default function DivisionView() {
  const { query } = useRoute();
  const has3D = use3DAvailable();
  const pairs = Math.min(4, Math.max(1, Math.round(Number(query.get('pairs')) || 2)));
  const human = query.get('human') === '1';
  const tissue: Tissue = query.get('tissue') === 'affected' ? 'affected' : 'healthy';
  const dmg = query.get('dmg') === '1';
  const labels = query.get('labels') !== '0';
  const limit = maxStageIndex(tissue, dmg);
  const wanted = STAGE_IDS.indexOf((query.get('stage') ?? 'interphase') as MitosisStageId);
  const index = Math.min(limit, Math.max(0, wanted));
  const stageId = STAGE_IDS[index];
  const chrN = Number(query.get('chr'));
  const selected = query.get('chr') !== null && Number.isInteger(chrN) && chrN >= 0 && chrN < 2 * pairs ? chrN : null;
  const damagedChrom = dmg ? 0 : null;

  const stage = stagesFor(pairs)[index];
  const counts = stagesFor(human ? 23 : pairs)[index].counts;
  const geom = useMemo(() => cellGeometry(stageId, pairs), [stageId, pairs]);
  const outcome = checkpointOutcome(tissue, dmg);
  const strip = tissueStrip(tissue, dmg);
  const atLimit = index === limit && limit < STAGE_IDS.length - 1;

  const set = (patch: Record<string, string | number | null>) => setQuery(patch);
  const setStage = (i: number) => set({ stage: i === 0 ? null : STAGE_IDS[Math.min(limit, i)] });
  const reset = () => set({ stage: null, pairs: null, chr: null, human: null, tissue: null, dmg: null, labels: null });

  const selText = selected === null ? null : (() => {
    const mine = geom.chromatids.filter((c) => c.chrom === selected);
    const joined = mine[0].joined;
    return `Chromosome ${selected + 1} (pair ${(selected >> 1) + 1}, ${ORIGIN_LABEL[mine[0].origin]}): ${joined ? 'two sister chromatids joined at one centromere — one chromosome' : stageId === 'cytokinesis' ? 'one chromatid in each daughter cell — now two chromosomes' : 'the sisters have separated and move to opposite poles — now two chromosomes'}.`;
  })();
  const description = `Mitosis, ${stage.label} (stage ${index + 1} of ${STAGE_IDS.length}). Drawn: ${2 * pairs} chromosomes as ${geom.chromatids.length} chromatids, counted as ${drawnChromosomeCount(geom)} chromosomes; ${geom.cells.length} cell outline${geom.cells.length > 1 ? 's' : ''}, ${geom.nuclei.length} nucle${geom.nuclei.length === 1 ? 'us' : 'i'}. ${selText ?? ''} ${dmg ? `DNA damage marked on chromosome 1; ${tissue} tissue: ${outcome.outcome}` : ''}`;
  const announce = `${stage.label}. ${counts.chromosomesPerCell} chromosomes per cell.${atLimit ? ' Held at the checkpoint.' : ''}`;
  const flat = <DivisionFlat geom={geom} selected={selected} damagedChrom={damagedChrom} label={description} onPick={(i) => set({ chr: i })} />;

  return (
    <div className="center-stage bio32-stage">
      <h1 id="bio32-division-h">Cell division in 3D: mitosis stage by stage <ProvenanceBadge cls="illustrative" title="Stage sequence and counts sourced; geometry schematic" /></h1>
      <p className="note" style={{ maxWidth: 900 }}>The stages and counts come from the app’s mitosis model; the 3D chromosome shapes, sizes and positions are schematic, not to scale. <SourceLinks ids={MITOSIS_SOURCES} /> Full stage-by-stage illustration: <a href="#/sim/mitosis">the mitosis simulation</a>.</p>
      <div className="bio32-grid">
        <div>
          <div className="bio32-card" style={{ padding: 0 }} data-testid="biologic-p32-division-scene" data-renderer={has3D ? '3d' : '2d'} data-stage={stageId}>
            {has3D ? (
              <Suspense fallback={flat}>
                <Division3D description={description} announce={announce} fallback={flat} geom={geom} selected={selected} damagedChrom={damagedChrom} labels={labels} onPick={(i) => set({ chr: i })} />
              </Suspense>
            ) : flat}
          </div>
          <div className="bio32-row">
            <label style={{ flex: 1 }}>Stage
              <input type="range" min={0} max={STAGE_IDS.length - 1} step={1} value={index} style={{ flex: 1 }} onChange={(e) => setStage(Number(e.target.value))}
                aria-valuetext={stage.label} data-testid="biologic-p32-stage" />
            </label>
            <strong data-testid="biologic-p32-stage-label">{stage.label}</strong>
          </div>
          <div className="bio32-row">
            <button className="chip" disabled={index === 0} onClick={() => setStage(index - 1)}>← Previous stage</button>
            <button className="chip primary" disabled={index >= limit} onClick={() => setStage(index + 1)} data-testid="biologic-p32-stage-next">Next stage →</button>
            <button className="chip" onClick={reset} data-testid="biologic-p32-division-reset">Reset</button>
            <label><input type="checkbox" checked={labels} onChange={() => set({ labels: labels ? '0' : null })} /> Labels</label>
          </div>
          {atLimit && <p className="note warn-note" role="status" data-testid="biologic-p32-held">Held at the G2 checkpoint: this cell does not go on to mitosis (illustration).</p>}
          <p className="note">{stage.description}</p>
        </div>

        <div>
          <section className="bio32-card" aria-labelledby="d-sel-h">
            <h2 id="d-sel-h">Chromosomes</h2>
            <div className="bio32-row">
              <label>Follow <select value={selected ?? ''} onChange={(e) => set({ chr: e.target.value === '' ? null : Number(e.target.value) })} data-testid="biologic-p32-chrom">
                <option value="">— none —</option>
                {Array.from({ length: 2 * pairs }, (_, i) => <option key={i} value={i}>Chromosome {i + 1} (pair {(i >> 1) + 1}, {ORIGIN_LABEL[i % 2 === 0 ? 'M' : 'P']})</option>)}
              </select></label>
              <label>Pairs drawn <select value={pairs} onChange={(e) => set({ pairs: Number(e.target.value) === 2 ? null : Number(e.target.value), chr: null })} data-testid="biologic-p32-pairs">
                {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} (2n = {2 * n})</option>)}
              </select></label>
              <label><input type="checkbox" checked={human} onChange={() => set({ human: human ? null : '1' })} data-testid="biologic-p32-human" /> Readouts in human numbers (2n = 46)</label>
            </div>
            {selText && <p data-testid="biologic-p32-chrom-readout">{selText}</p>}
            <dl className="kv" aria-label="Division values" data-testid="biologic-p32-division-readout">
              <dt>Cells</dt><dd>{counts.cells}</dd>
              <dt>Nuclei per cell</dt><dd>{counts.nucleiPerCell}</dd>
              <dt>Chromosomes per cell</dt><dd data-testid="biologic-p32-chromosomes">{counts.chromosomesPerCell}</dd>
              <dt>Chromatids per cell</dt><dd>{counts.chromatidsPerCell}</dd>
              <dt>DNA per cell</dt><dd>{counts.dnaC}C</dd>
              <dt>Ploidy</dt><dd>{counts.ploidyNote}</dd>
            </dl>
            <p className="note">Counted by centromeres: until anaphase two sister chromatids count as one chromosome. {human ? 'Readouts use human numbers; the drawing keeps the smaller number of pairs.' : ''}</p>
          </section>

          <section className="bio32-card" aria-labelledby="d-ill-h" data-testid="biologic-p32-illness">
            <h2 id="d-ill-h">Healthy vs affected tissue <span className="note">(illustration, not clinical)</span></h2>
            <div className="bio32-row" role="radiogroup" aria-label="Tissue">
              {(['healthy', 'affected'] as Tissue[]).map((t) => <label key={t}><input type="radio" name="bio32-tissue" checked={tissue === t} onChange={() => set({ tissue: t === 'healthy' ? null : t })} data-testid={`biologic-p32-tissue-${t}`} />{t === 'healthy' ? 'Healthy (checkpoints work)' : 'Affected (brake genes damaged)'}</label>)}
              <label><input type="checkbox" checked={dmg} onChange={() => set({ dmg: dmg ? null : '1' })} data-testid="biologic-p32-damage" /> DNA damage in this cell</label>
            </div>
            <p role="status" data-testid="biologic-p32-outcome">{outcome.outcome}</p>
            <div className="bio32-strip" role="img" aria-label={`Tissue strip: ${strip.join(', ')}`} data-testid="biologic-p32-strip">
              {strip.map((s, i) => <span key={i} className={s} title={s === 'removed' ? 'held, or removed by apoptosis if not repaired' : s} />)}
            </div>
            <p className="note">Six neighbouring cells, one with damage, after that cell’s turn: healthy — it is held (dashed: removed if the damage cannot be repaired); affected — it divides and both daughters carry the damage. Neighbours are drawn unchanged. Nothing here estimates a rate, a risk or an outcome for anyone.</p>
            <blockquote className="quote">“{QUOTE_FAIL}” <SourceLinks ids={CONTROL_SOURCES} /></blockquote>
            <blockquote className="quote">“{QUOTE_CHECK}”</blockquote>
          </section>

          <section className="bio32-card" aria-labelledby="d-guide-h">
            <h2 id="d-guide-h">Guided path</h2>
            <ol className="bio32-guide">
              <li>Follow chromosome 1 and step to metaphase: its two sisters sit on the plate.</li>
              <li>Step to anaphase: the sisters part, and the chromosome count per cell doubles.</li>
              <li>Tick “DNA damage” in healthy tissue: the cell is held before mitosis. Switch to affected: it divides and both daughters carry the mark.</li>
            </ol>
            <p className="note">Related: <a href="#/biologic/zoom?do=journey">heart → vessel → blood cell</a> · <a href="#/biologic/body?do=coverage">anatomy coverage</a> · <a href="#/sim/game-of-life?p=biologic" data-testid="biologic-p32-life">Game of Life experiment</a> · <a href="#/sim/game-of-life?p=biologic-division" data-testid="biologic-s9-division-life">Game of Life experiment (this page)</a></p>
          </section>
        </div>
      </div>
    </div>
  );
}
