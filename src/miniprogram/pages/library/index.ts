import { NoteRepository } from '../../application/notes/note-repository';
import { WechatStorage } from '../../adapters/wechat/wechat-storage';
import { tripPackage } from '../../generated/trip-package';

Page({
  data: { notes: [] as Array<{ id: string; content: string }>, pdfStatus: '审核稿已生成 · 6.6 MB' },
  onShow() {
    const notes = new NoteRepository(new WechatStorage(wx), () => new Date().toISOString(), () => `note-${Date.now()}`)
      .list(tripPackage.manifest.tripId);
    this.setData({ notes });
  },
  openPdf() { wx.showToast({ title: 'PDF将在发布包中接入', icon: 'none' }); },
});
