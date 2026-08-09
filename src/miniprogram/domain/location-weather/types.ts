import type { LocationRef } from '../trip/types';

export interface WeatherSnapshot {
  condition: 'clear' | 'cloudy' | 'rain' | 'heavy-rain' | 'unknown';
  temperatureC?: number;
  locationId: string;
  observedAt: string;
}

export type LocationWeatherStatus = 'idle' | 'locating' | 'weather-loading' | 'ready' | 'fallback-tokyo';

export interface LocationWeatherState {
  status: LocationWeatherStatus;
  location: LocationRef;
  weather: WeatherSnapshot | undefined;
  canRetry: boolean;
  locationMode: 'automatic' | 'manual';
  activeRequestId: number | undefined;
  fallbackLocation: LocationRef;
}

export type LocationWeatherEvent =
  | { type: 'REQUEST_LOCATION'; requestId: number }
  | { type: 'LOCATION_RESOLVED'; requestId: number; location: LocationRef }
  | { type: 'LOCATION_FAILED'; requestId: number; reason: 'denied' | 'unavailable' | 'timeout' }
  | { type: 'MANUAL_LOCATION_SELECTED'; location: LocationRef }
  | { type: 'WEATHER_RESOLVED'; requestId: number; weather: WeatherSnapshot }
  | { type: 'WEATHER_FAILED'; requestId: number; reason: 'offline' | 'unavailable' | 'timeout' }
  | { type: 'CLEAR_MANUAL_LOCATION' };
