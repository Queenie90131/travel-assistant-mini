import { describe, expect, it } from 'vitest';

import { shouldCopyFrameworkAsset } from '../../tools/lib/framework-asset-selection.mjs';

describe('framework asset selection', () => {
  it('keeps fixture photos only in the mock trip build', () => {
    expect(shouldCopyFrameworkAsset('assets/mock/hotel.jpg', 'mock-trip')).toBe(true);
    expect(shouldCopyFrameworkAsset('assets/mock/hotel.jpg', 'tokyo-kamakura-2026')).toBe(false);
    expect(shouldCopyFrameworkAsset('pages/home/index.wxml', 'tokyo-kamakura-2026')).toBe(true);
  });
});
