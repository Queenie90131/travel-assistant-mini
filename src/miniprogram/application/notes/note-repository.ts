import type { CreateNoteInput, NoteUndoToken, UserNote } from '../../domain/notes/types';
import type { KeyValueStorage } from '../../ports/key-value-storage';

const NOTES_KEY = 'travel-assistant/notes/v1';

export class NoteRepository {
  public constructor(
    private readonly storage: KeyValueStorage,
    private readonly now: () => string,
    private readonly createId: () => string,
  ) {}

  public list(tripId: string): UserNote[] {
    return this.readAll().filter((note) => note.tripId === tripId);
  }

  public create(input: CreateNoteInput): UserNote {
    const content = input.content.trim();
    if (!content) throw new Error('NOTE_CONTENT_REQUIRED');
    const timestamp = this.now();
    const note: UserNote = {
      id: this.createId(),
      tripId: input.tripId,
      dayId: input.dayId,
      ...(input.nodeId ? { nodeId: input.nodeId } : {}),
      content,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    const notes = this.readAll();
    notes.push(note);
    this.writeAll(notes);
    return note;
  }

  public update(id: string, content: string): UserNote {
    const notes = this.readAll();
    const note = notes.find((item) => item.id === id);
    if (!note) throw new Error(`NOTE_NOT_FOUND: ${id}`);
    const nextContent = content.trim();
    if (!nextContent) throw new Error('NOTE_CONTENT_REQUIRED');
    note.content = nextContent;
    note.updatedAt = this.now();
    this.writeAll(notes);
    return note;
  }

  public remove(id: string): NoteUndoToken {
    const notes = this.readAll();
    const position = notes.findIndex((item) => item.id === id);
    if (position < 0) throw new Error(`NOTE_NOT_FOUND: ${id}`);
    const [note] = notes.splice(position, 1);
    if (!note) throw new Error(`NOTE_NOT_FOUND: ${id}`);
    this.writeAll(notes);
    return { note, position };
  }

  public restore(token: NoteUndoToken): UserNote {
    const notes = this.readAll().filter((note) => note.id !== token.note.id);
    notes.splice(Math.min(token.position, notes.length), 0, token.note);
    this.writeAll(notes);
    return token.note;
  }

  private readAll(): UserNote[] {
    const stored = this.storage.get(NOTES_KEY);
    return stored ? JSON.parse(stored) as UserNote[] : [];
  }

  private writeAll(notes: UserNote[]): void {
    this.storage.set(NOTES_KEY, JSON.stringify(notes));
  }
}
