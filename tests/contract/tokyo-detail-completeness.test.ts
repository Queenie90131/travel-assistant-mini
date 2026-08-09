import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { buildDetailViewModel } from '../../src/miniprogram/application/detail/build-detail-view-model';
import type { TripNode } from '../../src/miniprogram/domain/trip/types';

const packageRoot = resolve(import.meta.dirname, '../../content/trips/tokyo-kamakura-2026');
const nodes = JSON.parse(readFileSync(resolve(packageRoot, 'nodes.json'), 'utf8')) as Record<string, TripNode>;

function firstNode(kind: TripNode['kind']) {
  const node = Object.values(nodes).find((candidate) => candidate.kind === kind);
  if (!node) throw new Error(`fixture node missing: ${kind}`);
  return node;
}

function requiredNode(id: string): TripNode {
  const node = nodes[id];
  if (!node) throw new Error(`fixture node missing: ${id}`);
  return node;
}

describe('Tokyo detail completeness', () => {
  it.each(['accommodation', 'food', 'transport', 'attraction', 'activity'] as const)(
    'shows mandatory %s execution facts and sources',
    (kind) => {
      const detail = buildDetailViewModel(firstNode(kind));
      expect(detail.executionFacts.length).toBeGreaterThan(0);
      expect(detail.actions.englishAddress).not.toBe('');
      expect(detail.sources.length).toBeGreaterThan(0);
    },
  );

  it('distinguishes food reservation, signature, budget, and payment facts', () => {
    const detail = buildDetailViewModel(requiredNode('asakusa-sushi-ken'));
    expect(detail.executionFacts.map((fact) => fact.label)).toEqual(expect.arrayContaining([
      '预约 / Walk-in', '招牌食物', '预算', 'Visa 支付',
    ]));
  });

  it('shows bilingual boarding and alighting points for transport', () => {
    const detail = buildDetailViewModel(requiredNode('d1-transport-1'));
    const serialized = JSON.stringify(detail.executionFacts);
    expect(serialized).toContain('上车点');
    expect(serialized).toContain('下车点');
    expect(serialized).toContain('Roppongi');
    expect(serialized).toContain('Asakusa');
  });

  it('keeps the Inamuragasaki shooting time and reference photo together', () => {
    const detail = buildDetailViewModel(requiredNode('inamuragasaki-park'));
    expect(detail.photography?.bestTime).toContain('日落');
    expect(detail.photography?.referenceMedia?.localPath).toContain('inamuragasaki');
  });
});
