export interface RuntimeConfig {
  version: 'v1';
  weatherAdapter: 'mock';
  backendBaseUrl?: string;
}

export function makeRuntimeConfig(input: { version: 'v1' }): RuntimeConfig {
  return {
    version: input.version,
    weatherAdapter: 'mock',
  };
}
