import { lstat, readdir } from 'node:fs/promises';
import { relative, resolve } from 'node:path';
import { evaluateBudgets, isFirstScreenFile } from './lib/evaluate-budgets.mjs';

const distributionRoot = resolve('dist/miniprogram');

async function collectFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    const stat = await lstat(path);
    if (stat.isSymbolicLink()) {
      throw new Error(`SYMLINK_FORBIDDEN: ${relative(distributionRoot, path)}`);
    }
    if (stat.isDirectory()) {
      files.push(...await collectFiles(path));
    } else {
      files.push({
        path,
        relativePath: relative(distributionRoot, path),
        bytes: stat.size,
      });
    }
  }
  return files;
}

const files = await collectFiles(distributionRoot);
const totalBytes = files.reduce((sum, file) => sum + file.bytes, 0);
const firstScreenBytes = files
  .filter((file) => isFirstScreenFile(file.relativePath))
  .reduce((sum, file) => sum + file.bytes, 0);
const issues = evaluateBudgets(files);

if (issues.length > 0) {
  const details = issues.map((issue) => {
    const target = issue.path ? ` ${issue.path}` : '';
    return `${issue.code}:${target} ${issue.actualBytes} > ${issue.limitBytes}`;
  });
  throw new Error(`Mini Program budget check failed:\n${details.join('\n')}`);
}

const largestFiles = [...files]
  .sort((left, right) => right.bytes - left.bytes)
  .slice(0, 5)
  .map((file) => `${file.relativePath} (${file.bytes} bytes)`);

console.log(`Mini Program package: ${totalBytes} bytes across ${files.length} files.`);
console.log(`First-screen resources: ${firstScreenBytes} bytes.`);
console.log(`Largest files:\n${largestFiles.join('\n')}`);
