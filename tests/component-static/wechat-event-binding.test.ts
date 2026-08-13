import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const miniProgramRoot = resolve(import.meta.dirname, '../../src/miniprogram');

function listWxmlFiles(root: string): string[] {
  return readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((entry) => entry.endsWith('.wxml'))
    .map((entry) => join(root, entry));
}

describe('WeChat custom-event binding component-static contract', () => {
  it('requires bind: syntax for every hyphenated event listener', () => {
    for (const file of listWxmlFiles(miniProgramRoot)) {
      const source = readFileSync(file, 'utf8');
      expect(source, file).not.toMatch(/\bbind(?!:)[a-zA-Z][\w-]*-[\w-]+=/);
      expect(source, file).not.toMatch(/\bcatch(?!:)[a-zA-Z][\w-]*-[\w-]+=/);
    }
  });
});
