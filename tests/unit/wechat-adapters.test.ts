import { describe, expect, it } from 'vitest';

import { WechatLocationService } from '../../src/miniprogram/adapters/wechat/wechat-location-service';
import { WechatMapService } from '../../src/miniprogram/adapters/wechat/wechat-map-service';
import { WechatDocumentService } from '../../src/miniprogram/adapters/wechat/wechat-document-service';
import { WechatAudioGuideService } from '../../src/miniprogram/adapters/wechat/wechat-audio-guide-service';
import { makeRuntimeConfig } from '../../src/miniprogram/config/runtime';
import type { AudioGuide } from '../../src/miniprogram/domain/trip/types';

describe('WeChat adapters', () => {
  it('maps permission rejection to a denied location result', async () => {
    const api = {
      getFuzzyLocation: (options: { fail: (error: { errMsg: string }) => void }) => options.fail({ errMsg: 'getFuzzyLocation:fail auth deny' }),
    };
    await expect(new WechatLocationService(api).requestApproximate()).resolves.toEqual({ ok: false, reason: 'denied' });
  });

  it('returns unsupported when fuzzy location capability is absent', async () => {
    await expect(new WechatLocationService({}).requestApproximate()).resolves.toEqual({ ok: false, reason: 'unavailable' });
  });

  it('normalizes map and document callbacks behind typed results', async () => {
    const mapCalls: string[] = [];
    const documentCalls: string[] = [];
    const map = new WechatMapService({ openLocation: (options) => { mapCalls.push(options.name); options.success?.({ errMsg: 'ok' }); } });
    const document = new WechatDocumentService({ openDocument: (options) => { documentCalls.push(options.filePath); options.success?.({ errMsg: 'ok' }); } });
    await expect(map.openLocation({ name: '东京塔', address: 'Tokyo', latitude: 35, longitude: 139 })).resolves.toEqual({ ok: true });
    await expect(document.open('/trip.pdf')).resolves.toEqual({ ok: true });
    expect(mapCalls).toEqual(['东京塔']);
    expect(documentCalls).toEqual(['/trip.pdf']);
  });

  it('reuses one inner audio context for all guides', async () => {
    const calls: string[] = [];
    const context = { src: '', play: () => calls.push('play'), pause: () => calls.push('pause'), stop: () => calls.push('stop'), destroy: () => calls.push('destroy') };
    const api = { createInnerAudioContext: () => context };
    const service = new WechatAudioGuideService(api);
    const guide: AudioGuide = { id: 'g1', remoteUrl: 'https://example.com/g1.mp3', transcript: [], durationSeconds: 60, voiceStyle: 'young-female-travel-buddy' };
    await service.play(guide);
    await service.pause(guide);
    await service.stop(guide);
    service.destroy();
    expect(calls).toEqual(['play', 'pause', 'stop', 'destroy']);
  });

  it('keeps the mock weather service active in v1', () => {
    const runtime = makeRuntimeConfig({ version: 'v1' });
    expect(runtime.weatherAdapter).toBe('mock');
    expect(runtime.backendBaseUrl).toBeUndefined();
  });
});
