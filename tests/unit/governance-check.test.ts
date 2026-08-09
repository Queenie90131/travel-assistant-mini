import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const repositoryRoot = resolve(import.meta.dirname, '../..');
const checkerPath = join(repositoryRoot, 'tools/governance/check-governance.mjs');

function runChecker(root: string): string {
  return execFileSync(process.execPath, [checkerPath, '--root', root], {
    cwd: repositoryRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

describe('project governance checker', () => {
  it('accepts the repository governance contract', () => {
    expect(() => runChecker(repositoryRoot)).not.toThrow();
  });

  it('rejects a memory file without evidence status headings', () => {
    const fixtureRoot = mkdtempSync(join(tmpdir(), 'travel-governance-'));
    writeFileSync(join(fixtureRoot, 'AGENTS.md'), '# 项目研发宪法\n\n读取 MEMORY.md\n');
    writeFileSync(join(fixtureRoot, 'MEMORY.md'), '# 项目长期记忆\n');

    expect(() => runChecker(fixtureRoot)).toThrow(/evidence|证据/i);
  });

  it('exposes a Git hook that invokes the checker', () => {
    const hookPath = join(repositoryRoot, '.githooks/pre-commit');
    const packageJson = JSON.parse(readFileSync(join(repositoryRoot, 'package.json'), 'utf8')) as {
      scripts?: Record<string, string>;
    };

    expect(existsSync(hookPath)).toBe(true);
    expect(readFileSync(hookPath, 'utf8')).toContain('check-governance.mjs');
    expect(packageJson.scripts?.['governance:check']).toBeDefined();
    expect(packageJson.scripts?.['governance:install-hooks']).toBeDefined();
  });
});
