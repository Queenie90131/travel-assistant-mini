import type { AudioGuide } from '../domain/trip/types';

export interface AudioGuideService {
  play(guide: AudioGuide): Promise<void>;
  pause(guide: AudioGuide): Promise<void>;
  stop(guide: AudioGuide): Promise<void>;
}
