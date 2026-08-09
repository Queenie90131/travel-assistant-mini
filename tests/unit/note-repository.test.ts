import { describe, expect, it } from 'vitest';

import { NoteRepository } from '../../src/miniprogram/application/notes/note-repository';
import { mergeReminders } from '../../src/miniprogram/domain/notes/merge-reminders';
import { MemoryStorage } from '../../src/miniprogram/adapters/memory/memory-storage';

describe('local notes', () => {
  it('creates, edits, deletes, and restores a note without changing trip data', () => {
    const notes = new NoteRepository(new MemoryStorage(), () => '2026-08-06T10:00:00Z', () => 'id-1');
    const created = notes.create({ tripId: 'mock-trip', dayId: 'd1', nodeId: 'pier', content: '买水' });
    expect(notes.update(created.id, '提前买水').content).toBe('提前买水');
    const undo = notes.remove(created.id);
    expect(notes.list('mock-trip')).toHaveLength(0);
    notes.restore(undo);
    expect(notes.list('mock-trip')[0]?.content).toBe('提前买水');
  });

  it('persists notes through the storage port', () => {
    const storage = new MemoryStorage();
    const first = new NoteRepository(storage, () => '2026-08-06T10:00:00Z', () => 'id-2');
    first.create({ tripId: 'mock-trip', dayId: 'd1', content: '带伞' });
    const second = new NoteRepository(storage, () => '2026-08-06T10:01:00Z', () => 'id-3');
    expect(second.list('mock-trip').map((note) => note.content)).toEqual(['带伞']);
  });

  it('labels system reminders and user notes differently', () => {
    const merged = mergeReminders(
      ['带水'],
      [{ id: 'n1', tripId: 'mock-trip', dayId: 'd1', content: '买御守', createdAt: 'now', updatedAt: 'now' }],
    );
    expect(merged.map((item) => item.kind)).toEqual(['system-reminder', 'user-note']);
  });
});
