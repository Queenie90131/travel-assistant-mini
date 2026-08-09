import { describe, expect, it } from 'vitest';

import { evaluateBudgets } from '../../tools/lib/evaluate-budgets.mjs';

describe('Mini Program resource budgets', () => {
  it('reports main package, first screen, and thumbnail violations separately', () => {
    const files = [
      { relativePath: 'pages/onboarding/index.js', bytes: 360 * 1024 },
      { relativePath: 'assets/mock/large.jpg', bytes: 110 * 1024 },
      { relativePath: 'other.bin', bytes: 1.2 * 1024 * 1024 },
    ];
    expect(evaluateBudgets(files).map((issue) => issue.code)).toEqual([
      'MAIN_PACKAGE_BUDGET_EXCEEDED',
      'FIRST_SCREEN_BUDGET_EXCEEDED',
      'THUMBNAIL_BUDGET_EXCEEDED',
    ]);
  });

  it('accepts a lightweight package', () => {
    expect(evaluateBudgets([
      { relativePath: 'pages/onboarding/index.js', bytes: 20 * 1024 },
      { relativePath: 'assets/mock/thumb.jpg', bytes: 80 * 1024 },
    ])).toEqual([]);
  });
});
