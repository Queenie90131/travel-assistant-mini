import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { isAbsolute, relative, resolve } from 'node:path';

export const VALID_EVIDENCE_STATUSES = new Set([
  'Implemented',
  'Static verified',
  'Runtime verified',
  'User accepted',
  'unknown',
]);

export const VALID_STAGES = new Set(['governance', 'wechat-runtime', 'vertical-slice']);

const WECHAT_DEVELOPER_TOOL_BUNDLE_IDS = [
  'com.tencent.wechatdevtools',
  'com.tencent.webplusdevtools',
];

const REQUIRED_AGENTS_SECTIONS = [
  '# 项目研发宪法',
  'MEMORY.md',
  '平台先于实现',
  '先做真实纵向切片',
  '完成状态必须分级',
  '质量闸门与停止条件',
];

const REQUIRED_MEMORY_SECTIONS = [
  '# 项目长期记忆',
  '## 当前阶段',
  '## 长期研发规则',
  '## 证据账本',
  '## 未知与阻塞',
  '## 决策历史',
  '## 记忆更新协议',
];

export function parseOptions(argv) {
  const options = { _: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === '--') continue;
    if (!token.startsWith('--')) {
      options._.push(token);
      continue;
    }
    const name = token.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith('--')) {
      options[name] = true;
      continue;
    }
    options[name] = next;
    index += 1;
  }
  return options;
}

export function getRoot(options) {
  return resolve(typeof options.root === 'string' ? options.root : process.cwd());
}

export function getRequiredOption(options, name, displayName = name) {
  const value = options[name];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`缺少必填参数：--${name}（${displayName}）`);
  }
  return value.trim();
}

export function readProjectFile(root, name) {
  const path = resolve(root, name);
  if (!existsSync(path)) throw new Error(`缺少项目文件：${name}`);
  return readFileSync(path, 'utf8');
}

export function validateGovernance(root, { staged = false } = {}) {
  const errors = [];
  let agents = '';
  let memory = '';

  try {
    agents = readProjectFile(root, 'AGENTS.md');
  } catch (error) {
    errors.push(error.message.replace('项目文件', '治理文件'));
  }
  try {
    memory = readProjectFile(root, 'MEMORY.md');
  } catch (error) {
    errors.push(error.message.replace('项目文件', '治理文件'));
  }

  for (const section of REQUIRED_AGENTS_SECTIONS) {
    if (agents && !agents.includes(section)) errors.push(`AGENTS.md 缺少必要内容：${section}`);
  }
  for (const section of REQUIRED_MEMORY_SECTIONS) {
    if (memory && !memory.includes(section)) errors.push(`MEMORY.md 缺少必要内容：${section}`);
  }

  const statusLines = memory.split(/\r?\n/).filter((line) => /状态[:：]/.test(line));
  for (const line of statusLines) {
    const match = line.match(/状态[:：]\s*`?([^`|。]+?)`?\s*(?:\||。|$)/);
    if (!match) continue;
    const status = match[1].trim();
    if (!VALID_EVIDENCE_STATUSES.has(status)) errors.push(`MEMORY.md 使用了未定义证据状态：${status}`);
  }

  if (staged && agents && memory) {
    try {
      const stagedNames = execFileSync('git', ['-C', root, 'diff', '--cached', '--name-only'], { encoding: 'utf8' });
      const stagedDiff = execFileSync(
        'git',
        ['-C', root, 'diff', '--cached', '--unified=0', '--', 'records', 'docs/governance/evidence'],
        { encoding: 'utf8' },
      );
      const addedLines = stagedDiff
        .split(/\r?\n/)
        .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
        .join('\n');
      const statusInflation = /\b(?:Runtime verified|User accepted)\b/.test(addedLines);
      if (statusInflation && !stagedNames.split(/\r?\n/).includes('MEMORY.md')) {
        errors.push('新增 Runtime verified/User accepted 声明时，必须同时更新 MEMORY.md 证据账本。');
      }
    } catch (error) {
      errors.push(`无法读取 staged Git 状态：${error.message}`);
    }
  }

  return errors;
}

export function assertValidGovernance(root, options) {
  const errors = validateGovernance(root, options);
  if (errors.length > 0) throw new Error(errors.join('\n'));
}

export function getGitState(root) {
  const branch = spawnSync('git', ['-C', root, 'branch', '--show-current'], { encoding: 'utf8' });
  const status = spawnSync('git', ['-C', root, 'status', '--short'], { encoding: 'utf8' });
  const hookPath = spawnSync('git', ['-C', root, 'config', '--get', 'core.hooksPath'], { encoding: 'utf8' });
  return {
    available: branch.status === 0 && status.status === 0,
    branch: branch.status === 0 ? branch.stdout.trim() || 'detached HEAD' : 'unknown',
    dirty: status.status === 0 ? status.stdout.trim().length > 0 : null,
    hookPath: hookPath.status === 0 ? hookPath.stdout.trim() : null,
  };
}

export function getMarkdownSection(markdown, heading) {
  const lines = markdown.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === heading);
  if (start < 0) return [];
  const section = [];
  for (let index = start + 1; index < lines.length; index += 1) {
    if (lines[index].startsWith('## ')) break;
    if (lines[index].trim()) section.push(lines[index].trim());
  }
  return section;
}

export function getLabeledValue(lines, label) {
  const line = lines.find((candidate) => candidate.includes(label));
  if (!line) return 'unknown';
  const value = line.slice(line.indexOf(label) + label.length).replace(/^[:：\s-]+/, '').trim();
  return value.replace(/`/g, '').replace(/[。]$/u, '').trim() || 'unknown';
}

