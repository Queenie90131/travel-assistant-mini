const allowedTopLevelFields = new Set(['id', 'schemaVersion', 'tokens', 'assets', 'componentVariants']);

export function validateTheme(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return [{ code: 'THEME_INVALID', path: '$', message: 'Theme must be an object.' }];
  }
  const issues = [];
  for (const field of Object.keys(value)) {
    if (!allowedTopLevelFields.has(field)) {
      issues.push({ code: 'THEME_FIELD_FORBIDDEN', path: field, message: 'Theme cannot change product structure.' });
    }
  }
  if (value.schemaVersion !== '1.0.0') {
    issues.push({ code: 'THEME_SCHEMA_INVALID', path: 'schemaVersion', message: 'Theme schema must be 1.0.0.' });
  }
  for (const field of ['tokens', 'assets', 'componentVariants']) {
    if (!value[field] || typeof value[field] !== 'object' || Array.isArray(value[field])) {
      issues.push({ code: 'THEME_FIELD_REQUIRED', path: field, message: `${field} must be an object.` });
    }
  }
  return issues;
}
