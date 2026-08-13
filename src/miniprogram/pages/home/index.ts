import { buildRouteCanvasAnnotations } from '../../application/home/build-route-canvas-annotations';
import { resolveCapsuleRightInset } from '../../application/layout/resolve-capsule-right-inset';
import { resolveTimelineEntryNote } from '../../application/home/resolve-timeline-entry-note';
import { NoteRepository } from '../../application/notes/note-repository';
import { WechatStorage } from '../../adapters/wechat/wechat-storage';
import { mergeReminders } from '../../domain/notes/merge-reminders';
import { tripPackage } from '../../generated/trip-package';
import type { NoteUndoToken } from '../../domain/notes/types';
import type { RoutePlan, TripDay, TripNode } from '../../domain/trip/types';

const days = tripPackage.days as unknown as TripDay[];
const nodes = tripPackage.nodes as unknown as Record<string, TripNode>;
const modeLabels: Record<string, string> = { walk: '步行', train: 'JR', metro: '地铁', bus: '巴士', boat: '水上巴士', taxi: '出租车' };
const kindLabels: Record<string, string> = { accommodation: '住宿', food: '餐食', transport: '交通', attraction: '景点', activity: '活动' };
let latestUndoToken: NoteUndoToken | undefined;
let undoTimer: ReturnType<typeof setTimeout> | undefined;

function noteRepository() {
  return new NoteRepository(
    new WechatStorage(wx),
    () => new Date().toISOString(),
    () => `note-${Date.now()}-${Math.round(Math.random() * 10000)}`,
  );
}

function getTopbarRightInset(): number {
  try {
    const { windowWidth } = wx.getSystemInfoSync();
    const { left } = wx.getMenuButtonBoundingClientRect();
    return resolveCapsuleRightInset(windowWidth, left);
  } catch {
    return 0;
  }
}

function buildDayData(day: TripDay) {
  const variant = day.variants.main;
  const annotations = buildRouteCanvasAnnotations(variant.route, nodes);
  const places = variant.route.stops.map((nodeId, index) => ({ number: index + 1, nodeId, title: nodes[nodeId]?.title ?? nodeId }));
  const routeRows = variant.route.segments.map((segment, index) => ({
    code: `S${index + 1}`,
    from: nodes[segment.fromNodeId]?.title ?? segment.fromNodeId,
    to: nodes[segment.toNodeId]?.title ?? segment.toNodeId,
    mode: modeLabels[segment.mode] ?? segment.mode,
    distance: segment.straightLineKm.toFixed(1),
    duration: `${segment.practicalMinutes.min}–${segment.practicalMinutes.max}`,
  }));
  const timelineEntries = variant.timeline.map((entry) => {
    const node = nodes[entry.nodeId];
    return {
      id: entry.id,
      nodeId: entry.nodeId,
      startsAt: entry.startsAt ?? '待定',
      title: node?.title ?? entry.nodeId,
      kind: node?.kind ?? 'activity',
      kindLabel: kindLabels[node?.kind ?? 'activity'],
      note: resolveTimelineEntryNote(entry, node),
    };
  });
  const dayNotes = noteRepository().list(tripPackage.manifest.tripId).filter((note) => note.dayId === day.id);
  const reminders = mergeReminders(day.reminders, dayNotes);
  return { day, annotations, places, routeRows, timelineEntries, reminders };
}

const first = buildDayData(days[0] as TripDay);