export function getProjectMemory(root) {
  const memory = readProjectFile(root, 'MEMORY.md');
  const currentStage = getMarkdownSection(memory, '## 当前阶段');
  return {
    currentStage: {
      result: getLabeledValue(currentStage, '阶段结果'),
      mainDeliverable: getLabeledValue(currentStage, '当前主交付'),
      status: getLabeledValue(currentStage, '当前总体状态'),
    },
    unknowns: getMarkdownSection(memory, '## 未知与阻塞')
      .map((line) => line.replace(/^-\s*/, '')),
  };
}

export function getWeChatDeveloperTools({ candidatePaths, observedBundleId } = {}) {
  const standardPaths = [
    '/Applications/wechatwebdevtools.app',
    '/Applications/微信开发者工具.app',
  ];
  const pathsToSearch = candidatePaths ?? standardPaths;
  const observedSupportedBundleId = WECHAT_DEVELOPER_TOOL_BUNDLE_IDS.includes(observedBundleId) ? observedBundleId : null;
  if (candidatePaths) {
    return {
      found: pathsToSearch.filter(existsSync),
      searchedPaths: pathsToSearch,
      searchedBundleIds: [],
      spotlightAvailable: false,
      observedBundleId: observedSupportedBundleId,
      observationSource: observedSupportedBundleId ? 'explicit CLI observation' : null,
    };
  }
  const spotlightResults = WECHAT_DEVELOPER_TOOL_BUNDLE_IDS.map((bundleId) => spawnSync('mdfind', [
    `kMDItemCFBundleIdentifier == "${bundleId}"`,
  ], { encoding: 'utf8', timeout: 3000 }));
  const spotlightPaths = spotlightResults.flatMap((spotlight) => spotlight.status === 0
    ? spotlight.stdout.split(/\r?\n/).map((path) => path.trim()).filter(Boolean)
    : []);
  const found = [...new Set([...pathsToSearch.filter(existsSync), ...spotlightPaths.filter(existsSync)])];
  return {
    found,
    searchedPaths: standardPaths,
    searchedBundleIds: WECHAT_DEVELOPER_TOOL_BUNDLE_IDS,
    spotlightAvailable: spotlightResults.every((spotlight) => spotlight.status === 0),
    observedBundleId: observedSupportedBundleId,
    observationSource: observedSupportedBundleId ? 'explicit CLI observation' : null,
  };
}

