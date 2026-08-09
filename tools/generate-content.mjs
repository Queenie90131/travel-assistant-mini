import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { validateTheme } from './lib/validate-theme.mjs';
import { validateTrip } from './lib/validate-trip.mjs';
import { resolveBuildSelection } from './lib/resolve-build-selection.mjs';

const generatedDirectory = resolve('src/miniprogram/generated');
const { tripDirectory, themeFile } = await resolveBuildSelection();

async function writeIfChanged(file, content) {
  let current = '';
  try {
    current = await readFile(file, 'utf8');
  } catch {
    // The first generation creates the file.
  }
  if (current !== content) {
    await writeFile(file, content, 'utf8');
  }
}

await mkdir(generatedDirectory, { recursive: true });
const tripPackage = {
  manifest: JSON.parse(await readFile(resolve(tripDirectory, 'manifest.json'), 'utf8')),
  days: JSON.parse(await readFile(resolve(tripDirectory, 'days.json'), 'utf8')),
  nodes: JSON.parse(await readFile(resolve(tripDirectory, 'nodes.json'), 'utf8')),
};
const themePack = JSON.parse(await readFile(themeFile, 'utf8'));
const validationIssues = [...validateTrip(tripPackage), ...validateTheme(themePack)];

if (validationIssues.length > 0) {
  for (const item of validationIssues) {
    console.error(`${item.code} ${item.path}: ${item.message}`);
  }
  process.exitCode = 1;
} else {
  const tripSource = `export const tripPackage = ${JSON.stringify(tripPackage, null, 2)} as const;\n`;
  const themeSource = `export const themePack = ${JSON.stringify(themePack, null, 2)} as const;\n`;
  const themeLines = [];
  for (const [groupName, group] of Object.entries(themePack.tokens)) {
    for (const [tokenName, tokenValue] of Object.entries(group)) {
      const safeName = `${groupName}-${tokenName}`.replace(/[^a-zA-Z0-9-]/g, '-').toLowerCase();
      const cssValue = typeof tokenValue === 'number' && groupName !== 'motion' ? `${tokenValue}rpx` : tokenValue;
      themeLines.push(`  --${safeName}: ${cssValue};`);
    }
  }
  const themeWxss = `page {\n${themeLines.sort().join('\n')}\n}\n`;

  await writeIfChanged(resolve(generatedDirectory, 'trip-package.ts'), tripSource);
  await writeIfChanged(resolve(generatedDirectory, 'theme.ts'), themeSource);
  await writeIfChanged(resolve(generatedDirectory, 'theme.wxss'), themeWxss);
}
