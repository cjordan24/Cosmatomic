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

export type KnowledgeSource = Source & { verifiedOn: string };

export const KNOWLEDGE_SOURCES: KnowledgeSource[] = [...physical, ...biology, ...earth, ...applied];
