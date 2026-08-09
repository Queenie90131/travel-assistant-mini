import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { validateTrip } from '../../tools/lib/validate-trip.mjs';

function readPackage() {
  const root = resolve(import.meta.dirname, '../../content/trips/tokyo-kamakura-2026');
  return {
    manifest: JSON.parse(readFileSync(resolve(root, 'manifest.json'), 'utf8')),
    days: JSON.parse(readFileSync(resolve(root, 'days.json'), 'utf8')),
    nodes: JSON.parse(readFileSync(resolve(root, 'nodes.json'), 'utf8')),
  };
}

describe('approved Tokyo and Kamakura package', () => {
  it('preserves the agreed dates, dinner choices, and deletion decisions', () => {
    const pkg = readPackage();
    const serialized = JSON.stringify(pkg);
    expect(pkg.manifest.startDate).toBe('2026-08-18');
    expect(pkg.manifest.endDate).toBe('2026-08-20');
    expect(pkg.days).toHaveLength(3);
    expect(serialized).toContain('BESIDE SEASIDE');
    expect(serialized).toContain('Terrace Dining TANGO');
    for (const dinner of [
      '稻村崎日落 + 回程轻食',
      'Windera Cafe 七里ヶ浜店',
      'LONCAFE 湘南江之岛本店',
      '珊瑚礁 本店',
    ]) {
      expect(serialized).toContain(dinner);
    }
    expect(serialized).not.toContain('17:10 看体力');
    expect(pkg.days[2].variants.main.timeline.some((entry: any) => entry.startsAt === '17:10')).toBe(false);
  });

  it('keeps the verified Wednesday HAGI CAFE closing time visible', () => {
    const pkg = readPackage();
    const cafe = pkg.nodes['hagi-cafe'];
    expect(cafe.operationalSchedule.reason).toContain('周三 12:00–17:00');
    expect(JSON.stringify(pkg.days[1])).toContain('17:00 关门');
  });

  it('keeps the approved comfort and content contracts valid', () => {
    const pkg = readPackage();
    expect(pkg.days.every((day: { walking: { longestOutdoorSegmentMinutes: number } }) =>
      day.walking.longestOutdoorSegmentMinutes <= 30)).toBe(true);
    expect(new Set(Object.values(pkg.nodes).map((node: any) => node.kind))).toEqual(
      new Set(['accommodation', 'food', 'transport', 'attraction', 'activity']),
    );
    expect(validateTrip(pkg)).toEqual([]);
  });
});
