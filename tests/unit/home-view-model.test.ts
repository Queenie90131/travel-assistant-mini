import { describe, expect, it } from 'vitest';

import { buildHomeViewModel } from '../../src/miniprogram/application/home/build-home-view-model';
import { buildTripOverview } from '../../src/miniprogram/application/trip/build-trip-overview';
import { createAppServices } from '../../src/miniprogram/application/bootstrap/create-app-services';
import { initialLocationWeatherState, reduceLocationWeather } from '../../src/miniprogram/domain/location-weather/reducer';
import type { LocationRef, TripDay } from '../../src/miniprogram/domain/trip/types';
import { MemoryStorage } from '../../src/miniprogram/adapters/memory/memory-storage';
import { MockLocationService } from '../../src/miniprogram/adapters/mock/mock-location-service';
import { MockWeatherService } from '../../src/miniprogram/adapters/mock/mock-weather-service';

const tokyo: LocationRef = {
  id: 'tokyo', name: '东京', city: 'Tokyo', address: 'Tokyo, Japan', latitude: 35.6762, longitude: 139.6503,
};
const day: TripDay = {
  id: 'd1', date: '2026-08-18', title: '海风下午', highlights: ['水上巴士'], reminders: ['带水'],
  walking: { distanceKm: 5.8, estimatedSteps: 8200, longestOutdoorSegmentMinutes: 25 },
  variants: { main: { id: 'main', timeline: [], route: { stops: [], segments: [] } } },
};

describe('home view model', () => {
  it('shows Tokyo retry state and no weather module after failure', () => {
    const locating = reduceLocationWeather(initialLocationWeatherState(tokyo), { type: 'REQUEST_LOCATION', requestId: 1 });
    const fallbackTokyo = reduceLocationWeather(locating, { type: 'LOCATION_FAILED', requestId: 1, reason: 'denied' });
    const vm = buildHomeViewModel({
      tripTitle: '东京三日', day, selectedView: 'map', selectedDay: 'd1',
      locationWeather: fallbackTokyo, recommendedVariant: 'main', selectedVariant: 'main', reminders: [],
    });
    expect(vm.titleBar.locationLabel).toBe('东京');
    expect(vm.weather).toBeUndefined();
    expect(vm.retryLocationWeather).toBe(true);
  });

  it('keeps walking metrics and the selected map/timeline state serializable', () => {
    const vm = buildHomeViewModel({
      tripTitle: '东京三日', day, selectedView: 'timeline', selectedDay: 'd1',
      locationWeather: initialLocationWeatherState(tokyo), recommendedVariant: 'heat', selectedVariant: 'main', reminders: [],
    });
    expect(vm.walking).toEqual(day.walking);
    expect(vm.selectedView).toBe('timeline');
    expect(JSON.parse(JSON.stringify(vm))).toEqual(vm);
  });

  it('builds a trip overview without losing each day walking distance', () => {
    expect(buildTripOverview([day, { ...day, id: 'd2', walking: { ...day.walking, distanceKm: 7.4 } }]))
      .toEqual([
        expect.objectContaining({ id: 'd1', distanceKm: 5.8 }),
        expect.objectContaining({ id: 'd2', distanceKm: 7.4 }),
      ]);
  });

  it('creates application services from injected device ports', () => {
    const storage = new MemoryStorage();
    const location = new MockLocationService({ ok: true, location: tokyo });
    const weather = new MockWeatherService({ ok: false, reason: 'offline' });
    const services = createAppServices({ storage, location, weather, now: () => 'now', createId: () => 'id' });
    expect(services.location).toBe(location);
    expect(services.weather).toBe(weather);
    expect(services.notes.list('mock-trip')).toEqual([]);
  });
});
