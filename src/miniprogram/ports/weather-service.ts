import type { WeatherSnapshot } from '../domain/location-weather/types';
import type { LocationRef } from '../domain/trip/types';

export type WeatherResult =
  | { ok: true; weather: WeatherSnapshot }
  | { ok: false; reason: 'offline' | 'unavailable' | 'timeout' };

export interface WeatherService {
  load(location: LocationRef): Promise<WeatherResult>;
}
