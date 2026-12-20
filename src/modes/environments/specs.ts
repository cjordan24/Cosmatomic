/** Lazy loaders for the four environment specs (each pulls in only its own data). */
import type { EnvironmentId } from '@/shared/environments';
import type { EnvironmentSpec } from './types';

export const loadEnvironmentSpec: Record<EnvironmentId, () => Promise<EnvironmentSpec>> = {
  time: () => import('./time').then((m) => m.SPEC),
  dimensions: () => import('./dimensions').then((m) => m.SPEC),
  perception: () => import('./perception').then((m) => m.SPEC),
  traditions: () => import('./traditions').then((m) => m.SPEC),
};
