import { buildDetailViewModel } from '../../application/detail/build-detail-view-model';
import { NoteRepository } from '../../application/notes/note-repository';
import { WechatStorage } from '../../adapters/wechat/wechat-storage';
import { tripPackage } from '../../generated/trip-package';
import type { TripNode } from '../../domain/trip/types';

const nodes = tripPackage.nodes as unknown as Record<string, TripNode>;
const defaultNodeId: string = tripPackage.manifest.nodeIds[0];

function noteRepository() {
  return new NoteRepository(
    new WechatStorage(wx),
    () => new Date().toISOString(),
    () => `note-${Date.now()}-${Math.round(Math.random() * 10000)}`,
  );
}

Page({
  data: {
    nodeId: defaultNodeId,
    dayId: tripPackage.manifest.dayIds[0] as string,
    detail: buildDetailViewModel(nodes[defaultNodeId] as TripNode),
    noticeText: '先确认当天营业与交通；天气或临时安排变化时，以现场信息为准。',
    noteContent: '',
    savedNotes: [] as Array<{ id: string; content: string }>,
    audioStatus: 'closed',
  },

  onLoad(query: Record<string, string | undefined>) {
    const nodeId = query.id && nodes[query.id] ? query.id : defaultNodeId;
    const node = nodes[nodeId] as TripNode;
    this.setData({
      nodeId,
      dayId: query.day && (tripPackage.manifest.dayIds as readonly string[]).includes(query.day) ? query.day : tripPackage.manifest.dayIds[0],
      detail: buildDetailViewModel(node),
      savedNotes: noteRepository().list(tripPackage.manifest.tripId).filter((note) => note.nodeId === nodeId),
    });
  },

  copyAddress() {
    wx.setClipboardData({ data: this.data.detail.actions.englishAddress });
  },

  copyGoogleMaps() {
    wx.setClipboardData({ data: this.data.detail.actions.googleMapsUrl });
  },

  copyExternalUrl(event: WechatMiniprogram.TouchEvent) {
    const url = event.currentTarget.dataset.url;
    if (!url) return;
    wx.setClipboardData({ data: url });
  },

  openLocation() {
    const action = this.data.detail.actions;
    wx.openLocation({ latitude: action.latitude, longitude: action.longitude, name: action.locationName, address: action.englishAddress });
  },

  playAudio() {
    const node = nodes[this.data.nodeId] as TripNode;
    if (!node.audio) {
      wx.showToast({ title: '样例音频将在内容阶段接入', icon: 'none' });
      return;
    }
    this.setData({ audioStatus: 'playing' });
  },

  closeAudio() { this.setData({ audioStatus: 'closed' }); },

  noteInput(event: WechatMiniprogram.TextareaInput) { this.setData({ noteContent: event.detail.value }); },

  saveNote() {
    if (!this.data.noteContent.trim()) {
      wx.showToast({ title: '先写点内容再保存', icon: 'none' });
      return;
    }
    noteRepository().create({
      tripId: tripPackage.manifest.tripId,
      dayId: this.data.dayId,
      nodeId: this.data.nodeId,
      content: this.data.noteContent,
    });
    this.setData({
      noteContent: '',
      savedNotes: noteRepository().list(tripPackage.manifest.tripId).filter((note) => note.nodeId === this.data.nodeId),
    });
    wx.showToast({ title: '备注已保存', icon: 'success' });
  },
});
