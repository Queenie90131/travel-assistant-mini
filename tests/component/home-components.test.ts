import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { buildRouteCanvasAnnotations } from '../../src/miniprogram/application/home/build-route-canvas-annotations';
import { initialHomeUiState, reduceHomeUi } from '../../src/miniprogram/domain/trip/home-ui-state';
import type { RoutePlan, TripNode } from '../../src/miniprogram/domain/trip/types';

const nodes = {
  hotel: { id: 'hotel', location: { latitude: 35.66, longitude: 139.72 } },
  garden: { id: 'garden', location: { latitude: 35.68, longitude: 139.78 } },
  pier: { id: 'pier', location: { latitude: 35.62, longitude: 139.79 } },
} as unknown as Record<string, TripNode>;
const route: RoutePlan = {
  stops: ['hotel', 'garden', 'pier'],
  segments: [
    { id: 's1', fromNodeId: 'hotel', toNodeId: 'garden', mode: 'metro', straightLineKm: 5, practicalMinutes: { min: 25, max: 30 }, color: 'teal' },
    { id: 's2', fromNodeId: 'garden', toNodeId: 'pier', mode: 'walk', straightLineKm: 1, practicalMinutes: { min: 15, max: 20 }, color: 'coral' },
  ],
};

describe('home interactions', () => {
  it('switches map to timeline without losing the selected day', () => {
    const selected = reduceHomeUi(initialHomeUiState('d2'), { type: 'SELECT_VIEW', view: 'timeline' });
    expect(selected).toEqual({ selectedDay: 'd2', selectedView: 'timeline' });
  });

  it('keeps long names and distance labels out of the map canvas', () => {
    const annotations = buildRouteCanvasAnnotations(route, nodes);
    expect(annotations.pins.every((pin) => Object.keys(pin).sort().join(',') === 'nodeId,number,x,y')).toBe(true);
    expect(annotations.segments.every((segment) => Object.keys(segment).sort().join(',') === 'angle,code,counterAngle,length,x,y')).toBe(true);
    expect(annotations.segments.every((segment) => segment.angle + segment.counterAngle === 0)).toBe(true);
    expect(JSON.stringify(annotations)).not.toContain('straightLineKm');
    expect(JSON.stringify(annotations)).not.toContain('practicalMinutes');
  });

  it('makes system reminders and personal notes visibly distinguishable', () => {
    const wxml = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/components/reminder-panel/index.wxml'), 'utf8');
    expect(wxml).toContain('行程提醒');
    expect(wxml).toContain('我的备注');
  });

  it('uses a class selector for note actions so component WXSS is valid in WeChat', () => {
    const wxml = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/components/reminder-panel/index.wxml'), 'utf8');
    const wxss = readFileSync(resolve(import.meta.dirname, '../../src/miniprogram/components/reminder-panel/index.wxss'), 'utf8');

    expect(wxml).toContain('class="note-action"');
    expect(wxss).toContain('.note-action {');
    expect(wxss).not.toContain('.note-actions button');
  });
});
