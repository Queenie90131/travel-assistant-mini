import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { buildGeneratedSnapshot } from '../../tools/lib/build-generated-snapshot.mjs';

const root = resolve(import.meta.dirname, '../..');

describe('dual package generation', () => {
  it.each([
    ['mock-trip', 'wireframe'],
    ['tokyo-kamakura-2026', 'wireframe'],
    ['tokyo-kamakura-2026', 'shin-edo-c1'],
  ])('generates %s with %s deterministically', async (tripId, themeId) => {
    const environment = { TRAVEL_TRIP_ID: tripId, TRAVEL_THEME_ID: themeId };
    const first = await buildGeneratedSnapshot({ root, environment });
    const second = await buildGeneratedSnapshot({ root, environment });
    expect(second.hash).toBe(first.hash);
    expect(first).toMatchObject({ tripId, themeId });
  });
});
