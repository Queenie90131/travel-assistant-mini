import type { LocationResult, LocationService } from '../../ports/location-service';

export class MockLocationService implements LocationService {
  public constructor(private readonly result: LocationResult) {}

  public async requestApproximate(): Promise<LocationResult> {
    return this.result;
  }
}
