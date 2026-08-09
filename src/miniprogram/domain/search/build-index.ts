export interface SearchSource {
  id: string;
  title: string;
  aliases?: string[];
  region?: string;
  tags?: string[];
  body?: string;
}

export interface SearchIndexItem extends SearchSource {
  normalized: {
    title: string;
    aliases: string[];
    region: string;
    tags: string[];
    body: string;
  };
}

export function normalizeSearchText(value: string): string {
  return value.normalize('NFKC').toLocaleLowerCase().replace(/[\p{P}\p{S}\s]+/gu, '');
}

export function buildSearchIndex(sources: SearchSource[]): SearchIndexItem[] {
  return sources.map((source) => ({
    ...source,
    normalized: {
      title: normalizeSearchText(source.title),
      aliases: (source.aliases ?? []).map(normalizeSearchText),
      region: normalizeSearchText(source.region ?? ''),
      tags: (source.tags ?? []).map(normalizeSearchText),
      body: normalizeSearchText(source.body ?? ''),
    },
  }));
}
