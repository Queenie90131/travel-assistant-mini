import { NoteRepository } from '../notes/note-repository';
import { ProfileRepository } from '../profile/profile-repository';
import type { KeyValueStorage } from '../../ports/key-value-storage';
import type { LocationService } from '../../ports/location-service';
import type { WeatherService } from '../../ports/weather-service';

export interface AppServiceDependencies {
  storage: KeyValueStorage;
  location: LocationService;
  weather: WeatherService;
  now: () => string;
  createId: () => string;
}

export function createAppServices(dependencies: AppServiceDependencies) {
  return {
    profile: new ProfileRepository(dependencies.storage),
    notes: new NoteRepository(dependencies.storage, dependencies.now, dependencies.createId),
    location: dependencies.location,
    weather: dependencies.weather,
  };
}
