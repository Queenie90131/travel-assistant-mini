import type { AudioGuide } from '../../domain/trip/types';
import type { AudioGuideService } from '../../ports/audio-guide-service';

interface InnerAudioContextLike {
  src: string;
  play(): void;
  pause(): void;
  stop(): void;
  destroy(): void;
}

interface WechatAudioApi {
  createInnerAudioContext?: () => InnerAudioContextLike;
}

export class WechatAudioGuideService implements AudioGuideService {
  private readonly context: InnerAudioContextLike | undefined;

  public constructor(api: WechatAudioApi) {
    this.context = api.createInnerAudioContext?.();
  }

  public async play(guide: AudioGuide): Promise<void> {
    if (!this.context) throw new Error('AUDIO_UNSUPPORTED');
    this.context.src = guide.remoteUrl;
    this.context.play();
  }

  public async pause(_guide: AudioGuide): Promise<void> {
    if (!this.context) throw new Error('AUDIO_UNSUPPORTED');
    this.context.pause();
  }

  public async stop(_guide: AudioGuide): Promise<void> {
    if (!this.context) throw new Error('AUDIO_UNSUPPORTED');
    this.context.stop();
  }

  public destroy(): void {
    this.context?.destroy();
  }
}
