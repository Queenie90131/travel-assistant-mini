import type { LocationRef } from '../trip/types';
import type { LocationWeatherEvent, LocationWeatherState } from './types';

export function initialLocationWeatherState(fallbackLocation: LocationRef): LocationWeatherState {
  return {
    status: 'idle',
    location: fallbackLocation,
    weather: undefined,
    canRetry: false,
    locationMode: 'automatic',
    activeRequestId: undefined,
    fallbackLocation,
  };
}

export function reduceLocationWeather(
  state: LocationWeatherState,
  event: LocationWeatherEvent,
): LocationWeatherState {
  switch (event.type) {
    case 'REQUEST_LOCATION':
      return {
        ...state,
        status: 'locating',
        weather: undefined,
        canRetry: false,
        locationMode: 'automatic',
        activeRequestId: event.requestId,
      };
    case 'LOCATION_RESOLVED':
      if (state.locationMode === 'manual' || state.activeRequestId !== event.requestId) return state;
      return {
        ...state,
        status: 'weather-loading',
        location: event.location,
        weather: undefined,
        canRetry: false,
      };
    case 'LOCATION_FAILED':
      if (state.activeRequestId !== event.requestId) return state;
      return {
        ...state,
        status: 'fallback-tokyo',
        location: state.fallbackLocation,
        weather: undefined,
        canRetry: true,
        activeRequestId: undefined,
      };
    case 'MANUAL_LOCATION_SELECTED':
      return {
        ...state,
        status: 'weather-loading',
        location: event.location,
        weather: undefined,
        canRetry: true,
        locationMode: 'manual',
        activeRequestId: undefined,
      };
    case 'WEATHER_RESOLVED':
      if (state.locationMode === 'automatic' && state.activeRequestId !== event.requestId) return state;
      return {
        ...state,
        status: 'ready',
        weather: event.weather,
        canRetry: false,
        activeRequestId: undefined,
      };
    case 'WEATHER_FAILED':
      if (state.locationMode === 'automatic' && state.activeRequestId !== event.requestId) return state;
      return {
        ...state,
        status: 'fallback-tokyo',
        weather: undefined,
        canRetry: true,
        activeRequestId: undefined,
      };
    case 'CLEAR_MANUAL_LOCATION':
      return {
        ...state,
        status: 'idle',
        location: state.fallbackLocation,
        weather: undefined,
        canRetry: false,
        locationMode: 'automatic',
        activeRequestId: undefined,
      };
  }
}
