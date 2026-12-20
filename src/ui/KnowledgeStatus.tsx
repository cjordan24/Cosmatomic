/**
 * Phase 31: knowledge-status badge and legend. Status describes how settled a statement is (schema.ts
 * `KnowledgeStatus`); it is shown next to, never instead of, data provenance and simulation fidelity.
 * Each status has its own colour AND its own text label, so the distinction survives without colour.
 */
import { KNOWLEDGE_STATUS_LABEL, type KnowledgeStatus } from '@/shared/knowledge/schema';

export const STATUS_HINT: Record<KnowledgeStatus, string> = {
  established: 'Repeatedly confirmed by observation or experiment.',
  'supported-unresolved': 'Backed by evidence, but its explanation or extent is still debated.',
  theoretical: 'A model or interpretation; consistent with evidence but not uniquely confirmed by it.',
  speculative: 'A proposal without direct supporting evidence so far.',
  philosophical: 'A position argued by reasoning; not decided by experiment.',
  'cultural-record': 'What a tradition, text or historical record says; not a claim that it is physically true.',
  'reported-experience': 'What people report experiencing; the report is real, its interpretation is a separate question.',
  unsupported: 'Tested and not supported, or withdrawn.',
};

export const STATUS_ORDER: KnowledgeStatus[] = ['established', 'supported-unresolved', 'theoretical', 'speculative', 'philosophical', 'cultural-record', 'reported-experience', 'unsupported'];

export function StatusBadge({ status }: { status: KnowledgeStatus }) {
  return <span className={`ks ks-${status}`} title={STATUS_HINT[status]}>{KNOWLEDGE_STATUS_LABEL[status]}</span>;
}

export function StatusLegend({ only }: { only?: KnowledgeStatus[] }) {
  return (
    <dl className="ks-legend">
      {(only ?? STATUS_ORDER).map((s) => <div key={s}><dt><StatusBadge status={s} /></dt><dd>{STATUS_HINT[s]}</dd></div>)}
    </dl>
  );
}
