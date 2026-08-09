import { copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { downloadMediaWithCurl } from './download-media.mjs';

export async function materializeMediaSource(item, destination, options = {}) {
  const copy = options.copy ?? copyFile;
  const download = options.download ?? downloadMediaWithCurl;
  if (item.localSource) {
    await copy(resolve(options.root ?? process.cwd(), item.localSource), destination);
    return;
  }
  if (options.inputDirectory) {
    await copy(resolve(options.inputDirectory, item.filename), destination);
    return;
  }
  await download(item.sourceUrl, destination);
}
