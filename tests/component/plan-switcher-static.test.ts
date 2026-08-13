import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('plan switcher component-static contract', () => {
  it('uses explicit bind syntax for the hyphenated select-view event', () => {
    const home = readFileSync(
      resolve(import.meta.dirname, '../../src/miniprogram/pages/home/index.wxml'),
      'utf8',
    );

    expect(home).toContain('bind:select-view="selectView"');
    expect(home).not.toContain('bindselect-view="selectView"');
  });
});
