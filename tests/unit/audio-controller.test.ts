import { describe, expect, it } from 'vitest';

import { AudioController } from '../../src/miniprogram/application/audio/audio-controller';
import type { AudioGuide } from '../../src/miniprogram/domain/trip/types';
import { MockAudioGuideService } from '../../src/miniprogram/adapters/mock/mock-audio-guide-service';

const guide = (id: string): AudioGuide => ({
  id,
  remoteUrl: `https://example.com/${id}.mp3`,
  transcript: [],
  durationSeconds: 60,
  voiceStyle: 'young-female-travel-buddy',
});

describe('audio guide controller', () => {
  it('stops the previous guide before playing a new one', async () => {
    const audio = new MockAudioGuideService();
    const controller = new AudioController(audio);
    await controller.play(guide('a'));
    await controller.play(guide('b'));
    expect(audio.calls).toEqual(['play:a', 'stop:a', 'play:b']);
  });

  it('can pause and close the current guide', async () => {
    const audio = new MockAudioGuideService();
    const controller = new AudioController(audio);
    await controller.play(guide('a'));
    await controller.pause();
    await controller.close();
    expect(audio.calls).toEqual(['play:a', 'pause:a', 'stop:a']);
    expect(controller.state.status).toBe('closed');
  });
});
