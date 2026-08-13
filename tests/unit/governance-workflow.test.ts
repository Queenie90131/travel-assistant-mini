import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const repositoryRoot = resolve(import.meta.dirname, '../..');

function commandPath(name: 'start' | 'preflight' | 'record'): string {
  return join(repositoryRoot, `tools/governance/${name}.mjs`);
}

function runCommand(name: 'start' | 'preflight' | 'record', root: string, args: string[] = []) {
  return spawnSync(process.execPath, [commandPath(name), '--root', root, ...args], {
    cwd: repositoryRoot,
    encoding: 'utf8',
  });
}

function createGovernedProject(nodeEngine?: string): string {
  const root = mkdtempSync(join(tmpdir(), 'travel-governance-workflow-'));
  mkdirSync(join(root, '.githooks'), { recursive: true });
  mkdirSync(join(root, 'dist/miniprogram/pages/home'), { recursive: true });
  mkdirSync(join(root, 'node_modules'), { recursive: true });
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
    '- 阶段结果：建立真实运行时。',
    '- 当前主交付：P0 流程。',
    '- 当前总体状态：`unknown`。',
    '## 长期研发规则',
    '## 证据账本',
    '## 未知与阻塞',
    '- 微信开发者工具：`unknown`。',
    '## 决策历史',
    '## 记忆更新协议',
  ].join('\n'));
  writeFileSync(join(root, 'package.json'), JSON.stringify({
    scripts: { build: 'echo build' },
    engines: nodeEngine ? { node: nodeEngine } : undefined,
  }));
  writeFileSync(join(root, 'project.config.json'), JSON.stringify({
    appid: 'touristappid',
    miniprogramRoot: 'dist/miniprogram/',
  }));
  writeFileSync(join(root, 'dist/miniprogram/app.json'), JSON.stringify({ pages: ['pages/home/index'] }));
  writeFileSync(join(root, 'dist/miniprogram/pages/home/index.js'), 'Page({});\n');
  writeFileSync(join(root, '.githooks/pre-commit'), '#!/bin/sh\n');
  execFileSync('git', ['init'], { cwd: root });
  execFileSync('git', ['config', 'user.name', 'Governance Workflow Test'], { cwd: root });
  execFileSync('git', ['config', 'user.email', 'workflow@example.test'], { cwd: root });
  execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { cwd: root });
  execFileSync('git', ['add', '.'], { cwd: root });
  execFileSync('git', ['commit', '-m', 'baseline'], { cwd: root });
  return root;
}

