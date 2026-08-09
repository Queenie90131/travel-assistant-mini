import { copyFile, lstat, mkdir, readdir, rm } from 'node:fs/promises';
import { extname, relative, resolve } from 'node:path';

import { shouldCopyFrameworkAsset } from './lib/framework-asset-selection.mjs';
import { resolveBuildSelection } from './lib/resolve-build-selection.mjs';

const sourceRoot = resolve('src/miniprogram');
const destinationRoot = resolve('dist/miniprogram');
const { tripId } = await resolveBuildSelection();
const allowedExtensions = new Set([
  '.json', '.wxml', '.wxss', '.wxs',
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg',
  '.mp3', '.m4a', '.aac', '.pdf',
]);

async function copyDirectory(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    const source = resolve(directory, entry.name);
    const stat = await lstat(source);
    if (stat.isSymbolicLink()) {
      throw new Error(`SYMLINK_FORBIDDEN: ${relative(sourceRoot, source)}`);
    }
    if (stat.isDirectory()) {
      await copyDirectory(source);
      continue;
    }
    if (!allowedExtensions.has(extname(entry.name).toLowerCase())) {
      continue;
    }
    const sourceRelative = relative(sourceRoot, source);
    if (!shouldCopyFrameworkAsset(sourceRelative, tripId)) {
      continue;
    }
    const destination = resolve(destinationRoot, sourceRelative);
    await mkdir(resolve(destination, '..'), { recursive: true });
    await copyFile(source, destination);
  }
}

await mkdir(destinationRoot, { recursive: true });
if (tripId !== 'mock-trip') {
  await rm(resolve(destinationRoot, 'assets/mock'), { recursive: true, force: true });
}
await copyDirectory(sourceRoot);
