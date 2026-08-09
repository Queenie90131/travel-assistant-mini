import { normalizeSearchText, type SearchIndexItem } from './build-index';

export interface SearchResult extends SearchIndexItem {
  score: number;
}

function scoreItem(item: SearchIndexItem, query: string): number {
  if (item.normalized.title === query) return 120;
  if (item.normalized.title.includes(query)) return 90;
  if (item.normalized.aliases.some((value) => value === query)) return 85;
  if (item.normalized.aliases.some((value) => value.includes(query))) return 75;
  if (item.normalized.tags.some((value) => value.includes(query))) return 55;
  if (item.normalized.region.includes(query)) return 40;
  if (item.normalized.body.includes(query)) return 20;
  return 0;
}

export function queryIndex(index: SearchIndexItem[], rawQuery: string): SearchResult[] {
  const query = normalizeSearchText(rawQuery);
  if (!query) return [];
  return index
    .map((item) => ({ ...item, score: scoreItem(item, query) }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score || left.title.localeCompare(right.title));
}
