import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { APP_FRAMEWORK_VERSION } from '../../src/miniprogram/app-version';

const root = resolve(import.meta.dirname, '../..');

describe('framework bootstrap', () => {
  it('exposes a semantic framework version', () => {
    expect(APP_FRAMEWORK_VERSION).toMatch(/^1\.0\.0$/);
  });

  it('registers every approved native page', () => {
    const appJson = JSON.parse(readFileSync(resolve(root, 'src/miniprogram/app.json'), 'utf8')) as {
      pages: string[];
    };

    expect(appJson.pages).toEqual([
      'pages/onboarding/index',
      'pages/welcome/index',
      'pages/home/index',
      'pages/trip/index',
      'pages/map/index',
      'pages/detail/index',
      'pages/search/index',
      'pages/library/index',
    ]);
  });

  it('provides a complete native shell for every registered page', () => {
    const appJson = JSON.parse(readFileSync(resolve(root, 'src/miniprogram/app.json'), 'utf8')) as {
      pages: string[];
    };

    for (const page of appJson.pages) {
      for (const extension of ['ts', 'json', 'wxml', 'wxss']) {
        expect(existsSync(resolve(root, `src/miniprogram/${page}.${extension}`))).toBe(true);
      }
    }
  });
});
