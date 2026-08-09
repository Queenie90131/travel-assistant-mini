import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { resolveBuildSelection } from '../../tools/lib/resolve-build-selection.mjs';

async function createFixtureRoot(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), 'travel-selection-'));
  await mkdir(join(root, 'content/trips/mock-trip'), { recursive: true });
  await mkdir(join(root, 'content/themes/wireframe'), { recursive: true });
  await writeFile(join(root, 'content/build-selection.json'), JSON.stringify({ tripId: 'mock-trip', themeId: 'wireframe' }));
  for (const file of ['manifest.json', 'days.json', 'nodes.json']) {
    await writeFile(join(root, 'content/trips/mock-trip', file), '{}');
  }
  await writeFile(join(root, 'content/themes/wireframe/theme.json'), '{}');
  return root;
}

describe('build package selection', () => {
  it('uses explicit environment selection without allowing path traversal', async () => {
    const root = await createFixtureRoot();
    await expect(resolveBuildSelection({
      root,
      environment: { TRAVEL_TRIP_ID: '../secret', TRAVEL_THEME_ID: 'wireframe' },
    })).rejects.toThrow('PACKAGE_ID_INVALID');

    await expect(resolveBuildSelection({
      root,
      environment: { TRAVEL_TRIP_ID: 'mock-trip', TRAVEL_THEME_ID: 'wireframe' },
    })).resolves.toMatchObject({ tripId: 'mock-trip', themeId: 'wireframe' });
  });

  it('uses the checked-in default when environment overrides are absent', async () => {
    const root = await createFixtureRoot();
    await expect(resolveBuildSelection({ root, environment: {} })).resolves.toMatchObject({
      tripId: 'mock-trip',
      themeId: 'wireframe',
    });
  });
});
