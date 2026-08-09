import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('detail page hierarchy', () => {
  it('places notice and operating time before editorial body', () => {
    const source = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/pages/detail/index.wxml'), 'utf8');
    expect(source.indexOf('先看提醒')).toBeGreaterThan(-1);
    expect(source.indexOf('先看提醒')).toBeLessThan(source.indexOf('营业与执行'));
    expect(source.indexOf('营业与执行')).toBeLessThan(source.indexOf('为什么值得去'));
  });

  it('offers audio, English address copy, Google Maps, and local note actions', () => {
    const source = [
      '../../src/miniprogram/pages/detail/index.wxml',
      '../../src/miniprogram/components/audio-guide/index.wxml',
    ].map((path) => readFileSync(resolve(import.meta.dirname, path), 'utf8')).join('\n');
    for (const action of ['听讲解', '复制英文地址', 'Google Maps', '保存备注']) {
      expect(source).toContain(action);
    }
  });

  it('renders category facts, simple photography guidance, and source links', () => {
    const source = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/pages/detail/index.wxml'), 'utf8');
    for (const label of ['实用信息', '最佳拍摄点', '最佳时间', '来源与核验']) {
      expect(source).toContain(label);
    }
  });

  it('uses the selected package default node instead of a fixture-only id', () => {
    const source = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/pages/detail/index.ts'), 'utf8');
    expect(source).not.toContain('nodes.garden');
    expect(source).toContain('tripPackage.manifest.nodeIds[0]');
  });

  it('stores notes against the day passed by the daily route and lets users copy source links', () => {
    const controller = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/pages/detail/index.ts'), 'utf8');
    const template = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/pages/detail/index.wxml'), 'utf8');
    expect(controller).toContain("dayId: query.day");
    expect(controller).not.toContain("dayId: 'd1'");
    expect(controller).toContain('copyExternalUrl');
    expect(template).toContain('复制来源链接');
  });
});