Page({
  data: {
    tripTitle: tripPackage.manifest.title,
    dayTabs: days.map((day, index) => ({ id: day.id, label: `D${index + 1}`, date: day.date.slice(5).replace('-', '.') })),
    selectedDay: first.day.id,
    selectedView: 'map',
    dayTitle: first.day.title,
    highlights: first.day.highlights,
    walking: first.day.walking,
    pins: first.annotations.pins,
    segments: first.annotations.segments,
    places: first.places,
    routeRows: first.routeRows,
    timelineEntries: first.timelineEntries,
    reminders: first.reminders,
    locationLabel: tripPackage.manifest.defaultCity.name,
    weatherLabel: '模拟天气 · 晴 31°',
    editingNoteId: '',
    editingNoteContent: '',
    undoVisible: false,
    topbarRightInset: 0,
  },

  onLoad() {
    this.setData({ topbarRightInset: getTopbarRightInset() });
  },

  onShow() {
    const day = days.find((item) => item.id === this.data.selectedDay);
    if (!day) return;
    this.setData({ reminders: buildDayData(day).reminders });
  },

  onUnload() {
    if (undoTimer) clearTimeout(undoTimer);
  },

  selectDay(event: WechatMiniprogram.TouchEvent) {
    const day = days.find((item) => item.id === event.currentTarget.dataset.id);
    if (!day) return;
    const next = buildDayData(day);
    this.setData({
      selectedDay: day.id,
      dayTitle: day.title,
      highlights: day.highlights,
      walking: day.walking,
      pins: next.annotations.pins,
      segments: next.annotations.segments,
      places: next.places,
      routeRows: next.routeRows,
      timelineEntries: next.timelineEntries,
      reminders: next.reminders,
    });
  },

  selectView(event: WechatMiniprogram.CustomEvent<{ view: 'map' | 'timeline' }>) {
    this.setData({ selectedView: event.detail.view });
  },

  openNode(event: WechatMiniprogram.CustomEvent<{ nodeId: string }>) {
    const nodeId = event.detail.nodeId;
    if (!nodeId || !nodes[nodeId]) return;
    wx.navigateTo({ url: `/pages/detail/index?id=${nodeId}&day=${this.data.selectedDay}` });
  },

  editNote(event: WechatMiniprogram.CustomEvent<{ id: string }>) {
    const note = noteRepository().list(tripPackage.manifest.tripId).find((item) => item.id === event.detail.id);
    if (!note) return;
    this.setData({ editingNoteId: note.id, editingNoteContent: note.content });
  },

  editNoteInput(event: WechatMiniprogram.TextareaInput) {
    this.setData({ editingNoteContent: event.detail.value });
  },

  saveEditedNote() {
    if (!this.data.editingNoteContent.trim()) {
      wx.showToast({ title: '备注不能为空', icon: 'none' });
      return;
    }
    noteRepository().update(this.data.editingNoteId, this.data.editingNoteContent);
    this.setData({ editingNoteId: '', editingNoteContent: '' });
    const day = days.find((item) => item.id === this.data.selectedDay);
    if (day) this.setData({ reminders: buildDayData(day).reminders });
    wx.showToast({ title: '备注已更新', icon: 'success' });
  },

  cancelEditNote() {
    this.setData({ editingNoteId: '', editingNoteContent: '' });
  },

  deleteNote(event: WechatMiniprogram.CustomEvent<{ id: string }>) {
    latestUndoToken = noteRepository().remove(event.detail.id);
    if (undoTimer) clearTimeout(undoTimer);
    this.setData({ undoVisible: true });
    const day = days.find((item) => item.id === this.data.selectedDay);
    if (day) this.setData({ reminders: buildDayData(day).reminders });
    undoTimer = setTimeout(() => {
      latestUndoToken = undefined;
      this.setData({ undoVisible: false });
    }, 5000);
  },

  undoDeleteNote() {
    if (!latestUndoToken) return;
    noteRepository().restore(latestUndoToken);
    latestUndoToken = undefined;
    if (undoTimer) clearTimeout(undoTimer);
    this.setData({ undoVisible: false });
    const day = days.find((item) => item.id === this.data.selectedDay);
    if (day) this.setData({ reminders: buildDayData(day).reminders });
    wx.showToast({ title: '备注已恢复', icon: 'success' });
  },

  openTrip() { wx.navigateTo({ url: '/pages/trip/index' }); },
  openMap() { wx.navigateTo({ url: `/pages/map/index?day=${this.data.selectedDay}` }); },
  openSearch() { wx.navigateTo({ url: '/pages/search/index' }); },
  selectLocation() { wx.showToast({ title: '位置切换将在真机版启用', icon: 'none' }); },
  retryWeather() { wx.showToast({ title: '已重新读取模拟天气', icon: 'none' }); },
});
