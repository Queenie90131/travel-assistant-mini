import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { submitOnboarding } from '../../src/miniprogram/application/onboarding/submit-onboarding';
import { MemoryStorage } from '../../src/miniprogram/adapters/memory/memory-storage';
import { ProfileRepository } from '../../src/miniprogram/application/profile/profile-repository';

describe('onboarding flow', () => {
  it.each([['小鹿', '小鹿'], ['   ', '旅行者']])('accepts a name without authentication', (input, expected) => {
    const profile = new ProfileRepository(new MemoryStorage());
    let route = '';
    submitOnboarding(input, profile, { navigate: (nextRoute) => { route = nextRoute; } }, () => '2026-08-06T10:00:00Z');
    expect(profile.load()?.displayName).toBe(expected);
    expect(route).toBe('/pages/welcome/index');
  });

  it('uses a visible label, helper copy, and a single clear action', () => {
    const wxml = readFileSync(
      resolve(import.meta.dirname, '../../src/miniprogram/pages/onboarding/index.wxml'),
      'utf8',
    );
    expect(wxml).toContain('怎么称呼你');
    expect(wxml).toContain('请输入你的姓名，开启旅程');
    expect(wxml).toContain('开启我的旅程');
  });

  it('derives destination labels from the selected trip package', () => {
    const source = [
      '../../src/miniprogram/pages/onboarding/index.ts',
      '../../src/miniprogram/pages/onboarding/index.wxml',
      '../../src/miniprogram/pages/onboarding/index.wxss',
    ].map((path) => readFileSync(resolve(import.meta.dirname, path), 'utf8')).join('\n');
    expect(source).toContain('tripPackage');
    expect(source).toContain('{{mapPins}}');
    for (const literal of ['浅草', '镰仓', 'TOKYO · KAMAKURA']) {
      expect(source).not.toContain(literal);
    }
  });
});
