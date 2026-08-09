import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { resolveBuildSelection } from './resolve-build-selection.mjs';
import { validateTheme } from './validate-theme.mjs';
import { validateTrip } from './validate-trip.mjs';

export async function buildGeneratedSnapshot({ root = process.cwd(), environment = process.env } = {}) {
  const selection = await resolveBuildSelection({ root, environment });
  const tripPackage = {
    manifest: JSON.parse(await readFile(resolve(selection.tripDirectory, 'manifest.json'), 'utf8')),
    days: JSON.parse(await readFile(resolve(selection.tripDirectory, 'days.json'), 'utf8')),
    nodes: JSON.parse(await readFile(resolve(selection.tripDirectory, 'nodes.json'), 'utf8')),
  };
  const themePack = JSON.parse(await readFile(selection.themeFile, 'utf8'));
  const issues = [...validateTrip(tripPackage), ...validateTheme(themePack)];
  if (issues.length > 0) {
    throw new Error(`PACKAGE_VALIDATION_FAILED: ${issues.map((issue) => issue.code).join(',')}`);
  }
  const generated = [
    `export const tripPackage = ${JSON.stringify(tripPackage, null, 2)} as const;\n`,
    `export const themePack = ${JSON.stringify(themePack, null, 2)} as const;\n`,
  ].join('\n');
  return {
    tripId: selection.tripId,
    themeId: selection.themeId,
    hash: createHash('sha256').update(generated).digest('hex'),
  };
}
