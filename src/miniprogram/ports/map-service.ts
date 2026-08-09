export interface MapLocationInput {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface MapService {
  openLocation(location: MapLocationInput): Promise<{ ok: true } | { ok: false; reason: string }>;
}
