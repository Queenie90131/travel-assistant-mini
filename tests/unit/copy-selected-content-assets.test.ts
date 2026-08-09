import { access, mkdir, mkdtemp, readFile, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { copySelectedContentAssets } from '../../tools/lib/copy-selected-content-assets.mjs';

async function createFixture() {
  const root = await mkdtemp(join(tmpdir(), 'travel-content-assets-'));
  const tripRoot = join(root, 'content/trips/tokyo-trip');
  const destinationRoot = join(root, 'dist/miniprogram');
  await mkdir(join(tripRoot, 'assets'), { recursive: true });
  await writeFile(join(tripRoot, 'assets/hero.jpg'), 'truthful-photo');
  await writeFile(join(tripRoot, 'media-manifest.json'), JSON.stringify({
    schemaVersion: '1.0.0',
    items: {
      'hero.jpg': { nodeIds: ['hero-node'] },
    },
  }));
  return { root, tripRoot, destinationRoot };
}

describe('selected content asset copying', () => {
  it('copies only manifest-declared trip media into its namespaced destination', async () => {
    const fixture = await createFixture();
    await mkdir(join(fixture.destinationRoot, 'assets/trips/stale-trip'), { recursive: true });
    await writeFile(join(fixture.destinationRoot, 'assets/trips/stale-trip/stale.jpg'), 'stale');

    const copied = await copySelectedContentAssets({
      tripId: 'tokyo-trip',
      tripDirectory: fixture.tripRoot,
      themeId: 'wireframe',
      themeDirectory: join(fixture.root, 'content/themes/wireframe'),
      destinationRoot: fixture.destinationRoot,
    });

    expect(copied).toEqual(['assets/trips/tokyo-trip/hero.jpg']);
    await expect(readFile(join(fixture.destinationRoot, copied[0]!), 'utf8'))
      .resolves.toBe('truthful-photo');
    await expect(access(join(fixture.destinationRoot, 'assets/trips/stale-trip/stale.jpg')))
      .rejects.toThrow();
  });

  it('rejects traversal and symbolic-link media declarations', async () => {
    const traversal = await createFixture();
    await writeFile(join(traversal.tripRoot, 'media-manifest.json'), JSON.stringify({
      items: { '../hero.jpg': { nodeIds: ['hero-node'] } },
    }));
    await expect(copySelectedContentAssets({
      tripId: 'tokyo-trip',
      tripDirectory: traversal.tripRoot,
      themeId: 'wireframe',
      themeDirectory: join(traversal.root, 'content/themes/wireframe'),
      destinationRoot: traversal.destinationRoot,
    })).rejects.toThrow('ASSET_PATH_INVALID');

    const linked = await createFixture();
    await symlink(join(linked.tripRoot, 'assets/hero.jpg'), join(linked.tripRoot, 'assets/link.jpg'));
    await writeFile(join(linked.tripRoot, 'media-manifest.json'), JSON.stringify({
      items: { 'link.jpg': { nodeIds: ['hero-node'] } },
    }));
    await expect(copySelectedContentAssets({
      tripId: 'tokyo-trip',
      tripDirectory: linked.tripRoot,
      themeId: 'wireframe',
      themeDirectory: join(linked.root, 'content/themes/wireframe'),
      destinationRoot: linked.destinationRoot,
    })).rejects.toThrow('SYMLINK_FORBIDDEN');
  });
});
