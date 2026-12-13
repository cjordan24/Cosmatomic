import type { SimulationSpec } from '@/shared/knowledge/schema';
import { SPECS as EVOLUTION } from '../evolution/specs';
import { SPECS as PHYSICS } from '../physics/specs';
import { SPECS as CHEMISTRY } from '../chemistry/specs';
import { SPECS as EARTH } from '../earth/specs';

// T-C5 aggregator: population dynamics, selection, decay, ideal gas, kinetics, plate tectonics, Bernoulli.
export const SPECS: SimulationSpec[] = [...EVOLUTION, ...PHYSICS, ...CHEMISTRY, ...EARTH];
