import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const repositoryRoot = resolve(import.meta.dirname, '../..');
const checkerPath = join(repositoryRoot, 'tools/governance/check-governance.mjs');

function runChecker(root: string, args: string[] = []): string {
  return execFileSync(process.execPath, [checkerPath, '--root', root, ...args], {
    cwd: repositoryRoot,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function createGovernedRepository(): string {
  const root = mkdtempSync(join(tmpdir(), 'travel-governance-git-'));
  writeFileSync(join(root, 'AGENTS.md'), [
    '# 项目研发宪法',
    '读取 MEMORY.md',
    '## 平台先于实现',
    '## 先做真实纵向切片',
    '## 完成状态必须分级',
    '## 质量闸门与停止条件',
  ].join('\n'));
  writeFileSync(join(root, 'MEMORY.md'), [
    '# 项目长期记忆',
    '## 当前阶段',
    '## 长期研发规则',
    '## 证据账本',
    '## 未知与阻塞',
    '## 决策历史',
    '## 记忆更新协议',
  ].join('\n'));
  execFileSync('git', ['init'], { cwd: root });
  execFileSync('git', ['config', 'user.name', 'Governance Test'], { cwd: root });
  execFileSync('git', ['config', 'user.email', 'governance@example.test'], { cwd: root });
  execFileSync('git', ['add', 'AGENTS.md', 'MEMORY.md'], { cwd: root });
  execFileSync('git', ['commit', '-m', 'baseline'], { cwd: root });
  return root;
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

  it('allows design specifications to explain evidence status names', () => {
    const fixtureRoot = createGovernedRepository();
    const specsDir = join(fixtureRoot, 'docs/superpowers/specs');
    mkdirSync(specsDir, { recursive: true });
    writeFileSync(join(specsDir, 'runtime-design.md'), 'Do not claim Runtime verified or User accepted without evidence.\n');
    execFileSync('git', ['add', 'docs/superpowers/specs/runtime-design.md'], { cwd: fixtureRoot });

    expect(() => runChecker(fixtureRoot, ['--staged'])).not.toThrow();
  });

  it('rejects runtime evidence claims that do not update project memory', () => {
    const fixtureRoot = createGovernedRepository();
    const evidenceDir = join(fixtureRoot, 'docs/governance/evidence');
    mkdirSync(evidenceDir, { recursive: true });
    writeFileSync(join(evidenceDir, 'runtime.md'), '| P0 flow | Runtime verified | screenshot.png |\n');
    execFileSync('git', ['add', 'docs/governance/evidence/runtime.md'], { cwd: fixtureRoot });

    expect(() => runChecker(fixtureRoot, ['--staged'])).toThrow(/必须同时更新 MEMORY\.md/);
  });
});
