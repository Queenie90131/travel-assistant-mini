import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { MockMapService } from '../../src/miniprogram/adapters/mock/mock-map-service';
import { MockDocumentService } from '../../src/miniprogram/adapters/mock/mock-document-service';

function source(path: string): string {
  return readFileSync(resolve(import.meta.dirname, `../../src/miniprogram/pages/${path}/index.wxml`), 'utf8');
}

describe('supporting pages', () => {
  it('shows walking distance and highlights for every trip day', () => {
    const trip = source('trip');
    expect(trip).toContain('distanceKm');
    expect(trip).toContain('estimatedSteps');
    expect(trip).toContain('highlights');
  });

  it('keeps full-map controls compact and details below the map', () => {
    const map = source('map');
    expect(map.indexOf('<map')).toBeGreaterThan(-1);
    expect(map).toContain('路线分段');
    expect(map).not.toContain('摄影技巧');
    expect(map).not.toContain('餐厅详情');
  });

  it('provides local search and offline library actions', () => {
    expect(source('search')).toContain('搜索地点、餐厅、交通和备注');
    expect(source('library')).toContain('行程 PDF');
    expect(source('library')).toContain('本机备注');
  });

  it('keeps map and document side effects behind ports', async () => {
    const map = new MockMapService();
    const documents = new MockDocumentService();
    await map.openLocation({ name: 'Example', address: 'Tokyo', latitude: 35, longitude: 139 });
    await documents.open('/documents/trip.pdf');
    expect(map.calls).toEqual(['open:Example']);
    expect(documents.calls).toEqual(['open:/documents/trip.pdf']);
  });
});
