import { describe, expect, it } from 'vitest';

import { resolveTimelineEntryNote } from '../../src/miniprogram/application/home/resolve-timeline-entry-note';

describe('timeline entry note', () => {
  it('keeps the explicit itinerary note when the node also has a summary', () => {
    expect(resolveTimelineEntryNote(
      { id: 'entry-1', nodeId: 'node-1', note: '先寄存行李，再去水上巴士。' },
      { summary: [{ type: 'paragraph', text: '这是景点简介。' }] },
    )).toBe('先寄存行李，再去水上巴士。');
  });

  it('falls back to the first paragraph when the itinerary note is absent', () => {
    expect(resolveTimelineEntryNote(
      { id: 'entry-2', nodeId: 'node-2' },
      { summary: [{ type: 'bullets', items: ['A'] }, { type: 'paragraph', text: '第二段简介。' }] },
    )).toBe('第二段简介。');
  });
});
