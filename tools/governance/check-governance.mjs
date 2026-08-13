#!/usr/bin/env node

import { getRoot, parseOptions, validateGovernance } from './workflow.mjs';

const options = parseOptions(process.argv.slice(2));
const root = getRoot(options);
const errors = validateGovernance(root, { staged: options.staged === true });

if (errors.length > 0) {
  console.error('项目治理检查失败：');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`项目治理检查通过：${root}`);
}
