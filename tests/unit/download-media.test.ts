import { describe, expect, it } from 'vitest';

import { downloadMediaWithCurl } from '../../tools/lib/download-media.mjs';

describe('media downloader', () => {
  it('uses the already-authorized curl transport with redirects and bounded timeout', async () => {
    const calls: Array<{ command: string; args: string[] }> = [];
    const execute = async (command: string, args: string[]) => {
      calls.push({ command, args });
      return { stdout: '', stderr: '' };
    };
    await downloadMediaWithCurl('https://example.com/place.jpg', '/tmp/place.jpg', execute as any);
    expect(calls).toEqual([{
      command: 'curl',
      args: expect.arrayContaining(['-L', '--fail', '--max-time', '45', '-o', '/tmp/place.jpg', 'https://example.com/place.jpg']),
    }]);
  });
});
