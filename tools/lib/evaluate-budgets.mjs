const MAIN_PACKAGE_LIMIT_BYTES = 1.5 * 1024 * 1024;
const FIRST_SCREEN_LIMIT_BYTES = 350 * 1024;
const THUMBNAIL_LIMIT_BYTES = 100 * 1024;

const firstScreenPrefixes = [
  'pages/onboarding/',
  'pages/welcome/',
  'generated/theme.',
  'assets/onboarding/',
];

const firstScreenFiles = new Set(['app.js', 'app.json', 'app.wxss']);
const thumbnailPattern = /^assets\/.*\.(?:jpe?g|png|webp)$/i;

export function isFirstScreenFile(relativePath) {
  return firstScreenFiles.has(relativePath)
    || firstScreenPrefixes.some((prefix) => relativePath.startsWith(prefix));
}

export function evaluateBudgets(files) {
  const issues = [];
  const totalBytes = files.reduce((sum, file) => sum + file.bytes, 0);
  const firstScreenBytes = files
    .filter((file) => isFirstScreenFile(file.relativePath))
    .reduce((sum, file) => sum + file.bytes, 0);

  if (totalBytes > MAIN_PACKAGE_LIMIT_BYTES) {
    issues.push({
      code: 'MAIN_PACKAGE_BUDGET_EXCEEDED',
      actualBytes: totalBytes,
      limitBytes: MAIN_PACKAGE_LIMIT_BYTES,
    });
  }

  if (firstScreenBytes > FIRST_SCREEN_LIMIT_BYTES) {
    issues.push({
      code: 'FIRST_SCREEN_BUDGET_EXCEEDED',
      actualBytes: firstScreenBytes,
      limitBytes: FIRST_SCREEN_LIMIT_BYTES,
    });
  }

  for (const file of files
    .filter((entry) => thumbnailPattern.test(entry.relativePath) && entry.bytes > THUMBNAIL_LIMIT_BYTES)
    .sort((left, right) => left.relativePath.localeCompare(right.relativePath))) {
    issues.push({
      code: 'THUMBNAIL_BUDGET_EXCEEDED',
      path: file.relativePath,
      actualBytes: file.bytes,
      limitBytes: THUMBNAIL_LIMIT_BYTES,
    });
  }

  return issues;
}

export const budgetLimits = Object.freeze({
  mainPackageBytes: MAIN_PACKAGE_LIMIT_BYTES,
  firstScreenBytes: FIRST_SCREEN_LIMIT_BYTES,
  thumbnailBytes: THUMBNAIL_LIMIT_BYTES,
});