describe('governance workflow commands', () => {
  it('starts by reporting the project state, unknowns, and stop conditions', () => {
    const root = createGovernedProject();
    const result = runCommand('start', root, ['--json']);

    expect(result.status).toBe(0);
    const report = JSON.parse(result.stdout) as {
      command: string;
      currentStage: { result: string; mainDeliverable: string; status: string };
      unknowns: string[];
      stopConditions: string[];
      git: { branch: string; dirty: boolean };
    };
    expect(report.command).toBe('governance:start');
    expect(report.currentStage.status).toBe('unknown');
    expect(report.unknowns.join('\n')).toContain('微信开发者工具');
    expect(report.stopConditions.length).toBeGreaterThan(0);
    expect(report.git.dirty).toBe(false);
  });

  it('blocks WeChat runtime work when the developer tool is not available', () => {
    const root = createGovernedProject();
    const result = runCommand('preflight', root, [
      '--stage', 'wechat-runtime',
      '--developer-tools-path', join(root, 'missing-wechat-devtools.app'),
      '--json',
    ]);

    expect(result.status).toBe(0);
    const report = JSON.parse(result.stdout) as { decision: string; blockers: string[]; checks: Record<string, unknown> };
    expect(report.decision).toBe('BLOCKED');
    expect(report.blockers.join('\n')).toMatch(/微信开发者工具/);
    expect(report.checks.projectConfig).toBeDefined();
  });

  it('accepts a supported, explicitly observed developer-tool bundle without pretending it was auto-discovered', () => {
    const root = createGovernedProject();
    const result = runCommand('preflight', root, [
      '--stage', 'wechat-runtime',
      '--developer-tools-bundle-id', 'com.tencent.webplusdevtools',
      '--json',
    ]);

    expect(result.status).toBe(0);
    const report = JSON.parse(result.stdout) as {
      decision: string;
      blockers: string[];
      checks: { developerTools: { observedBundleId: string; observationSource: string } };
    };
    expect(report.decision).toBe('UNKNOWN');
    expect(report.blockers).toEqual([]);
    expect(report.checks.developerTools.observedBundleId).toBe('com.tencent.webplusdevtools');
    expect(report.checks.developerTools.observationSource).toBe('explicit CLI observation');
  });

  it('blocks a phase when the actual Node major version violates the project declaration', () => {
    const root = createGovernedProject('>=999 <1000');
    const result = runCommand('preflight', root, ['--stage', 'governance', '--json']);

    expect(result.status).toBe(0);
    const report = JSON.parse(result.stdout) as { decision: string; blockers: string[]; checks: { node: { compatible: boolean } } };
    expect(report.decision).toBe('BLOCKED');
    expect(report.checks.node.compatible).toBe(false);
    expect(report.blockers.join('\n')).toMatch(/Node/);
  });

  it('appends a parseable evidence record only when its evidence is inside the project', () => {
    const root = createGovernedProject();
    mkdirSync(join(root, 'docs/governance/evidence'), { recursive: true });
    writeFileSync(join(root, 'docs/governance/evidence/governance.md'), '# verification\n');

    const result = runCommand('record', root, [
      '--stage', 'governance',
      '--status', 'Static verified',
      '--summary', 'governance commands verified',
      '--evidence', 'docs/governance/evidence/governance.md',
      '--next', 'run platform preflight',
      '--json',
    ]);

    expect(result.status).toBe(0);
    const record = JSON.parse(result.stdout) as { id: string; evidence: string; status: string };
    expect(record.status).toBe('Static verified');
    expect(record.evidence).toBe('docs/governance/evidence/governance.md');
    const recordPath = join(root, 'records/development-evidence.jsonl');
    expect(existsSync(recordPath)).toBe(true);
    expect(JSON.parse(readFileSync(recordPath, 'utf8').trim()).id).toBe(record.id);

    const rejected = runCommand('record', root, [
      '--stage', 'governance',
      '--status', 'Implemented',
      '--summary', 'invalid evidence boundary',
      '--evidence', '../outside.md',
      '--next', 'none',
    ]);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toMatch(/仓库内|证据/);
  });

  it('requires runtime and user-acceptance evidence fields before recording high-confidence states', () => {
    const root = createGovernedProject();
    mkdirSync(join(root, 'docs/governance/evidence'), { recursive: true });
    writeFileSync(join(root, 'docs/governance/evidence/runtime.md'), '# runtime\n');

    const runtimeWithoutFields = runCommand('record', root, [
      '--stage', 'vertical-slice',
      '--status', 'Runtime verified',
      '--summary', 'P0 flow passed',
      '--evidence', 'docs/governance/evidence/runtime.md',
      '--next', 'ask user to accept',
    ]);
    expect(runtimeWithoutFields.status).not.toBe(0);
    expect(runtimeWithoutFields.stderr).toMatch(/目标容器|操作路径/);

    const runtime = runCommand('record', root, [
      '--stage', 'vertical-slice',
      '--status', 'Runtime verified',
      '--summary', 'P0 flow passed',
      '--evidence', 'docs/governance/evidence/runtime.md',
      '--next', 'ask user to accept',
      '--container', '微信开发者工具 iPhone 14 模拟器',
      '--operation-path', 'Onboarding → Welcome → Home → Detail → Back',
    ]);
    expect(runtime.status).toBe(0);

    const acceptanceWithoutFields = runCommand('record', root, [
      '--stage', 'vertical-slice',
      '--status', 'User accepted',
      '--summary', 'accepted',
      '--evidence', 'docs/governance/evidence/runtime.md',
      '--next', 'release',
    ]);
    expect(acceptanceWithoutFields.status).not.toBe(0);
    expect(acceptanceWithoutFields.stderr).toMatch(/验收人|设备|结论/);
  });
});
