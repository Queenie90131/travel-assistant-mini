import { readFileSync, readdirSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

function readFrameworkWxss() {
  const root = resolve(import.meta.dirname, '../../src/miniprogram');
  const contents: string[] = [];
  const visit = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = resolve(directory, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'generated') visit(path);
      } else if (extname(entry.name) === '.wxss') {
        contents.push(readFileSync(path, 'utf8'));
      }
    }
  };
  visit(root);
  return contents.join('\n').toLowerCase();
}

describe('semantic theme coverage', () => {
  it('keeps destination palette literals out of framework styles', () => {
    const frameworkStyles = readFrameworkWxss();
    for (const literal of ['#17324d', '#087f80', '#ed625c', '#f5bd42']) {
      expect(frameworkStyles).not.toContain(literal);
    }
    expect(frameworkStyles).toContain('var(--color-route)');
    expect(frameworkStyles).toContain('var(--color-pin)');
  });

  it('defines identical semantic token groups for wireframe and C1', () => {
    const themeRoot = resolve(import.meta.dirname, '../../content/themes');
    const wireframe = JSON.parse(readFileSync(resolve(themeRoot, 'wireframe/theme.json'), 'utf8'));
    const c1 = JSON.parse(readFileSync(resolve(themeRoot, 'shin-edo-c1/theme.json'), 'utf8'));
    expect(Object.keys(c1.tokens).sort()).toEqual(Object.keys(wireframe.tokens).sort());
    expect(Object.keys(c1.tokens.color).sort()).toEqual(Object.keys(wireframe.tokens.color).sort());
  });
});
