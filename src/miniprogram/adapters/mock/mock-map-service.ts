import type { MapLocationInput, MapService } from '../../ports/map-service';

export class MockMapService implements MapService {
  public readonly calls: string[] = [];
  public async openLocation(location: MapLocationInput): Promise<{ ok: true }> {
    this.calls.push(`open:${location.name}`);
    return { ok: true };
  }
}
