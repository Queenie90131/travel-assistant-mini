import { resolve } from 'node:path';

import { copySelectedContentAssets } from './lib/copy-selected-content-assets.mjs';
import { resolveBuildSelection } from './lib/resolve-build-selection.mjs';

const selection = await resolveBuildSelection();
await copySelectedContentAssets({
  ...selection,
  themeDirectory: resolve(selection.themeFile, '..'),
  destinationRoot: resolve('dist/miniprogram'),
});
