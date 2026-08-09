import { describe, expect, it } from 'vitest';

import { buildDetailViewModel } from '../../src/miniprogram/application/detail/build-detail-view-model';
import type { TripNode } from '../../src/miniprogram/domain/trip/types';

function makeNode(kind: TripNode['kind']): TripNode {
  const base = {
    id: `node-${kind}`,
    title: '示例地点',
    location: { id: 'place', name: 'Example Place', city: 'Tokyo', address: '1 Example, Tokyo', latitude: 35, longitude: 139 },
    heroMedia: [] as TripNode['heroMedia'],
    summary: [{ type: 'paragraph' as const, text: '简短介绍' }],
    sourceRefs: [] as TripNode['sourceRefs'],
    verifiedAt: '2026-08-06',
  };
  const unknownSchedule = { status: 'unknown', reason: '临行复核', checkedAt: '2026-08-06' } as const;
  switch (kind) {
    case 'accommodation':
      return { ...base, kind, checkInAt: '15:00', checkOutAt: '12:00' };
    case 'food':
      return {
        ...base, kind, operationalSchedule: unknownSchedule,
        reservation: { required: false, walkIn: 'yes' }, signatureItems: [],
        budgetYen: { min: 1000, max: 2000 }, visaAccepted: 'unknown',
      };
    case 'transport':
      return { ...base, kind, boardingPoint: base.location, alightingPoint: base.location, fallbackText: '等下一班' };
    case 'attraction':
      return {
        ...base, kind, operationalSchedule: unknownSchedule,
        admission: { required: false, advanceBooking: 'not-needed' }, suggestedDurationMinutes: 60,
      };
    case 'activity':
      return { ...base, kind, operationalSchedule: unknownSchedule, booking: 'recommended' };
  }
}

describe('detail view model', () => {
  it.each([
    ['accommodation', '入住 / 退房'],
    ['food', '营业时间'],
    ['transport', '班次 / 出发'],
    ['attraction', '开放时间'],
    ['activity', '活动时间'],
  ] as const)('maps %s to a distinct time label', (kind, label) => {
    expect(buildDetailViewModel(makeNode(kind)).facts.timeLabel).toBe(label);
  });

  it('exposes copy and map actions with the English address', () => {
    const vm = buildDetailViewModel(makeNode('food'));
    expect(vm.actions.englishAddress).toBe('1 Example, Tokyo');
    expect(decodeURIComponent(vm.actions.googleMapsUrl)).toContain('Example Place');
    expect(decodeURIComponent(vm.actions.googleMapsUrl)).toContain('1 Example, Tokyo');
  });
});
