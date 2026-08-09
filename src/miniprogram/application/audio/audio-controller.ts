import type { AudioGuide } from '../../domain/trip/types';
import type { AudioGuideService } from '../../ports/audio-guide-service';

export interface AudioControllerState {
  status: 'closed' | 'loading' | 'playing' | 'paused' | 'error';
  currentGuideId?: string;
}

export class AudioController {
  private currentGuide: AudioGuide | undefined;
  public state: AudioControllerState = { status: 'closed' };

  public constructor(private readonly service: AudioGuideService) {}

  public async play(guide: AudioGuide): Promise<void> {
    this.state = { status: 'loading', currentGuideId: guide.id };
    try {
      if (this.currentGuide && this.currentGuide.id !== guide.id) {
        await this.service.stop(this.currentGuide);
      }
      await this.service.play(guide);
      this.currentGuide = guide;
      this.state = { status: 'playing', currentGuideId: guide.id };
    } catch {
      this.state = { status: 'error', currentGuideId: guide.id };
    }
  }

  public async pause(): Promise<void> {
    if (!this.currentGuide) return;
    await this.service.pause(this.currentGuide);
    this.state = { status: 'paused', currentGuideId: this.currentGuide.id };
  }

  public async close(): Promise<void> {
    if (this.currentGuide) await this.service.stop(this.currentGuide);
    this.currentGuide = undefined;
    this.state = { status: 'closed' };
  }
}
