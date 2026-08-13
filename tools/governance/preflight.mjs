#!/usr/bin/env node

import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  VALID_STAGES,
  assertValidGovernance,
  emit,
  getGitState,
  inspectNodeRequirement,
  getRoot,
  getWeChatDeveloperTools,
  inspectProjectConfiguration,
  parseOptions,
  readEvidenceRecords,
} from './workflow.mjs';

function inspect(root, stage, options) {
  const git = getGitState(root);
  const node = inspectNodeRequirement(root);
  const projectConfig = inspectProjectConfiguration(root);
  const developerTools = getWeChatDeveloperTools({
    candidatePaths: typeof options['developer-tools-path'] === 'string' ? [options['developer-tools-path']] : undefined,
    observedBundleId: typeof options['developer-tools-bundle-id'] === 'string' ? options['developer-tools-bundle-id'] : undefined,
  });
  const records = readEvidenceRecords(root);
  const commonChecks = {
    governance: { valid: true, hookPath: git.hookPath, hookInstalled: git.hookPath === '.githooks' && existsSync(resolve(root, '.githooks/pre-commit')) },
    node,
    dependencies: { nodeModulesExists: existsSync(resolve(root, 'node_modules')) },
    projectConfig,
    developerTools,
  };
  const blockers = [];
  const unknowns = [];

  if (stage === 'governance') {
    if (!commonChecks.governance.hookInstalled) blockers.push('Git pre-commit Hook 未安装或未指向 .githooks。');
    if (node.compatible === false) blockers.push(`Node 版本不符合项目声明：${node.reason}`);
    if (!commonChecks.dependencies.nodeModulesExists) unknowns.push('node_modules 不存在；尚未确认本机依赖是否可运行。');
  }

  if (stage === 'wechat-runtime' || stage === 'vertical-slice') {
    if (node.compatible === false) blockers.push(`Node 版本不符合项目声明：${node.reason}`);
    if (!projectConfig.valid) blockers.push(projectConfig.error);
    else {
      if (!projectConfig.appJsonExists) blockers.push(`缺少构建后小程序入口：${projectConfig.miniprogramRoot}app.json`);
      if (projectConfig.pages.length === 0) blockers.push('构建后 app.json 没有可导入的小程序页面。');
      if (projectConfig.appidType === 'touristappid') unknowns.push('当前 AppID 为 touristappid；开发者身份、预览和真机条件尚未确认。');
    }
    if (developerTools.found.length === 0 && !developerTools.observedBundleId) {
      blockers.push('未发现微信开发者工具；无法建立真实小程序运行时。');
    } else if (developerTools.observedBundleId) {
      unknowns.push(`已观察到开发者工具 bundle ${developerTools.observedBundleId} 正在运行；安装路径未被自动索引，仍需确认项目导入和模拟器首屏结果。`);
    } else {
      unknowns.push('已发现开发者工具，但尚未确认可启动、版本、登录身份、导入和模拟器首屏结果。');
    }
  }

  if (stage === 'vertical-slice') {
    const upstreamRuntime = records.some((record) => record.stage === 'wechat-runtime' && record.status === 'Runtime verified');
    if (!upstreamRuntime) blockers.push('缺少 wechat-runtime 的 Runtime verified 记录，不能开始 P0 真实纵向切片。');
  }

  return {
    command: 'governance:preflight',
    stage,
    decision: blockers.length > 0 ? 'BLOCKED' : unknowns.length > 0 ? 'UNKNOWN' : 'READY',
    blockers,
    unknowns,
    checks: commonChecks,
  };
}

try {
  const options = parseOptions(process.argv.slice(2));
  const root = getRoot(options);
  const stage = typeof options.stage === 'string' ? options.stage : '';
  if (!VALID_STAGES.has(stage)) throw new Error(`--stage 必须是以下之一：${[...VALID_STAGES].join('、')}`);
  assertValidGovernance(root);
  emit(inspect(root, stage, options), options.json === true);
} catch (error) {
  console.error(`governance:preflight 失败：${error.message}`);
  process.exitCode = 1;
}
