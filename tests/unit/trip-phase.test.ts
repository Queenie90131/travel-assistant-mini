import { describe, expect, it } from 'vitest';

import { getDefaultHomeView } from '../../src/miniprogram/domain/trip/default-view';
import { getTripPhase } from '../../src/miniprogram/domain/trip/phase';

const manifest = {
  timezone: 'Asia/Tokyo',
  startDate: '2026-08-18',
  endDate: '2026-08-20',
};

describe('trip phase', () => {
  it.each([
    ['2026-08-17T14:59:59Z', 'pre-trip'],
    ['2026-08-17T15:00:00Z', 'in-trip'],
    ['2026-08-20T14:59:59Z', 'in-trip'],
    ['2026-08-20T15:00:00Z', 'post-trip'],
  ] as const)('classifies %s in Asia/Tokyo as %s', (iso, expected) => {
    expect(getTripPhase(new Date(iso), manifest)).toBe(expected);
  });

  it('uses all-day map outside the trip and today map during the trip', () => {
    expect(getDefaultHomeView('pre-trip')).toEqual({ mode: 'map', daySelection: 'all' });
    expect(getDefaultHomeView('in-trip')).toEqual({ mode: 'map', daySelection: 'today' });
    expect(getDefaultHomeView('post-trip')).toEqual({ mode: 'map', daySelection: 'all' });
  });
});
