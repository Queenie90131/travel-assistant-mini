export interface UserNote {
  id: string;
  tripId: string;
  dayId: string;
  nodeId?: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteInput {
  tripId: string;
  dayId: string;
  nodeId?: string;
  content: string;
}

export interface NoteUndoToken {
  note: UserNote;
  position: number;
}

export type ReminderItem =
  | { id: string; kind: 'system-reminder'; content: string }
  | { id: string; kind: 'user-note'; content: string; noteId: string };
