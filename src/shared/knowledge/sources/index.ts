/**
 * Knowledge-layer sources (manifest D3). Each discipline file lists sources whose URL was opened in the
 * session that added them (`verifiedOn`). This module only concatenates them; T-INT merges the result into
 * the Source index (src/shared/sources/sources.ts) with one hook line.
 */
import type { Source } from '@/shared/sources/sources';
import { SOURCES as physical } from './physical';
import { SOURCES as biology } from './biology';
import { SOURCES as earth } from './earth';
import { SOURCES as applied } from './applied';
import { SOURCES as w4BioCell } from './w4-bio-cell';
import { SOURCES as w4BioEvo } from './w4-bio-evo';
import { SOURCES as w4EarthChem } from './w4-earth-chem';
import { SOURCES as w4Math } from './w4-math';
import { SOURCES as w4Eng } from './w4-eng';
import { SOURCES as w4Orch, USED_FOR_EXTENSIONS } from './w4-orchestrator';
import { SOURCES as w5BioCell } from './w5-bio-cell';
import { SOURCES as w5BioGen } from './w5-bio-gen';
import { SOURCES as w5Earth } from './w5-earth';
import { SOURCES as w5Atmos } from './w5-atmos';
import { SOURCES as w5Physics } from './w5-physics';
import { SOURCES as w7Repair } from './w7-repair';
import { SOURCES as w8Repair } from './w8-repair';
import { SOURCES as w9Repair } from './w9-repair';
import { SOURCES as w10Repair } from './w10-repair';
import { SOURCES as p31 } from './p31';

export { USED_FOR_EXTENSIONS };

export type KnowledgeSource = Source & { verifiedOn: string };

export const KNOWLEDGE_SOURCES: KnowledgeSource[] = [
  ...physical, ...biology, ...earth, ...applied,
  ...w4Orch, ...w4BioCell, ...w4BioEvo, ...w4EarthChem, ...w4Math, ...w4Eng,
  ...w5BioCell, ...w5BioGen, ...w5Earth, ...w5Atmos, ...w5Physics,
  ...w7Repair, ...w8Repair, ...w9Repair, ...w10Repair, ...p31,
];
