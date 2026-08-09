import { describe, expect, it } from 'vitest';

import { buildSearchIndex } from '../../src/miniprogram/domain/search/build-index';
import { queryIndex } from '../../src/miniprogram/domain/search/query-index';

const index = buildSearchIndex([
  {
    id: 'shichirigahama',
    title: '七里滨',
    aliases: ['七里ヶ浜'],
    region: '镰仓',
    tags: ['海景', '日落'],
    body: '海边下午茶和富士山方向',
  },
  {
    id: 'kamakura-day',
    title: '镰仓一日',
    aliases: [],
    region: '镰仓',
    tags: ['路线'],
    body: '包含七里滨海岸和稻村崎',
  },
]);

describe('local search', () => {
  it('ranks a title match above a body-only match', () => {
    expect(queryIndex(index, '七里滨').map((item) => item.id).slice(0, 2)).toEqual([
      'shichirigahama',
      'kamakura-day',
    ]);
  });

  it('normalizes full-width characters, case, punctuation, and whitespace', () => {
    const latin = buildSearchIndex([{ id: 'cafe', title: 'BILLS Cafe', body: 'Shichirigahama' }]);
    expect(queryIndex(latin, '  ＢＩＬＬＳ，cafe ')[0]?.id).toBe('cafe');
  });

  it('returns no results for an empty local query', () => {
    expect(queryIndex(index, '　 ')).toEqual([]);
  });
});
