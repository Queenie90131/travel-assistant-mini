import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { promisify } from 'node:util';

import { materializeMediaSource } from './lib/materialize-media-source.mjs';

const execFileAsync = promisify(execFile);
const root = process.cwd();
const packageRoot = resolve(root, 'content/trips/tokyo-kamakura-2026');
const destination = resolve(packageRoot, 'assets');
const sources = JSON.parse(await readFile(resolve(packageRoot, 'media-sources.json'), 'utf8'));
const temporary = await mkdtemp(join(tmpdir(), 'tokyo-media-'));
const manifest = { schemaVersion: '1.0.0', items: {} };
const inputDirectory = process.env.TRAVEL_MEDIA_INPUT_DIR;

await mkdir(destination, { recursive: true });

async function readDimensions(path) {
  const { stdout } = await execFileAsync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', path]);
  const width = Number(stdout.match(/pixelWidth:\s*(\d+)/)?.[1]);
  const height = Number(stdout.match(/pixelHeight:\s*(\d+)/)?.[1]);
  return { width, height };
}

for (const item of sources.items) {
  const rawPath = resolve(temporary, `raw-${basename(item.filename)}`);
  const finalPath = resolve(destination, item.filename);
  await materializeMediaSource(item, rawPath, { root, inputDirectory });

  await execFileAsync('sips', [
    '-s', 'format', 'jpeg',
    '-s', 'formatOptions', '68',
    '--resampleWidth', '1000',
    rawPath,
    '--out', finalPath,
  ]);
  for (const [width, quality] of [[820, 54], [720, 44], [620, 36], [560, 31], [500, 27], [440, 24]]) {
    if ((await stat(finalPath)).size <= 50 * 1024) break;
    await execFileAsync('sips', [
      '-s', 'format', 'jpeg',
      '-s', 'formatOptions', String(quality),
      '--resampleWidth', String(width),
      rawPath,
      '--out', finalPath,
    ]);
  }
  if ((await stat(finalPath)).size > 50 * 1024) {
    throw new Error(`THUMBNAIL_BUDGET_EXCEEDED: ${item.filename}`);
  }
  const bytes = await readFile(finalPath);
  const dimensions = await readDimensions(finalPath);
  manifest.items[item.filename] = {
    nodeIds: item.nodeIds,
    sourceUrl: item.sourceUrl,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    bytes: bytes.length,
    width: dimensions.width,
    height: dimensions.height,
    aiGenerated: false,
    hasWatermark: false,
  };
}

await writeFile(resolve(packageRoot, 'media-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Prepared ${Object.keys(manifest.items).length} truthful Tokyo media assets.`);
