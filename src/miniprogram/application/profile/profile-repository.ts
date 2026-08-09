import type { LocalProfile } from '../../domain/profile/types';
import type { KeyValueStorage } from '../../ports/key-value-storage';

const PROFILE_KEY = 'travel-assistant/profile/v1';

export class ProfileRepository {
  public constructor(private readonly storage: KeyValueStorage) {}

  public load(): LocalProfile | undefined {
    const stored = this.storage.get(PROFILE_KEY);
    if (!stored) return undefined;
    return JSON.parse(stored) as LocalProfile;
  }

  public save(profile: LocalProfile): void {
    this.storage.set(PROFILE_KEY, JSON.stringify(profile));
  }
}
