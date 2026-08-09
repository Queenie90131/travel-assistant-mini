import { describe, expect, it } from 'vitest';

import {
  initialLocationWeatherState,
  reduceLocationWeather,
} from '../../src/miniprogram/domain/location-weather/reducer';
import type { LocationRef } from '../../src/miniprogram/domain/trip/types';

const tokyo: LocationRef = {
  id: 'tokyo', name: '东京', city: 'Tokyo', address: 'Tokyo, Japan', latitude: 35.6762, longitude: 139.6503,
};
const kamakura: LocationRef = {
  id: 'kamakura', name: '镰仓', city: 'Kamakura', address: 'Kamakura, Japan', latitude: 35.3192, longitude: 139.5467,
};

describe('location and weather reducer', () => {
  it('falls back to Tokyo and hides weather when location fails', () => {
    const locating = reduceLocationWeather(initialLocationWeatherState(tokyo), { type: 'REQUEST_LOCATION', requestId: 1 });
    const state = reduceLocationWeather(locating, { type: 'LOCATION_FAILED', requestId: 1, reason: 'denied' });
    expect(state).toMatchObject({ status: 'fallback-tokyo', location: tokyo, weather: undefined, canRetry: true });
  });

  it('keeps a manual location until automatic mode is explicitly restored', () => {
    const manual = reduceLocationWeather(initialLocationWeatherState(tokyo), {
      type: 'MANUAL_LOCATION_SELECTED', location: kamakura,
    });
    const automaticResult = reduceLocationWeather(manual, {
      type: 'LOCATION_RESOLVED', requestId: 1, location: tokyo,
    });
    expect(automaticResult.location).toEqual(kamakura);
    expect(automaticResult.locationMode).toBe('manual');
  });

  it('ignores a stale location response from an older request', () => {
    const first = reduceLocationWeather(initialLocationWeatherState(tokyo), { type: 'REQUEST_LOCATION', requestId: 1 });
    const second = reduceLocationWeather(first, { type: 'REQUEST_LOCATION', requestId: 2 });
    expect(reduceLocationWeather(second, {
      type: 'LOCATION_RESOLVED', requestId: 1, location: kamakura,
    })).toEqual(second);
  });

  it('shows weather only after the current weather request succeeds', () => {
    const locating = reduceLocationWeather(initialLocationWeatherState(tokyo), { type: 'REQUEST_LOCATION', requestId: 3 });
    const loading = reduceLocationWeather(locating, {
      type: 'LOCATION_RESOLVED', requestId: 3, location: kamakura,
    });
    const ready = reduceLocationWeather(loading, {
      type: 'WEATHER_RESOLVED', requestId: 3,
      weather: { condition: 'clear', temperatureC: 31, locationId: 'kamakura', observedAt: '2026-08-06T12:00:00+09:00' },
    });
    expect(ready).toMatchObject({ status: 'ready', location: kamakura, weather: { condition: 'clear' }, canRetry: false });
  });
});
