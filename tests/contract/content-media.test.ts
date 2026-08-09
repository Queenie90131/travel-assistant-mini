import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { validateContentMedia } from '../../tools/lib/validate-content-media.mjs';

const packageRoot = resolve(import.meta.dirname, '../../content/trips/tokyo-kamakura-2026');
const tripPackage = {
  manifest: JSON.parse(readFileSync(resolve(packageRoot, 'manifest.json'), 'utf8')),
  days: JSON.parse(readFileSync(resolve(packageRoot, 'days.json'), 'utf8')),
  nodes: JSON.parse(readFileSync(resolve(packageRoot, 'nodes.json'), 'utf8')),
};

describe('Tokyo content media ownership', () => {
  it('requires every non-transport hero to exist under the selected package and match its checksum', async () => {
    const mediaManifest = JSON.parse(readFileSync(resolve(packageRoot, 'media-manifest.json'), 'utf8'));
    expect(await validateContentMedia(tripPackage, mediaManifest, packageRoot)).toEqual([]);
    expect(Object.values(tripPackage.nodes)
      .filter((node: any) => node.kind !== 'transport')
      .every((node: any) => node.heroMedia.every((media: any) =>
        media.localPath.startsWith('/assets/trips/tokyo-kamakura-2026/')))).toBe(true);
  });

  it('never accepts fixture or pending media as Tokyo production content', () => {
    const serialized = JSON.stringify(tripPackage);
    expect(serialized).not.toContain('/assets/mock/');
    expect(serialized).not.toContain('pending-');
  });

  it('keeps every local hero below the 100 KB thumbnail budget', () => {
    const mediaManifest = JSON.parse(readFileSync(resolve(packageRoot, 'media-manifest.json'), 'utf8'));
    for (const [filename, item] of Object.entries(mediaManifest.items) as Array<[string, { bytes: number }]>) {
      expect(item.bytes, filename).toBeLessThanOrEqual(100 * 1024);
    }
  });

  it('keeps Tokyo offline thumbnails at or below 50 KB for 3G use', () => {
    const mediaManifest = JSON.parse(readFileSync(resolve(packageRoot, 'media-manifest.json'), 'utf8'));
    for (const [filename, item] of Object.entries(mediaManifest.items) as Array<[string, { bytes: number }]>) {
      expect(item.bytes, filename).toBeLessThanOrEqual(50 * 1024);
    }
  });
});
