import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('home page component-static contract', () => {
  it('exposes map, timeline, walking, route list, and reminder regions', () => {
    const source = [
      '../../src/miniprogram/pages/home/index.wxml',
      '../../src/miniprogram/components/plan-switcher/index.wxml',
      '../../src/miniprogram/components/route-summary/index.wxml',
    ].map((path) => readFileSync(resolve(import.meta.dirname, path), 'utf8')).join('\n');
    for (const region of ['地图', '时间轴', '今日步行', '路线分段', 'reminder-panel']) {
      expect(source).toContain(region);
    }
  });

  it('places today reminders before the map and timeline controls', () => {
    const source = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/pages/home/index.wxml'), 'utf8');
    expect(source.indexOf('reminder-section')).toBeLessThan(source.indexOf('<plan-switcher'));
  });

  it('uses a clear text label instead of a decorative search glyph', () => {
    const source = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/pages/home/index.wxml'), 'utf8');
    expect(source).toContain('>搜索</button>');
    expect(source).not.toContain('⌕');
  });

  it('uses explicit binding syntax for all home custom events', () => {
    const home = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/pages/home/index.wxml'), 'utf8');
    const timeline = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/components/timeline/index.wxml'), 'utf8');
    for (const binding of [
      'bind:select-location="selectLocation"',
      'bind:retry-weather="retryWeather"',
      'bind:edit-note="editNote"',
      'bind:delete-note="deleteNote"',
      'bind:open-node="openNode"',
    ]) expect(home).toContain(binding);
    expect(timeline).toContain('bind:open-node="openNode"');
    expect(`${home}\n${timeline}`).not.toMatch(/\bbind(?!:)[a-zA-Z][\w-]*-[\w-]+=/);
  });

  it('reserves the native capsule area instead of placing custom controls beneath it', () => {
    const home = [
      '../../src/miniprogram/pages/home/index.ts',
      '../../src/miniprogram/pages/home/index.wxml',
      '../../src/miniprogram/pages/home/index.wxss',
    ].map((path) => readFileSync(resolve(import.meta.dirname, path), 'utf8')).join('\n');
    expect(home).toContain('wx.getMenuButtonBoundingClientRect()');
    expect(home).toContain('topbarRightInset');
    expect(home).toContain('padding-right: {{topbarRightInset}}px;');
    expect(home).toContain('env(safe-area-inset-bottom)');
  });

  it('keeps the current day when opening a detail', () => {
    const controller = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/pages/home/index.ts'), 'utf8');
    expect(controller).toContain('&day=${this.data.selectedDay}');
  });

  it('merges day notes and exposes edit and delete handlers', () => {
    const home = [
      '../../src/miniprogram/pages/home/index.ts',
      '../../src/miniprogram/pages/home/index.wxml',
    ].map((path) => readFileSync(resolve(import.meta.dirname, path), 'utf8')).join('\n');
    for (const marker of ['mergeReminders', 'bind:edit-note="editNote"', 'bind:delete-note="deleteNote"', '保存修改']) {
      expect(home).toContain(marker);
    }
  });

  it('offers a short undo action after deleting a note', () => {
    const home = [
      '../../src/miniprogram/pages/home/index.ts',
      '../../src/miniprogram/pages/home/index.wxml',
    ].map((path) => readFileSync(resolve(import.meta.dirname, path), 'utf8')).join('\n');
    for (const marker of ['restore(', 'undoDeleteNote', '撤销删除']) {
      expect(home).toContain(marker);
    }
  });

  it('gets the default location from the selected trip instead of a destination literal', () => {
    const controller = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/pages/home/index.ts'), 'utf8');
    const locationBar = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/components/location-weather-bar/index.ts'), 'utf8');
    expect(controller).toContain('tripPackage.manifest.defaultCity');
    expect(controller).not.toContain("locationLabel: '东京'");
    expect(locationBar).not.toContain("value: '东京'");
  });
});
