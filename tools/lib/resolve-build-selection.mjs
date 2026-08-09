import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const packageIdPattern = /^[a-z0-9][a-z0-9-]{1,63}$/;

function assertPackageId(value, field) {
  if (typeof value !== 'string' || !packageIdPattern.test(value)) {
    throw new Error(`PACKAGE_ID_INVALID: ${field}`);
  }
  return value;
}

export async function resolveBuildSelection({ root = process.cwd(), environment = process.env } = {}) {
  const selectionFile = resolve(root, 'content/build-selection.json');
  const stored = JSON.parse(await readFile(selectionFile, 'utf8'));
  const tripId = assertPackageId(environment.TRAVEL_TRIP_ID ?? stored.tripId, 'tripId');
  const themeId = assertPackageId(environment.TRAVEL_THEME_ID ?? stored.themeId, 'themeId');
  const tripDirectory = resolve(root, 'content/trips', tripId);
  const themeFile = resolve(root, 'content/themes', themeId, 'theme.json');

  for (const file of ['manifest.json', 'days.json', 'nodes.json']) {
    try {
      await access(resolve(tripDirectory, file));
    } catch {
      throw new Error(`TRIP_PACKAGE_FILE_MISSING: ${tripId}/${file}`);
    }
  }
  try {
    await access(themeFile);
  } catch {
    throw new Error(`THEME_PACKAGE_FILE_MISSING: ${themeId}/theme.json`);
  }

  return { tripId, themeId, tripDirectory, themeFile };
}
