import { describe, expect, it } from 'vitest';

import { resolveCapsuleRightInset } from '../../src/miniprogram/application/layout/resolve-capsule-right-inset';

describe('resolveCapsuleRightInset', () => {
  it('reserves the capsule area and an extra gap on the right', () => {
    expect(resolveCapsuleRightInset(375, 280)).toBe(103);
  });

  it('never returns a negative or non-finite inset', () => {
    expect(resolveCapsuleRightInset(375, 390)).toBe(0);
    expect(resolveCapsuleRightInset(0, 280)).toBe(0);
    expect(resolveCapsuleRightInset(Number.NaN, 280)).toBe(0);
  });
});
