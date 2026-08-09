import { describe, expect, it } from 'vitest';

import { materializeMediaSource } from '../../tools/lib/materialize-media-source.mjs';

describe('media source materialization', () => {
  it('copies a pre-downloaded source without invoking the network downloader', async () => {
    const calls: string[] = [];
    await materializeMediaSource(
      { filename: 'place.jpg', sourceUrl: 'https://example.com/place.jpg' },
      '/tmp/output.jpg',
      {
        inputDirectory: '/tmp/downloads',
        copy: async (source: string, destination: string) => { calls.push(`copy:${source}:${destination}`); },
        download: async () => { calls.push('download'); },
      },
    );
    expect(calls).toEqual(['copy:/tmp/downloads/place.jpg:/tmp/output.jpg']);
  });
});
