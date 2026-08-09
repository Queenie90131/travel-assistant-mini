import { ProfileRepository } from '../../application/profile/profile-repository';
import { WechatStorage } from '../../adapters/wechat/wechat-storage';
import { tripPackage } from '../../generated/trip-package';

Page({
  data: {
    displayName: '旅行者',
    welcomeCopy: tripPackage.manifest.welcomeCopy,
  },

  onLoad() {
    const profile = new ProfileRepository(new WechatStorage(wx)).load();
    this.setData({ displayName: profile?.displayName ?? '旅行者' });
    setTimeout(() => {
      wx.redirectTo({ url: '/pages/home/index' });
    }, 1200);
  },

  skipWelcome() {
    wx.redirectTo({ url: '/pages/home/index' });
  },
});