export function inspectNodeRequirement(root) {
  const packagePath = resolve(root, 'package.json');
  const actual = process.version;
  const actualMajor = Number.parseInt(process.versions.node.split('.')[0], 10);
  if (!existsSync(packagePath)) return { actual, declared: null, compatible: null, reason: '缺少 package.json' };
  try {
    const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'));
    const declared = packageJson.engines?.node;
    if (typeof declared !== 'string' || !declared.trim()) return { actual, declared: null, compatible: null, reason: '未声明 Node 版本范围' };
    const lower = declared.match(/>=\s*(\d+)/)?.[1];
    const upper = declared.match(/<\s*(\d+)/)?.[1];
    const supported = (!lower || actualMajor >= Number(lower)) && (!upper || actualMajor < Number(upper));
    return {
      actual,
      declared,
      compatible: supported,
      reason: supported ? '实际 Node 主版本符合声明范围' : `实际 ${actual} 不符合声明范围 ${declared}`,
    };
  } catch (error) {
    return { actual, declared: null, compatible: null, reason: `无法解析 package.json：${error.message}` };
  }
}

export function inspectProjectConfiguration(root) {
  const configPath = resolve(root, 'project.config.json');
  if (!existsSync(configPath)) return { valid: false, error: '缺少 project.config.json' };
  try {
    const config = JSON.parse(readFileSync(configPath, 'utf8'));
    const miniprogramRoot = typeof config.miniprogramRoot === 'string' ? config.miniprogramRoot : '';
    const outputRoot = resolve(root, miniprogramRoot || '.');
    const appJsonPath = resolve(outputRoot, 'app.json');
    let pages = [];
    let appJsonError = null;
    if (existsSync(appJsonPath)) {
      try {
        const appJson = JSON.parse(readFileSync(appJsonPath, 'utf8'));
        pages = Array.isArray(appJson.pages) ? appJson.pages : [];
      } catch (error) {
        appJsonError = `无法解析 ${miniprogramRoot}app.json：${error.message}`;
      }
    }
    return {
      valid: true,
      appid: typeof config.appid === 'string' ? config.appid : null,
      appidType: config.appid === 'touristappid' ? 'touristappid' : config.appid ? 'configured' : 'missing',
      miniprogramRoot,
      outputRoot: relative(root, outputRoot) || '.',
      appJsonExists: existsSync(appJsonPath),
      pages,
      appJsonError,
    };
  } catch (error) {
    return { valid: false, error: `无法解析 project.config.json：${error.message}` };
  }
}

export function readEvidenceRecords(root) {
  const recordPath = resolve(root, 'records/development-evidence.jsonl');
  if (!existsSync(recordPath)) return [];
  const records = [];
  const ids = new Set();
  for (const [index, line] of readFileSync(recordPath, 'utf8').split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    let record;
    try {
      record = JSON.parse(line);
    } catch {
      throw new Error(`证据账本第 ${index + 1} 行不是合法 JSON`);
    }
    if (!record.id || typeof record.id !== 'string') throw new Error(`证据账本第 ${index + 1} 行缺少 id`);
    if (ids.has(record.id)) throw new Error(`证据账本存在重复 id：${record.id}`);
    ids.add(record.id);
    records.push(record);
  }
  return records;
}

export function ensureEvidencePath(root, inputPath) {
  const evidencePath = resolve(root, inputPath);
  const relativePath = relative(root, evidencePath);
  if (isAbsolute(relativePath) || relativePath === '..' || relativePath.startsWith(`..${process.platform === 'win32' ? '\\' : '/'}`)) {
    throw new Error('证据文件必须位于当前仓库内');
  }
  if (!existsSync(evidencePath) || !statSync(evidencePath).isFile()) {
    throw new Error(`证据文件不存在或不是文件：${inputPath}`);
  }
  return relativePath;
}

export function appendEvidenceRecord(root, record) {
  const records = readEvidenceRecords(root);
  if (records.some((existing) => existing.id === record.id)) throw new Error(`证据账本存在重复 id：${record.id}`);
  const recordPath = resolve(root, 'records/development-evidence.jsonl');
  const recordDirectory = resolve(root, 'records');
  if (!existsSync(recordDirectory)) mkdirSync(recordDirectory, { recursive: true });
  appendFileSync(recordPath, `${JSON.stringify(record)}\n`, 'utf8');
}

export function createEvidenceRecord(fields) {
  return { id: randomUUID(), recordedAt: new Date().toISOString(), ...fields };
}

export function emit(result, json) {
  if (json) {
    console.log(JSON.stringify(result, null, 2));
    return;
  }
  console.log(JSON.stringify(result, null, 2));
}
