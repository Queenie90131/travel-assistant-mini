import type { LocationRef } from '../../domain/trip/types';
import type { WeatherResult, WeatherService } from '../../ports/weather-service';

export class MockWeatherService implements WeatherService {
  public constructor(private readonly result: WeatherResult) {}

  public async load(_location: LocationRef): Promise<WeatherResult> {
    return this.result;
  }
}
