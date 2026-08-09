import { describe, expect, it } from 'vitest';

import { mergeDayVariant } from '../../src/miniprogram/domain/trip/merge-variant';
import type { TripDay } from '../../src/miniprogram/domain/trip/types';

const day = {
  id: 'd1',
  date: '2026-08-18',
  title: '测试日',
  highlights: [],
  reminders: [],
  walking: { distanceKm: 3, estimatedSteps: 4000, longestOutdoorSegmentMinutes: 20 },
  variants: {
    main: {
      id: 'main',
      timeline: [
        { id: 'reserved-dinner', nodeId: 'dinner', startsAt: '18:00' },
        { id: 'outdoor-walk', nodeId: 'park', startsAt: '15:00' },
      ],
      route: { stops: ['park', 'dinner'], segments: [] },
    },
    rain: {
      id: 'rain',
      extends: 'main',
      replacedEntryIds: ['outdoor-walk'],
      timeline: [{ id: 'indoor-stop', nodeId: 'museum', startsAt: '15:00' }],
      route: { stops: ['museum', 'dinner'], segments: [] },
    },
  },
} satisfies TripDay;

describe('day variant merge', () => {
  it('preserves a reservation anchor omitted by the rain diff', () => {
    expect(mergeDayVariant(day, 'rain').timeline.map((entry) => entry.id)).toEqual([
      'reserved-dinner',
      'indoor-stop',
    ]);
  });

  it('returns the main plan unchanged for the main variant', () => {
    expect(mergeDayVariant(day, 'main')).toEqual(day.variants.main);
  });

  it('throws when a diff tries to replace an unknown timeline entry', () => {
    const invalid = structuredClone(day);
    invalid.variants.rain.replacedEntryIds = ['not-there'];
    expect(() => mergeDayVariant(invalid, 'rain')).toThrow('VARIANT_REPLACEMENT_INVALID');
  });
});
