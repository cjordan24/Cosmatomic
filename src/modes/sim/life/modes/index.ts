/** Phase 32, Stage 9: every mode route's Life experiment, gathered (each mode owns its own file). */
import type { LifePreset } from '../presets';
import { PRESETS_ATOMIC } from './atomic';
import { PRESETS_BIOLOGIC } from './biologic';
import { PRESETS_ENGINEERING } from './engineering';
import { PRESETS_METEOROLOGY } from './meteorology';
import { PRESETS_COSMIC } from './cosmic';
import { PRESETS_SPECTRAL } from './spectral';

export const MODE_ROUTE_PRESETS: LifePreset[] = [...PRESETS_ATOMIC, ...PRESETS_BIOLOGIC, ...PRESETS_ENGINEERING, ...PRESETS_METEOROLOGY, ...PRESETS_COSMIC, ...PRESETS_SPECTRAL];
