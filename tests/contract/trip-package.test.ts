import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { validateTrip } from '../../tools/lib/validate-trip.mjs';

function fixture(name: string): unknown {
  return JSON.parse(readFileSync(resolve(import.meta.dirname, `../fixtures/${name}`), 'utf8'));
}

describe('trip package contract', () => {
  it('rejects an attraction without an operating-hours state', () => {
    expect(validateTrip(fixture('trip-missing-hours.json'))).toContainEqual(
      expect.objectContaining({
        code: 'NODE_HOURS_REQUIRED',
        path: 'nodes.attraction-1.operationalSchedule',
      }),
    );
  });

  it('rejects AI-generated or watermarked hero media', () => {
    const codes = validateTrip(fixture('trip-invalid-media.json')).map((issue) => issue.code);
    expect(codes).toEqual(expect.arrayContaining(['MEDIA_AI_FORBIDDEN', 'MEDIA_WATERMARK_FORBIDDEN']));
  });

  it('returns stable structural error codes instead of a generic failure', () => {
    const codes = validateTrip(fixture('trip-invalid-structure.json')).map((issue) => issue.code);
    expect(codes).toEqual(expect.arrayContaining([
      'SCHEMA_VERSION_REQUIRED',
      'NODE_REFERENCE_INVALID',
      'DAY_WALKING_INVALID',
      'ROUTE_POINT_INVALID',
      'WEATHER_VARIANT_REFERENCE_INVALID',
    ]));
  });
});
