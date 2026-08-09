import type { ReminderItem, UserNote } from './types';

export function mergeReminders(systemReminders: string[], notes: UserNote[]): ReminderItem[] {
  return [
    ...systemReminders.map((content, index): ReminderItem => ({
      id: `system-${index}`,
      kind: 'system-reminder',
      content,
    })),
    ...notes.map((note): ReminderItem => ({
      id: `note-${note.id}`,
      kind: 'user-note',
      content: note.content,
      noteId: note.id,
    })),
  ];
}
