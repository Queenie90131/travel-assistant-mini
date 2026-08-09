import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { validateTheme } from '../../tools/lib/validate-theme.mjs';

describe('theme package contract', () => {
  it('rejects layout keys that could change product structure', () => {
    const theme = JSON.parse(
      readFileSync(resolve(import.meta.dirname, '../fixtures/theme-invalid-layout.json'), 'utf8'),
    );
    expect(validateTheme(theme)).toContainEqual(
      expect.objectContaining({ code: 'THEME_FIELD_FORBIDDEN', path: 'layout' }),
    );
  });

  it('accepts only tokens, assets, and component variants beyond identity fields', () => {
    const theme = {
      id: 'wireframe',
      schemaVersion: '1.0.0',
      tokens: {
        color: { ink: '#172C43' },
        typography: {},
        spacing: {},
        radius: {},
        elevation: {},
        motion: {},
      },
      assets: {},
      componentVariants: { card: 'flat' },
    };
    expect(validateTheme(theme)).toEqual([]);
  });
});
