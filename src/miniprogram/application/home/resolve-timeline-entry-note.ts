import type { RichBlock, TimelineEntry } from '../../domain/trip/types';

export function resolveTimelineEntryNote(
  entry: TimelineEntry,
  node?: { summary: RichBlock[] },
): string {
  if (entry.note) return entry.note;
  const firstParagraph = node?.summary.find((block) => block.type === 'paragraph');
  return firstParagraph?.type === 'paragraph' ? firstParagraph.text : '';
}
