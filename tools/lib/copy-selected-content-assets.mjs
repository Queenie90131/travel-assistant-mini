import { copyFile, lstat, mkdir, readFile, rm } from 'node:fs/promises';
import { basename, join, relative, resolve } from 'node:path';

const assetFilenamePattern = /^[a-z0-9][a-z0-9._-]{0,127}$/i;

function assertAssetFilename(filename) {
  if (typeof filename !== 'string'
    || !assetFilenamePattern.test(filename)
    || basename(filename) !== filename) {
    throw new Error(`ASSET_PATH_INVALID: ${String(filename)}`);
  }
}

async function copyDeclaredFile({ sourceRoot, destinationRoot, namespace, filename }) {
  assertAssetFilename(filename);
  const source = resolve(sourceRoot, filename);
  const sourceRelative = relative(sourceRoot, source);
  if (sourceRelative.startsWith('..') || sourceRelative === '') {
    throw new Error(`ASSET_PATH_INVALID: ${filename}`);
  }
  const sourceStat = await lstat(source);
  if (sourceStat.isSymbolicLink()) {
    throw new Error(`SYMLINK_FORBIDDEN: ${filename}`);
  }
  if (!sourceStat.isFile()) {
    throw new Error(`ASSET_FILE_MISSING: ${filename}`);
  }
  const destinationRelative = join(namespace, filename);
  const destination = resolve(destinationRoot, destinationRelative);
  await mkdir(resolve(destination, '..'), { recursive: true });
  await copyFile(source, destination);
  return destinationRelative;
}

export async function copySelectedContentAssets({
  tripId,
  tripDirectory,
  themeId,
  themeDirectory,
  destinationRoot,
}) {
  const copied = [];
  await rm(resolve(destinationRoot, 'assets/trips'), { recursive: true, force: true });
  await rm(resolve(destinationRoot, 'assets/themes'), { recursive: true, force: true });
  let mediaManifest;
  try {
    mediaManifest = JSON.parse(await readFile(resolve(tripDirectory, 'media-manifest.json'), 'utf8'));
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }

  for (const filename of Object.keys(mediaManifest?.items ?? {}).sort()) {
    copied.push(await copyDeclaredFile({
      sourceRoot: resolve(tripDirectory, 'assets'),
      destinationRoot,
      namespace: join('assets/trips', tripId),
      filename,
    }));
  }

  let theme;
  try {
    theme = JSON.parse(await readFile(resolve(themeDirectory, 'theme.json'), 'utf8'));
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
  for (const filename of Object.values(theme?.assets ?? {}).sort()) {
    copied.push(await copyDeclaredFile({
      sourceRoot: resolve(themeDirectory, 'assets'),
      destinationRoot,
      namespace: join('assets/themes', themeId),
      filename,
    }));
  }

  return copied.map((path) => path.split('\\').join('/'));
}
