export function shouldCopyFrameworkAsset(relativePath, tripId) {
  const normalized = relativePath.split('\\').join('/');
  return tripId === 'mock-trip' || !normalized.startsWith('assets/mock/');
}
