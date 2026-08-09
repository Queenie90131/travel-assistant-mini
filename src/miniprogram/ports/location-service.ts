import type { LocationRef } from '../domain/trip/types';

export type LocationResult =
  | { ok: true; location: LocationRef }
  | { ok: false; reason: 'denied' | 'unavailable' | 'timeout' };

export interface LocationService {
  requestApproximate(): Promise<LocationResult>;
}
