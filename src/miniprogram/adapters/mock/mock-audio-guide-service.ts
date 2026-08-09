import type { AudioGuide } from '../../domain/trip/types';
import type { AudioGuideService } from '../../ports/audio-guide-service';

export class MockAudioGuideService implements AudioGuideService {
  public readonly calls: string[] = [];

  public async play(guide: AudioGuide): Promise<void> { this.calls.push(`play:${guide.id}`); }
  public async pause(guide: AudioGuide): Promise<void> { this.calls.push(`pause:${guide.id}`); }
  public async stop(guide: AudioGuide): Promise<void> { this.calls.push(`stop:${guide.id}`); }
}
