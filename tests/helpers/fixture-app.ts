import { MemoryStorage } from '../../src/miniprogram/adapters/memory/memory-storage';
import { NoteRepository } from '../../src/miniprogram/application/notes/note-repository';
import { submitOnboarding } from '../../src/miniprogram/application/onboarding/submit-onboarding';
import { ProfileRepository } from '../../src/miniprogram/application/profile/profile-repository';
import { initialLocationWeatherState, reduceLocationWeather } from '../../src/miniprogram/domain/location-weather/reducer';
import { recommendVariant, type DayVariantId } from '../../src/miniprogram/domain/trip/recommend-variant';
import type { LocationRef, TripDay, TripPackageManifest } from '../../src/miniprogram/domain/trip/types';

const fixtureRoot = resolve(import.meta.dirname, '../../content/trips/mock-trip');
const tripPackage = {
  manifest: JSON.parse(readFileSync(resolve(fixtureRoot, 'manifest.json'), 'utf8')),
  days: JSON.parse(readFileSync(resolve(fixtureRoot, 'days.json'), 'utf8')),
};

export async function launchFixtureApp() {
  const storage = new MemoryStorage();
  const profile = new ProfileRepository(storage);
  let sequence = 0;
  const notes = new NoteRepository(storage, () => '2026-08-06T10:00:00Z', () => `note-${++sequence}`);
  const manifest = tripPackage.manifest as unknown as TripPackageManifest;
  const currentDay = tripPackage.days[0] as unknown as TripDay;
  let locationState = initialLocationWeatherState(manifest.defaultCity as LocationRef);
  let recommendedVariant: DayVariantId = 'main';
  let selectedView: 'map' | 'timeline' = 'map';
  let currentNodeId = '';
  let offline = false;

  return {
    onboarding: {
      async enterName(name: string) {
        submitOnboarding(name, profile, { navigate: () => undefined }, () => '2026-08-06T10:00:00Z');
      },
    },
    location: {
      async fail() {
        locationState = reduceLocationWeather(locationState, { type: 'REQUEST_LOCATION', requestId: 1 });
        locationState = reduceLocationWeather(locationState, { type: 'LOCATION_FAILED', requestId: 1, reason: 'denied' });
      },
    },
    home: {
      locationLabel: () => locationState.location.name,
      weatherVisible: () => Boolean(locationState.weather),
      async retryWeatherWith(condition: 'clear' | 'rain' | 'heavy-rain') {
        recommendedVariant = recommendVariant(
          { condition, locationId: locationState.location.id, observedAt: '2026-08-06T12:00:00+09:00' },
          manifest.weatherPolicy,
        );
      },
      recommendedVariant: () => recommendedVariant,
      async openTimeline() { selectedView = 'timeline'; },
      async openNode(nodeId: string) { currentNodeId = nodeId; },
      userNotes: () => notes.list(manifest.tripId).map((note) => note.content),
      currentDayText: () => offline ? `${currentDay.title}（离线）` : currentDay.title,
      selectedView: () => selectedView,
    },
    detail: {
      async saveNote(content: string) {
        notes.create({ tripId: manifest.tripId, dayId: currentDay.id, nodeId: currentNodeId, content });
      },
      async back() { currentNodeId = ''; },
    },
    async goOffline() { offline = true; },
  };
}
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
