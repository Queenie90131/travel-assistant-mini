import type { MapLocationInput, MapService } from '../../ports/map-service';

interface WechatMapApi {
  openLocation?: (options: MapLocationInput & {
    scale?: number;
    success?: (result: { errMsg: string }) => void;
    fail?: (error: { errMsg: string }) => void;
  }) => void;
}

export class WechatMapService implements MapService {
  public constructor(private readonly api: WechatMapApi) {}

  public async openLocation(location: MapLocationInput): Promise<{ ok: true } | { ok: false; reason: string }> {
    if (!this.api.openLocation) return { ok: false, reason: 'unsupported' };
    return new Promise((resolve) => {
      this.api.openLocation?.({
        ...location,
        scale: 16,
        success: () => resolve({ ok: true }),
        fail: (error) => resolve({ ok: false, reason: error.errMsg || 'unavailable' }),
      });
    });
  }
}
