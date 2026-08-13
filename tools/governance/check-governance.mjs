#!/usr/bin/env node

import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

function getArgument(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

const root = resolve(getArgument('--root', process.cwd()));
const stagedMode = process.argv.includes('--staged');
const requiredAgentsSections = [
  '# 项目研发宪法',
  'MEMORY.md',
  '平台先于实现',
  '先做真实纵向切片',
  '完成状态必须分级',
  '质量闸门与停止条件',
];
const requiredMemorySections = [
  '# 项目长期记忆',
  '## 当前阶段',
  '## 长期研发规则',
  '## 证据账本',
  '## 未知与阻塞',
  '## 决策历史',
  '## 记忆更新协议',
];
const validStatuses = new Set([
  'Implemented',
  'Static verified',
  'Runtime verified',
  'User accepted',
  'unknown',
]);
const errors = [];

function readRequiredFile(name) {
  const path = resolve(root, name);
  if (!existsSync(path)) {
    errors.push(`缺少治理文件：${name}`);
    return '';
  }
  return readFileSync(path, 'utf8');
}

const agents = readRequiredFile('AGENTS.md');
const memory = readRequiredFile('MEMORY.md');

for (const section of requiredAgentsSections) {
  if (!agents.includes(section)) errors.push(`AGENTS.md 缺少必要内容：${section}`);
}

for (const section of requiredMemorySections) {
  if (!memory.includes(section)) errors.push(`MEMORY.md 缺少必要内容：${section}`);
}

const statusLines = memory
  .split(/\r?\n/)
  .filter((line) => /状态[:：]/.test(line));

for (const line of statusLines) {
  const match = line.match(/状态[:：]\s*`?([^`|]+?)`?\s*(?:\||$)/);
  if (!match) continue;
  const status = match[1].trim();
  if (!validStatuses.has(status)) {
    errors.push(`MEMORY.md 使用了未定义证据状态：${status}`);
  }
}

if (stagedMode && agents && memory) {
  let stagedNames = '';
  let stagedDiff = '';
  try {
    stagedNames = execFileSync('git', ['-C', root, 'diff', '--cached', '--name-only'], { encoding: 'utf8' });
    stagedDiff = execFileSync(
      'git',
      ['-C', root, 'diff', '--cached', '--unified=0', '--', 'records', 'docs/governance/evidence'],
      { encoding: 'utf8' },
    );
  } catch (error) {
    errors.push(`无法读取 staged Git 状态：${error.message}`);
  }

  const addedLines = stagedDiff
    .split(/\r?\n/)
    .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
    .join('\n');
  const statusInflation = /\b(?:Runtime verified|User accepted)\b/.test(addedLines);

  if (statusInflation && !stagedNames.split(/\r?\n/).includes('MEMORY.md')) {
    errors.push('新增 Runtime verified/User accepted 声明时，必须同时更新 MEMORY.md 证据账本。');
  }
}

if (errors.length > 0) {
  console.error('项目治理检查失败：');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`项目治理检查通过：${root}`);
}
