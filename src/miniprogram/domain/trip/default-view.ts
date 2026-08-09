import type { TripPhase } from './phase';

export interface DefaultHomeView {
  mode: 'map';
  daySelection: 'all' | 'today';
}

export function getDefaultHomeView(phase: TripPhase): DefaultHomeView {
  return {
    mode: 'map',
    daySelection: phase === 'in-trip' ? 'today' : 'all',
  };
}
