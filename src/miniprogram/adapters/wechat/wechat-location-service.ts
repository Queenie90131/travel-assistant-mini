import type { LocationService, LocationResult } from '../../ports/location-service';

interface FuzzyLocationOptions {
  type: 'gcj02';
  success(result: { latitude: number; longitude: number }): void;
  fail(error: { errMsg: string }): void;
}

interface FuzzyLocationApi {
  getFuzzyLocation?: (options: FuzzyLocationOptions) => void;
}

function failureReason(message: string): 'denied' | 'unavailable' | 'timeout' {
  const normalized = message.toLowerCase();
  if (normalized.includes('deny') || normalized.includes('auth')) return 'denied';
  if (normalized.includes('timeout')) return 'timeout';
  return 'unavailable';
}

export class WechatLocationService implements LocationService {
  public constructor(private readonly api: FuzzyLocationApi) {}

  public async requestApproximate(): Promise<LocationResult> {
    if (!this.api.getFuzzyLocation) return { ok: false, reason: 'unavailable' };
    return new Promise((resolve) => {
      this.api.getFuzzyLocation?.({
        type: 'gcj02',
        success: (result) => resolve({
          ok: true,
          location: {
            id: 'current-location',
            name: '当前位置',
            city: '当前位置',
            address: '当前位置',
            latitude: result.latitude,
            longitude: result.longitude,
          },
        }),
        fail: (error) => resolve({ ok: false, reason: failureReason(error.errMsg) }),
      });
    });
  }
}
