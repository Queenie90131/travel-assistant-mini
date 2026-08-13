#!/usr/bin/env node

import { assertValidGovernance, emit, getGitState, getProjectMemory, getRoot, parseOptions } from './workflow.mjs';

try {
  const options = parseOptions(process.argv.slice(2));
  const root = getRoot(options);
  assertValidGovernance(root);
  const memory = getProjectMemory(root);
  emit({
    command: 'governance:start',
    decision: 'READY',
    root,
    ...memory,
    git: getGitState(root),
    stopConditions: [
      '目标运行时尚未建立时，不新增功能，只能建立平台预检或最小实验。',
      'P0 流程没有真实运行时证据时，冻结主题、内容治理、多包和发布扩展。',
      '发现核心页面打不开、原生安全区冲突或一级导航缺失时，立即回到应用壳与纵向切片。',
    ],
  }, options.json === true);
} catch (error) {
  console.error(`governance:start 失败：${error.message}`);
  process.exitCode = 1;
}
